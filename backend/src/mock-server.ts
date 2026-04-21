// Mock API server — runs without any external API keys.
// Returns realistic World Cup 2026 fixture data for local testing.

import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

// ── Seed data ─────────────────────────────────────────────────────────────

const TEAMS = [
  { id: 't1', fifaId: 10, name: 'Argentina', shortName: 'Argentina', code: 'ARG', flagUrl: 'https://flagcdn.com/w80/ar.png', confederation: 'CONMEBOL', fifaRanking: 1 },
  { id: 't2', fifaId: 9,  name: 'Brazil',    shortName: 'Brazil',    code: 'BRA', flagUrl: 'https://flagcdn.com/w80/br.png', confederation: 'CONMEBOL', fifaRanking: 5 },
  { id: 't3', fifaId: 21, name: 'France',    shortName: 'France',    code: 'FRA', flagUrl: 'https://flagcdn.com/w80/fr.png', confederation: 'UEFA',     fifaRanking: 2 },
  { id: 't4', fifaId: 3,  name: 'Germany',   shortName: 'Germany',   code: 'GER', flagUrl: 'https://flagcdn.com/w80/de.png', confederation: 'UEFA',     fifaRanking: 16 },
  { id: 't5', fifaId: 2,  name: 'Spain',     shortName: 'Spain',     code: 'ESP', flagUrl: 'https://flagcdn.com/w80/es.png', confederation: 'UEFA',     fifaRanking: 8 },
  { id: 't6', fifaId: 768, name: 'USA',      shortName: 'USA',       code: 'USA', flagUrl: 'https://flagcdn.com/w80/us.png', confederation: 'CONCACAF', fifaRanking: 13 },
  { id: 't7', fifaId: 6,  name: 'England',   shortName: 'England',   code: 'ENG', flagUrl: 'https://flagcdn.com/w80/gb-eng.png', confederation: 'UEFA', fifaRanking: 4 },
  { id: 't8', fifaId: 772, name: 'Mexico',   shortName: 'Mexico',    code: 'MEX', flagUrl: 'https://flagcdn.com/w80/mx.png', confederation: 'CONCACAF', fifaRanking: 15 },
  { id: 't9', fifaId: 769, name: 'Canada',   shortName: 'Canada',    code: 'CAN', flagUrl: 'https://flagcdn.com/w80/ca.png', confederation: 'CONCACAF', fifaRanking: 41 },
  { id: 't10', fifaId: 26, name: 'Portugal', shortName: 'Portugal',  code: 'POR', flagUrl: 'https://flagcdn.com/w80/pt.png', confederation: 'UEFA',     fifaRanking: 6 },
  { id: 't11', fifaId: 17, name: 'Netherlands', shortName: 'Netherlands', code: 'NED', flagUrl: 'https://flagcdn.com/w80/nl.png', confederation: 'UEFA', fifaRanking: 7 },
  { id: 't12', fifaId: 1,  name: 'Italy',    shortName: 'Italy',     code: 'ITA', flagUrl: 'https://flagcdn.com/w80/it.png', confederation: 'UEFA',     fifaRanking: 9 },
];

const STADIUMS = [
  { id: 's1', fifaId: 1001, name: 'MetLife Stadium',        city: 'New York / NJ',   country: 'USA',    capacity: 82500,  latitude: 40.8135,  longitude: -74.0745, openedYear: 2010, surface: 'Hybrid' },
  { id: 's2', fifaId: 1002, name: 'SoFi Stadium',           city: 'Los Angeles',     country: 'USA',    capacity: 70240,  latitude: 33.9534,  longitude: -118.3392, openedYear: 2020, surface: 'Grass' },
  { id: 's3', fifaId: 1003, name: 'AT&T Stadium',           city: 'Dallas',          country: 'USA',    capacity: 80000,  latitude: 32.7480,  longitude: -97.0929, openedYear: 2009, surface: 'Grass' },
  { id: 's4', fifaId: 1004, name: 'Hard Rock Stadium',      city: 'Miami',           country: 'USA',    capacity: 65326,  latitude: 25.9580,  longitude: -80.2389, openedYear: 1987, surface: 'Grass' },
  { id: 's5', fifaId: 1005, name: 'Estadio Azteca',         city: 'Mexico City',     country: 'Mexico', capacity: 87523,  latitude: 19.3029,  longitude: -99.1505, openedYear: 1966, surface: 'Hybrid' },
  { id: 's6', fifaId: 1006, name: 'BC Place',               city: 'Vancouver',       country: 'Canada', capacity: 54500,  latitude: 49.2767,  longitude: -123.1115, openedYear: 1983, surface: 'Artificial' },
];

