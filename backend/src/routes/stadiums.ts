import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

router.get('/', async (_req, res, next) => {
  try {
    const stadiums = await prisma.stadium.findMany({
      orderBy: { country: 'asc' },
    });
    res.json(stadiums);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const stadium = await prisma.stadium.findUniqueOrThrow({
      where: { id: req.params.id },
    });
    res.json(stadium);
  } catch (err) {
    next(err);
  }
});

export default router;
