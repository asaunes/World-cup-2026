import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { json } from 'express';

import matchesRouter from './routes/matches';
import teamsRouter from './routes/teams';
import stadiumsRouter from './routes/stadiums';
import oddsRouter from './routes/odds';
import venuesRouter from './routes/venues';
import broadcastsRouter from './routes/broadcasts';
import { errorHandler } from './middleware/error';
import { rateLimiter } from './middleware/rateLimit';
import { startLiveSyncJob } from './jobs/liveSync';
import { startOddsSyncJob } from './jobs/oddsSync';

const app = express();
const PORT = process.env.PORT ?? 3000;

app.use(helmet());
app.use(cors({ origin: '*' }));
app.use(json());
app.use(rateLimiter);

// Health
app.get('/health', (_req, res) => res.json({ status: 'ok', ts: new Date() }));

// Routes
app.use('/matches', matchesRouter);
app.use('/teams', teamsRouter);
app.use('/stadiums', stadiumsRouter);
app.use('/odds', oddsRouter);
app.use('/venues', venuesRouter);
app.use('/broadcasts', broadcastsRouter);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`WorldCup API running on :${PORT}`);
  startLiveSyncJob();   // poll API-Football every 15s during live matches
  startOddsSyncJob();   // poll The Odds API every 60s
});

export default app;
