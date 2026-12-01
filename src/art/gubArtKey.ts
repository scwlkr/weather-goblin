/**
 * Art keys and the asset classes layered over the figure.
 *
 * The base layer is still the existing flat per-state artwork: shipped art is not
 * thrown away. Over it sit two new asset classes:
 *
 *   Pose overlays        rigged parts drawn over the base figure. Mood owns these,
 *                        so a new mood is a new entry in the mood library rather
 *                        than a new flat illustration.
 *   Background elements  drawn behind the figure, so they can be placed without
 *                        touching figure art.
 *
 * Pose references are `<part>:<variant>` — for example `arm-right:raise`. The
 * variant names the sheet that supplies the pixels.
 */

export type GubArtKey =
  | 'neutral'
  | 'heat'
  | 'rain'
  | 'storm'
  | 'snow'
  | 'wind'
  | 'cold'
  | 'fog';

// Runtime twin of the union above. The art keys existed only as a type, so
// nothing could assert that every one of them actually has artwork behind it.
export const GUB_ART_KEYS: readonly GubArtKey[] = [
  'neutral',
  'heat',
  'rain',
  'storm',
  'snow',
  'wind',
  'cold',
  'fog',
];