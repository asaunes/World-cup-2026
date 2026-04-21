import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { AtmosphereLevel } from '../../types';
import { colors, radii, typography } from '../../theme';

interface Props {
  level: AtmosphereLevel;
  checkIns?: number;
}

const CONFIG = {
  PACKED: { label: '🔥 Packed', color: colors.packed, bg: colors.packedBg },
  LIVELY: { label: '⚡ Lively', color: colors.lively, bg: colors.livelyBg },
  CALM:   { label: '😌 Calm',   color: colors.calm,   bg: colors.calmBg },
};

export default function AtmosphereBadge({ level, checkIns }: Props) {
  const cfg = CONFIG[level];
  return (
    <View style={styles.row}>
      <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
        <Text style={[styles.label, { color: cfg.color }]}>{cfg.label}</Text>
      </View>
      {checkIns !== undefined && checkIns > 0 && (
        <Text style={styles.checkIns}>{checkIns} fans here</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    borderRadius: radii.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  label: {
    ...typography.caption,
    fontWeight: '700',
  },
  checkIns: {
    ...typography.caption,
    color: colors.textMuted,
  },
});
