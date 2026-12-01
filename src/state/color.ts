/**
 * Colour composition helpers.
 *
 * The scene's flat colours are produced by blending layer contributions in
 * z-order: background canvas, then the condition's sky, then the temperature
 * grade. Blending rather than overriding is what makes the composition pure —
 * a grade multiplies over whatever sky the condition layer produced instead of
 * replacing it.
 */

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export function parseHex(hex: string): Rgb {
  const value = hex.replace('#', '');
  const full =
    value.length === 3
      ? value
          .split('')
          .map((channel) => channel + channel)
          .join('')
      : value;

  return {
    r: Number.parseInt(full.slice(0, 2), 16),
    g: Number.parseInt(full.slice(2, 4), 16),
    b: Number.parseInt(full.slice(4, 6), 16),
  };
}

export function toHex({ r, g, b }: Rgb): string {
  const channel = (value: number) =>
    Math.max(0, Math.min(255, Math.round(value)))
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();

  return `#${channel(r)}${channel(g)}${channel(b)}`;
}

/** `over` laid on `base` at `opacity`, 0..1. The one blending primitive. */
export function blend(base: string, over: string, opacity: number): string {
  const from = parseHex(base);
  const to = parseHex(over);
  const amount = Math.max(0, Math.min(1, opacity));

  return toHex({
    r: from.r + (to.r - from.r) * amount,
    g: from.g + (to.g - from.g) * amount,
    b: from.b + (to.b - from.b) * amount,
  });
}

function toLinear(channel: number): number {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function toSrgb(value: number): number {
  const channel = value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055;
  return Math.max(0, Math.min(1, channel)) * 255;
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = parseHex(hex);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function contrastRatio(first: string, second: string): number {
  const a = relativeLuminance(first);
  const b = relativeLuminance(second);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * WCAG relative luminance threshold for normal text: the ratio needed to keep
 * `ink` at AA against whatever the layers composited underneath it.
 */
export const AA_CONTRAST_MINIMUM = 4.5;

/**
 * Resolves a contested colour by measurement rather than by precedence.
 *
 * Ink is a shared render property, so more than one layer can reach for it. Under
 * composition the composed background can land anywhere between the layers that
 * produced it — a clear sky over a night canvas is mid-tone, where neither of the
 * original layers' inks necessarily reads.
 *
 * So this is a three-step decision: take the layer's preferred ink if it clears
 * AA, otherwise take its alternate if that does, otherwise fall back to a plain
 * light or dark ink chosen against the background's own luminance. That last
 * step is what keeps every composed scene legible rather than merely picking the
 * least-bad of two bad options.
 */
export function resolveLegibleInk(
  background: string,
  preferred: string,
  alternate: string
): string {
  if (contrastRatio(background, preferred) >= AA_CONTRAST_MINIMUM) {
    return preferred;
  }
  if (contrastRatio(background, alternate) >= AA_CONTRAST_MINIMUM) {
    return alternate;
  }
  return readableInk(background, LIGHT_INK, DARK_INK);
}

const LIGHT_INK = '#F7F3E8';
const DARK_INK = '#20231D';

/**
 * Picks whichever of the two supplied inks reads better on `background`. Used
 * where both candidates are expected to be viable.
 */
export function readableInk(background: string, preferred: string, alternate: string): string {
  const againstPreferred = contrastRatio(background, preferred);
  const againstAlternate = contrastRatio(background, alternate);
  return againstPreferred >= againstAlternate ? preferred : alternate;
}

/**
 * Nudges `background` the minimum distance along the lightness axis until `ink`
 * clears AA against it.
 *
 * Pure composition can legitimately land on a mid-tone canvas: a pale sky (snow)
 * blended over a night canvas sits between white and black, and at that point
 * neither a dark nor a light ink reaches 4.5:1. Choosing the better of two bad
 * inks would ship an unreadable screen, so the canvas itself is resolved instead.
 *
 * The adjustment is minimal and one-directional: it moves away from the ink's own
 * luminance and stops as soon as the threshold is met, so a scene that already
 * passes is returned untouched and a scene that fails keeps as much of its
 * composed colour as legibility allows.
 */
export function ensureLegible(background: string, ink: string): string {
  if (contrastRatio(background, ink) >= AA_CONTRAST_MINIMUM) {
    return background;
  }

  const inkIsLight = relativeLuminance(ink) > 0.5;
  // Dark ink needs a lighter canvas; light ink needs a darker one.
  const target = inkIsLight ? { r: 0, g: 0, b: 0 } : { r: 255, g: 255, b: 255 };

  let best = background;
  let bestRatio = contrastRatio(background, ink);

  // Coarse-to-fine search: enough steps to be visually smooth, and it terminates
  // as soon as the threshold is met, which is almost always on the first pass.
  for (let step = 1; step <= 100; step += 1) {
    const amount = step / 100;
    const candidate = toHex({
      r: parseHex(background).r + (target.r - parseHex(background).r) * amount,
      g: parseHex(background).g + (target.g - parseHex(background).g) * amount,
      b: parseHex(background).b + (target.b - parseHex(background).b) * amount,
    });
    const ratio = contrastRatio(candidate, ink);

    if (ratio > bestRatio) {
      best = candidate;
      bestRatio = ratio;
    }
    if (ratio >= AA_CONTRAST_MINIMUM) {
      return candidate;
    }
  }

  // Unreachable: white against black ink is 21:1, so the search always succeeds
  // for any finite pair. Returning the best keeps the function total anyway.
  return best;
}

/**
 * Resolves secondary ink: the same accessibility floor as the primary ink, but
 * visually quieter when the layer's own muted value does not pass.
 *
 * Falls back by dimming the resolved ink toward the canvas until it sits at the
 * AA threshold, rather than by reusing the primary ink. Returning the primary
 * would be simpler, but it would flatten the visual hierarchy between the
 * headline and the secondary text on every scene whose muted value failed.
 */
export function resolveMutedInk(
  background: string,
  candidates: readonly string[],
  ink: string
): string {
  for (const candidate of candidates) {
    if (contrastRatio(background, candidate) >= AA_CONTRAST_MINIMUM) {
      return candidate;
    }
  }

  // Dim toward the canvas: toward the background when the ink is lighter than
  // it, toward white when the ink is darker.
  const towardBackground = relativeLuminance(ink) > relativeLuminance(background);
  const from = parseHex(ink);
  const to = parseHex(towardBackground ? background : '#FFFFFF');

  for (let step = 0; step <= 100; step += 1) {
    const amount = step / 100;
    const candidate = toHex({
      r: from.r + (to.r - from.r) * amount,
      g: from.g + (to.g - from.g) * amount,
      b: from.b + (to.b - from.b) * amount,
    });
    if (contrastRatio(background, candidate) >= AA_CONTRAST_MINIMUM) {
      return candidate;
    }
  }

  return ink;
}

/** `color` with an alpha channel, for layers drawn over the scene. */
export function withAlpha(hex: string, alpha: number): string {
  const { r, g, b } = parseHex(hex);
  const clamped = Math.max(0, Math.min(1, alpha));
  return `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${Number(
    clamped.toFixed(3)
  )})`;
}