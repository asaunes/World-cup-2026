import { api } from './api';
import { Venue, VenueFilters, SortOption } from '../types';

export interface VenuesQuery {
  matchId: string;
  latitude: number;
  longitude: number;
  radiusKm?: number;
  sort?: SortOption;
  filters?: VenueFilters;
}

export interface VenuesResponse {
  venues: Venue[];
  total: number;
  queryLocation: { latitude: number; longitude: number };
}

export const venuesService = {
  async getNearby(query: VenuesQuery): Promise<VenuesResponse> {
    const params = new URLSearchParams({
      matchId: query.matchId,
      lat: String(query.latitude),
      lng: String(query.longitude),
      radius: String(query.radiusKm ?? 5),
      sort: query.sort ?? 'closest',
    });

    if (query.filters?.types?.length) {
      params.set('types', query.filters.types.join(','));
    }
    if (query.filters?.familyFriendly) {
      params.set('familyFriendly', 'true');
    }
    if (query.filters?.walkingDistance) {
      params.set('walkingDistance', 'true');
    }
    if (query.filters?.openNow) {
      params.set('openNow', 'true');
    }

    return api.get<VenuesResponse>(`/venues/watch?${params}`);
  },

  async getById(venueId: string): Promise<Venue> {
    return api.get<Venue>(`/venues/${venueId}`);
  },

  async checkIn(venueId: string, matchId: string, sessionId: string): Promise<void> {
    await api.post('/venues/check-in', { venueId, matchId, sessionId });
  },

  async getRadarData(matchId: string): Promise<{
    hotspots: Array<{
      latitude: number;
      longitude: number;
      intensity: number;
      checkIns: number;
      venueName?: string;
      atmosphere: string;
    }>;
    totalCheckIns: number;
  }> {
    return api.get(`/venues/radar/${matchId}`);
  },
};
