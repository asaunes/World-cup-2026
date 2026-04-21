// ─────────────────────────────────────────
// WorldCup Companion 2026 — TypeScript Types
// ─────────────────────────────────────────

// ── Match ────────────────────────────────

export type MatchStatus =
  | 'SCHEDULED'
  | 'LIVE'
  | 'HALF_TIME'
  | 'EXTRA_TIME'
  | 'PENALTY_SHOOTOUT'
  | 'FINISHED'
  | 'POSTPONED'
  | 'CANCELLED';

export type EventType =
  | 'GOAL'
  | 'YELLOW_CARD'
  | 'RED_CARD'
  | 'SUBSTITUTION'
  | 'VAR'
  | 'PENALTY_MISSED';

export interface Team {
  id: string;
  fifaId: number;
  name: string;
  shortName: string;
  code: string;       // "ARG"
  flagUrl: string;
  groupId?: string;
  confederation: string;
  fifaRanking?: number;
  coach?: string;
}

export interface GroupStanding {
  teamId: string;
  team: Team;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDiff: number;
  points: number;
  position: number;
}

export interface Stadium {
  id: string;
  name: string;
  city: string;
  country: 'USA' | 'Canada' | 'Mexico';
  capacity: number;
  imageUrl?: string;
  latitude: number;
  longitude: number;
  openedYear?: number;
  surface?: string;
}

export interface MatchEvent {
  id: string;
  minute: number;
  extraMinute?: number;
  type: EventType;
  teamId?: string;
  playerName?: string;
  assistName?: string;
  detail?: string;
}

export interface Match {
  id: string;
  apiFootballId: number;
  round: string;
  matchday?: number;
  kickoffUtc: string;        // ISO 8601
  kickoffLocal?: string;     // converted to user TZ
  status: MatchStatus;
  homeTeam?: Team;
  awayTeam?: Team;
  homeScore?: number;
  awayScore?: number;
  homePenScore?: number;
  awayPenScore?: number;
  minute?: number;
  stadium?: Stadium;
  events?: MatchEvent[];
  odds?: Odds;
  broadcasts?: Broadcast[];
}

// ── Odds ─────────────────────────────────

export interface Odds {
  bookmaker: string;
  homeWin: number;    // decimal: 2.10
  draw: number;
  awayWin: number;
  homeWinUs?: number; // American: +110
  drawUs?: number;
  awayWinUs?: number;
  fetchedAt: string;
}

// ── Broadcasts ───────────────────────────

export type BroadcastType = 'FREE_TV' | 'CABLE_TV' | 'STREAMING' | 'RADIO';

export interface Broadcast {
  channelName: string;
  channelType: BroadcastType;
  countryCode: string;
  streamUrl?: string;
  logoUrl?: string;
  isPremium: boolean;
}

// ── Venues ───────────────────────────────

export type VenueType =
  | 'SPORTS_BAR'
  | 'PUB'
  | 'RESTAURANT'
  | 'FAN_ZONE'
  | 'HOTEL_BAR'
  | 'OFFICIAL_SCREENING';

export type ConfidenceLevel = 'CONFIRMED' | 'LIKELY' | 'NEARBY_OPTION';

export type AtmosphereLevel = 'PACKED' | 'LIVELY' | 'CALM';

export type SortOption = 'closest' | 'highest_rated' | 'open_now' | 'best_atmosphere';

export interface OpeningHours {
  openNow: boolean;
  periods: {
    open: { day: number; time: string };
    close: { day: number; time: string };
  }[];
  weekdayText: string[];
}

export interface Venue {
  id: string;
  googlePlaceId: string;
  name: string;
  venueType: VenueType;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  rating?: number;
  reviewCount?: number;
  phoneNumber?: string;
  websiteUrl?: string;
  openingHours?: OpeningHours;
  priceLevel?: number;
  confidenceLevel: ConfidenceLevel;
  isFamilyFriendly: boolean;
  hasOutdoorScreen: boolean;
  atmosScore?: number;
  photoUrl?: string;
  distanceKm?: number;      // populated at query time
  checkIns?: number;        // live check-in count
  atmosphere?: AtmosphereLevel;
}

export interface VenueFilters {
  types: VenueType[];
  familyFriendly: boolean;
  walkingDistance: boolean;  // ≤ 1 km
  openNow: boolean;
}

// ── Match Radar ───────────────────────────

export interface RadarHotspot {
  latitude: number;
  longitude: number;
  intensity: number;    // 0–1, used for heatmap weight
  venueId?: string;
  venueName?: string;
  atmosphere: AtmosphereLevel;
  checkIns: number;
}

export interface RadarData {
  matchId: string;
  hotspots: RadarHotspot[];
  totalCheckIns: number;
  updatedAt: string;
}

// ── Navigation ───────────────────────────

export type RootTabParamList = {
  Home: undefined;
  Matches: undefined;
  Live: undefined;
  Teams: undefined;
  Stadiums: undefined;
  Map: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Main: undefined;
  MatchDetail: { matchId: string };
  WhereToWatch: { matchId: string; matchTitle: string };
  MatchRadar: { matchId: string };
  TeamDetail: { teamId: string };
  StadiumDetail: { stadiumId: string };
};

// ── Location ─────────────────────────────

export interface UserLocation {
  latitude: number;
  longitude: number;
  city?: string;
  countryCode?: string;
}

// ── Weather ──────────────────────────────

export interface Weather {
  city: string;
  tempC: number;
  tempF: number;
  description: string;
  iconUrl: string;
  humidity: number;
  windKph: number;
}

// ── Predictions ──────────────────────────

export interface Prediction {
  matchId: string;
  homeScore: number;
  awayScore: number;
  points?: number;
}

// ── Profile ──────────────────────────────

export interface UserProfile {
  id: string;
  displayName: string;
  avatarUrl?: string;
  favoriteTeams: Team[];
  predictions: Prediction[];
  predictionPoints: number;
  citiesVisited: string[];
}
