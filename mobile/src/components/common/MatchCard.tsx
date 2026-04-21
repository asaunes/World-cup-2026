import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Match } from '../../types';
import { colors, typography, spacing, radii, shadows } from '../../theme';
import LiveBadge from './LiveBadge';
import { formatKickoff } from '../../utils/time';

interface Props {
  match: Match;
  onPress?: () => void;
  compact?: boolean;
}

export default function MatchCard({ match, onPress, compact }: Props) {
  const isLive =
    match.status === 'LIVE' ||
    match.status === 'HALF_TIME' ||
    match.status === 'EXTRA_TIME' ||
    match.status === 'PENALTY_SHOOTOUT';

  const isFinished = match.status === 'FINISHED';
  const homeScore = match.homeScore ?? (isFinished ? 0 : undefined);
  const awayScore = match.awayScore ?? (isFinished ? 0 : undefined);

  return (
    <TouchableOpacity
      style={[styles.card, compact && styles.cardCompact]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      {/* Round / Status header */}
      <View style={styles.header}>
        <Text style={styles.round}>{match.round}</Text>
        {isLive ? (
          <LiveBadge minute={match.minute} status={match.status} />
        ) : (
          <Text style={[styles.time, isFinished && styles.timeFinished]}>
            {isFinished ? 'FT' : formatKickoff(match.kickoffUtc)}
          </Text>
        )}
      </View>

      {/* Teams + Score */}
      <View style={styles.matchRow}>
        <TeamSide team={match.homeTeam} align="left" />

        <View style={styles.scoreBox}>
          {homeScore !== undefined && awayScore !== undefined ? (
            <>
              <Text style={[styles.score, isLive && styles.scoreLive]}>
                {homeScore}
              </Text>
              <Text style={styles.scoreSep}>–</Text>
              <Text style={[styles.score, isLive && styles.scoreLive]}>
                {awayScore}
              </Text>
            </>
          ) : (
            <Text style={styles.vs}>VS</Text>
          )}
          {(match.homePenScore !== undefined) && (
            <Text style={styles.pens}>
              ({match.homePenScore}–{match.awayPenScore} pens)
            </Text>
          )}
        </View>

        <TeamSide team={match.awayTeam} align="right" />
      </View>

      {/* Stadium */}
      {!compact && match.stadium && (
        <Text style={styles.stadium}>
          {match.stadium.name} · {match.stadium.city}
        </Text>
      )}
    </TouchableOpacity>
  );
}

function TeamSide({
  team,
  align,
}: {
  team: Match['homeTeam'];
  align: 'left' | 'right';
}) {
  return (
    <View style={[styles.teamSide, align === 'right' && styles.teamSideRight]}>
      {team?.flagUrl ? (
        <Image source={{ uri: team.flagUrl }} style={styles.flag} />
      ) : (
        <View style={[styles.flag, styles.flagPlaceholder]} />
      )}
      <Text style={styles.teamName} numberOfLines={1}>
        {team?.shortName ?? 'TBD'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginHorizontal: spacing.lg,
    marginVertical: spacing.sm,
    ...shadows.card,
  },
  cardCompact: {
    padding: spacing.md,
    marginHorizontal: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  round: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
  },
  time: {
    ...typography.caption,
    color: colors.scheduled,
    fontWeight: '700',
  },
  timeFinished: {
    color: colors.finished,
  },
  matchRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  teamSide: {
    flex: 1,
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  teamSideRight: {
    alignItems: 'flex-end',
  },
  flag: {
    width: 36,
    height: 24,
    borderRadius: radii.sm,
  },
  flagPlaceholder: {
    backgroundColor: colors.border,
  },
  teamName: {
    ...typography.h4,
    color: colors.text,
  },
  scoreBox: {
    flex: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    gap: spacing.xs,
  },
  score: {
    ...typography.scoreMed,
    color: colors.text,
  },
  scoreLive: {
    color: colors.accent,
  },
  scoreSep: {
    ...typography.h2,
    color: colors.textMuted,
  },
  vs: {
    ...typography.h3,
    color: colors.textMuted,
  },
  pens: {
    ...typography.caption,
    color: colors.textMuted,
    position: 'absolute',
    bottom: -14,
    alignSelf: 'center',
  },
  stadium: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.md,
  },
});
