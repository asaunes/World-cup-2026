import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useQuery, useMutation } from '@tanstack/react-query';
import MapboxGL from '@rnmapbox/maps';

import { RootStackParamList, AtmosphereLevel } from '../types';
import { colors, typography, spacing, radii, shadows } from '../theme';
import { venuesService } from '../services/venues';
import { locationService } from '../services/location';
import { useUserStore } from '../store';
import AtmosphereBadge from '../components/venues/AtmosphereBadge';

type Props = NativeStackScreenProps<RootStackParamList, 'MatchRadar'>;

// Unique session ID for anonymous check-ins
const SESSION_ID = Math.random().toString(36).slice(2);

export default function MatchRadarScreen({ route }: Props) {
  const { matchId } = route.params;
  const { location } = useUserStore();
  const [hasCheckedIn, setHasCheckedIn] = useState(false);

  const center = location ?? { latitude: 40.7128, longitude: -74.006 };

  const { data: radarData, isLoading } = useQuery({
    queryKey: ['radar', matchId],
    queryFn: () => venuesService.getRadarData(matchId),
    refetchInterval: 30_000,
  });

  const checkInMutation = useMutation({
    mutationFn: () =>
      venuesService.checkIn('', matchId, SESSION_ID), // venueId empty = area check-in
    onSuccess: () => setHasCheckedIn(true),
    onError: () => Alert.alert('Check-in failed', 'Please try again.'),
  });

  const hotspots = radarData?.hotspots ?? [];
  const totalCheckIns = radarData?.totalCheckIns ?? 0;

  // Build GeoJSON for heatmap layer
  const heatmapGeoJSON: GeoJSON.FeatureCollection = {
    type: 'FeatureCollection',
    features: hotspots.map((h) => ({
      type: 'Feature' as const,
      geometry: { type: 'Point' as const, coordinates: [h.longitude, h.latitude] },
      properties: { intensity: h.intensity, checkIns: h.checkIns },
    })),
  };

  return (
    <View style={styles.root}>
      {/* ── Map ── */}
      <MapboxGL.MapView
        style={styles.map}
        styleURL={MapboxGL.StyleURL.Dark}
        compassEnabled={false}
        logoEnabled={false}
        attributionEnabled={false}
      >
        <MapboxGL.Camera
          zoomLevel={12}
          centerCoordinate={[center.longitude, center.latitude]}
          animationMode="flyTo"
          animationDuration={1000}
        />

        <MapboxGL.UserLocation visible />

        {/* Heatmap layer */}
        <MapboxGL.ShapeSource id="radar-source" shape={heatmapGeoJSON}>
          <MapboxGL.HeatmapLayer
            id="radar-heatmap"
            sourceID="radar-source"
            style={{
              heatmapRadius: 40,
              heatmapIntensity: ['interpolate', ['linear'], ['zoom'], 10, 1, 15, 3],
              heatmapColor: [
                'interpolate',
                ['linear'],
                ['heatmap-density'],
                0, 'rgba(0,0,0,0)',
                0.2, 'rgba(0,200,83,0.3)',
                0.5, 'rgba(255,165,0,0.7)',
                0.8, 'rgba(239,68,68,0.9)',
                1, 'rgba(239,68,68,1)',
              ],
              heatmapOpacity: 0.85,
            }}
          />
        </MapboxGL.ShapeSource>

        {/* Venue hotspot markers */}
        {hotspots
          .filter((h) => h.venueName)
          .map((h, i) => (
            <MapboxGL.MarkerView
              key={i}
              coordinate={[h.longitude, h.latitude]}
            >
              <View style={[styles.hotspotPin, atmosphereStyle(h.atmosphere as AtmosphereLevel)]}>
                <Text style={styles.hotspotPinText}>🔥</Text>
                <Text style={styles.hotspotCount}>{h.checkIns}</Text>
              </View>
            </MapboxGL.MarkerView>
          ))}
      </MapboxGL.MapView>

      {/* ── Stats Overlay (top) ── */}
      <View style={styles.statsOverlay}>
        <View style={styles.statsCard}>
          <Text style={styles.statsTotal}>{totalCheckIns.toLocaleString()}</Text>
          <Text style={styles.statsLabel}>fans watching nearby</Text>
        </View>
        <View style={styles.legendRow}>
          <LegendDot color={colors.accent} label="Calm" />
          <LegendDot color={colors.lively} label="Lively" />
          <LegendDot color={colors.packed} label="Packed" />
        </View>
      </View>

      {/* ── Top Hotspots list ── */}
      {hotspots.length > 0 && (
        <View style={styles.hotspotList}>
          <Text style={styles.hotspotListTitle}>Top Spots Right Now</Text>
          {hotspots
            .filter((h) => h.venueName)
            .slice(0, 3)
            .map((h, i) => (
              <View key={i} style={styles.hotspotRow}>
                <Text style={styles.hotspotRank}>#{i + 1}</Text>
                <Text style={styles.hotspotName}>{h.venueName}</Text>
                <AtmosphereBadge level={h.atmosphere as AtmosphereLevel} checkIns={h.checkIns} />
              </View>
            ))}
        </View>
      )}

      {/* ── Check-in Button ── */}
      <View style={styles.checkInBar}>
        {hasCheckedIn ? (
          <View style={styles.checkedInBadge}>
            <Text style={styles.checkedInText}>✓ You're on the radar!</Text>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.checkInBtn}
            onPress={() => checkInMutation.mutate()}
            disabled={checkInMutation.isPending}
          >
            <Text style={styles.checkInBtnText}>
              {checkInMutation.isPending ? 'Checking in…' : '📍 Add me to Match Radar'}
            </Text>
          </TouchableOpacity>
        )}
        <Text style={styles.checkInDisclaimer}>Anonymous · Expires in 3 hours</Text>
      </View>
    </View>
  );
}

