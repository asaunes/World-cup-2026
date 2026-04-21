import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

const TEAM_INCLUDE = {
  select: {
    id: true, fifaId: true, name: true, shortName: true,
    code: true, flagUrl: true, confederation: true, fifaRanking: true,
  },
};

const MATCH_INCLUDE = {
  homeTeam: { select: TEAM_INCLUDE.select },
  awayTeam: { select: TEAM_INCLUDE.select },
  stadium: true,
  events: { orderBy: { minute: 'asc' as const } },
  broadcasts: true,
  odds: {
    orderBy: { fetchedAt: 'desc' as const },
    take: 1,
  },
};

// GET /matches — list with optional filters
router.get('/', async (req, res, next) => {
  try {
    const { date, status, teamId, round, stadiumId } = req.query;

    const where: Record<string, unknown> = {};

    if (date) {
      const start = new Date(`${date}T00:00:00Z`);
      const end = new Date(`${date}T23:59:59Z`);
      where.kickoffUtc = { gte: start, lte: end };
    }

    if (status) where.status = status;
    if (round) where.round = round;
    if (stadiumId) where.stadiumId = stadiumId;

    if (teamId) {
      where.OR = [{ homeTeamId: teamId }, { awayTeamId: teamId }];
    }

    const matches = await prisma.match.findMany({
      where,
      include: MATCH_INCLUDE,
      orderBy: { kickoffUtc: 'asc' },
    });

    res.json({ matches, total: matches.length });
  } catch (err) {
    next(err);
  }
});

// GET /matches/live
router.get('/live', async (_req, res, next) => {
  try {
    const matches = await prisma.match.findMany({
      where: {
        status: { in: ['LIVE', 'HALF_TIME', 'EXTRA_TIME', 'PENALTY_SHOOTOUT'] },
      },
      include: MATCH_INCLUDE,
      orderBy: { kickoffUtc: 'asc' },
    });
    res.json(matches);
  } catch (err) {
    next(err);
  }
});

// GET /matches/:id
router.get('/:id', async (req, res, next) => {
  try {
    const match = await prisma.match.findUniqueOrThrow({
      where: { id: req.params.id },
      include: MATCH_INCLUDE,
    });
    res.json(match);
  } catch (err) {
    next(err);
  }
});

export default router;
