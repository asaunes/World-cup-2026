import React, { useState } from 'react';
import {
  View,
  Text,
  SectionList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';

import { RootStackParamList, Match } from '../types';
import { colors, typography, spacing, radii } from '../theme';
import { matchesService } from '../services/matches';
import MatchCard from '../components/common/MatchCard';
import { formatMatchDate } from '../utils/time';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const ROUNDS = ['All', 'Group Stage', 'Round of 32', 'Round of 16', 'QF', 'SF', 'Final'];

export default function MatchesScreen() {
  const navigation = useNavigation<Nav>();
  const [selectedRound, setSelectedRound] = useState('All');

  const { data, isLoading } = useQuery({
    queryKey: ['matches', 'all', selectedRound],
    queryFn: () =>
      matchesService.getAll(selectedRound !== 'All' ? { round: selectedRound } : {}),
  });

  // Group by date
  const sections = React.useMemo(() => {
    if (!data?.matches) return [];
    const grouped: Record<string, Match[]> = {};
    for (const m of data.matches) {
      const key = m.kickoffUtc.split('T')[0];
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(m);
    }
    return Object.entries(grouped)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, matches]) => ({
        title: formatMatchDate(`${date}T12:00:00Z`),
        data: matches,
      }));
  }, [data]);

  return (
    <View style={styles.root}>
      {/* Round Filter Chips */}
      <View style={styles.filterWrap}>
        <SectionList
          data={[]}
          sections={[]}
          renderItem={() => null}
          ListHeaderComponent={null}
          horizontal={true as any}
        />
        <View style={styles.filterRow}>
          {ROUNDS.map((round) => (
            <TouchableOpacity
              key={round}
              style={[styles.chip, selectedRound === round && styles.chipActive]}
              onPress={() => setSelectedRound(round)}
            >
              <Text
                style={[styles.chipText, selectedRound === round && styles.chipTextActive]}
              >
                {round}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Match List */}
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MatchCard
            match={item}
            onPress={() => navigation.navigate('MatchDetail', { matchId: item.id })}
          />
        )}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionHeaderText}>{section.title}</Text>
          </View>
        )}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        stickySectionHeadersEnabled={true}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  filterWrap: {
    paddingTop: spacing.lg,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  chipText: { ...typography.caption, color: colors.textSecondary, fontWeight: '600' },
  chipTextActive: { color: '#000' },
  list: { paddingBottom: 32 },
  sectionHeader: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
  },
  sectionHeaderText: { ...typography.caption, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1, fontWeight: '700' },
});
