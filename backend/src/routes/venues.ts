import { Router } from 'express';
import { PrismaClient, VenueType, ConfidenceLevel } from '@prisma/client';
import { googlePlacesService } from '../services/googlePlaces';
import { Prisma } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// GET /venues/watch — core "Where to Watch" endpoint
router.get('/watch', async (req, res, next) => {
  try {
    const {
      matchId,
      lat,
      lng,
      radius = '10',
      sort = 'closest',
      types,
      familyFriendly,
      walkingDistance,
      openNow,
    } = req.query as Record<string, string>;

    if (!matchId || !lat || !lng) {
      return res.status(400).json({ error: 'matchId, lat, lng are required' });
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    const radiusKm = Math.min(parseFloat(radius), 25); // cap at 25km
    const radiusMeters = radiusKm * 1000;

    // 1. Check if we have venues already cached in DB for this area
    const cachedVenues = await prisma.venue.findMany({
      where: {
        latitude: {
          gte: latitude - radiusKm / 111,
          lte: latitude + radiusKm / 111,
        },
        longitude: {
          gte: longitude - radiusKm / (111 * Math.cos((latitude * Math.PI) / 180)),
          lte: longitude + radiusKm / (111 * Math.cos((latitude * Math.PI) / 180)),
        },
        ...(types ? { venueType: { in: types.split(',') as VenueType[] } } : {}),
        ...(familyFriendly === 'true' ? { isFamilyFriendly: true } : {}),
      },
      include: {
        watchLocations: {
          where: { matchId },
          take: 1,
        },
      },
    });

    let venues = cachedVenues;

    // 2. If cache is stale or empty, fetch from Google Places
    if (cachedVenues.length < 5) {
      const freshVenues = await googlePlacesService.searchNearby({
        latitude,
        longitude,
        radiusMeters,
        types: (types?.split(',') as VenueType[]) ?? ['SPORTS_BAR', 'PUB', 'RESTAURANT'],
      });

      // Upsert fresh venues into DB
      for (const v of freshVenues) {
        await prisma.venue.upsert({
          where: { googlePlaceId: v.googlePlaceId },
          update: {
            rating: v.rating,
            reviewCount: v.reviewCount,
            openingHours: v.openingHours ?? Prisma.JsonNull,
          },
          create: v,
        });
      }

      venues = await prisma.venue.findMany({
        where: {
          latitude: {
            gte: latitude - radiusKm / 111,
            lte: latitude + radiusKm / 111,
          },
        },
        include: {
          watchLocations: { where: { matchId }, take: 1 },
        },
      });
    }

    // 3. Compute distance + attach check-in data
    const enriched = venues.map((venue) => {
      const distanceKm = haversine(latitude, longitude, venue.latitude, venue.longitude);
      const watchLoc = venue.watchLocations[0];
      return {
        ...venue,
        distanceKm,
        checkIns: watchLoc?.checkIns ?? 0,
        atmosphere: watchLoc?.atmosphere ?? 'CALM',
        confidenceLevel: watchLoc?.confidence ?? venue.confidenceLevel,
      };
    });

    // 4. Apply walking distance filter
    const filtered = walkingDistance === 'true'
      ? enriched.filter((v) => v.distanceKm <= 1)
      : enriched;

    // 5. Apply open now filter
    const openFiltered = openNow === 'true'
      ? filtered.filter((v) => (v.openingHours as any)?.openNow)
      : filtered;

    // 6. Sort
    const sorted = sortVenues(openFiltered, sort);

    res.json({
      venues: sorted,
      total: sorted.length,
      queryLocation: { latitude, longitude },
    });
  } catch (err) {
    next(err);
  }
});

// GET /venues/radar/:matchId — Match Radar hotspot data
router.get('/radar/:matchId', async (req, res, next) => {
  try {
    const { matchId } = req.params;

    const checkIns = await prisma.radarCheckIn.findMany({
      where: {
        matchId,
        expiresAt: { gte: new Date() },
      },
    });

    // Cluster check-ins into hotspots (simple grid clustering)
    const hotspots = clusterCheckIns(checkIns);

    // Also pull WatchLocation data for named venues
    const watchLocs = await prisma.watchLocation.findMany({
      where: { matchId, checkIns: { gt: 0 } },
      include: { venue: true },
      orderBy: { checkIns: 'desc' },
      take: 10,
    });

    const namedHotspots = watchLocs.map((wl) => ({
      latitude: wl.venue.latitude,
      longitude: wl.venue.longitude,
      intensity: Math.min(wl.checkIns / 50, 1),
      checkIns: wl.checkIns,
      venueName: wl.venue.name,
      atmosphere: wl.atmosphere,
    }));

    res.json({
      matchId,
      hotspots: [...hotspots, ...namedHotspots],
      totalCheckIns: checkIns.length,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

// POST /venues/check-in — anonymous crowd check-in
router.post('/check-in', async (req, res, next) => {
  try {
    const { matchId, sessionId, venueId, latitude, longitude } = req.body;

    if (!matchId || !sessionId) {
      return res.status(400).json({ error: 'matchId and sessionId are required' });
    }

    const expiresAt = new Date(Date.now() + 3 * 60 * 60 * 1000); // 3h

    // Upsert radar check-in (one per session per match)
    await prisma.radarCheckIn.upsert({
      where: {
        // composite unique workaround
        id: `${sessionId}-${matchId}`,
      },
      update: { expiresAt, latitude: latitude ?? 0, longitude: longitude ?? 0 },
      create: {
        id: `${sessionId}-${matchId}`,
        sessionId,
        matchId,
        venueId: venueId ?? null,
        latitude: latitude ?? 0,
        longitude: longitude ?? 0,
        expiresAt,
      },
    });

    // Increment venue check-in count if venueId provided
    if (venueId) {
      await prisma.watchLocation.upsert({
        where: { matchId_venueId: { matchId, venueId } },
        update: { checkIns: { increment: 1 } },
        create: {
          matchId,
          venueId,
          confidence: 'NEARBY_OPTION',
          checkIns: 1,
        },
      });
    }

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// ── Helpers ────────────────────────────────────────────────────────────────

function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function sortVenues(venues: any[], sort: string) {
  switch (sort) {
    case 'highest_rated':
      return [...venues].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    case 'open_now':
      return [...venues].sort((a) => ((a.openingHours as any)?.openNow ? -1 : 1));
    case 'best_atmosphere':
      return [...venues].sort((a, b) => {
        const order = { PACKED: 0, LIVELY: 1, CALM: 2 };
        const aScore = order[a.atmosphere as keyof typeof order] ?? 2;
        const bScore = order[b.atmosphere as keyof typeof order] ?? 2;
        return aScore - bScore || (b.atmosScore ?? 0) - (a.atmosScore ?? 0);
      });
    case 'closest':
    default:
      return [...venues].sort((a, b) => a.distanceKm - b.distanceKm);
  }
}

function clusterCheckIns(checkIns: any[]) {
  // Simple grid cell clustering: 0.005 deg ≈ 500m cells
  const CELL_SIZE = 0.005;
  const grid: Record<string, { lat: number; lng: number; count: number }> = {};

  for (const ci of checkIns) {
    const cellLat = Math.round(ci.latitude / CELL_SIZE) * CELL_SIZE;
    const cellLng = Math.round(ci.longitude / CELL_SIZE) * CELL_SIZE;
    const key = `${cellLat},${cellLng}`;
    if (!grid[key]) grid[key] = { lat: cellLat, lng: cellLng, count: 0 };
    grid[key].count++;
  }

  const maxCount = Math.max(...Object.values(grid).map((c) => c.count), 1);

  return Object.values(grid).map((cell) => ({
    latitude: cell.lat,
    longitude: cell.lng,
    intensity: cell.count / maxCount,
    checkIns: cell.count,
    atmosphere: cell.count >= 20 ? 'PACKED' : cell.count >= 8 ? 'LIVELY' : 'CALM',
  }));
}

export default router;