const NOW = new Date();
const hoursAgo = (h: number) => new Date(NOW.getTime() - h * 3600000).toISOString();
const hoursFromNow = (h: number) => new Date(NOW.getTime() + h * 3600000).toISOString();

const MATCHES = [
  // Currently LIVE
  {
    id: 'm1', apiFootballId: 100001, round: 'Group Stage', matchday: 1,
    kickoffUtc: hoursAgo(1),
    status: 'LIVE', minute: 63,
    homeTeamId: 't1', awayTeamId: 't3',
    homeScore: 2, awayScore: 1,
    stadiumId: 's1',
    events: [
      { id: 'e1', minute: 23, type: 'GOAL',        teamId: 't1', playerName: 'L. Messi',     detail: 'Normal Goal' },
      { id: 'e2', minute: 38, type: 'GOAL',        teamId: 't3', playerName: 'K. Mbappé',    detail: 'Normal Goal' },
      { id: 'e3', minute: 55, type: 'GOAL',        teamId: 't1', playerName: 'J. Álvarez',   detail: 'Normal Goal' },
      { id: 'e4', minute: 61, type: 'YELLOW_CARD', teamId: 't3', playerName: 'A. Tchouameni', detail: 'Yellow Card' },
    ],
  },
  // Also LIVE
  {
    id: 'm2', apiFootballId: 100002, round: 'Group Stage', matchday: 1,
    kickoffUtc: hoursAgo(1),
    status: 'LIVE', minute: 71,
    homeTeamId: 't2', awayTeamId: 't4',
    homeScore: 1, awayScore: 1,
    stadiumId: 's3',
    events: [
      { id: 'e5', minute: 31, type: 'GOAL', teamId: 't2', playerName: 'Vinicius Jr.', detail: 'Normal Goal' },
      { id: 'e6', minute: 68, type: 'GOAL', teamId: 't4', playerName: 'K. Havertz',   detail: 'Normal Goal' },
    ],
  },
  // SCHEDULED later today
  {
    id: 'm3', apiFootballId: 100003, round: 'Group Stage', matchday: 1,
    kickoffUtc: hoursFromNow(2),
    status: 'SCHEDULED',
    homeTeamId: 't5', awayTeamId: 't6',
    stadiumId: 's2',
    events: [],
  },
  {
    id: 'm4', apiFootballId: 100004, round: 'Group Stage', matchday: 1,
    kickoffUtc: hoursFromNow(5),
    status: 'SCHEDULED',
    homeTeamId: 't7', awayTeamId: 't8',
    stadiumId: 's4',
    events: [],
  },
  // FINISHED
  {
    id: 'm5', apiFootballId: 100005, round: 'Group Stage', matchday: 1,
    kickoffUtc: hoursAgo(26),
    status: 'FINISHED',
    homeTeamId: 't9', awayTeamId: 't10',
    homeScore: 0, awayScore: 2,
    stadiumId: 's6',
    events: [
      { id: 'e7', minute: 14, type: 'GOAL', teamId: 't10', playerName: 'C. Ronaldo', detail: 'Normal Goal' },
      { id: 'e8', minute: 77, type: 'GOAL', teamId: 't10', playerName: 'B. Fernandes', detail: 'Normal Goal' },
    ],
  },
  // Future knockout rounds
  {
    id: 'm6', apiFootballId: 100006, round: 'Round of 16',
    kickoffUtc: hoursFromNow(72),
    status: 'SCHEDULED',
    homeTeamId: null, awayTeamId: null,
    stadiumId: 's1',
    events: [],
  },
  {
    id: 'm7', apiFootballId: 100007, round: 'QF',
    kickoffUtc: hoursFromNow(168),
    status: 'SCHEDULED',
    homeTeamId: null, awayTeamId: null,
    stadiumId: 's1',
    events: [],
  },
  {
    id: 'm8', apiFootballId: 100008, round: 'Final',
    kickoffUtc: hoursFromNow(360),
    status: 'SCHEDULED',
    homeTeamId: null, awayTeamId: null,
    stadiumId: 's1',
    events: [],
  },
];

