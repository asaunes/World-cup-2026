import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  TextInput,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';

import { RootStackParamList, Team } from '../types';
import { colors, typography, spacing, radii } from '../theme';
import { matchesService } from '../services/matches';
import { useUserStore } from '../store';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function TeamsScreen() {
  const navigation = useNavigation<Nav>();
  const [search, setSearch] = useState('');
  const { favoriteTeamIds } = useUserStore();

  const { data: teams = [], isLoading } = useQuery({
    queryKey: ['teams'],
    queryFn: matchesService.getTeams,
  });

  const filtered = teams.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.code.toLowerCase().includes(search.toLowerCase()),
  );

  const favorites = filtered.filter((t) => favoriteTeamIds.includes(t.id));
  const others = filtered.filter((t) => !favoriteTeamIds.includes(t.id));

  const sections = [
    ...(favorites.length > 0 ? [{ key: 'favorites', label: 'My Teams', teams: favorites }] : []),
    { key: 'all', label: 'All 48 Teams', teams: others },
  ];

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.title}>Teams</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search teams…"
          placeholderTextColor={colors.textMuted}
          value={search}
          onChangeText={setSearch}
          autoCorrect={false}
        />
      </View>

      <FlatList
        data={sections.flatMap((s) => [
          { type: 'header' as const, label: s.label, key: `h-${s.key}` },
          ...s.teams.map((t) => ({ type: 'team' as const, team: t, key: t.id })),
        ])}
        keyExtractor={(item) => item.key}
        renderItem={({ item }) => {
          if (item.type === 'header') {
            return (
              <Text style={styles.sectionHeader}>{item.label}</Text>
            );
          }
          return (
            <TeamRow
              team={item.team}
              isFavorite={favoriteTeamIds.includes(item.team.id)}
              onPress={() => navigation.navigate('TeamDetail', { teamId: item.team.id })}
            />
          );
        }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

function TeamRow({
  team,
  isFavorite,
  onPress,
}: {
  team: Team;
  isFavorite: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.teamRow} onPress={onPress} activeOpacity={0.7}>
      <Image source={{ uri: team.flagUrl }} style={styles.flag} />
      <View style={styles.teamInfo}>
        <Text style={styles.teamName}>{team.name}</Text>
        <Text style={styles.teamMeta}>
          {team.code} · {team.confederation}
          {team.fifaRanking ? ` · #${team.fifaRanking}` : ''}
        </Text>
      </View>
      {isFavorite && <Text style={styles.favStar}>★</Text>}
      <Text style={styles.chevron}>›</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: 56,
    paddingBottom: spacing.lg,
    gap: spacing.md,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: { ...typography.h1, color: colors.text },
  searchInput: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    color: colors.text,
    ...typography.body,
    borderWidth: 1,
    borderColor: colors.border,
  },
  list: { paddingBottom: 32 },
  sectionHeader: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    fontWeight: '700',
  },
  teamRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  flag: { width: 44, height: 28, borderRadius: radii.sm },
  teamInfo: { flex: 1, gap: 2 },
  teamName: { ...typography.h4, color: colors.text },
  teamMeta: { ...typography.caption, color: colors.textMuted },
  favStar: { fontSize: 18, color: colors.gold },
  chevron: { fontSize: 20, color: colors.textMuted },
});
