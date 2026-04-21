import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import MapboxGL from '@rnmapbox/maps';

import { RootStackParamList } from '../types';
import { colors, typography, spacing, radii } from '../theme';
import { useLiveStore, useUserStore } from '../store';
import { venuesService } from '../services/venues';

type Nav = NativeStackNavigationProp<RootStackParamList>;

type MapLayer = 'stadiums' | 'bars' | 'fan_zones' | 'transport' | 'radar';

const LAYER_FILTERS: { key: MapLayer; label: string; emoji: string }[] = [
  { key: 'stadiums', label: 'Stadiums', emoji: '🏟️' },
  { key: 'bars', label: 'Sports Bars', emoji: '🍺' },
  { key: 'fan_zones', label: 'Fan Zones', emoji: '🎉' },
  { key: 'transport', label: 'Transport', emoji: '🚇' },
  { key: 'radar', label: 'Match Radar', emoji: '🔴' },
];

// World Cup 2026 stadiums
const STADIUMS = [
  { id: 's1', name: 'MetLife Stadium', city: 'New York / NJ', lat: 40.8135, lng: -74.0745, capacity: 82_500 },
  { id: 's2', name: 'SoFi Stadium', city: 'Los Angeles', lat: 33.9534, lng: -118.3392, capacity: 70_240 },
  { id: 's3', name: 'AT&T Stadium', city: 'Dallas', lat: 32.7480, lng: -97.0929, capacity: 80_000 },
  { id: 's4', name: 'Levi\'s Stadium', city: 'San Francisco', lat: 37.4033, lng: -121.9700, capacity: 68_500 },
  { id: 's5', name: 'Hard Rock Stadium', city: 'Miami', lat: 25.9580, lng: -80.2389, capacity: 65_326 },
  { id: 's6', name: 'Lumen Field', city: 'Seattle', lat: 47.5952, lng: -122.3316, capacity: 68_740 },
  { id: 's7', name: 'Gillette Stadium', city: 'Boston', lat: 42.0909, lng: -71.2643, capacity: 65_878 },
  { id: 's8', name: 'Arrowhead Stadium', city: 'Kansas City', lat: 39.0489, lng: -94.4839, capacity: 76_416 },
  { id: 's9', name: 'Mercedes-Benz Stadium', city: 'Atlanta', lat: 33.7553, lng: -84.4009, capacity: 71_000 },
  { id: 's10', name: 'NRG Stadium', city: 'Houston', lat: 29.6847, lng: -95.4107, capacity: 72_220 },
  { id: 's11', name: 'Lincoln Financial Field', city: 'Philadelphia', lat: 39.9008, lng: -75.1675, capacity: 69_796 },
  { id: 's12', name: 'BMO Field', city: 'Toronto', lat: 43.6333, lng: -79.4186, capacity: 45_000 },
  { id: 's13', name: 'BC Place', city: 'Vancouver', lat: 49.2767, lng: -123.1115, capacity: 54_500 },
  { id: 's14', name: 'Estadio Azteca', city: 'Mexico City', lat: 19.3029, lng: -99.1505, capacity: 87_523 },
  { id: 's15', name: 'Estadio Akron', city: 'Guadalajara', lat: 20.6820, lng: -103.4671, capacity: 49_850 },
  { id: 's16', name: 'Estadio BBVA', city: 'Monterrey', lat: 25.6690, lng: -100.2463, capacity: 53_460 },
];

