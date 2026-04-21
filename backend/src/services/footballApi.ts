// API-Football (via RapidAPI) — live scores + match data

import axios from 'axios';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const client = axios.create({
  baseURL: 'https://api-football-v1.p.rapidapi.com/v3',
  headers: {
    'X-RapidAPI-Key': process.env.RAPIDAPI_KEY!,
    'X-RapidAPI-Host': 'api-football-v1.p.rapidapi.com',
  },
});

const WC_2026_LEAGUE_ID = 1; // FIFA World Cup league ID on API-Football
const WC_2026_SEASON = 2026;

export const footballApiService = {
  // Fetch and upsert all fixtures for WC 2026
  async syncFixtures() {
    const res = await client.get('/fixtures', {
      params: { league: WC_2026_LEAGUE_ID, season: WC_2026_SEASON },
    });

    const fixtures: any[] = res.data.response ?? [];
    console.log(`Syncing ${fixtures.length} fixtures from API-Football`);

    for (const f of fixtures) {
      await upsertMatch(f);
    }
  },

  // Fetch live fixtures only (called every 15s during live matches)
  async syncLiveFixtures() {
    const res = await client.get('/fixtures', {
      params: { league: WC_2026_LEAGUE_ID, season: WC_2026_SEASON, live: 'all' },
    });

    const fixtures: any[] = res.data.response ?? [];

    for (const f of fixtures) {
      await upsertMatch(f);
      await upsertEvents(f);
    }

    return fixtures.length;
  },

  // Fetch standings
  async syncStandings() {
    const res = await client.get('/standings', {
      params: { league: WC_2026_LEAGUE_ID, season: WC_2026_SEASON },
    });

    const standings: any[] = res.data.response?.[0]?.league?.standings ?? [];

    for (const group of standings) {
      for (const entry of group) {
        const team = await prisma.team.findFirst({
          where: { fifaId: entry.team.id },
        });
        if (!team || !team.groupId) continue;

        await prisma.groupStanding.upsert({
          where: { groupId_teamId: { groupId: team.groupId, teamId: team.id } },
          update: {
            played: entry.all.played,
            won: entry.all.win,
            drawn: entry.all.draw,
            lost: entry.all.lose,
            goalsFor: entry.all.goals.for,
            goalsAgainst: entry.all.goals.against,
            goalDiff: entry.goalsDiff,
            points: entry.points,
            position: entry.rank,
          },
          create: {
            groupId: team.groupId,
            teamId: team.id,
            played: entry.all.played,
            won: entry.all.win,
            drawn: entry.all.draw,
            lost: entry.all.lose,
            goalsFor: entry.all.goals.for,
            goalsAgainst: entry.all.goals.against,
            goalDiff: entry.goalsDiff,
            points: entry.points,
            position: entry.rank,
          },
        });
      }
    }
  },
};

// ── Internal helpers ───────────────────────────────────────────────────────

async function upsertMatch(f: any) {
  const fixture = f.fixture;
  const teams = f.teams;
  const goals = f.goals;
  const score = f.score;

  const homeTeam = await prisma.team.findFirst({ where: { fifaId: teams.home.id } });
  const awayTeam = await prisma.team.findFirst({ where: { fifaId: teams.away.id } });
  const stadium = await prisma.stadium.findFirst({ where: { fifaId: fixture.venue?.id ?? 0 } });

  const status = mapStatus(fixture.status.short);

  await prisma.match.upsert({
    where: { apiFootballId: fixture.id },
    update: {
      status,
      homeScore: goals.home ?? undefined,
      awayScore: goals.away ?? undefined,
      homePenScore: score.penalty?.home ?? undefined,
      awayPenScore: score.penalty?.away ?? undefined,
      minute: fixture.status.elapsed ?? undefined,
    },
    create: {
      apiFootballId: fixture.id,
      round: f.league.round ?? 'Group Stage',
      kickoffUtc: new Date(fixture.date),
      status,
      homeTeamId: homeTeam?.id ?? null,
      awayTeamId: awayTeam?.id ?? null,
      homeScore: goals.home ?? undefined,
      awayScore: goals.away ?? undefined,
      stadiumId: stadium?.id ?? null,
      minute: fixture.status.elapsed ?? undefined,
    },
  });
}

async function upsertEvents(f: any) {
  const events: any[] = f.events ?? [];
  const match = await prisma.match.findFirst({
    where: { apiFootballId: f.fixture.id },
  });
  if (!match) return;

  for (const ev of events) {
    const type = mapEventType(ev.type, ev.detail);
    if (!type) continue;

    const team = await prisma.team.findFirst({ where: { fifaId: ev.team.id } });

    await prisma.matchEvent.upsert({
      where: {
        id: `${match.id}-${ev.time.elapsed}-${ev.type}-${ev.player?.id ?? 0}`,
      },
      update: {},
      create: {
        id: `${match.id}-${ev.time.elapsed}-${ev.type}-${ev.player?.id ?? 0}`,
        matchId: match.id,
        minute: ev.time.elapsed,
        extraMinute: ev.time.extra ?? undefined,
        type,
        teamId: team?.id ?? undefined,
        playerName: ev.player?.name ?? undefined,
        assistName: ev.assist?.name ?? undefined,
        detail: ev.detail,
      },
    });
  }
}

function mapStatus(apiStatus: string): string {
  const map: Record<string, string> = {
    TBD: 'SCHEDULED', NS: 'SCHEDULED',
    '1H': 'LIVE', HT: 'HALF_TIME', '2H': 'LIVE',
    ET: 'EXTRA_TIME', BT: 'EXTRA_TIME',
    P: 'PENALTY_SHOOTOUT',
    FT: 'FINISHED', AET: 'FINISHED', PEN: 'FINISHED',
    SUSP: 'POSTPONED', INT: 'POSTPONED', PST: 'POSTPONED', CANC: 'CANCELLED',
  };
  return map[apiStatus] ?? 'SCHEDULED';
}

function mapEventType(type: string, detail: string): string | null {
  if (type === 'Goal') return 'GOAL';
  if (type === 'Card' && detail === 'Yellow Card') return 'YELLOW_CARD';
  if (type === 'Card' && detail === 'Red Card') return 'RED_CARD';
  if (type === 'subst') return 'SUBSTITUTION';
  if (type === 'Var') return 'VAR';
  return null;
}
