import React, { useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  Linking,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';

import { RootStackParamList, MatchEvent, Broadcast } from '../types';
import { colors, typography, spacing, radii, shadows } from '../theme';
import { matchesService } from '../services/matches';
import { oddsService } from '../services/odds';
import OddsDisplay from '../components/common/OddsDisplay';
import LiveBadge from '../components/common/LiveBadge';
import { formatFullDateTime } from '../utils/time';

type Props = NativeStackScreenProps<RootStackParamList, 'MatchDetail'>;

export default function MatchDetailScreen({ route, navigation }: Props) {
  const { matchId } = route.params;

  const { data: match, isLoading } = useQuery({
    queryKey: ['match', matchId],
    queryFn: () => matchesService.getById(matchId),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === 'LIVE' || status === 'EXTRA_TIME' ? 15_000 : false;
    },
  });

  const { data: odds } = useQuery({
    queryKey: ['odds', matchId],
    queryFn: () => oddsService.getBestOdds(matchId),
    refetchInterval: 60_000,
    enabled: match?.status !== 'FINISHED',
  });

  useEffect(() => {
    if (match) {
      const home = match.homeTeam?.shortName ?? 'TBD';
      const away = match.awayTeam?.shortName ?? 'TBD';
      navigation.setOptions({ title: `${home} vs ${away}` });
    }
  }, [match, navigation]);

  if (isLoading || !match) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>Loading match…</Text>
      </View>
    );
  }

  const isLive =
    match.status === 'LIVE' ||
    match.status === 'HALF_TIME' ||
    match.status === 'EXTRA_TIME' ||
    match.status === 'PENALTY_SHOOTOUT';

  const goals = (match.events ?? []).filter((e) => e.type === 'GOAL');
  const homeGoals = goals.filter((e) => e.teamId === match.homeTeam?.id);
  const awayGoals = goals.filter((e) => e.teamId === match.awayTeam?.id);

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Hero Score Card ── */}
      <View style={styles.heroCard}>
        {/* Status / Round */}
        <View style={styles.heroMeta}>
          <Text style={styles.heroRound}>{match.round}</Text>
          {isLive ? (
            <LiveBadge minute={match.minute} status={match.status} />
          ) : (
            <Text style={styles.heroDate}>{formatFullDateTime(match.kickoffUtc)}</Text>
          )}
        </View>

        {/* Teams + Score */}
        <View style={styles.scoreRow}>
          <TeamColumn team={match.homeTeam} goals={homeGoals} align="left" />

          <View style={styles.scoreCenter}>
            {match.homeScore !== undefined ? (
              <>
                <Text style={[styles.scoreBig, isLive && styles.scoreLive]}>
                  {match.homeScore}–{match.awayScore}
                </Text>
                {match.homePenScore !== undefined && (
                  <Text style={styles.penScore}>
                    ({match.homePenScore}–{match.awayPenScore} pens)
                  </Text>
                )}
              </>
            ) : (
              <Text style={styles.vs}>VS</Text>
            )}
          </View>

          <TeamColumn team={match.awayTeam} goals={awayGoals} align="right" />
        </View>

        {/* Stadium */}
        {match.stadium && (
          <View style={styles.stadiumRow}>
            <Text style={styles.stadiumIcon}>🏟️</Text>
            <Text style={styles.stadiumName}>
              {match.stadium.name} · {match.stadium.city}
            </Text>
          </View>
        )}
      </View>

      {/* ── WHERE TO WATCH ── */}
      <TouchableOpacity
        style={styles.watchBtn}
        onPress={() =>
          navigation.navigate('WhereToWatch', {
            matchId: match.id,
            matchTitle: `${match.homeTeam?.shortName ?? 'TBD'} vs ${match.awayTeam?.shortName ?? 'TBD'}`,
          })
        }
        activeOpacity={0.85}
      >
        <View style={styles.watchBtnLeft}>
          <Text style={styles.watchBtnIcon}>📍</Text>
          <View>
            <Text style={styles.watchBtnTitle}>Where to Watch</Text>
            <Text style={styles.watchBtnSub}>Find nearby bars, pubs & fan zones</Text>
          </View>
        </View>
        <Text style={styles.watchBtnArrow}>→</Text>
      </TouchableOpacity>

      {/* ── LIVE ODDS ── */}
      {odds && (
        <SectionCard title="Live Odds">
          <OddsDisplay
            odds={odds}
            homeTeam={match.homeTeam}
            awayTeam={match.awayTeam}
          />
        </SectionCard>
      )}

      {/* ── MATCH TIMELINE ── */}
      {match.events && match.events.length > 0 && (
        <SectionCard title="Match Timeline">
          <Timeline events={match.events} homeTeamId={match.homeTeam?.id} />
        </SectionCard>
      )}

      {/* ── TV / STREAMING ── */}
      {match.broadcasts && match.broadcasts.length > 0 && (
        <SectionCard title="TV & Streaming">
          <BroadcastList broadcasts={match.broadcasts} />
        </SectionCard>
      )}

      {/* ── MATCH RADAR ── */}
      <TouchableOpacity
        style={styles.radarBtn}
        onPress={() => navigation.navigate('MatchRadar', { matchId: match.id })}
        activeOpacity={0.85}
      >
        <Text style={styles.radarBtnIcon}>🔴</Text>
        <View>
          <Text style={styles.radarBtnTitle}>Match Radar</Text>
          <Text style={styles.radarBtnSub}>See where fans are watching live</Text>
        </View>
        <Text style={styles.radarBtnArrow}>→</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

