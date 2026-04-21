// WorldCup Companion 2026 — Design tokens

export const colors = {
  // Background layers
  background: '#0A0E1A',      // deepest dark navy
  surface: '#111827',         // card background
  surfaceElevated: '#1C2333', // elevated card / modal
  border: '#1F2D40',

  // Brand
  accent: '#00C853',          // FIFA green
  accentDim: '#00C85333',
  red: '#E53935',
  yellow: '#FDD835',
  gold: '#FFB300',

  // Text
  text: '#F1F5F9',
  textSecondary: '#94A3B8',
  textMuted: '#475569',

  // Status
  live: '#EF4444',
  liveBg: '#EF444420',
  finished: '#64748B',
  scheduled: '#3B82F6',

  // Confidence labels
  confirmed: '#00C853',
  confirmedBg: '#00C85320',
  likely: '#F59E0B',
  likelyBg: '#F59E0B20',
  nearbyOption: '#64748B',
  nearbyOptionBg: '#64748B20',

  // Atmosphere
  packed: '#EF4444',
  packedBg: '#EF444420',
  lively: '#F59E0B',
  livelyBg: '#F59E0B20',
  calm: '#3B82F6',
  calmBg: '#3B82F620',

  // Transparent overlays
  overlay: 'rgba(0,0,0,0.6)',
  overlayLight: 'rgba(0,0,0,0.3)',
};

export const typography = {
  // Display
  display: { fontSize: 32, fontWeight: '800' as const, letterSpacing: -0.5 },
  h1: { fontSize: 24, fontWeight: '800' as const, letterSpacing: -0.3 },
  h2: { fontSize: 20, fontWeight: '700' as const },
  h3: { fontSize: 17, fontWeight: '700' as const },
  h4: { fontSize: 15, fontWeight: '600' as const },

  // Body
  body: { fontSize: 15, fontWeight: '400' as const },
  bodySmall: { fontSize: 13, fontWeight: '400' as const },
  caption: { fontSize: 11, fontWeight: '500' as const, letterSpacing: 0.3 },

  // Scores
  score: { fontSize: 42, fontWeight: '900' as const, letterSpacing: -1 },
  scoreMed: { fontSize: 28, fontWeight: '900' as const },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const radii = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  full: 9999,
};

export const shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  elevated: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
};