const ODDS = [
  { id: 'o1', matchId: 'm1', bookmaker: 'DraftKings', homeWin: 1.85, draw: 3.60, awayWin: 4.10, fetchedAt: new Date().toISOString() },
  { id: 'o2', matchId: 'm2', bookmaker: 'DraftKings', homeWin: 2.10, draw: 3.20, awayWin: 3.40, fetchedAt: new Date().toISOString() },
  { id: 'o3', matchId: 'm3', bookmaker: 'DraftKings', homeWin: 2.30, draw: 3.40, awayWin: 2.90, fetchedAt: new Date().toISOString() },
];

const BROADCASTS = [
  { matchId: 'm1', countryCode: 'US', channelName: 'Fox Sports', channelType: 'FREE_TV', streamUrl: null, isPremium: false },
  { matchId: 'm1', countryCode: 'US', channelName: 'Telemundo', channelType: 'FREE_TV', streamUrl: null, isPremium: false },
  { matchId: 'm1', countryCode: 'US', channelName: 'Fubo TV', channelType: 'STREAMING', streamUrl: 'https://fubo.tv', isPremium: true },
  { matchId: 'm2', countryCode: 'US', channelName: 'Fox Sports 2', channelType: 'CABLE_TV', streamUrl: null, isPremium: false },
  { matchId: 'm3', countryCode: 'US', channelName: 'Fox Sports', channelType: 'FREE_TV', streamUrl: null, isPremium: false },
];

