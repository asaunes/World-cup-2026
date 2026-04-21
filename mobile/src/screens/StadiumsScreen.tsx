import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';

import { RootStackParamList, Stadium } from '../types';
import { colors, typography, spacing, radii, shadows } from '../theme';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function StadiumsScreen() {
  const navigation = useNavigation<Nav>();

  const { data: stadiums = [] } = useQuery<Stadium[]>({
    queryKey: ['stadiums'],
    queryFn: () =>
      fetch(`${process.env.EXPO_PUBLIC_API_URL}/stadiums`).then((r) => r.json()),
  });

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.title}>Stadiums</Text>
        <Text style={styles.subtitle}>16 venues across USA, Canada & Mexico</Text>
      </View>
      <FlatList
        data={stadiums}
        keyExtractor={(s) => s.id}
        numColumns={1}
        renderItem={({ item }) => (
          <StadiumCard
            stadium={item}
            onPress={() => navigation.navigate('StadiumDetail', { stadiumId: item.id })}
          />
        )}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

function StadiumCard({ stadium, onPress }: { stadium: Stadium; onPress: () => void }) {
  const countryFlag = { USA: '🇺🇸', Canada: '🇨🇦', Mexico: '🇲🇽' }[stadium.country] ?? '🌎';

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      {stadium.imageUrl ? (
        <Image source={{ uri: stadium.imageUrl }} style={styles.cardImage} />
      ) : (
        <View style={[styles.cardImage, styles.cardImagePlaceholder]}>
          <Text style={styles.cardImagePlaceholderText}>🏟️</Text>
        </View>
      )}
      <View style={styles.cardInfo}>
        <View style={styles.cardNameRow}>
          <Text style={styles.cardName}>{stadium.name}</Text>
          <Text style={styles.cardFlag}>{countryFlag}</Text>
        </View>
        <Text style={styles.cardCity}>{stadium.city}</Text>
        <Text style={styles.cardCapacity}>
          Capacity: {stadium.capacity.toLocaleString()}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: 56,
    paddingBottom: spacing.lg,
    gap: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: { ...typography.h1, color: colors.text },
  subtitle: { ...typography.body, color: colors.textSecondary },
  list: { padding: spacing.lg, gap: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    overflow: 'hidden',
    ...shadows.card,
  },
  cardImage: { width: '100%', height: 160 },
  cardImagePlaceholder: {
    backgroundColor: colors.surfaceElevated,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardImagePlaceholderText: { fontSize: 60 },
  cardInfo: { padding: spacing.lg, gap: spacing.xs },
  cardNameRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardName: { ...typography.h3, color: colors.text, flex: 1 },
  cardFlag: { fontSize: 22 },
  cardCity: { ...typography.body, color: colors.textSecondary },
  cardCapacity: { ...typography.caption, color: colors.textMuted },
});
