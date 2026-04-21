# API Integrations

## 1. API-Football (Match Data + Live Scores)

**Provider:** RapidAPI — `api-football-v1.p.rapidapi.com`  
**Used for:** All match data, live scores, events, standings, squad info

### Key Endpoints

```
GET /fixtures?league=1&season=2026              All WC 2026 fixtures
GET /fixtures?league=1&season=2026&live=all     Currently live matches
GET /standings?league=1&season=2026             Group standings
GET /fixtures/events?fixture={id}               Match timeline events
```

### Polling Strategy

- **Live matches:** Every 15 seconds (triggered automatically when live match exists)
- **Scheduled fixtures:** Every 60 minutes (low priority background sync)
- **Standings:** Every 5 minutes during matchdays

### Cost Notes

- RapidAPI free tier: 100 requests/day — insufficient for live matches
- Required plan: **Pro** ($29.99/mo) — 7,500 requests/day
- During live matches: ~5,760 requests/day (4 req/min × 24h)

---

## 2. The Odds API

**Endpoint:** `https://api.the-odds-api.com/v4`  
**Used for:** Pre-match and live H2H odds (Home / Draw / Away)

### Key Endpoints

```
GET /sports/soccer_fifa_world_cup/odds
    ?regions=us,uk,eu
    &markets=h2h
    &oddsFormat=decimal
```

### Response Shape

```json
{
  "id": "abc123",
  "sport_key": "soccer_fifa_world_cup",
  "home_team": "Argentina",
  "away_team": "France",
  "commence_time": "2026-07-19T22:00:00Z",
  "bookmakers": [
    {
      "key": "draftkings",
      "title": "DraftKings",
      "markets": [{
        "key": "h2h",
        "outcomes": [
          { "name": "Argentina", "price": 2.10 },
          { "name": "Draw", "price": 3.40 },
          { "name": "France", "price": 3.20 }
        ]
      }]
    }
  ]
}
```

### Cost Notes

- Free tier: 500 requests/month — sufficient for testing
- Paid: ~$50/mo for 10k requests — covers 60s polling for match days

---

## 3. Google Places API

**Endpoint:** `https://maps.googleapis.com/maps/api/place`  
**Used for:** Venue discovery (Where to Watch), place details, photos

### Key Endpoints

```
GET /nearbysearch/json
    ?location=40.7128,-74.0060
    &radius=5000
    &keyword=sports+bar+soccer
    &key={API_KEY}

GET /details/json
    ?place_id={id}
    &fields=name,rating,opening_hours,website,geometry,...
    &key={API_KEY}

GET /photo
    ?photo_reference={ref}
    &maxwidth=800
    &key={API_KEY}
```

### Caching Strategy

Google Places results are cached in our PostgreSQL `venues` table. A venue is only
re-fetched from Google if it's more than 7 days old. This minimises API cost dramatically.

### Cost Notes

- Nearby Search: $32/1000 requests
- Place Details: $17/1000 requests  
- Photo: $7/1000 requests
- Estimated usage: ~$50/month for 16 host cities × initial seeding + ongoing

---

## 4. Mapbox

**SDK:** `@rnmapbox/maps` for React Native  
**Used for:** Interactive maps, heatmaps, venue markers, stadium navigation

### Features Used

| Feature | Mapbox API |
|---|---|
| Dark base map | `MapboxGL.StyleURL.Dark` |
| Venue markers | `MapboxGL.MarkerView` |
| Match Radar heatmap | `MapboxGL.HeatmapLayer` |
| Stadium map | `MapboxGL.MapView` (static, zoom disabled) |
| Directions link | Opens native Maps app |

### Access Token

Set in `EXPO_PUBLIC_MAPBOX_TOKEN`. Mapbox public tokens are safe to expose in mobile apps.

### Cost Notes

- Free: 50,000 map loads/month
- Pay-as-you-go: $5/1000 loads beyond free tier
- Estimated: ~500k loads/month at peak = ~$2,250/mo (major event period only)

---

## 5. OpenWeatherMap

**Endpoint:** `https://api.openweathermap.org/data/2.5`  
**Used for:** Match-day weather for each stadium city

### Key Endpoint

```
GET /weather
    ?q=Mexico City,MX
    &appid={API_KEY}
    &units=metric
```

### Cost Notes

- Free tier: 1,000 calls/day — sufficient
- Weather only shown on stadium/match detail pages, low request volume

---

## 6. JustWatch / Streaming Availability

**Note:** JustWatch does not offer an official public API. Options:

1. **streaming-availability API** (RapidAPI) — covers major platforms by country
2. **Manual editorial data** — curate broadcast data per match for the 16 host countries
3. **Partner with broadcasters** — FIFA official broadcast partners include:
   - USA: Fox Sports, Telemundo
   - Canada: CTV, TSN, RDS
   - Mexico: TV Azteca, TUDN

**Recommended approach:** Manual broadcast seeding via `prisma/seed.ts` for
known official broadcast rights holders. Update before each match window.
