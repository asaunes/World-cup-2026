# WorldCup Companion 2026 — System Architecture

## Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    MOBILE CLIENTS                            │
│            iOS (React Native) + Android (React Native)      │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTPS / REST
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                   VERCEL EDGE NETWORK                        │
│              CDN + Global Edge Functions                     │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│               WORLDCUP API  (Node.js + Express)              │
│                                                              │
│  /matches      ← live scores, schedule, events              │
│  /teams        ← team data, standings, path-to-final        │
│  /stadiums     ← venue info, maps                           │
│  /odds         ← live odds (decimal / american)             │
│  /venues       ← Where to Watch, Match Radar                │
│  /broadcasts   ← TV / streaming schedule                    │
│                                                              │
│  Background Jobs:                                            │
│    liveSync  — API-Football poll every 15s (live only)       │
│    oddsSync  — The Odds API poll every 60s                   │
└──────────────────────────┬──────────────────────────────────┘
                           │
          ┌────────────────┼──────────────────────┐
          ▼                ▼                       ▼
┌──────────────┐  ┌──────────────────┐  ┌──────────────────────┐
│  SUPABASE    │  │  EXTERNAL APIs   │  │   SUPABASE REALTIME  │
│  PostgreSQL  │  │                  │  │   (live score push   │
│              │  │ API-Football     │  │    to mobile)        │
│  All data    │  │ The Odds API     │  └──────────────────────┘
│  persisted   │  │ Google Places    │
│  here        │  │ OpenWeatherMap   │
└──────────────┘  │ Mapbox           │
                  └──────────────────┘
```

## Data Flow: Live Match Score

```
API-Football ──(15s poll)──► liveSync job
                                   │
                                   ▼
                             Prisma upsert
                           (PostgreSQL/Supabase)
                                   │
                                   ▼
                        Supabase Realtime pub
                                   │
                                   ▼
                    Mobile React Query refetch
                    (stale: 15s, interval: 15s)
                                   │
                                   ▼
                          MatchCard UI update
```

## Data Flow: Where to Watch

```
User opens WhereToWatch
        │
        ▼
expo-location GPS fix
        │
        ▼
GET /venues/watch?lat=&lng=&matchId=&sort=closest
        │
        ▼
Check DB cache (venues within radius)
        │
        ├── Cache hit (>5 venues) ──► enrich + sort ──► response
        │
        └── Cache miss ──► Google Places API
                               │
                               ▼
                         Upsert to DB
                               │
                               ▼
                     Enrich with match confidence
                     + live check-in counts
                               │
                               ▼
                         Sort + respond
```

## Database Indexes

Key indexes for performance:

| Table | Index | Why |
|---|---|---|
| matches | kickoffUtc | Date range queries |
| matches | status | Live match queries |
| venues | latitude, longitude | Geo proximity queries |
| venues | city | City-based searches |
| radar_check_ins | matchId | Radar aggregation |
| radar_check_ins | expiresAt | Cleanup queries |
| odds | matchId, fetchedAt | Latest odds lookup |

## Caching Strategy

| Data | TTL | Strategy |
|---|---|---|
| Live match scores | 15s | React Query interval refetch |
| Odds | 60s | React Query interval refetch |
| Venue details | 1h | DB cache + stale-while-revalidate |
| Standings | 5min | React Query staleTime |
| Static (teams, stadiums) | 24h | React Query staleTime |

## Scalability Notes

- **Vercel functions** automatically scale to handle match-day traffic spikes
- **Supabase connection pooling** (PgBouncer) handles concurrent DB connections
- **Google Places** results cached in DB to minimize API quota usage
- **Match Radar check-ins** expire after 3h, keeping the table lean
- **Odds records** pruned to last 9 per match to cap table growth
