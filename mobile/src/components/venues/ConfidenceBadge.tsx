import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ConfidenceLevel } from '../../types';
import { colors, radii, typography } from '../../theme';

interface Props {
  level: ConfidenceLevel;
}

const CONFIG = {
  CONFIRMED: {
    label: '✓ Confirmed',
    color: colors.confirmed,
    bg: colors.confirmedBg,
  },
  LIKELY: {
    label: '~ Likely',
    color: colors.likely,
    bg: colors.likelyBg,
  },
  NEARBY_OPTION: {
    label: '◦ Nearby Option',
    color: colors.nearbyOption,
    bg: colors.nearbyOptionBg,
  },
};

export default function ConfidenceBadge({ level }: Props) {
  const cfg = CONFIG[level];
  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
      <Text style={[styles.label, { color: cfg.color }]}>{cfg.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: radii.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  label: {
    ...typography.caption,
    fontWeight: '700',
  },
});
