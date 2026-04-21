import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Match, Team, UserLocation, UserProfile } from '../types';

// ─────────────────────────────────────────
// Live Match Store (no persistence — always fresh)
// ─────────────────────────────────────────

interface LiveStore {
  liveMatches: Match[];
  setLiveMatches: (matches: Match[]) => void;
  updateMatchScore: (matchId: string, homeScore: number, awayScore: number, minute: number) => void;
}

export const useLiveStore = create<LiveStore>((set) => ({
  liveMatches: [],
  setLiveMatches: (matches) => set({ liveMatches: matches }),
  updateMatchScore: (matchId, homeScore, awayScore, minute) =>
    set((state) => ({
      liveMatches: state.liveMatches.map((m) =>
        m.id === matchId ? { ...m, homeScore, awayScore, minute } : m,
      ),
    })),
}));

// ─────────────────────────────────────────
// User Store (persisted)
// ─────────────────────────────────────────

interface UserStore {
  profile: UserProfile | null;
  location: UserLocation | null;
  selectedCity: string | null;
  favoriteTeamIds: string[];
  setProfile: (profile: UserProfile) => void;
  setLocation: (location: UserLocation) => void;
  setSelectedCity: (city: string) => void;
  toggleFavoriteTeam: (teamId: string) => void;
  isFavoriteTeam: (teamId: string) => boolean;
}

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      profile: null,
      location: null,
      selectedCity: null,
      favoriteTeamIds: [],
      setProfile: (profile) => set({ profile }),
      setLocation: (location) => set({ location }),
      setSelectedCity: (city) => set({ selectedCity: city }),
      toggleFavoriteTeam: (teamId) =>
        set((state) => {
          const ids = state.favoriteTeamIds;
          return {
            favoriteTeamIds: ids.includes(teamId)
              ? ids.filter((id) => id !== teamId)
              : [...ids, teamId],
          };
        }),
      isFavoriteTeam: (teamId) => get().favoriteTeamIds.includes(teamId),
    }),
    {
      name: 'worldcup-user',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

// ─────────────────────────────────────────
// App Settings Store (persisted)
// ─────────────────────────────────────────

interface SettingsStore {
  oddsFormat: 'decimal' | 'american' | 'fractional';
  tempUnit: 'C' | 'F';
  notificationsEnabled: boolean;
  notifyGoals: boolean;
  notifyKickoff: boolean;
  notifyFinalWhistle: boolean;
  setOddsFormat: (format: 'decimal' | 'american' | 'fractional') => void;
  setTempUnit: (unit: 'C' | 'F') => void;
  toggleNotifications: () => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      oddsFormat: 'decimal',
      tempUnit: 'F',
      notificationsEnabled: true,
      notifyGoals: true,
      notifyKickoff: true,
      notifyFinalWhistle: true,
      setOddsFormat: (oddsFormat) => set({ oddsFormat }),
      setTempUnit: (tempUnit) => set({ tempUnit }),
      toggleNotifications: () =>
        set((s) => ({ notificationsEnabled: !s.notificationsEnabled })),
    }),
    {
      name: 'worldcup-settings',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