const MOCK_VENUES = [
  {
    id: 'v1', googlePlaceId: 'gp1', name: 'The Ainsworth Midtown',
    venueType: 'SPORTS_BAR', address: '568 11th Ave, New York, NY 10036',
    city: 'New York', latitude: 40.7614, longitude: -74.0012,
    rating: 4.6, reviewCount: 2341, phoneNumber: '+1 212-496-2700',
    websiteUrl: 'https://ainsworthnyc.com',
    openingHours: { openNow: true, weekdayText: ['Mon–Fri: 11am–4am', 'Sat–Sun: 10am–4am'] },
    priceLevel: 3, confidenceLevel: 'CONFIRMED', isFamilyFriendly: false,
    hasOutdoorScreen: true, atmosScore: 94, photoUrl: null,
    distanceKm: 0.3, checkIns: 47, atmosphere: 'PACKED',
  },
  {
    id: 'v2', googlePlaceId: 'gp2', name: "Nevada Smith's",
    venueType: 'SPORTS_BAR', address: '74 3rd Ave, New York, NY 10003',
    city: 'New York', latitude: 40.7305, longitude: -73.9896,
    rating: 4.4, reviewCount: 1789, phoneNumber: null,
    websiteUrl: 'https://nevadasmiths.net',
    openingHours: { openNow: true, weekdayText: ['Mon–Sun: 11am–2am'] },
    priceLevel: 2, confidenceLevel: 'LIKELY', isFamilyFriendly: false,
    hasOutdoorScreen: false, atmosScore: 89, photoUrl: null,
    distanceKm: 0.7, checkIns: 23, atmosphere: 'LIVELY',
  },
  {
    id: 'v3', googlePlaceId: 'gp3', name: 'Stout NYC',
    venueType: 'PUB', address: '133 W 33rd St, New York, NY 10001',
    city: 'New York', latitude: 40.7488, longitude: -73.9932,
    rating: 4.2, reviewCount: 986,
    openingHours: { openNow: true, weekdayText: ['Mon–Sun: 10am–4am'] },
    priceLevel: 2, confidenceLevel: 'LIKELY', isFamilyFriendly: true,
    hasOutdoorScreen: false, atmosScore: 78, photoUrl: null,
    distanceKm: 1.1, checkIns: 11, atmosphere: 'CALM',
  },
  {
    id: 'v4', googlePlaceId: 'gp4', name: 'FIFA Fan Zone — Central Park',
    venueType: 'FAN_ZONE', address: 'Central Park South, New York, NY',
    city: 'New York', latitude: 40.7677, longitude: -73.9717,
    rating: 4.8, reviewCount: 5200,
    openingHours: { openNow: true, weekdayText: ['Match days only: 2h before KO'] },
    priceLevel: 1, confidenceLevel: 'CONFIRMED', isFamilyFriendly: true,
    hasOutdoorScreen: true, atmosScore: 98, photoUrl: null,
    distanceKm: 1.4, checkIns: 142, atmosphere: 'PACKED',
  },
  {
    id: 'v5', googlePlaceId: 'gp5', name: 'Foley\'s NY',
    venueType: 'SPORTS_BAR', address: '18 W 33rd St, New York, NY 10001',
    city: 'New York', latitude: 40.7484, longitude: -73.9874,
    rating: 4.3, reviewCount: 1234,
    openingHours: { openNow: false, weekdayText: ['Mon–Sun: 11am–2am'] },
    priceLevel: 2, confidenceLevel: 'LIKELY', isFamilyFriendly: false,
    hasOutdoorScreen: false, atmosScore: 82, photoUrl: null,
    distanceKm: 1.8, checkIns: 0, atmosphere: 'CALM',
  },
];

const RADAR_HOTSPOTS = [
  { latitude: 40.7614, longitude: -74.0012, intensity: 0.95, checkIns: 47, venueName: 'The Ainsworth', atmosphere: 'PACKED' },
  { latitude: 40.7305, longitude: -73.9896, intensity: 0.60, checkIns: 23, venueName: "Nevada Smith's", atmosphere: 'LIVELY' },
  { latitude: 40.7677, longitude: -73.9717, intensity: 1.00, checkIns: 142, venueName: 'FIFA Fan Zone', atmosphere: 'PACKED' },
  { latitude: 40.7488, longitude: -73.9932, intensity: 0.30, checkIns: 11, venueName: 'Stout NYC', atmosphere: 'CALM' },
  // Scattered anonymous check-ins
  { latitude: 40.7550, longitude: -73.9850, intensity: 0.4, checkIns: 8,  atmosphere: 'LIVELY' },
  { latitude: 40.7430, longitude: -74.0050, intensity: 0.2, checkIns: 4,  atmosphere: 'CALM' },
  { latitude: 40.7700, longitude: -73.9780, intensity: 0.7, checkIns: 31, atmosphere: 'LIVELY' },
];

// ── Helper: enrich match with relations ───────────────────────────────────

function enrichMatch(m: any) {
  const homeTeam = TEAMS.find(t => t.id === m.homeTeamId) ?? null;
  const awayTeam = TEAMS.find(t => t.id === m.awayTeamId) ?? null;
  const stadium  = STADIUMS.find(s => s.id === m.stadiumId) ?? null;
  const odds     = ODDS.filter(o => o.matchId === m.id);
  const broadcasts = BROADCASTS.filter(b => b.matchId === m.id);

  const events = (m.events ?? []).map((e: any) => ({
    ...e,
    matchId: m.id,
  }));

  return { ...m, homeTeam, awayTeam, stadium, odds, broadcasts, events };
}

// ── Routes ────────────────────────────────────────────────────────────────

app.get('/health', (_req, res) => res.json({ status: 'ok', mode: 'mock', ts: new Date() }));

