import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// GET /broadcasts?matchId=&countryCode=
router.get('/', async (req, res, next) => {
  try {
    const { matchId, countryCode } = req.query as Record<string, string>;

    const where: Record<string, unknown> = {};
    if (matchId) where.matchId = matchId;
    if (countryCode) where.countryCode = countryCode.toUpperCase();

    const broadcasts = await prisma.broadcast.findMany({
      where,
      orderBy: [{ channelType: 'asc' }, { channelName: 'asc' }],
    });

    res.json(broadcasts);
  } catch (err) {
    next(err);
  }
});

export default router;
