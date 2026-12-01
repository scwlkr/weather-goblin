import type { Coordinates } from './weather';

/** Roughly one-kilometre precision: sufficient for weather and city labels. */
export function coarsenCoordinates(coordinates: Coordinates): Coordinates {
  return {
    latitude: Number(coordinates.latitude.toFixed(2)),
    longitude: Number(coordinates.longitude.toFixed(2)),
  };
}
