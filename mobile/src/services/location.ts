import * as ExpoLocation from 'expo-location';
import { UserLocation } from '../types';

export const locationService = {
  async requestPermission(): Promise<boolean> {
    const { status } = await ExpoLocation.requestForegroundPermissionsAsync();
    return status === 'granted';
  },

  async getCurrent(): Promise<UserLocation | null> {
    const granted = await locationService.requestPermission();
    if (!granted) return null;

    try {
      const loc = await ExpoLocation.getCurrentPositionAsync({
        accuracy: ExpoLocation.Accuracy.Balanced,
      });

      const [geocode] = await ExpoLocation.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });

      return {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        city: geocode?.city ?? undefined,
        countryCode: geocode?.isoCountryCode ?? undefined,
      };
    } catch {
      return null;
    }
  },

  // Haversine distance in km
  distanceBetween(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  },

  formatDistance(km: number): string {
    if (km < 1) return `${Math.round(km * 1000)}m`;
    return `${km.toFixed(1)}km`;
  },
};
