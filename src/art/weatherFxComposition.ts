import type { GubArtKey } from './gubArtKey';
import RIG_DATA from '../../assets/gub/rig.json';

/**
 * Weather effect layer composition: which FX parts render for each art key,
 * and in what z-order.
 *
 * Reads from the rig's zOrder, which defines the complete layer stack per art key.
 * FX parts (fx-rain, fx-snowfall, fx-fog, fx-lightning, fx-snowdrift) are layered
 * at specific positions:
 * - fx-lightning sits behind the figure (first in storm zOrder)
 * - fx-rain sits above the umbrella (last in rain zOrder)
 * - fx-snowfall sits after hair in snow zOrder; ground snow belongs to scenery
 *
 * This module provides the FX subset and their positions so the app can insert
 * them at the correct z-index relative to the base figure.
 */

const RIG_Z_ORDER = RIG_DATA.zOrder as Record<string, string[]>;

/**
 * FX part IDs that the app animates. Other parts (figure, props) are either
 * baked into the flat base or not animated.
 */
const ANIMATED_FX_PARTS = new Set([
  'fx-rain',
  'fx-snowfall',
  'fx-snowdrift',
  'fx-fog',
  'fx-lightning',
]);

/**
 * Returns the FX parts for the given art key in their rig z-order.
 *
 * Returns an array of { partId, zIndex } where zIndex is the position in the
 * rig's full z-order (0 = back, higher = front). This lets the app layer FX
 * relative to the base figure.
 */
export function fxPartsForArtKey(artKey: string): Array<{ partId: string; zIndex: number }> {
  const zOrder = RIG_Z_ORDER[artKey as GubArtKey] ?? [];
  const fxParts: Array<{ partId: string; zIndex: number }> = [];

  for (let i = 0; i < zOrder.length; i++) {
    const partId = zOrder[i];
    if (ANIMATED_FX_PARTS.has(partId)) {
      fxParts.push({ partId, zIndex: i });
    }
  }

  return fxParts;
}

/**
 * Returns true if the FX part should render behind the base figure.
 *
 * Used to decide whether to render the FX before or after the figure in the
 * React tree. Parts with zIndex less than the figure's first part render behind.
 */
export function fxRendersBehindFigure(artKey: string, partId: string): boolean {
  const zOrder = RIG_Z_ORDER[artKey as GubArtKey] ?? [];
  const fxIndex = zOrder.indexOf(partId);

  if (fxIndex === -1) {
    return false;
  }

  // Find the first non-FX part (the figure starts there)
  const firstFigurePart = zOrder.findIndex((p) => !ANIMATED_FX_PARTS.has(p));

  return fxIndex < firstFigurePart;
}
