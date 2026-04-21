import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';

import { RootStackParamList, GroupStanding, Match } from '../types';
import { colors, typography, spacing, radii, shadows } from '../theme';
import { matchesService } from '../services/matches';
import { useUserStore } from '../store';
import MatchCard from '../components/common/MatchCard';

type Props = NativeStackScreenProps<RootStackParamList, 'TeamDetail'>;

export default function TeamDetailScreen({ route, navigation }: Props) {
  const { teamId } = route.params;
  const { isFavoriteTeam, toggleFavoriteTeam } = useUserStore();
  const isFav = isFavoriteTeam(teamId);

  const { data: team } = useQuery({
    queryKey: ['team', teamId],
    queryFn: () => matchesService.getTeamById(teamId),
  });

  const { data: teamMatches = [] } = useQuery({
    queryKey: ['matches', 'team', teamId],
    queryFn: () =>
      matchesService.getAll({ teamId }).then((r) => r.matches),
  });

  const { data: pathToFinal = [] } = useQuery({
    queryKey: ['path-to-final', teamId],
    queryFn: () => matchesService.getPathToFinal(teamId),
  });

  const { data: standings = [] } = useQuery<GroupStanding[]>({
    queryKey: ['standings', team?.groupId],
    queryFn: () => matchesService.getGroupStandings(team!.groupId!),
    enabled: !!team?.groupId,
  });

  React.useEffect(() => {
    if (team) navigation.setOptions({ title: team.name });
  }, [team, navigation]);

  if (!team) return null;

  const playedMatches = teamMatches.filter((m) => m.status === 'FINISHED');
  const upcomingMatches = teamMatches.filter((m) => m.status === 'SCHEDULED');

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Hero ── */}
      <View style={styles.hero}>
        <Image source={{ uri: team.flagUrl }} style={styles.flag} />
        <View style={styles.heroInfo}>
          <Text style={styles.teamName}>{team.name}</Text>
          <Text style={styles.teamMeta}>
            {team.confederation} · FIFA #{team.fifaRanking ?? '—'}
          </Text>
          {team.coach && (
            <Text style={styles.teamCoach}>Coach: {team.coach}</Text>
          )}
        </View>
        <TouchableOpacity
          style={[styles.favBtn, isFav && styles.favBtnActive]}
          onPress={() => toggleFavoriteTeam(teamId)}
        >
          <Text style={styles.favBtnText}>{isFav ? '★' : '☆'}</Text>
        </TouchableOpacity>
      </View>

      {/* ── Group Standings ── */}
      {standings.length > 0 && (
        <SectionCard title="Group Standings">
          <View style={styles.standingsTable}>
            <StandingsHeader />
            {standings.map((s) => (
              <StandingsRow
                key={s.teamId}
                standing={s}
                isCurrentTeam={s.teamId === teamId}
              />
            ))}
          </View>
        </SectionCard>
      )}

      {/* ── Path to the Final ── */}
      {pathToFinal.length > 0 && (
        <SectionCard title="Path to the Final">
          <View style={styles.bracketPath}>
            {pathToFinal.map((match, idx) => (
              <React.Fragment key={match.id}>
                <View style={styles.bracketStep}>
                  <Text style={styles.bracketRound}>{match.round}</Text>
                  <View style={styles.bracketMatchup}>
                    <Text style={styles.bracketTeam}>
                      {match.homeTeam?.shortName ?? 'TBD'}
                    </Text>
                    <Text style={styles.bracketVs}>vs</Text>
                    <Text style={styles.bracketTeam}>
                      {match.awayTeam?.shortName ?? 'TBD'}
                    </Text>
                  </View>
                </View>
                {idx < pathToFinal.length - 1 && (
                  <View style={styles.bracketArrow}>
                    <Text style={styles.bracketArrowText}>↓</Text>
                  </View>
                )}
              </React.Fragment>
            ))}
          </View>
        </SectionCard>
      )}

      {/* ── Upcoming Matches ── */}
      {upcomingMatches.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Upcoming</Text>
          {upcomingMatches.map((m) => (
            <MatchCard
              key={m.id}
              match={m}
              compact
              onPress={() => navigation.navigate('MatchDetail', { matchId: m.id })}
            />
          ))}
        </View>
      )}

      {/* ── Results ── */}
      {playedMatches.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Results</Text>
          {playedMatches.map((m) => (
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

// ── Standings Table ────────────────────────────────────────────────────────

function StandingsHeader() {
  return (
    <View style={[styles.standingsRow, styles.standingsHeaderRow]}>
      <Text style={[styles.standingsCell, styles.standingsCellTeam, styles.standingsHeaderText]}>#</Text>
      <Text style={[styles.standingsCell, { flex: 3 }, styles.standingsHeaderText]}>Team</Text>
      <Text style={[styles.standingsCell, styles.standingsHeaderText]}>P</Text>
      <Text style={[styles.standingsCell, styles.standingsHeaderText]}>W</Text>
      <Text style={[styles.standingsCell, styles.standingsHeaderText]}>D</Text>
      <Text style={[styles.standingsCell, styles.standingsHeaderText]}>L</Text>
      <Text style={[styles.standingsCell, styles.standingsHeaderText]}>GD</Text>
      <Text style={[styles.standingsCell, styles.standingsHeaderText]}>Pts</Text>
    </View>
  );
}

function StandingsRow({ standing, isCurrentTeam }: { standing: GroupStanding; isCurrentTeam: boolean }) {
  return (
    <View style={[styles.standingsRow, isCurrentTeam && styles.standingsRowHighlight]}>
      <Text style={[styles.standingsCell, styles.standingsCellTeam, styles.standingsText]}>
        {standing.position}
      </Text>
      <View style={[styles.standingsCell, { flex: 3, flexDirection: 'row', alignItems: 'center', gap: spacing.sm }]}>
        <Image source={{ uri: standing.team.flagUrl }} style={styles.standingsFlag} />
        <Text style={[styles.standingsText, isCurrentTeam && styles.standingsTextHighlight]}>
          {standing.team.shortName}
        </Text>
      </View>
      <Text style={[styles.standingsCell, styles.standingsText]}>{standing.played}</Text>
      <Text style={[styles.standingsCell, styles.standingsText]}>{standing.won}</Text>
      <Text style={[styles.standingsCell, styles.standingsText]}>{standing.drawn}</Text>
      <Text style={[styles.standingsCell, styles.standingsText]}>{standing.lost}</Text>
      <Text style={[styles.standingsCell, styles.standingsText]}>
        {standing.goalDiff > 0 ? `+${standing.goalDiff}` : standing.goalDiff}
      </Text>
      <Text style={[styles.standingsCell, styles.standingsText, styles.standingsPts]}>
        {standing.points}
      </Text>
    </View>
  );
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionCardTitle}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingBottom: 32 },

  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.lg,
    backgroundColor: colors.surface,
    marginBottom: spacing.lg,
  },
  flag: { width: 80, height: 52, borderRadius: radii.sm },
  heroInfo: { flex: 1, gap: spacing.xs },
  teamName: { ...typography.h1, color: colors.text },
  teamMeta: { ...typography.body, color: colors.textSecondary },
  teamCoach: { ...typography.bodySmall, color: colors.textMuted },
  favBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceElevated,
    justifyContent: 'center',
    alignItems: 'center',
  },
  favBtnActive: { backgroundColor: colors.gold + '30' },
  favBtnText: { fontSize: 22, color: colors.gold },

  sectionCard: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadows.card,
  },
  sectionCardTitle: { ...typography.h4, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 1 },

  section: { marginBottom: spacing.lg },
  sectionTitle: { ...typography.h3, color: colors.text, paddingHorizontal: spacing.xl, marginBottom: spacing.sm },

  standingsTable: { gap: 2 },
  standingsHeaderRow: { paddingBottom: spacing.sm },
  standingsRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm },
  standingsRowHighlight: { backgroundColor: colors.accentDim, borderRadius: radii.sm, paddingHorizontal: spacing.xs },
  standingsCell: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  standingsCellTeam: { flex: 0, width: 20 },
  standingsHeaderText: { ...typography.caption, color: colors.textMuted, textAlign: 'center' },
  standingsText: { ...typography.bodySmall, color: colors.text, textAlign: 'center' },
  standingsTextHighlight: { color: colors.accent, fontWeight: '700' },
  standingsPts: { fontWeight: '800', color: colors.accent },
  standingsFlag: { width: 22, height: 14, borderRadius: 2 },

  bracketPath: { gap: 0, alignItems: 'center' },
  bracketStep: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: radii.md,
    padding: spacing.md,
    alignItems: 'center',
    gap: spacing.xs,
    width: '100%',
  },
  bracketRound: { ...typography.caption, color: colors.accent, textTransform: 'uppercase', letterSpacing: 1 },
  bracketMatchup: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  bracketTeam: { ...typography.h4, color: colors.text },
  bracketVs: { ...typography.caption, color: colors.textMuted },
  bracketArrow: { paddingVertical: spacing.xs },
  bracketArrowText: { fontSize: 18, color: colors.textMuted },
});
