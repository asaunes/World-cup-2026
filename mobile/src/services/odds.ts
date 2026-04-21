import { api } from './api';
import { Odds } from '../types';

export const oddsService = {
  async getForMatch(matchId: string): Promise<Odds[]> {
    return api.get<Odds[]>(`/odds/${matchId}`);
  },

  async getBestOdds(matchId: string): Promise<Odds | null> {
    const all = await oddsService.getForMatch(matchId);
    if (!all.length) return null;
    // Return the most recently fetched
    return all.sort(
      (a, b) => new Date(b.fetchedAt).getTime() - new Date(a.fetchedAt).getTime(),
    )[0];
  },

  formatDecimal(value: number): string {
    return value.toFixed(2);
  },

  formatAmerican(decimal: number): string {
    if (decimal >= 2) {
      return `+${Math.round((decimal - 1) * 100)}`;
    }
    return `${Math.round(-100 / (decimal - 1))}`;
  },
};
