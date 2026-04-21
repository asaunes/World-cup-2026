import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
  StatusBar,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';

import { RootStackParamList, Match } from '../types';
import { colors, typography, spacing, radii, shadows } from '../theme';
import { matchesService } from '../services/matches';
import { useLiveStore, useUserStore } from '../store';
import MatchCard from '../components/common/MatchCard';
import LiveBadge from '../components/common/LiveBadge';
import { formatKickoff, formatMatchDate, timeUntilKickoff } from '../utils/time';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const { location } = useUserStore();
  const { liveMatches } = useLiveStore();

  const {
    data: todayMatches = [],
    isLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['matches', 'today'],
    queryFn: matchesService.getToday,
    refetchInterval: 60_000, // re-check today's matches every minute
  });

  const { data: upcomingMatches = [] } = useQuery({
    queryKey: ['matches', 'upcoming'],
    queryFn: () => matchesService.getAll({ status: 'SCHEDULED' }),
    select: (res) => res.matches.slice(0, 5),
  });

  const nextLiveMatch = liveMatches[0];
  const nextUpcoming = upcomingMatches[0];

  function goToMatch(matchId: string) {
    navigation.navigate('MatchDetail', { matchId });
  }

  function goToWhereToWatch(match: Match) {
    const title = `${match.homeTeam?.shortName ?? 'TBD'} vs ${match.awayTeam?.shortName ?? 'TBD'}`;
    navigation.navigate('WhereToWatch', { matchId: match.id, matchTitle: title });
  }

  function goToRadar(match: Match) {
    navigation.navigate('MatchRadar', { matchId: match.id });
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={colors.accent}
          />
        }
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <View>
            <Text style={styles.appName}>WorldCup</Text>
            <Text style={styles.appNameAccent}>Companion 2026</Text>
          </View>
          <Image
            source={require('../assets/wc-logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        {/* ── LIVE NOW ── */}
        {liveMatches.length > 0 && (
          <Section title="Live Now" badge={`${liveMatches.length}`} badgeColor={colors.live}>
            {liveMatches.map((match) => (
              <MatchCard
                key={match.id}
                match={match}
                onPress={() => goToMatch(match.id)}
              />
            ))}
          </Section>
        )}

        {/* ── WHERE TO WATCH TONIGHT ── */}
        {(todayMatches.length > 0 || nextUpcoming) && (
          <Section title="Where to Watch Tonight">
            <WatchTonightBanner
              match={todayMatches[0] ?? nextUpcoming}
              onPress={() => goToWhereToWatch(todayMatches[0] ?? nextUpcoming)}
            />
          </Section>
        )}

        {/* ── TODAY'S MATCHES ── */}
        {todayMatches.length > 0 && (
          <Section title="Today's Matches">
            {todayMatches.map((match) => (
              <MatchCard
                key={match.id}
                match={match}
                compact
                onPress={() => goToMatch(match.id)}
              />
            ))}
          </Section>
        )}

        {/* ── MATCH RADAR PREVIEW ── */}
        {liveMatches.length > 0 && (
          <Section title="Match Radar">
            <MatchRadarPreview
              match={liveMatches[0]}
              onPress={() => goToRadar(liveMatches[0])}
            />
          </Section>
        )}

        {/* ── UPCOMING MATCHES ── */}
        {upcomingMatches.length > 0 && (
          <Section title="Coming Up">
            {upcomingMatches.map((match) => (
              <MatchCard
                key={match.id}
                match={match}
                compact
                onPress={() => goToMatch(match.id)}
              />
            ))}
          </Section>
        )}

        <View style={styles.footer} />
      </ScrollView>
    </View>
  );
}

// ── Section wrapper ────────────────────────────────────────────────────────

function Section({
  title,
  badge,
  badgeColor,
  children,
}: {
  title: string;
  badge?: string;
  badgeColor?: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {badge && (
          <View style={[styles.badge, { backgroundColor: badgeColor ?? colors.accent }]}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        )}
      </View>
      {children}
    </View>
  );
}

// ── Where to Watch Tonight Banner ─────────────────────────────────────────

