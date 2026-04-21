// Google Places API — Nearby Search + Place Details

import axios from 'axios';

const API_KEY = process.env.GOOGLE_PLACES_API_KEY!;
const BASE_URL = 'https://maps.googleapis.com/maps/api/place';

// Maps Google place types to our VenueType enum
const VENUE_TYPE_MAP: Record<string, string> = {
  bar: 'PUB',
  sports_bar: 'SPORTS_BAR',
  restaurant: 'RESTAURANT',
  night_club: 'PUB',
  lodging: 'HOTEL_BAR',
};

const SPORTS_BAR_KEYWORDS = [
  'sports bar', 'sports pub', 'sports lounge', 'football bar',
  'soccer bar', 'games bar', 'draft house',
];

interface NearbySearchOptions {
  latitude: number;
  longitude: number;
  radiusMeters: number;
  types: string[];
}

export const googlePlacesService = {
  async searchNearby({ latitude, longitude, radiusMeters, types }: NearbySearchOptions) {
    // Use keyword search to find sports-watching venues
    const results: any[] = [];

    // First pass: keyword "sports bar" search
    const keywordRes = await axios.get(`${BASE_URL}/nearbysearch/json`, {
      params: {
        location: `${latitude},${longitude}`,
        radius: radiusMeters,
        keyword: 'sports bar soccer watching',
        key: API_KEY,
      },
    });

    results.push(...(keywordRes.data.results ?? []));

    // Second pass: type=bar for general pubs
    const barRes = await axios.get(`${BASE_URL}/nearbysearch/json`, {
      params: {
        location: `${latitude},${longitude}`,
        radius: radiusMeters,
        type: 'bar',
        key: API_KEY,
      },
    });

    results.push(...(barRes.data.results ?? []));

    // Deduplicate by place_id
    const seen = new Set<string>();
    const unique = results.filter((r) => {
      if (seen.has(r.place_id)) return false;
      seen.add(r.place_id);
      return true;
    });

    // Fetch details for each place and map to our schema
    const mapped = await Promise.all(
      unique.slice(0, 20).map((place) =>
        googlePlacesService.getPlaceDetails(place.place_id),
      ),
    );

    return mapped.filter(Boolean) as ReturnType<typeof googlePlacesService.mapToVenue>[];
  },

  async getPlaceDetails(placeId: string) {
    const res = await axios.get(`${BASE_URL}/details/json`, {
      params: {
        place_id: placeId,
        fields: [
          'place_id', 'name', 'formatted_address', 'geometry',
          'rating', 'user_ratings_total', 'formatted_phone_number',
          'website', 'opening_hours', 'price_level', 'types', 'photos',
        ].join(','),
        key: API_KEY,
      },
    });

    const p = res.data.result;
    if (!p) return null;
    return googlePlacesService.mapToVenue(p);
  },

  mapToVenue(place: any) {
    const venueType = detectVenueType(place);
    const confidence = detectConfidence(place, venueType);

    const photoRef = place.photos?.[0]?.photo_reference;
    const photoUrl = photoRef
      ? `${BASE_URL}/photo?maxwidth=800&photo_reference=${photoRef}&key=${API_KEY}`
      : undefined;

    return {
      googlePlaceId: place.place_id,
      name: place.name,
      venueType,
      address: place.formatted_address ?? '',
      city: extractCity(place.formatted_address ?? ''),
      latitude: place.geometry?.location?.lat ?? 0,
      longitude: place.geometry?.location?.lng ?? 0,
      rating: place.rating ?? null,
      reviewCount: place.user_ratings_total ?? null,
      phoneNumber: place.formatted_phone_number ?? null,
      websiteUrl: place.website ?? null,
      openingHours: place.opening_hours
        ? {
            openNow: place.opening_hours.open_now ?? false,
            weekdayText: place.opening_hours.weekday_text ?? [],
          }
        : null,
      priceLevel: place.price_level ?? null,
      confidenceLevel: confidence,
      isFamilyFriendly: false, // conservative default
      hasOutdoorScreen: false,
      atmosScore: Math.round((place.rating ?? 3) * 12 + Math.random() * 10),
      photoUrl: photoUrl ?? null,
    };
  },
};

function detectVenueType(place: any): string {
  const types: string[] = place.types ?? [];
  const name: string = (place.name ?? '').toLowerCase();

  // Check name first for strong signals
  if (SPORTS_BAR_KEYWORDS.some((kw) => name.includes(kw))) return 'SPORTS_BAR';
  if (name.includes('hotel') || name.includes('inn')) return 'HOTEL_BAR';
  if (types.includes('bar') || types.includes('night_club')) return 'PUB';
  if (types.includes('restaurant')) return 'RESTAURANT';
  return 'PUB';
}

function detectConfidence(place: any, venueType: string): string {
  if (venueType === 'SPORTS_BAR') return 'LIKELY';
  if (venueType === 'PUB' && (place.rating ?? 0) >= 4.0) return 'LIKELY';
  return 'NEARBY_OPTION';
}

function extractCity(address: string): string {
  // "123 Main St, New York, NY 10001, USA" → "New York"
  const parts = address.split(',');
  return parts.length >= 2 ? parts[parts.length - 3]?.trim() ?? '' : '';
}
