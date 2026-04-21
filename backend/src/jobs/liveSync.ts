// Background job: sync live match data every 15 seconds

import { PrismaClient } from '@prisma/client';
import { footballApiService } from '../services/footballApi';

const prisma = new PrismaClient();

let syncInterval: NodeJS.Timeout | null = null;

export function startLiveSyncJob() {
  // Check every 60s if any match is currently live
  setInterval(async () => {
    const hasLive = await prisma.match.count({
      where: { status: { in: ['LIVE', 'HALF_TIME', 'EXTRA_TIME', 'PENALTY_SHOOTOUT'] } },
    });

    if (hasLive > 0 && !syncInterval) {
      console.log('[liveSync] Live matches detected — starting 15s poll');
      syncInterval = setInterval(runLiveSync, 15_000);
    } else if (hasLive === 0 && syncInterval) {
      console.log('[liveSync] No live matches — stopping poll');
      clearInterval(syncInterval);
      syncInterval = null;
    }
  }, 60_000);

  // Also run a full fixture sync once on startup and then hourly
  footballApiService.syncFixtures().catch(console.error);
  setInterval(() => footballApiService.syncFixtures().catch(console.error), 60 * 60 * 1000);
}

async function runLiveSync() {
  try {
    const count = await footballApiService.syncLiveFixtures();
    console.log(`[liveSync] Synced ${count} live fixtures at ${new Date().toISOString()}`);
  } catch (err: any) {
    console.error('[liveSync] Error:', err.message);
  }
}
