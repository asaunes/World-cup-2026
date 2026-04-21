import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import MapboxGL from '@rnmapbox/maps';

import { RootStackParamList, Venue, VenueType, SortOption } from '../types';
import { colors, typography, spacing, radii, shadows } from '../theme';
import { venuesService } from '../services/venues';
import { locationService } from '../services/location';
import { useUserStore } from '../store';
import VenueCard from '../components/venues/VenueCard';

type Props = NativeStackScreenProps<RootStackParamList, 'WhereToWatch'>;

const SORT_OPTIONS: { key: SortOption; label: string }[] = [
  { key: 'closest', label: '📍 Closest' },
  { key: 'highest_rated', label: '⭐ Top Rated' },
  { key: 'open_now', label: '🟢 Open Now' },
  { key: 'best_atmosphere', label: '🔥 Atmosphere' },
];

const VENUE_TYPE_FILTERS: { key: VenueType; label: string }[] = [
  { key: 'SPORTS_BAR', label: '🍺 Sports Bar' },
  { key: 'PUB', label: '🍻 Pub' },
  { key: 'RESTAURANT', label: '🍽️ Restaurant' },
  { key: 'FAN_ZONE', label: '🏟️ Fan Zone' },
  { key: 'OFFICIAL_SCREENING', label: '📺 Official' },
];

type ViewMode = 'list' | 'map';

export default function WhereToWatchScreen({ route, navigation }: Props) {
  const { matchId, matchTitle } = route.params;
  const { location } = useUserStore();

  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [sortBy, setSortBy] = useState<SortOption>('closest');
  const [selectedTypes, setSelectedTypes] = useState<VenueType[]>([]);
  const [familyFriendly, setFamilyFriendly] = useState(false);
  const [walkingOnly, setWalkingOnly] = useState(false);
  const [selectedVenueId, setSelectedVenueId] = useState<string | null>(null);

  // Use stored location or fall back to New York (FIFA host city default)
  const queryLocation = location ?? { latitude: 40.7128, longitude: -74.0060 };

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['venues', matchId, queryLocation.latitude, queryLocation.longitude, sortBy, selectedTypes, familyFriendly, walkingOnly],
    queryFn: () =>
      venuesService.getNearby({
        matchId,
        latitude: queryLocation.latitude,
        longitude: queryLocation.longitude,
        radiusKm: walkingOnly ? 1 : 10,
        sort: sortBy,
        filters: {
          types: selectedTypes,
          familyFriendly,
          walkingDistance: walkingOnly,
          openNow: sortBy === 'open_now',
        },
      }),
    enabled: true,
  });

  const venues = data?.venues ?? [];

  function toggleType(type: VenueType) {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type],
    );
  }

  async function refreshLocation() {
    const loc = await locationService.getCurrent();
    if (loc) {
      useUserStore.getState().setLocation(loc);
    } else {
      Alert.alert('Location unavailable', 'Please enable location access in Settings.');
    }
  }

  return (
    <View style={styles.root}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <Text style={styles.matchTitle} numberOfLines={1}>
          {matchTitle}
        </Text>
        <Text style={styles.subtitle}>
          {venues.length > 0 ? `${venues.length} venues found` : 'Finding nearby venues…'}
        </Text>
      </View>

      {/* ── View Mode Toggle ── */}
      <View style={styles.viewToggle}>
        <TouchableOpacity
          style={[styles.viewBtn, viewMode === 'list' && styles.viewBtnActive]}
          onPress={() => setViewMode('list')}
        >
          <Text style={[styles.viewBtnText, viewMode === 'list' && styles.viewBtnTextActive]}>
            List
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.viewBtn, viewMode === 'map' && styles.viewBtnActive]}
          onPress={() => setViewMode('map')}
        >
          <Text style={[styles.viewBtnText, viewMode === 'map' && styles.viewBtnTextActive]}>
            Map
          </Text>
        </TouchableOpacity>
      </View>

      {/* ── Sort Bar ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.sortBar}
      >
        {SORT_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.key}
            style={[styles.sortChip, sortBy === opt.key && styles.sortChipActive]}
            onPress={() => setSortBy(opt.key)}
          >
            <Text
              style={[styles.sortChipText, sortBy === opt.key && styles.sortChipTextActive]}
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* ── Venue Type Filters ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterBar}
      >
        {VENUE_TYPE_FILTERS.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterChip, selectedTypes.includes(f.key) && styles.filterChipActive]}
            onPress={() => toggleType(f.key)}
          >
            <Text
              style={[
                styles.filterChipText,
                selectedTypes.includes(f.key) && styles.filterChipTextActive,
              ]}
            >
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          style={[styles.filterChip, familyFriendly && styles.filterChipActive]}
          onPress={() => setFamilyFriendly((v) => !v)}
        >
          <Text style={[styles.filterChipText, familyFriendly && styles.filterChipTextActive]}>
            👨‍👩‍👧 Family
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterChip, walkingOnly && styles.filterChipActive]}
          onPress={() => setWalkingOnly((v) => !v)}
        >
          <Text style={[styles.filterChipText, walkingOnly && styles.filterChipTextActive]}>
            🚶 Walking
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* ── Content ── */}
      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={styles.loadingText}>Finding the best spots…</Text>
        </View>
      ) : isError ? (
        <View style={styles.center}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorText}>Couldn't load venues</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => refetch()}>
            <Text style={styles.retryBtnText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : viewMode === 'list' ? (
        <VenueList
          venues={venues}
          matchId={matchId}
          selectedVenueId={selectedVenueId}
          onSelectVenue={setSelectedVenueId}
        />
      ) : (
        <VenueMap
          venues={venues}
          userLocation={queryLocation}
          selectedVenueId={selectedVenueId}
          onSelectVenue={setSelectedVenueId}
        />
      )}

      {/* ── Location Info ── */}
      <View style={styles.locationBar}>
        <Text style={styles.locationText}>
          📍 {location?.city ?? 'Unknown location'}
        </Text>
        <TouchableOpacity onPress={refreshLocation}>
          <Text style={styles.locationUpdate}>Update location</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ── Venue List ─────────────────────────────────────────────────────────────

