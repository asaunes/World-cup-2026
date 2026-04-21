import { api } from './api';
import { Match, Team, GroupStanding } from '../types';

export interface MatchesResponse {
  matches: Match[];
  total: number;
}

export interface MatchFilters {
  date?: string;         // "2026-06-11"
  status?: string;
  teamId?: string;
  round?: string;
}

export const matchesService = {
  async getAll(filters: MatchFilters = {}): Promise<MatchesResponse> {
    const params = new URLSearchParams();
    if (filters.date) params.set('date', filters.date);
    if (filters.status) params.set('status', filters.status);
    if (filters.teamId) params.set('teamId', filters.teamId);
    if (filters.round) params.set('round', filters.round);
    const qs = params.toString() ? `?${params}` : '';
    return api.get<MatchesResponse>(`/matches${qs}`);
  },

  async getLive(): Promise<Match[]> {
    return api.get<Match[]>('/matches/live');
  },

  async getToday(): Promise<Match[]> {
    const today = new Date().toISOString().split('T')[0];
    const res = await matchesService.getAll({ date: today });
    return res.matches;
  },

  async getById(matchId: string): Promise<Match> {
    return api.get<Match>(`/matches/${matchId}`);
  },

  async getTeams(): Promise<Team[]> {
    return api.get<Team[]>('/teams');
  },

  async getTeamById(teamId: string): Promise<Team> {
    return api.get<Team>(`/teams/${teamId}`);
  },

  async getGroupStandings(groupId: string): Promise<GroupStanding[]> {
    return api.get<GroupStanding[]>(`/groups/${groupId}/standings`);
  },

  async getPathToFinal(teamId: string): Promise<Match[]> {
    return api.get<Match[]>(`/teams/${teamId}/path-to-final`);
  },
};
