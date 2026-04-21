// Background job: sync odds every 60 seconds for upcoming/live matches

import { oddsApiService } from '../services/oddsApi';

export function startOddsSyncJob() {
  // Initial sync
  oddsApiService.syncOdds().catch(console.error);

  // Sync every 60 seconds
  setInterval(() => {
    oddsApiService.syncOdds().catch(console.error);
  }, 60_000);
}
