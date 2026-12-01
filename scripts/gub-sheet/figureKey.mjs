// Keep in sync with src/art/widgetFigureKey.ts — the TS tests pin both sides.

/** Stable filename stem for a precomposed widget figure. */
export function widgetFigureKey(baseArt, poseOverlay = []) {
  if (!poseOverlay.length) {
    return baseArt;
  }
  const pose = poseOverlay.map((reference) => reference.replace(/:/g, '_')).join('__');
  return `${baseArt}--${pose}`;
}