function VenueList({
  venues,
  matchId,
  selectedVenueId,
  onSelectVenue,
}: {
  venues: Venue[];
  matchId: string;
  selectedVenueId: string | null;
  onSelectVenue: (id: string) => void;
}) {
  if (venues.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyIcon}>🔍</Text>
        <Text style={styles.emptyTitle}>No venues found nearby</Text>
        <Text style={styles.emptySub}>Try expanding your search radius or clearing filters.</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={venues}
      keyExtractor={(v) => v.id}
      renderItem={({ item }) => (
        <VenueCard
          venue={item}
          showAtmosphere
          onPress={() => onSelectVenue(item.id)}
        />
      )}
      contentContainerStyle={styles.venueList}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={
        <ConfidenceExplainer />
      }
    />
  );
}

// ── Confidence Explainer ───────────────────────────────────────────────────

function ConfidenceExplainer() {
  return (
    <View style={styles.explainer}>
      <Text style={styles.explainerTitle}>Confidence levels</Text>
      <View style={styles.explainerRow}>
        <Text style={[styles.explainerLabel, { color: colors.confirmed }]}>✓ Confirmed</Text>
        <Text style={styles.explainerDesc}>— venue has confirmed they will show this match</Text>
      </View>
      <View style={styles.explainerRow}>
        <Text style={[styles.explainerLabel, { color: colors.likely }]}>~ Likely</Text>
        <Text style={styles.explainerDesc}>— sports bar or pub that typically shows major matches</Text>
      </View>
      <View style={styles.explainerRow}>
        <Text style={[styles.explainerLabel, { color: colors.nearbyOption }]}>◦ Nearby Option</Text>
        <Text style={styles.explainerDesc}>— general venue that may show it</Text>
      </View>
    </View>
  );
}

// ── Venue Map ──────────────────────────────────────────────────────────────

