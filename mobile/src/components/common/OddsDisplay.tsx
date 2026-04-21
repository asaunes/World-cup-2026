import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Odds, Team } from '../../types';
import { colors, typography, spacing, radii } from '../../theme';
import { useSettingsStore } from '../../store';
import { oddsService } from '../../services/odds';

interface Props {
  odds: Odds;
  homeTeam?: Team;
  awayTeam?: Team;
}

export default function OddsDisplay({ odds, homeTeam, awayTeam }: Props) {
  const { oddsFormat } = useSettingsStore();

  function fmt(decimal: number): string {
    if (oddsFormat === 'american') return oddsService.formatAmerican(decimal);
    if (oddsFormat === 'fractional') {
      // simplified fraction
      const n = Math.round((decimal - 1) * 10);
      return `${n}/10`;
    }
    return oddsService.formatDecimal(decimal);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>LIVE ODDS · {odds.bookmaker}</Text>
      <View style={styles.row}>
        <OddsCell label={homeTeam?.shortName ?? '1'} value={fmt(odds.homeWin)} />
        <OddsCell label="Draw" value={fmt(odds.draw)} highlight />
        <OddsCell label={awayTeam?.shortName ?? '2'} value={fmt(odds.awayWin)} />
      </View>
    </View>
  );
}

function OddsCell({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <View style={[styles.cell, highlight && styles.cellHighlight]}>
      <Text style={styles.cellLabel}>{label}</Text>
      <Text style={[styles.cellValue, highlight && styles.cellValueHighlight]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  title: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  cell: {
    flex: 1,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radii.md,
    padding: spacing.md,
    alignItems: 'center',
    gap: spacing.xs,
  },
  cellHighlight: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  cellLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  cellValue: {
    ...typography.h3,
    color: colors.text,
  },
  cellValueHighlight: {
    color: colors.gold,
  },
});