// ── Team Column ────────────────────────────────────────────────────────────

function TeamColumn({
  team,
  goals,
  align,
}: {
  team: Parameters<typeof MatchDetailScreen>[0]['route']['params'] extends { matchId: string } ? any : any;
  goals: MatchEvent[];
  align: 'left' | 'right';
}) {
  return (
    <View style={[styles.teamCol, align === 'right' && styles.teamColRight]}>
      {team?.flagUrl ? (
        <Image source={{ uri: team.flagUrl }} style={styles.teamFlag} />
      ) : (
        <View style={[styles.teamFlag, styles.flagPlaceholder]} />
      )}
      <Text style={styles.teamName}>{team?.name ?? 'TBD'}</Text>
      {goals.map((g) => (
        <Text key={g.id} style={styles.goalScorer}>
          ⚽ {g.playerName} {g.minute}'
        </Text>
      ))}
    </View>
  );
}

// ── Timeline ──────────────────────────────────────────────────────────────

function Timeline({ events, homeTeamId }: { events: MatchEvent[]; homeTeamId?: string }) {
  const sorted = [...events].sort((a, b) => a.minute - b.minute);

  return (
    <View style={styles.timeline}>
      {sorted.map((ev) => {
        const isHome = ev.teamId === homeTeamId;
        return (
          <View
            key={ev.id}
            style={[styles.timelineRow, isHome ? styles.timelineHome : styles.timelineAway]}
          >
            {isHome && (
              <Text style={styles.timelinePlayer}>{ev.playerName}</Text>
            )}
            <View style={styles.timelineCenter}>
              <Text style={styles.timelineMinute}>{ev.minute}'</Text>
              <Text style={styles.timelineIcon}>{eventIcon(ev.type)}</Text>
            </View>
            {!isHome && (
              <Text style={[styles.timelinePlayer, styles.timelinePlayerRight]}>
                {ev.playerName}
              </Text>
            )}
          </View>
        );
      })}
    </View>
  );
}

function eventIcon(type: MatchEvent['type']): string {
  const icons = {
    GOAL: '⚽',
    YELLOW_CARD: '🟨',
    RED_CARD: '🟥',
    SUBSTITUTION: '🔄',
    VAR: '📺',
    PENALTY_MISSED: '❌',
  };
  return icons[type] ?? '•';
}

// ── Broadcast List ────────────────────────────────────────────────────────

