import * as Location from 'expo-location';

import { coarsenCoordinates } from '../domain/locationPrivacy';
import type { Coordinates } from '../domain/weather';
import { DEFAULT_LOCATION_LABEL, formatLocationLabel } from '../lib/weatherFormatting';

export class LocationAccessError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'LocationAccessError';
  }
}

export async function requestForegroundCoordinates(): Promise<Coordinates> {
  const permission = await Location.requestForegroundPermissionsAsync();

  if (!permission.granted) {
    throw new LocationAccessError('Foreground location permission was not granted.');
  }

  try {
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    };
  } catch (error) {
    throw new LocationAccessError('Current location is unavailable.', { cause: error });
  }
}

export async function reverseGeocodeLocationLabel(coordinates: Coordinates): Promise<string> {
  try {
    const [address] = await Location.reverseGeocodeAsync(coarsenCoordinates(coordinates));
    return formatLocationLabel(address);
  } catch {
    // A label failure should not discard otherwise usable weather.
    return DEFAULT_LOCATION_LABEL;
  }
}
