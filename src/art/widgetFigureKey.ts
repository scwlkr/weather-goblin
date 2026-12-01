/**
 * Stable key for the widget's single precomposed figure image.
 *
 * The widget still passes one image per timeline entry. Pose is baked offline by
 * `./project art-sheet:build` into `assets/gub/widget/<key>.png`, so the runtime
 * never stacks part overlays on the Home Screen (that would grow a second arm
 * on top of flat base art).
 *
 * Encoding: bare `baseArt` when there is no pose; otherwise
 * `<base>--<pose>` where each overlay's `:` becomes `_` and overlays join with
 * `__`. Keep this in sync with `scripts/gub-sheet/figureKey.mjs`.
 */

export function widgetFigureKey(
  baseArt: string,
  poseOverlay: readonly string[] = []
): string {
  if (!poseOverlay.length) {
    return baseArt;
  }
  const pose = poseOverlay.map((reference) => reference.replace(/:/g, '_')).join('__');
  return `${baseArt}--${pose}`;
}