function BroadcastList({ broadcasts }: { broadcasts: Broadcast[] }) {
  return (
    <View style={styles.broadcastList}>
      {broadcasts.map((b, i) => (
        <TouchableOpacity
          key={i}
          style={styles.broadcastItem}
          onPress={() => b.streamUrl && Linking.openURL(b.streamUrl)}
          disabled={!b.streamUrl}
        >
          <Text style={styles.broadcastChannel}>{b.channelName}</Text>
          <View style={styles.broadcastRight}>
            <TypeBadge type={b.channelType} />
            {b.streamUrl && <Text style={styles.broadcastLink}>▶ Watch</Text>}
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
}

function TypeBadge({ type }: { type: Broadcast['channelType'] }) {
  const cfg = {
    FREE_TV: { label: 'Free TV', color: colors.accent },
    CABLE_TV: { label: 'Cable', color: colors.textSecondary },
    STREAMING: { label: 'Stream', color: colors.scheduled },
    RADIO: { label: 'Radio', color: colors.textMuted },
  }[type];
  return (
    <Text style={[styles.typeBadge, { color: cfg.color }]}>{cfg.label}</Text>
  );
}

// ── Section Card wrapper ───────────────────────────────────────────────────

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingBottom: 32 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  loadingText: { ...typography.body, color: colors.textMuted },

  // Hero
  heroCard: {
    backgroundColor: colors.surface,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    gap: spacing.xl,
  },
  heroMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroRound: { ...typography.caption, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1 },
  heroDate: { ...typography.caption, color: colors.textSecondary },
  scoreRow: { flexDirection: 'row', alignItems: 'center' },
  teamCol: { flex: 1, alignItems: 'flex-start', gap: spacing.xs },
  teamColRight: { alignItems: 'flex-end' },
  teamFlag: { width: 56, height: 36, borderRadius: radii.sm },
  flagPlaceholder: { backgroundColor: colors.border },
  teamName: { ...typography.h4, color: colors.text },
  goalScorer: { ...typography.caption, color: colors.textSecondary },
  scoreCenter: { alignItems: 'center', paddingHorizontal: spacing.xl },
  scoreBig: { ...typography.score, color: colors.text },
  scoreLive: { color: colors.accent },
  penScore: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  vs: { ...typography.h1, color: colors.textMuted },
  stadiumRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, justifyContent: 'center' },
  stadiumIcon: { fontSize: 14 },
  stadiumName: { ...typography.caption, color: colors.textMuted },

  // Where to Watch Button
  watchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.accent,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    borderRadius: radii.xl,
    padding: spacing.lg,
    ...shadows.card,
  },
  watchBtnLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  watchBtnIcon: { fontSize: 28 },
  watchBtnTitle: { ...typography.h3, color: '#000' },
  watchBtnSub: { ...typography.caption, color: '#00000088' },
  watchBtnArrow: { fontSize: 20, color: '#000', fontWeight: '700' },

  // Radar Button
  radarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    borderRadius: radii.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.live + '40',
    ...shadows.card,
  },
  radarBtnIcon: { fontSize: 20 },
  radarBtnTitle: { ...typography.h4, color: colors.text, flex: 1 },
  radarBtnSub: { ...typography.caption, color: colors.textMuted },
  radarBtnArrow: { fontSize: 18, color: colors.textSecondary },

  // Section Card
  sectionCard: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadows.card,
  },
  sectionTitle: { ...typography.h4, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 1 },

  // Timeline
  timeline: { gap: spacing.sm },
  timelineRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  timelineHome: { justifyContent: 'flex-start' },
  timelineAway: { justifyContent: 'flex-end' },
  timelineCenter: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  timelineMinute: { ...typography.caption, color: colors.textMuted, width: 28, textAlign: 'center' },
  timelineIcon: { fontSize: 16 },
  timelinePlayer: { ...typography.bodySmall, color: colors.text, flex: 1 },
  timelinePlayerRight: { textAlign: 'right' },

  // Broadcast
  broadcastList: { gap: spacing.sm },
  broadcastItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  broadcastChannel: { ...typography.h4, color: colors.text },
  broadcastRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  typeBadge: { ...typography.caption, fontWeight: '700' },
  broadcastLink: { ...typography.caption, color: colors.accent, fontWeight: '700' },
});
