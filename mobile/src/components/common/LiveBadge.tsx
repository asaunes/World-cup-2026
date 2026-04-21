import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { MatchStatus } from '../../types';
import { colors, radii, typography } from '../../theme';

interface Props {
  minute?: number;
  status: MatchStatus;
}

export default function LiveBadge({ minute, status }: Props) {
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.3, duration: 800, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 800, useNativeDriver: true }),
      ]),
    ).start();
  }, [pulse]);

  const label =
    status === 'HALF_TIME'
      ? 'HT'
      : status === 'EXTRA_TIME'
      ? `ET ${minute ?? ''}'`
      : status === 'PENALTY_SHOOTOUT'
      ? 'PENS'
      : minute !== undefined
      ? `${minute}'`
      : 'LIVE';

  return (
    <View style={styles.badge}>
      <Animated.View style={[styles.dot, { opacity: pulse }]} />
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.liveBg,
    borderRadius: radii.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.live,
  },
  label: {
    ...typography.caption,
    color: colors.live,
    fontWeight: '800',
  },
});
