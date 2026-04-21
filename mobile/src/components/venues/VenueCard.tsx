import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Linking,
  StyleSheet,
} from 'react-native';
import { Venue } from '../../types';
import { colors, typography, spacing, radii, shadows } from '../../theme';
import ConfidenceBadge from './ConfidenceBadge';
import AtmosphereBadge from './AtmosphereBadge';
import { locationService } from '../../services/location';

interface Props {
  venue: Venue;
  onPress?: () => void;
  showAtmosphere?: boolean;
}

export default function VenueCard({ venue, onPress, showAtmosphere }: Props) {
  function openDirections() {
    const url = `https://maps.google.com/?daddr=${venue.latitude},${venue.longitude}`;
    Linking.openURL(url);
  }

  function callVenue() {
    if (venue.phoneNumber) Linking.openURL(`tel:${venue.phoneNumber}`);
  }

  const isOpenNow = venue.openingHours?.openNow;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {/* Photo */}
      {venue.photoUrl ? (
        <Image source={{ uri: venue.photoUrl }} style={styles.photo} />
      ) : (
        <View style={[styles.photo, styles.photoPlaceholder]}>
          <Text style={styles.photoPlaceholderText}>
            {venueTypeIcon(venue.venueType)}
          </Text>
        </View>
      )}

      <View style={styles.content}>
        {/* Name + confidence */}
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>
            {venue.name}
          </Text>
          <ConfidenceBadge level={venue.confidenceLevel} />
        </View>

        {/* Rating + distance */}
        <View style={styles.metaRow}>
          {venue.rating !== undefined && (
            <Text style={styles.rating}>
              ★ {venue.rating.toFixed(1)}
              <Text style={styles.reviewCount}>
                {' '}({venue.reviewCount?.toLocaleString()})
              </Text>
            </Text>
          )}
          {venue.distanceKm !== undefined && (
            <Text style={styles.distance}>
              {locationService.formatDistance(venue.distanceKm)}
            </Text>
          )}
        </View>

        {/* Address */}
        <Text style={styles.address} numberOfLines={1}>
          {venue.address}
        </Text>

        {/* Hours */}
        {isOpenNow !== undefined && (
          <Text style={[styles.hours, isOpenNow ? styles.openNow : styles.closed]}>
            {isOpenNow ? 'Open now' : 'Closed'}
          </Text>
        )}

        {/* Atmosphere */}
        {showAtmosphere && venue.atmosphere && (
          <View style={styles.atmosphereRow}>
            <AtmosphereBadge level={venue.atmosphere} checkIns={venue.checkIns} />
          </View>
        )}

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity style={styles.dirBtn} onPress={openDirections}>
            <Text style={styles.dirBtnText}>↗ Directions</Text>
          </TouchableOpacity>
          {venue.phoneNumber && (
            <TouchableOpacity style={styles.callBtn} onPress={callVenue}>
              <Text style={styles.callBtnText}>Call</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

function venueTypeIcon(type: Venue['venueType']): string {
  const icons: Record<Venue['venueType'], string> = {
    SPORTS_BAR: '🍺',
    PUB: '🍻',
    RESTAURANT: '🍽️',
    FAN_ZONE: '🏟️',
    HOTEL_BAR: '🏨',
    OFFICIAL_SCREENING: '📺',
  };
  return icons[type] ?? '📍';
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    marginHorizontal: spacing.lg,
    marginVertical: spacing.sm,
    overflow: 'hidden',
    ...shadows.card,
  },
  photo: {
    width: '100%',
    height: 140,
  },
  photoPlaceholder: {
    backgroundColor: colors.surfaceElevated,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoPlaceholderText: {
    fontSize: 40,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  name: {
    ...typography.h3,
    color: colors.text,
    flex: 1,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rating: {
    ...typography.bodySmall,
    color: colors.gold,
    fontWeight: '700',
  },
  reviewCount: {
    color: colors.textMuted,
    fontWeight: '400',
  },
  distance: {
    ...typography.bodySmall,
    color: colors.accent,
    fontWeight: '700',
  },
  address: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  hours: {
    ...typography.caption,
    fontWeight: '700',
  },
  openNow: {
    color: colors.accent,
  },
  closed: {
    color: colors.red,
  },
  atmosphereRow: {
    marginTop: spacing.xs,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  dirBtn: {
    flex: 1,
    backgroundColor: colors.accent,
    borderRadius: radii.md,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  dirBtnText: {
    ...typography.bodySmall,
    color: '#000',
    fontWeight: '700',
  },
  callBtn: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: radii.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  callBtnText: {
    ...typography.bodySmall,
    color: colors.text,
    fontWeight: '600',
  },
});
