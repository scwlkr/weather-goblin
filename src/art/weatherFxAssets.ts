import type { ImageSourcePropType } from 'react-native';

/**
 * Weather effect (FX) assets, loaded from the rigged sheets.
 *
 * These are `require`d so Metro resolves them at bundle time: a missing PNG is a
 * build failure rather than an invisible gap at runtime.
 */

const FX_ASSETS: Record<string, ImageSourcePropType> = {
  'fx-rain': require('../../assets/gub/sheet/rain/parts/fx-rain.png'),
  'fx-snowfall': require('../../assets/gub/sheet/snow/parts/fx-snowfall.png'),
  'fx-fog': require('../../assets/gub/sheet/fog/parts/fx-fog.png'),
  'fx-lightning': require('../../assets/gub/sheet/storm/parts/fx-lightning.png'),
};

/**
 * Returns the asset for the given FX part ID.
 */
export function assetForFxPart(partId: string): ImageSourcePropType | null {
  return FX_ASSETS[partId] ?? null;
}
