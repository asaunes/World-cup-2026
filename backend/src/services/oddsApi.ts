// The Odds API — live pre-match and in-play odds

import axios from 'axios';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const client = axios.create({
  baseURL: 'https://api.the-odds-api.com/v4',
  params: { apiKey: process.env.ODDS_API_KEY! },
});

const SPORT_KEY = 'soccer_fifa_world_cup';

export const oddsApiService = {
  async syncOdds() {
    try {
      const res = await client.get(`/sports/${SPORT_KEY}/odds`, {
        params: {
          regions: 'us,uk,eu,au',
          markets: 'h2h',             // head-to-head: home/draw/away
          oddsFormat: 'decimal',
          dateFormat: 'iso',
        },
      });

      const events: any[] = res.data ?? [];
      console.log(`Syncing odds for ${events.length} events`);

      for (const event of events) {
        const match = await findMatchByTeamNames(
          event.home_team,
          event.away_team,
          event.commence_time,
        );
        if (!match) continue;

        for (const bookmaker of event.bookmakers.slice(0, 3)) {
          const h2h = bookmaker.markets?.find((m: any) => m.key === 'h2h');
          if (!h2h) continue;

          const home = h2h.outcomes.find((o: any) => o.name === event.home_team)?.price;
          const away = h2h.outcomes.find((o: any) => o.name === event.away_team)?.price;
          const draw = h2h.outcomes.find((o: any) => o.name === 'Draw')?.price;

          if (!home || !away || !draw) continue;

          await prisma.odds.create({
            data: {
              matchId: match.id,
              bookmaker: bookmaker.title,
              homeWin: home,
              draw,
              awayWin: away,
              homeWinUs: decimalToAmerican(home),
              drawUs: decimalToAmerican(draw),
              awayWinUs: decimalToAmerican(away),
            },
          });
        }
      }

      // Clean up old odds records (keep last 3 per match)
      await cleanOldOdds();
    } catch (err: any) {
      console.error('Odds sync error:', err.message);
    }
  },
};

async function findMatchByTeamNames(
  homeName: string,
  awayName: string,
  kickoffIso: string,
): Promise<{ id: string } | null> {
  const kickoff = new Date(kickoffIso);
  const windowStart = new Date(kickoff.getTime() - 2 * 60 * 60 * 1000);
  const windowEnd = new Date(kickoff.getTime() + 2 * 60 * 60 * 1000);

  const matches = await prisma.match.findMany({
    where: { kickoffUtc: { gte: windowStart, lte: windowEnd } },
    include: {
      homeTeam: { select: { name: true, shortName: true } },
      awayTeam: { select: { name: true, shortName: true } },
    },
  });

  return (
    matches.find((m) => {
      const hName = m.homeTeam?.name?.toLowerCase() ?? '';
      const aName = m.awayTeam?.name?.toLowerCase() ?? '';
      return (
        hName.includes(homeName.toLowerCase().slice(0, 5)) ||
        aName.includes(awayName.toLowerCase().slice(0, 5))
      );
    }) ?? null
  );
}

async function cleanOldOdds() {
  // Keep only the 3 most recent odds entries per match
  const matches = await prisma.match.findMany({ select: { id: true } });
  for (const match of matches) {
    const odds = await prisma.odds.findMany({
      where: { matchId: match.id },
      orderBy: { fetchedAt: 'desc' },
      skip: 9, // keep last 9 (3 bookmakers × 3 snapshots)
    });
    if (odds.length) {
      await prisma.odds.deleteMany({ where: { id: { in: odds.map((o) => o.id) } } });
    }
  }
}

function decimalToAmerican(decimal: number): number {
  if (decimal >= 2) return Math.round((decimal - 1) * 100);
  return Math.round(-100 / (decimal - 1));
}
