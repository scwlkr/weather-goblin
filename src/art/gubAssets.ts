import type { ImageSourcePropType } from 'react-native';

import { GUB_ART_KEYS, type GubArtKey } from './gubArtKey';

export { GUB_ART_KEYS, type GubArtKey } from './gubArtKey';

/**
 * Base figure art, one flat render per art key. This is the same shipped artwork
 * the app displayed before the layered refactor, retained as the base layer so
 * nothing shipped is thrown away.
 *
 * These are `require`d so Metro resolves them at bundle time: a missing PNG is a
 * build failure rather than an invisible gap at runtime.
 *
 * Pose overlays are not here. They are drawn from the rigged sheets by the studio,
 * which has them as separate transparent parts. The app draws the base figure
 * alone, because a flat base already has its arms baked in.
 */
export const GUB_ASSETS: Record<GubArtKey, ImageSourcePropType> = {
  neutral: require('../../assets/gub/neutral.png'),
  heat: require('../../assets/gub/heat.png'),
  rain: require('../../assets/gub/rain.png'),
  storm: require('../../assets/gub/storm.png'),
  snow: require('../../assets/gub/snow.png'),
  wind: require('../../assets/gub/wind.png'),
  cold: require('../../assets/gub/cold.png'),
  fog: require('../../assets/gub/fog.png'),
};

export function assetForArtKey(art: string): ImageSourcePropType {
  return GUB_ASSETS[art as GubArtKey] ?? GUB_ASSETS.neutral;
}