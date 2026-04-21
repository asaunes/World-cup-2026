# Deployment Strategy — WorldCup Companion 2026

## Overview

| Layer | Provider | Why |
|---|---|---|
| API Server | Vercel (Node.js) | Edge network, auto-scale, zero-config deployments |
| Database | Supabase (PostgreSQL) | Managed Postgres + Realtime + Row-level security |
| Mobile App | Expo EAS Build | OTA updates, App Store / Play Store delivery |
| Maps | Mapbox | Best-in-class dark mode maps, offline support |
| CDN/Media | Supabase Storage | Stadium images, team flags |

---

## Backend: Vercel Deployment

### Initial Setup

```bash
# Install Vercel CLI
npm i -g vercel

# From project root
cd backend
vercel --prod

# Set environment variables
vercel env add RAPIDAPI_KEY
vercel env add ODDS_API_KEY
vercel env add GOOGLE_PLACES_API_KEY
vercel env add DATABASE_URL
```

### Environment Variables

All secrets stored in Vercel dashboard, never in code:

- `DATABASE_URL` — Supabase connection string (PgBouncer mode)
- `RAPIDAPI_KEY` — API-Football key
- `ODDS_API_KEY` — The Odds API key
- `GOOGLE_PLACES_API_KEY` — Google Places key
- `OPENWEATHER_API_KEY` — OpenWeather key

### CI/CD Pipeline (GitHub Actions)

```yaml
# .github/workflows/deploy.yml
on:
  push:
    branches: [main]
    paths: ['backend/**']

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          vercel-args: '--prod'
          working-directory: backend
```

---

## Database: Supabase Setup

```bash
# Run migrations
cd backend
DATABASE_URL="your-supabase-url" npx prisma migrate deploy

# Seed initial data (teams, stadiums, matches)
DATABASE_URL="your-supabase-url" npx tsx prisma/seed.ts
```

### Supabase Realtime

Enable Realtime on `matches` table for live score push:

```sql
-- In Supabase SQL editor
ALTER TABLE matches REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE matches;
```

---

## Mobile: Expo EAS

### Initial Setup

```bash
npm install -g eas-cli
eas login
eas build:configure
```

### Build Profiles (eas.json)

```json
{
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "ios": { "simulator": false },
      "android": { "buildType": "apk" }
    },
    "production": {
      "autoIncrement": true
    }
  },
  "submit": {
    "production": {
      "ios": { "appleId": "your@email.com" },
      "android": { "serviceAccountKeyPath": "google-service-key.json" }
    }
  }
}
```

### Build Commands

```bash
# iOS production build
eas build --platform ios --profile production

# Android production build
eas build --platform android --profile production

# Submit to stores
eas submit --platform ios --profile production
eas submit --platform android --profile production

# OTA update (no store review required)
eas update --branch production --message "Live odds fix"
```

---

## World Cup Timeline

| Date | Action |
|---|---|
| -90 days | Set up infrastructure, seed all 104 fixtures |
| -30 days | Beta testing, load testing, App Store submission |
| -14 days | App Store / Play Store approval |
| -7 days | Pre-load all team data, stadium data, broadcast schedules |
| -1 day | Final smoke test on all environments |
| Jun 11, 2026 | **Opening Match: Mexico City** |
| Jul 19, 2026 | **Final: MetLife Stadium** |

---

## Load Testing

Expected peak: ~500k concurrent users during high-profile matches (USA, Brazil).

Vercel auto-scales. Database is the bottleneck — use Supabase Pro for:
- PgBouncer connection pooling
- Read replicas for /venues and /stadiums

Recommended load test before opening match:
```bash
# Artillery load test
artillery run load-test.yml --output results.json
```

---

## Monitoring

- **Vercel Analytics** — request latency, error rates
- **Supabase Dashboard** — query performance, connection count  
- **Sentry** (recommended) — mobile crash reporting
- **Uptime Robot** — API health check alerts