// Matches
app.get('/matches', (req, res) => {
  let results = MATCHES;
  const { date, status, teamId, round } = req.query as any;

  if (status) results = results.filter(m => m.status === status);
  if (round)  results = results.filter(m => m.round === round);
  if (teamId) results = results.filter(m => m.homeTeamId === teamId || m.awayTeamId === teamId);
  if (date)   results = results.filter(m => m.kickoffUtc.startsWith(date));

  const enriched = results.map(enrichMatch);
  res.json({ matches: enriched, total: enriched.length });
});

app.get('/matches/live', (_req, res) => {
  const live = MATCHES.filter(m =>
    ['LIVE', 'HALF_TIME', 'EXTRA_TIME', 'PENALTY_SHOOTOUT'].includes(m.status)
  ).map(enrichMatch);
  res.json(live);
});

app.get('/matches/:id', (req, res) => {
  const match = MATCHES.find(m => m.id === req.params.id);
  if (!match) return res.status(404).json({ error: 'Not found' });
  res.json(enrichMatch(match));
});

// Teams
app.get('/teams', (_req, res) => res.json(TEAMS));
app.get('/teams/:id', (req, res) => {
  const team = TEAMS.find(t => t.id === req.params.id);
  if (!team) return res.status(404).json({ error: 'Not found' });
  res.json(team);
});
app.get('/teams/:id/path-to-final', (req, res) => {
  const rounds = MATCHES
    .filter(m => ['Round of 16', 'QF', 'SF', 'Final'].includes(m.round))
    .map(enrichMatch);
  res.json(rounds);
});

// Stadiums
app.get('/stadiums', (_req, res) => res.json(STADIUMS));
app.get('/stadiums/:id', (req, res) => {
  const s = STADIUMS.find(s => s.id === req.params.id);
  if (!s) return res.status(404).json({ error: 'Not found' });
  res.json(s);
});

// Odds
app.get('/odds/:matchId', (req, res) => {
  res.json(ODDS.filter(o => o.matchId === req.params.matchId));
});

// Groups
app.get('/groups/:id/standings', (req, res) => {
  const standings = TEAMS.slice(0, 4).map((t, i) => ({
    teamId: t.id, team: t,
    played: 2, won: 2 - i % 2, drawn: 0, lost: i % 2,
    goalsFor: 4 - i, goalsAgainst: i, goalDiff: 4 - i * 2, points: (2 - i % 2) * 3,
    position: i + 1,
  }));
  res.json(standings);
});

// Venues / Where to Watch
app.get('/venues/watch', (req, res) => {
  const { sort = 'closest' } = req.query as any;
  let venues = [...MOCK_VENUES];

  if (sort === 'highest_rated') venues.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
  else if (sort === 'best_atmosphere') {
    const order = { PACKED: 0, LIVELY: 1, CALM: 2 };
    venues.sort((a, b) => order[a.atmosphere as keyof typeof order] - order[b.atmosphere as keyof typeof order]);
  } else {
    venues.sort((a, b) => a.distanceKm - b.distanceKm);
  }

  res.json({ venues, total: venues.length, queryLocation: { latitude: 40.7614, longitude: -74.006 } });
});

app.get('/venues/radar/:matchId', (_req, res) => {
  res.json({
    matchId: _req.params.matchId,
    hotspots: RADAR_HOTSPOTS,
    totalCheckIns: RADAR_HOTSPOTS.reduce((s, h) => s + h.checkIns, 0),
    updatedAt: new Date().toISOString(),
  });
});

app.post('/venues/check-in', (req, res) => {
  console.log('[check-in]', req.body);
  res.json({ ok: true });
});

// Broadcasts
app.get('/broadcasts', (req, res) => {
  const { matchId } = req.query as any;
  res.json(matchId ? BROADCASTS.filter(b => b.matchId === matchId) : BROADCASTS);
});

const PORT = process.env.PORT ?? 4000;
app.listen(PORT, () =>
  console.log(`\n🌍 Mock API running at http://localhost:${PORT}\n`)
);