export default function MapScreen() {
  const navigation = useNavigation<Nav>();
  const { location } = useUserStore();
  const { liveMatches } = useLiveStore();
  const [activeLayers, setActiveLayers] = useState<MapLayer[]>(['stadiums', 'bars']);

  const liveMatchId = liveMatches[0]?.id;

  const { data: radarData } = useQuery({
    queryKey: ['radar', liveMatchId],
    queryFn: () => venuesService.getRadarData(liveMatchId!),
    enabled: !!liveMatchId && activeLayers.includes('radar'),
    refetchInterval: 30_000,
  });

  const center = location ?? { latitude: 37.0902, longitude: -95.7129 }; // USA center

  function toggleLayer(layer: MapLayer) {
    setActiveLayers((prev) =>
      prev.includes(layer) ? prev.filter((l) => l !== layer) : [...prev, layer],
    );
  }

  const heatmapGeoJSON: GeoJSON.FeatureCollection = {
    type: 'FeatureCollection',
    features: (radarData?.hotspots ?? []).map((h) => ({
      type: 'Feature' as const,
      geometry: { type: 'Point' as const, coordinates: [h.longitude, h.latitude] },
      properties: { intensity: h.intensity },
    })),
  };

  return (
    <View style={styles.root}>
      {/* ── Map ── */}
      <MapboxGL.MapView
        style={styles.map}
        styleURL={MapboxGL.StyleURL.Dark}
        logoEnabled={false}
        attributionEnabled={false}
      >
        <MapboxGL.Camera
          zoomLevel={location ? 12 : 3.5}
          centerCoordinate={[center.longitude, center.latitude]}
          animationMode="flyTo"
          animationDuration={1200}
        />

        <MapboxGL.UserLocation visible />

        {/* Stadium markers */}
        {activeLayers.includes('stadiums') &&
          STADIUMS.map((s) => (
            <MapboxGL.MarkerView key={s.id} coordinate={[s.lng, s.lat]}>
              <TouchableOpacity
                style={styles.stadiumMarker}
                onPress={() => navigation.navigate('StadiumDetail', { stadiumId: s.id })}
              >
                <Text style={styles.markerEmoji}>🏟️</Text>
              </TouchableOpacity>
            </MapboxGL.MarkerView>
          ))}

        {/* Match Radar heatmap */}
        {activeLayers.includes('radar') && radarData && (
          <MapboxGL.ShapeSource id="map-radar" shape={heatmapGeoJSON}>
            <MapboxGL.HeatmapLayer
              id="map-radar-heat"
              sourceID="map-radar"
              style={{
                heatmapRadius: 50,
                heatmapOpacity: 0.7,
                heatmapColor: [
                  'interpolate', ['linear'], ['heatmap-density'],
                  0, 'rgba(0,0,0,0)',
                  0.4, 'rgba(0,200,83,0.5)',
                  0.8, 'rgba(239,68,68,0.9)',
                  1, 'rgba(239,68,68,1)',
                ],
              }}
            />
          </MapboxGL.ShapeSource>
        )}
      </MapboxGL.MapView>

      {/* ── Layer Controls ── */}
      <View style={styles.layerControls}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.layerScroll}
        >
          {LAYER_FILTERS.map((layer) => {
            const isActive = activeLayers.includes(layer.key);
            return (
              <TouchableOpacity
                key={layer.key}
                style={[styles.layerChip, isActive && styles.layerChipActive]}
                onPress={() => toggleLayer(layer.key)}
              >
                <Text style={styles.layerEmoji}>{layer.emoji}</Text>
                <Text style={[styles.layerLabel, isActive && styles.layerLabelActive]}>
                  {layer.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* ── Live Match Radar shortcut ── */}
      {liveMatches.length > 0 && activeLayers.includes('radar') && (
        <TouchableOpacity
          style={styles.radarShortcut}
          onPress={() => navigation.navigate('MatchRadar', { matchId: liveMatches[0].id })}
        >
          <Text style={styles.radarShortcutText}>
            🔴 {radarData?.totalCheckIns ?? 0} fans on Match Radar — Open →
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  map: { flex: 1 },

  layerControls: {
    position: 'absolute',
    top: 56,
    left: 0,
    right: 0,
  },
  layerScroll: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  layerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surface + 'EE',
    borderRadius: radii.full,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: colors.border,
  },
  layerChipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  layerEmoji: { fontSize: 14 },
  layerLabel: { ...typography.caption, color: colors.text, fontWeight: '600' },
  layerLabelActive: { color: '#000' },

  stadiumMarker: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.accent,
  },
  markerEmoji: { fontSize: 18 },

  radarShortcut: {
    position: 'absolute',
    bottom: 20,
    left: spacing.lg,
    right: spacing.lg,
    backgroundColor: colors.surface + 'EE',
    borderRadius: radii.full,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.live + '60',
  },
  radarShortcutText: { ...typography.caption, color: colors.live, fontWeight: '700' },
});
