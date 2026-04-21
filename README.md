# WorldCup Companion 2026

**The ultimate FIFA World Cup 2026 companion app — for fans at home and fans in the host cities.**

---

## App Concept

WorldCup Companion 2026 is a premium mobile application built for the 48-team, three-nation FIFA World Cup held across the USA, Canada, and Mexico. It serves two audiences simultaneously:

- **Home viewers** — live scores, odds, streaming info, TV schedules, bracket visualization
- **Traveling fans** — stadium navigation, nearby watch venues, fan zones, Match Radar heatmaps, local transport

The flagship feature — **Where to Watch the Match** — uses GPS, Google Places, and crowd-sourced data to instantly surface the best nearby venue for every match, rated by atmosphere, distance, and confidence.

---

## Feature List

### Core Match Features
- Full 2026 World Cup schedule (Group stage → Final, 104 matches)
- Live scores updating every 15 seconds via API-Football
- Match timeline with goals, cards, substitutions
- Pre-match and in-match live odds (Home / Draw / Away) via The Odds API
- Tournament bracket with possible path-to-final for each team
- Auto local time conversion for all match times
- Push notifications for goals, KO, half-time, full-time

### Where to Watch the Match (Flagship)
- GPS-based venue discovery with manual city override
- Venue types: sports bars, pubs, restaurants, fan zones, hotel bars, official FIFA screening sites
- Confidence labels: **Confirmed** / **Likely** / **Nearby Option**
- Venue cards: name, rating, review count, distance, address, hours, phone, website, map pin
- Sort: closest · highest rated · open now · best sports atmosphere
- Filter: sports bar · pub · restaurant · fan zone · family friendly · walking distance
- Direct link to Maps for turn-by-turn directions
- Never falsely claims a venue shows the match unless confirmed

### Match Radar (Viral Feature)
- Real-time heatmap of fans gathering to watch a match
- Fan hotspots updated as crowd density rises
- Atmosphere labels: **Packed** / **Lively** / **Calm**
- Trending venues surfaced automatically
- Anonymous crowd contribution (opt-in check-in)

### Team Pages
- Squad info, group table, all match results
- Tournament bracket with advancing scenarios
- Head-to-head stats

### Stadium Pages
- Stadium image, capacity, city, transport links
- Hosted matches list
- Interactive Mapbox stadium map
- Walking routes from transport hubs

### Map Tab
- Mapbox interactive map: stadiums, bars, fan zones, transport
- Match Radar heatmap overlay
- Filter by venue type

### Streaming & TV
- Local streaming/TV info per match (JustWatch / streaming availability API)
- Country-aware broadcast schedule

### Weather
- Match-day weather for every stadium city via OpenWeather

### Profile / Personalization
- Favorite teams with quick-access
- Personalized match reminders
- Predictions leaderboard

---

## Navigation Structure

```
Bottom Tab Navigator
├── Home          — Dashboard: live, today, nearby, Match Radar preview
├── Matches       — Full schedule + filters (group/date/team)
├── Live          — Live matches in progress
├── Teams         — 48-team list → Team detail + bracket
├── Stadiums      — 16 venue list → Stadium detail + map
├── Map           — Full interactive Mapbox map
└── Profile       — Favorites, notifications, settings

Stack Navigators (pushed from tabs)
├── MatchDetail       — Score + timeline + odds + Where to Watch
├── WhereToWatch      — Venue search + map
├── MatchRadar        — Heatmap screen
├── TeamDetail        — Team page + bracket
└── StadiumDetail     — Stadium page + interactive map
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Mobile | React Native 0.74, TypeScript 5 |
| Navigation | React Navigation 6 |
| State | Zustand + React Query |
| Maps | Mapbox SDK for React Native |
| Backend | Node.js 20, Express 5, TypeScript |
| ORM | Prisma 5 |
| Database | PostgreSQL 16 (Supabase) |
| Realtime | Supabase Realtime |
| Hosting | Vercel (API), Supabase (DB + Auth) |
| Push | Expo Notifications / FCM |

---

## APIs

| Feature | API |
|---|---|
| Match data + live scores | API-Football (RapidAPI) |
| Live odds | The Odds API |
| Venue discovery | Google Places API |
| Maps | Mapbox |
| Streaming availability | JustWatch Unofficial / streaming-availability |
| Weather | OpenWeatherMap |

---

## Project Structure

```
World-cup-2026/
├── mobile/              React Native app
│   └── src/
│       ├── components/  Shared UI components
│       ├── screens/     All app screens
│       ├── navigation/  React Navigation config
│       ├── services/    API client layer
│       ├── store/       Zustand global state
│       ├── hooks/       Custom hooks
│       └── types/       TypeScript types
├── backend/             Node.js + Express API
│   ├── prisma/          Database schema + migrations
│   └── src/
│       ├── routes/      REST endpoints
│       └── services/    Business logic + external APIs
└── docs/                Architecture + deployment docs
```

---

## Viral Growth Strategy

1. **Match Radar** — shareable heatmap screenshots go viral on social media
2. **Check-in crowds** — "256 fans watching here right now" social proof
3. **Bracket predictions** — share your predicted bracket as an image
4. **Goal alerts** — push with "🔥 GOAL — Argentina 2–1 France" drives re-opens
5. **Stadium photo wall** — user-submitted photos from host cities
6. **Daily leaderboard** — predictions ranking shared by fans
7. **Fan Passport** — badge for each host city visited, shareable profile card

---

## Host Cities 2026

**USA (11):** New York/NJ, Los Angeles, Dallas, San Francisco Bay Area, Miami, Seattle, Boston, Kansas City, Atlanta, Houston, Philadelphia  
**Canada (2):** Toronto, Vancouver  
**Mexico (3):** Mexico City, Guadalajara, Monterrey
