import { Request, Response, NextFunction } from 'express';

export function errorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  // Prisma "not found" errors
  if (err?.code === 'P2025') {
    return res.status(404).json({ error: 'Not found' });
  }

  console.error('[API Error]', err?.message ?? err);
  res.status(err?.status ?? 500).json({
    error: err?.message ?? 'Internal server error',
  });
}