function atmosphereStyle(level: AtmosphereLevel) {
  const styles: Record<AtmosphereLevel, object> = {
    PACKED: { backgroundColor: colors.packed },
    LIVELY: { backgroundColor: colors.lively },
    CALM: { backgroundColor: colors.calm },
  };
  return styles[level] ?? {};
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} />
      <Text style={{ ...typography.caption, color: colors.textSecondary }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  map: { flex: 1 },

  statsOverlay: {
    position: 'absolute',
    top: spacing.xl,
    left: spacing.lg,
    right: spacing.lg,
    gap: spacing.sm,
  },
  statsCard: {
    backgroundColor: colors.surface + 'EE',
    borderRadius: radii.xl,
    padding: spacing.lg,
    alignItems: 'center',
    ...shadows.elevated,
  },
  statsTotal: { ...typography.h1, color: colors.live, textAlign: 'center' },
  statsLabel: { ...typography.bodySmall, color: colors.textSecondary },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.lg,
    backgroundColor: colors.surface + 'CC',
    borderRadius: radii.full,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    alignSelf: 'center',
  },

  hotspotList: {
    position: 'absolute',
    top: 180,
    right: spacing.lg,
    backgroundColor: colors.surface + 'EE',
    borderRadius: radii.lg,
    padding: spacing.md,
    gap: spacing.sm,
    maxWidth: 220,
    ...shadows.card,
  },
  hotspotListTitle: { ...typography.caption, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1 },
  hotspotRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  hotspotRank: { ...typography.caption, color: colors.textMuted, width: 20 },
  hotspotName: { ...typography.caption, color: colors.text, flex: 1 },

  hotspotPin: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderRadius: radii.full,
    paddingHorizontal: 8,
    paddingVertical: 4,
    ...shadows.card,
  },
  hotspotPinText: { fontSize: 14 },
  hotspotCount: { ...typography.caption, color: '#fff', fontWeight: '800' },

  checkInBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    padding: spacing.xl,
    gap: spacing.sm,
    alignItems: 'center',
    ...shadows.elevated,
  },
  checkInBtn: {
    backgroundColor: colors.live,
    borderRadius: radii.xl,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xxxl,
    ...shadows.card,
  },
  checkInBtnText: { ...typography.h4, color: '#fff', fontWeight: '800' },
  checkedInBadge: {
    backgroundColor: colors.confirmedBg,
    borderRadius: radii.full,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  checkedInText: { ...typography.h4, color: colors.confirmed },
  checkInDisclaimer: { ...typography.caption, color: colors.textMuted },
});
