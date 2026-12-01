import rig from '../../assets/gub/rig.json';

/**
 * Composes the full part list for a scene, in z-order (back to front).
 *
 * Matches the studio's `partsFor` algorithm: overlays replace their base parts
 * rather than stacking on top of them, so a posed arm does not draw a second arm.
 *
 * The returned references are either bare part IDs (`"arm-right"`) from the base
 * z-order, or full references (`"arm-right:raise"`) from the overlay. Use
 * `sheetForReference` to resolve each to a concrete sheet + part.
 */
export function partsFor(baseArt: string, poseOverlay: readonly string[]): readonly string[] {
  const base = rig.zOrder[baseArt as keyof typeof rig.zOrder] ?? [];
  const overridden = new Set(
    (poseOverlay ?? []).map((ref) => {
      const [part] = ref.split(':');
      return part;
    })
  );
  return [...base.filter((id) => !overridden.has(id)), ...(poseOverlay ?? [])];
}

/**
 * Resolves a part reference to a concrete part ID and sheet name.
 *
 * A reference is either a bare part ID (`"arm-right"`) using the base sheet, or
 * a variant reference (`"arm-right:raise"`) resolved via `sheetForReference`.
 */
export function resolvePartReference(
  reference: string,
  baseArt: string,
  sheetForRef: (ref: string, base: string) => { part: string; sheet: string }
): { part: string; sheet: string } {
  if (reference.includes(':')) {
    return sheetForRef(reference, baseArt);
  }
  return { part: reference, sheet: baseArt };
}
