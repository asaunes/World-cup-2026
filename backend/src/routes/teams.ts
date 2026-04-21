import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

router.get('/', async (_req, res, next) => {
  try {
    const teams = await prisma.team.findMany({
      orderBy: { name: 'asc' },
      include: { group: { select: { name: true } } },
    });
    res.json(teams);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const team = await prisma.team.findUniqueOrThrow({
      where: { id: req.params.id },
      include: { group: true },
    });
    res.json(team);
  } catch (err) {
    next(err);
  }
});

// GET /teams/:id/path-to-final — their scheduled/possible knockout matches
router.get('/:id/path-to-final', async (req, res, next) => {
  try {
    const teamId = req.params.id;

    const knockoutRounds = ['Round of 32', 'Round of 16', 'QF', 'SF', 'Final'];

    const matches = await prisma.match.findMany({
      where: {
        round: { in: knockoutRounds },
        OR: [
          { homeTeamId: teamId },
          { awayTeamId: teamId },
          // Include scheduled TBD matches in the team's potential bracket slot
          { homeTeamId: null },
          { awayTeamId: null },
        ],
      },
      include: {
        homeTeam: { select: { id: true, name: true, shortName: true, flagUrl: true, code: true } },
        awayTeam: { select: { id: true, name: true, shortName: true, flagUrl: true, code: true } },
        stadium: { select: { name: true, city: true } },
      },
      orderBy: { kickoffUtc: 'asc' },
    });

    res.json(matches);
  } catch (err) {
    next(err);
  }
});

export default router;