function VenueMap({
  venues,
  userLocation,
  selectedVenueId,
  onSelectVenue,
}: {
  venues: Venue[];
  userLocation: { latitude: number; longitude: number };
  selectedVenueId: string | null;
  onSelectVenue: (id: string) => void;
}) {
  const selectedVenue = venues.find((v) => v.id === selectedVenueId);

  return (
    <View style={styles.mapContainer}>
      <MapboxGL.MapView
        style={styles.map}
        styleURL={MapboxGL.StyleURL.Dark}
        compassEnabled={false}
        logoEnabled={false}
      >
        <MapboxGL.Camera
          zoomLevel={13}
          centerCoordinate={[userLocation.longitude, userLocation.latitude]}
          animationMode="flyTo"
          animationDuration={800}
        />

        {/* User location */}
        <MapboxGL.UserLocation visible />

        {/* Venue markers */}
        {venues.map((venue) => (
          <MapboxGL.MarkerView
            key={venue.id}
            coordinate={[venue.longitude, venue.latitude]}
          >
            <TouchableOpacity
              style={[
                styles.markerPin,
                venue.confidenceLevel === 'CONFIRMED' && styles.markerPinConfirmed,
                venue.confidenceLevel === 'LIKELY' && styles.markerPinLikely,
                selectedVenueId === venue.id && styles.markerPinSelected,
              ]}
              onPress={() => onSelectVenue(venue.id)}
            >
              <Text style={styles.markerText}>{venueTypeEmoji(venue.venueType)}</Text>
            </TouchableOpacity>
          </MapboxGL.MarkerView>
        ))}
      </MapboxGL.MapView>

      {/* Selected venue card overlay */}
      {selectedVenue && (
        <View style={styles.mapVenueOverlay}>
          <VenueCard venue={selectedVenue} showAtmosphere />
        </View>
      )}
    </View>
  );
}

function venueTypeEmoji(type: VenueType): string {
  const map: Record<VenueType, string> = {
    SPORTS_BAR: '🍺',
    PUB: '🍻',
    RESTAURANT: '🍽️',
    FAN_ZONE: '🏟️',
    HOTEL_BAR: '🏨',
    OFFICIAL_SCREENING: '📺',
  };
  return map[type] ?? '📍';
}

// ── Styles ─────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },

  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    gap: spacing.xs,
  },
  matchTitle: { ...typography.h2, color: colors.text },
  subtitle: { ...typography.bodySmall, color: colors.textSecondary },

  viewToggle: {
    flexDirection: 'row',
    marginHorizontal: spacing.xl,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    padding: 3,
  },
  viewBtn: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: radii.sm,
  },
  viewBtnActive: { backgroundColor: colors.accent },
  viewBtnText: { ...typography.caption, color: colors.textMuted, fontWeight: '700' },
  viewBtnTextActive: { color: '#000' },

  sortBar: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  sortChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  sortChipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  sortChipText: { ...typography.caption, color: colors.textSecondary, fontWeight: '600' },
  sortChipTextActive: { color: '#000' },

  filterBar: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  filterChipActive: { backgroundColor: colors.surfaceElevated, borderColor: colors.accent },
  filterChipText: { ...typography.caption, color: colors.textSecondary },
  filterChipTextActive: { color: colors.accent },

  venueList: { paddingBottom: 100 },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.xxxl,
  },
  loadingText: { ...typography.body, color: colors.textSecondary },
  errorIcon: { fontSize: 40 },
  errorText: { ...typography.h3, color: colors.text },
  retryBtn: {
    backgroundColor: colors.accent,
    borderRadius: radii.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  retryBtnText: { ...typography.h4, color: '#000' },
  emptyIcon: { fontSize: 48 },
  emptyTitle: { ...typography.h3, color: colors.text, textAlign: 'center' },
  emptySub: { ...typography.body, color: colors.textMuted, textAlign: 'center' },

  // Explainer
  explainer: {
    backgroundColor: colors.surfaceElevated,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    marginTop: spacing.sm,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  explainerTitle: { ...typography.caption, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: spacing.xs },
  explainerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flexWrap: 'wrap' },
  explainerLabel: { ...typography.caption, fontWeight: '700' },
  explainerDesc: { ...typography.caption, color: colors.textMuted, flex: 1 },

  // Map
  mapContainer: { flex: 1 },
  map: { flex: 1 },
  markerPin: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.nearbyOption,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.background,
    ...shadows.card,
  },
  markerPinConfirmed: { backgroundColor: colors.confirmed },
  markerPinLikely: { backgroundColor: colors.likely },
  markerPinSelected: { width: 44, height: 44, borderRadius: 22, borderColor: colors.accent, borderWidth: 3 },
  markerText: { fontSize: 18 },
  mapVenueOverlay: {
    position: 'absolute',
    bottom: 80,
    left: 0,
    right: 0,
  },

  // Location bar
  locationBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  locationText: { ...typography.caption, color: colors.textSecondary },
  locationUpdate: { ...typography.caption, color: colors.accent, fontWeight: '700' },
});
