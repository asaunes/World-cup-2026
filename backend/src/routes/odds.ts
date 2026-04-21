import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// GET /odds/:matchId — most recent odds for a match
router.get('/:matchId', async (req, res, next) => {
  try {
    const odds = await prisma.odds.findMany({
      where: { matchId: req.params.matchId },
      orderBy: { fetchedAt: 'desc' },
      take: 5,
    });
    res.json(odds);
  } catch (err) {
    next(err);
  }
});

export default router;
