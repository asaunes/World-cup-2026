import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Image,
} from 'react-native';
import { useUserStore, useSettingsStore } from '../store';
import { colors, typography, spacing, radii, shadows } from '../theme';

export default function ProfileScreen() {
  const { profile, favoriteTeamIds } = useUserStore();
  const {
    oddsFormat,
    tempUnit,
    notificationsEnabled,
    notifyGoals,
    notifyKickoff,
    notifyFinalWhistle,
    setOddsFormat,
    setTempUnit,
    toggleNotifications,
  } = useSettingsStore();

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
      </View>

      {/* ── Stats ── */}
      <View style={styles.statsRow}>
        <StatCard label="Favorites" value={favoriteTeamIds.length} icon="⭐" />
        <StatCard label="Predictions" value={profile?.predictions?.length ?? 0} icon="🎯" />
        <StatCard label="Points" value={profile?.predictionPoints ?? 0} icon="🏆" />
      </View>

      {/* ── Odds Format ── */}
      <SettingsSection title="Display">
        <SettingRow label="Odds Format">
          <View style={styles.segmented}>
            {(['decimal', 'american', 'fractional'] as const).map((fmt) => (
              <TouchableOpacity
                key={fmt}
                style={[styles.segBtn, oddsFormat === fmt && styles.segBtnActive]}
                onPress={() => setOddsFormat(fmt)}
              >
                <Text style={[styles.segBtnText, oddsFormat === fmt && styles.segBtnTextActive]}>
                  {fmt === 'decimal' ? '2.10' : fmt === 'american' ? '+110' : '11/10'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </SettingRow>

        <SettingRow label="Temperature">
          <View style={styles.segmented}>
            {(['C', 'F'] as const).map((unit) => (
              <TouchableOpacity
                key={unit}
                style={[styles.segBtn, tempUnit === unit && styles.segBtnActive]}
                onPress={() => setTempUnit(unit)}
              >
                <Text style={[styles.segBtnText, tempUnit === unit && styles.segBtnTextActive]}>
                  °{unit}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </SettingRow>
      </SettingsSection>

      {/* ── Notifications ── */}
      <SettingsSection title="Notifications">
        <SettingRow label="Enable Notifications">
          <Switch
            value={notificationsEnabled}
            onValueChange={toggleNotifications}
            trackColor={{ false: colors.border, true: colors.accent }}
            thumbColor={notificationsEnabled ? '#fff' : colors.textMuted}
          />
        </SettingRow>
        <SettingRow label="⚽ Goals">
          <Switch
            value={notifyGoals && notificationsEnabled}
            disabled={!notificationsEnabled}
            onValueChange={() => useSettingsStore.setState((s) => ({ notifyGoals: !s.notifyGoals }))}
            trackColor={{ false: colors.border, true: colors.accent }}
          />
        </SettingRow>
        <SettingRow label="🏁 Kick-off">
          <Switch
            value={notifyKickoff && notificationsEnabled}
            disabled={!notificationsEnabled}
            onValueChange={() => useSettingsStore.setState((s) => ({ notifyKickoff: !s.notifyKickoff }))}
            trackColor={{ false: colors.border, true: colors.accent }}
          />
        </SettingRow>
        <SettingRow label="🏆 Final Whistle">
          <Switch
            value={notifyFinalWhistle && notificationsEnabled}
            disabled={!notificationsEnabled}
            onValueChange={() => useSettingsStore.setState((s) => ({ notifyFinalWhistle: !s.notifyFinalWhistle }))}
            trackColor={{ false: colors.border, true: colors.accent }}
          />
        </SettingRow>
      </SettingsSection>

      {/* ── App Info ── */}
      <SettingsSection title="About">
        <SettingRow label="Version" value="1.0.0" />
        <SettingRow label="Data source" value="API-Football" />
        <SettingRow label="Odds" value="The Odds API" />
        <SettingRow label="Maps" value="Mapbox" />
      </SettingsSection>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

function StatCard({ label, value, icon }: { label: string; value: number; icon: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionContent}>{children}</View>
    </View>
  );
}

function SettingRow({
  label,
  value,
  children,
}: {
  label: string;
  value?: string;
  children?: React.ReactNode;
}) {
  return (
    <View style={styles.settingRow}>
      <Text style={styles.settingLabel}>{label}</Text>
      {value ? (
        <Text style={styles.settingValue}>{value}</Text>
      ) : (
        children
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingBottom: 32 },
  header: { paddingHorizontal: spacing.xl, paddingTop: 56, paddingBottom: spacing.lg },
  title: { ...typography.h1, color: colors.text },

  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.xs,
    ...shadows.card,
  },
  statIcon: { fontSize: 24 },
  statValue: { ...typography.h2, color: colors.text },
  statLabel: { ...typography.caption, color: colors.textMuted },

  section: { marginBottom: spacing.xl, paddingHorizontal: spacing.lg },
  sectionTitle: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.sm,
    fontWeight: '700',
  },
  sectionContent: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    overflow: 'hidden',
    ...shadows.card,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  settingLabel: { ...typography.body, color: colors.text },
  settingValue: { ...typography.body, color: colors.textMuted },

  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceElevated,
    borderRadius: radii.md,
    padding: 2,
  },
  segBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radii.sm,
  },
  segBtnActive: { backgroundColor: colors.accent },
  segBtnText: { ...typography.caption, color: colors.textMuted, fontWeight: '600' },
  segBtnTextActive: { color: '#000' },
});
