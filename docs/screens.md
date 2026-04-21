# Screen-by-Screen UI Description

## Design Language

- **Dark mode by default** — deep navy `#0A0E1A` background
- **FIFA Green accent** `#00C853` for CTAs and live indicators
- **Premium cards** with subtle shadows, 14px border radius
- **Country flags** displayed prominently next to team names
- **Animated live badge** — pulsing red dot for live matches
- **Score typography** — 42px bold for hero scores, high contrast

---

## 1. Home Screen

**Purpose:** Dashboard. One glance shows everything important right now.

**Layout (top to bottom):**

```
┌─────────────────────────────────────────────────────┐
│  WorldCup          [WC Logo]                         │
│  Companion 2026                                      │
├─────────────────────────────────────────────────────┤
│  LIVE NOW                              [2]           │
│  ┌─────────────────────────────────────────────┐    │
│  │ Group A              🔴 LIVE  47'            │    │
│  │  🇧🇷 Brazil    2  –  1  Argentina 🇦🇷        │    │
│  │  MetLife · New York                          │    │
│  └─────────────────────────────────────────────┘    │
├─────────────────────────────────────────────────────┤
│  WHERE TO WATCH TONIGHT                              │
│  ┌─────────────────────────────────────────────┐    │
│  │  Find the best spot to watch                 │    │
│  │  Brazil vs Argentina          [📍]           │    │
│  │  Kickoff in 2h 14m · 8:00 PM                │    │
│  │  [Find Nearby Venues →]                     │    │
│  └─────────────────────────────────────────────┘    │
├─────────────────────────────────────────────────────┤
│  MATCH RADAR                                         │
│  ┌─────────────────────────────────────────────┐    │
│  │  🔴 LIVE  Brazil 2–1 Argentina               │    │
│  │  [heatmap dots on dark background]           │    │
│  │  🔥 247 fans watching nearby                 │    │
│  │                    Open Match Radar →        │    │
│  └─────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────┘
```

---

## 2. Matches Screen

**Purpose:** Full schedule with round filters and date groupings.

```
┌─────────────────────────────────────────────────────┐
│  [All] [Group Stage] [R32] [R16] [QF] [SF] [Final]  │
├─────────────────────────────────────────────────────┤
│  MON, JUN 11                                         │
│  ┌─────────────────────────────────────────────┐    │
│  │ Group A                    11:00 AM          │    │
│  │  🇲🇽 Mexico    —    🇨🇦 Canada               │    │
│  └─────────────────────────────────────────────┘    │
│  ┌─────────────────────────────────────────────┐    │
│  │ Group A                     2:00 PM          │    │
│  │  🇺🇸 USA       —    🇩🇪 Germany               │    │
│  └─────────────────────────────────────────────┘    │
│  TUE, JUN 12                                         │
│  [more matches...]                                   │
└─────────────────────────────────────────────────────┘
```

---

## 3. Match Detail Screen

**Purpose:** Complete match information including real-time data.

```
┌─────────────────────────────────────────────────────┐
│  GROUP A · MATCHDAY 1        🔴 LIVE  47'            │
│                                                      │
│  🇧🇷 Brazil        2  –  1  Argentina 🇦🇷            │
│                                                      │
│  Vinicius Jr. ⚽ 23'                                  │
│  Raphinha    ⚽ 38'               Messi ⚽ 41'         │
│  🏟️ MetLife Stadium · New York                       │
├─────────────────────────────────────────────────────┤
│  [📍  Where to Watch  Find nearby bars, pubs... →]  │
├─────────────────────────────────────────────────────┤
│  LIVE ODDS · DraftKings                              │
│  ┌───────┐  ┌───────┐  ┌───────┐                   │
│  │  BRA  │  │ Draw  │  │  ARG  │                   │
│  │ 1.75  │  │ 3.80  │  │ 4.20  │                   │
│  └───────┘  └───────┘  └───────┘                   │
├─────────────────────────────────────────────────────┤
│  MATCH TIMELINE                                      │
│  Vinicius Jr  23' ⚽                                  │
│  Raphinha     38' ⚽                                  │
│               41' ⚽  Messi                          │
│               44' 🟨  Otamendi                       │
├─────────────────────────────────────────────────────┤
│  TV & STREAMING                                      │
│  Fox Sports HD        Free TV      ▶ Watch           │
│  Telemundo            Free TV      ▶ Watch           │
│  Fubo TV              Stream       ▶ Watch           │
├─────────────────────────────────────────────────────┤
│  [🔴  Match Radar  See where fans are watching →]   │
└─────────────────────────────────────────────────────┘
```

---

## 4. Where to Watch Screen

**Purpose:** The flagship feature — find the best nearby venue.

