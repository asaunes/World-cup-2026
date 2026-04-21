import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Linking,
  StyleSheet,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import MapboxGL from '@rnmapbox/maps';

import { RootStackParamList } from '../types';
import { colors, typography, spacing, radii, shadows } from '../theme';
import { matchesService } from '../services/matches';
import MatchCard from '../components/common/MatchCard';

type Props = NativeStackScreenProps<RootStackParamList, 'StadiumDetail'>;

export default function StadiumDetailScreen({ route, navigation }: Props) {
  const { stadiumId } = route.params;

  // Fetch from stadiums endpoint
  const { data: stadium } = useQuery({
    queryKey: ['stadium', stadiumId],
    queryFn: () =>
      fetch(`${process.env.EXPO_PUBLIC_API_URL}/stadiums/${stadiumId}`)
        .then((r) => r.json()),
  });

  const { data: hostedMatches = [] } = useQuery({
    queryKey: ['matches', 'stadium', stadiumId],
    queryFn: () =>
      matchesService.getAll({ stadiumId } as any).then((r) => r.matches),
    enabled: !!stadiumId,
  });

  React.useEffect(() => {
    if (stadium) navigation.setOptions({ title: stadium.name });
  }, [stadium, navigation]);

  if (!stadium) return null;

  function openDirections() {
    Linking.openURL(
      `https://maps.google.com/?daddr=${stadium.latitude},${stadium.longitude}`,
    );
  }

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Stadium Image ── */}
      {stadium.imageUrl ? (
        <Image source={{ uri: stadium.imageUrl }} style={styles.heroImage} />
      ) : (
        <View style={[styles.heroImage, styles.heroPlaceholder]}>
          <Text style={styles.heroPlaceholderText}>🏟️</Text>
        </View>
      )}

      {/* ── Info Card ── */}
      <View style={styles.infoCard}>
        <Text style={styles.stadiumName}>{stadium.name}</Text>
        <Text style={styles.stadiumLocation}>
          {stadium.city}, {stadium.country}
        </Text>
        <View style={styles.statsRow}>
          <StatItem icon="👥" label="Capacity" value={stadium.capacity.toLocaleString()} />
          {stadium.openedYear && (
            <StatItem icon="📅" label="Opened" value={String(stadium.openedYear)} />
          )}
          {stadium.surface && (
            <StatItem icon="🌿" label="Surface" value={stadium.surface} />
          )}
        </View>
        <TouchableOpacity style={styles.directionsBtn} onPress={openDirections}>
          <Text style={styles.directionsBtnText}>↗ Get Directions</Text>
        </TouchableOpacity>
      </View>

      {/* ── Mapbox Mini Map ── */}
      <View style={styles.mapCard}>
        <Text style={styles.mapCardTitle}>Location</Text>
        <MapboxGL.MapView
          style={styles.map}
          styleURL={MapboxGL.StyleURL.Dark}
          scrollEnabled={false}
          zoomEnabled={false}
          rotateEnabled={false}
          logoEnabled={false}
          compassEnabled={false}
          attributionEnabled={false}
        >
          <MapboxGL.Camera
            zoomLevel={14}
            centerCoordinate={[stadium.longitude, stadium.latitude]}
          />
          <MapboxGL.MarkerView coordinate={[stadium.longitude, stadium.latitude]}>
            <View style={styles.stadiumPin}>
              <Text style={styles.stadiumPinText}>🏟️</Text>
            </View>
          </MapboxGL.MarkerView>
        </MapboxGL.MapView>
      </View>

      {/* ── Hosted Matches ── */}
      {hostedMatches.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Matches at this Stadium</Text>
          {hostedMatches.map((m) => (
            <MatchCard
              key={m.id}
              match={m}
              compact
              onPress={() => navigation.navigate('MatchDetail', { matchId: m.id })}
            />
          ))}
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

function StatItem({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={styles.statItem}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingBottom: 32 },

  heroImage: { width: '100%', height: 220 },
  heroPlaceholder: {
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroPlaceholderText: { fontSize: 80 },

  infoCard: {
    backgroundColor: colors.surface,
    padding: spacing.xl,
    gap: spacing.md,
  },
  stadiumName: { ...typography.h1, color: colors.text },
  stadiumLocation: { ...typography.body, color: colors.textSecondary },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  statItem: {
    flex: 1,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radii.md,
    padding: spacing.md,
    alignItems: 'center',
    gap: spacing.xs,
  },
  statIcon: { fontSize: 20 },
  statValue: { ...typography.h3, color: colors.text },
  statLabel: { ...typography.caption, color: colors.textMuted },
  directionsBtn: {
    backgroundColor: colors.accent,
    borderRadius: radii.xl,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  directionsBtnText: { ...typography.h4, color: '#000', fontWeight: '800' },

  mapCard: {
    margin: spacing.lg,
    borderRadius: radii.lg,
    overflow: 'hidden',
    ...shadows.card,
    gap: 0,
  },
  mapCardTitle: {
    ...typography.h4,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    padding: spacing.md,
    backgroundColor: colors.surface,
  },
  map: { height: 200 },
  stadiumPin: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.accent,
  },
  stadiumPinText: { fontSize: 22 },

  section: { marginTop: spacing.md },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.sm,
  },
});
