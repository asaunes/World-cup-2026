import React, { useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';

import { RootStackParamList } from '../types';
import { colors, typography, spacing } from '../theme';
import { matchesService } from '../services/matches';
import { useLiveStore } from '../store';
import MatchCard from '../components/common/MatchCard';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function LiveScreen() {
  const navigation = useNavigation<Nav>();
  const { liveMatches, setLiveMatches } = useLiveStore();

  const { data, isLoading } = useQuery({
    queryKey: ['matches', 'live'],
    queryFn: matchesService.getLive,
    refetchInterval: 15_000,
  });

  useEffect(() => {
    if (data) setLiveMatches(data);
  }, [data, setLiveMatches]);

  if (isLoading) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>Loading live matches…</Text>
      </View>
    );
  }

  if (liveMatches.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyIcon}>⚽</Text>
        <Text style={styles.emptyTitle}>No Live Matches</Text>
        <Text style={styles.emptySub}>
          Check the Matches tab for the next kickoff time.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Live</Text>
        <Text style={styles.headerSub}>
          {liveMatches.length} match{liveMatches.length !== 1 ? 'es' : ''} in progress
        </Text>
      </View>
      <FlatList
        data={liveMatches}
        keyExtractor={(m) => m.id}
        renderItem={({ item }) => (
          <MatchCard
            match={item}
            onPress={() => navigation.navigate('MatchDetail', { matchId: item.id })}
          />
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: 56,
    paddingBottom: spacing.lg,
    gap: spacing.xs,
  },
  headerTitle: { ...typography.h1, color: colors.text },
  headerSub: { ...typography.body, color: colors.textSecondary },
  list: { paddingBottom: 32 },
  center: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.xxxl,
  },
  emptyIcon: { fontSize: 60 },
  emptyTitle: { ...typography.h2, color: colors.text, textAlign: 'center' },
  emptySub: { ...typography.body, color: colors.textMuted, textAlign: 'center' },
  loadingText: { ...typography.body, color: colors.textMuted },
});