```
┌─────────────────────────────────────────────────────┐
│  Brazil vs Argentina                                 │
│  12 venues found · New York, NY                      │
│  [List] [Map]                                        │
├─────────────────────────────────────────────────────┤
│  [📍 Closest] [⭐ Top Rated] [🟢 Open Now] [🔥 Atmos]│
│  [🍺 Sports Bar] [🍻 Pub] [🏟️ Fan Zone] [👨‍👩‍👧 Family]│
├─────────────────────────────────────────────────────┤
│  Confidence levels:                                  │
│  ✓ Confirmed — venue confirmed they'll show it       │
│  ~ Likely — sports bar that typically shows matches  │
│  ◦ Nearby Option — general venue                    │
├─────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────┐    │
│  │ [venue photo]                                │    │
│  │  The Ainsworth Midtown        ✓ Confirmed    │    │
│  │  ★ 4.6 (2,341)               0.3km          │    │
│  │  568 11th Ave · Open until 4 AM              │    │
│  │  🔥 Packed · 47 fans here                    │    │
│  │  [↗ Directions]  [Call]                     │    │
│  └─────────────────────────────────────────────┘    │
│  ┌─────────────────────────────────────────────┐    │
│  │ [venue photo]                                │    │
│  │  Nevada Smith's               ~ Likely       │    │
│  │  ★ 4.4 (1,789)               0.7km          │    │
│  │  Open now · Sports Bar                       │    │
│  │  ⚡ Lively · 23 fans here                    │    │
│  │  [↗ Directions]                             │    │
│  └─────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────┘
```

---

## 5. Match Radar Screen

**Purpose:** Real-time crowd heatmap showing fan gathering locations.

```
┌─────────────────────────────────────────────────────┐
│  ┌─────────────────────────────────────────────┐    │
│  │  1,247                                       │    │
│  │  fans watching nearby                        │    │
│  │  [Calm ●] [Lively ●] [Packed ●]             │    │
│  └─────────────────────────────────────────────┘    │
│                                                      │
│  [Mapbox dark map with orange/red heatmap blobs      │
│   covering densely populated watch areas.            │
│   Fire emoji markers on top venues.                  │
│   Blue pulsing dot = user location.]                 │
│                                                      │
│  ┌────────────────────────────────────┐             │
│  │ Top Spots Right Now                │             │
│  │ #1  The Ainsworth    🔥 Packed 47  │             │
│  │ #2  Nevada Smith's   ⚡ Lively 23  │             │
│  │ #3  Stout NYC        😌 Calm 11    │             │
│  └────────────────────────────────────┘             │
├─────────────────────────────────────────────────────┤
│  [📍 Add me to Match Radar]                         │
│  Anonymous · Expires in 3 hours                      │
└─────────────────────────────────────────────────────┘
```

---

## 6. Team Detail Screen

```
┌─────────────────────────────────────────────────────┐
│  [🇧🇷 large flag]  Brazil            [★ Favorite]   │
│                    CONMEBOL · FIFA #1                 │
│                    Coach: Dorival Júnior              │
├─────────────────────────────────────────────────────┤
│  GROUP STANDINGS                                     │
│  # │ Team        │ P │ W │ D │ L │ GD │ Pts          │
│  1 │ 🇧🇷 Brazil  │ 2 │ 2 │ 0 │ 0 │ +4 │  6           │
│  2 │ 🇦🇷 Arg     │ 2 │ 1 │ 0 │ 1 │ +1 │  3           │
├─────────────────────────────────────────────────────┤
│  PATH TO THE FINAL                                   │
│  ┌────────────────────────────────────┐             │
│  │ Group Stage         ✓ Qualified    │             │
│  └─────────────────┬──────────────────┘             │
│                    ↓                                 │
│  ┌────────────────────────────────────┐             │
│  │ Round of 16    vs TBD  Jul 2       │             │
│  └─────────────────┬──────────────────┘             │
│                    ↓                                 │
│  ┌────────────────────────────────────┐             │
│  │ Quarter-Final  vs TBD  Jul 9       │             │
│  └────────────────────────────────────┘             │
└─────────────────────────────────────────────────────┘
```

---

## 7. Stadium Detail Screen

```
┌─────────────────────────────────────────────────────┐
│  [Stadium aerial photo]                              │
├─────────────────────────────────────────────────────┤
│  MetLife Stadium                                     │
│  East Rutherford, New Jersey, USA 🇺🇸               │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐          │
│  │    👥    │  │    📅    │  │    🌿    │          │
│  │  82,500  │  │   1976   │  │  Hybrid  │          │
│  │ Capacity │  │  Opened  │  │ Surface  │          │
│  └──────────┘  └──────────┘  └──────────┘          │
│  [↗ Get Directions]                                 │
├─────────────────────────────────────────────────────┤
│  Location                                            │
│  [Mapbox dark map — stadium pin, no scroll]          │
├─────────────────────────────────────────────────────┤
│  Matches at this Stadium                             │
│  [Match cards for all hosted matches]                │
└─────────────────────────────────────────────────────┘
```

---

## 8. Map Screen

```
┌─────────────────────────────────────────────────────┐
│  [🏟️ Stadiums] [🍺 Sports Bars] [🎉 Fan Zones]      │
│  [🚇 Transport] [🔴 Match Radar]                     │
├─────────────────────────────────────────────────────┤
│                                                      │
│  [Full-screen Mapbox dark map]                       │
│  • 🏟️ Stadium pins (tappable → StadiumDetail)       │
│  • 🍺 Venue pins (green=confirmed, yellow=likely)    │
│  • Match Radar heatmap overlay when active           │
│  • Blue pulsing dot = user location                  │
│                                                      │
├─────────────────────────────────────────────────────┤
│  🔴 1,247 fans on Match Radar — Open →              │
└─────────────────────────────────────────────────────┘
```