function WatchTonightBanner({ match, onPress }: { match: Match; onPress: () => void }) {
  if (!match) return null;

  const countdown = timeUntilKickoff(match.kickoffUtc);
  const homeTeam = match.homeTeam?.shortName ?? 'TBD';
  const awayTeam = match.awayTeam?.shortName ?? 'TBD';

  return (
    <TouchableOpacity style={styles.watchBanner} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.watchBannerContent}>
        <View style={styles.watchBannerLeft}>
          <Text style={styles.watchBannerEyebrow}>Find the best spot to watch</Text>
          <Text style={styles.watchBannerTitle}>
            {homeTeam} vs {awayTeam}
          </Text>
          <Text style={styles.watchBannerSub}>
            Kickoff in {countdown} · {formatKickoff(match.kickoffUtc)}
          </Text>
        </View>
        <View style={styles.watchBannerIcon}>
          <Text style={styles.watchBannerIconText}>📍</Text>
        </View>
      </View>
      <View style={styles.watchBannerCta}>
        <Text style={styles.watchBannerCtaText}>Find Nearby Venues →</Text>
      </View>
    </TouchableOpacity>
  );
}

// ── Match Radar Preview Card ───────────────────────────────────────────────

function MatchRadarPreview({ match, onPress }: { match: Match; onPress: () => void }) {
  const homeTeam = match.homeTeam?.shortName ?? 'TBD';
  const awayTeam = match.awayTeam?.shortName ?? 'TBD';

  return (
    <TouchableOpacity style={styles.radarCard} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.radarHeader}>
        <LiveBadge minute={match.minute} status={match.status} />
        <Text style={styles.radarTitle}>
          {homeTeam} {match.homeScore ?? 0}–{match.awayScore ?? 0} {awayTeam}
        </Text>
      </View>
      {/* Simulated heatmap preview */}
      <View style={styles.radarMap}>
        <Text style={styles.radarMapLabel}>🔥 247 fans watching nearby</Text>
        <View style={styles.radarDots}>
          {Array.from({ length: 12 }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.radarDot,
                {
                  opacity: Math.random() * 0.6 + 0.4,
                  width: Math.random() * 10 + 8,
                  height: Math.random() * 10 + 8,
                  left: `${Math.random() * 90}%` as any,
                  top: `${Math.random() * 80}%` as any,
                },
              ]}
            />
          ))}
        </View>
      </View>
      <Text style={styles.radarCta}>Open Match Radar →</Text>
    </TouchableOpacity>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    paddingTop: 56,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.xl,
  },
  appName: {
    fontSize: 26,
    fontWeight: '900',
    color: colors.text,
    letterSpacing: -0.5,
  },
  appNameAccent: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.accent,
    letterSpacing: 0.5,
  },
  logo: {
    width: 44,
    height: 44,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
  },
  badge: {
    borderRadius: radii.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    ...typography.caption,
    color: '#000',
    fontWeight: '800',
  },

  // Where to Watch Banner
  watchBanner: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.accent + '40',
    ...shadows.card,
  },
  watchBannerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.xl,
  },
  watchBannerLeft: {
    flex: 1,
    gap: spacing.xs,
  },
  watchBannerEyebrow: {
    ...typography.caption,
    color: colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  watchBannerTitle: {
    ...typography.h2,
    color: colors.text,
  },
  watchBannerSub: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  watchBannerIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.accentDim,
    justifyContent: 'center',
    alignItems: 'center',
  },
  watchBannerIconText: {
    fontSize: 24,
  },
  watchBannerCta: {
    backgroundColor: colors.accent,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  watchBannerCtaText: {
    ...typography.h4,
    color: '#000',
    fontWeight: '800',
  },

  // Match Radar Preview
  radarCard: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.xl,
    gap: spacing.md,
    ...shadows.elevated,
    borderWidth: 1,
    borderColor: colors.live + '30',
  },
  radarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  radarTitle: {
    ...typography.h4,
    color: colors.text,
  },
  radarMap: {
    height: 100,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radii.md,
    position: 'relative',
    overflow: 'hidden',
    justifyContent: 'flex-end',
    padding: spacing.sm,
  },
  radarMapLabel: {
    ...typography.caption,
    color: colors.live,
    zIndex: 1,
  },
  radarDots: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  radarDot: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: colors.live,
  },
  radarCta: {
    ...typography.caption,
    color: colors.accent,
    fontWeight: '700',
    textAlign: 'right',
  },

  footer: {
    height: 40,
  },
});
