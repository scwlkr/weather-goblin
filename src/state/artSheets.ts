/**
 * Which sheet supplies the pixels for a pose variant.
 *
 * A pose reference is `<part>:<variant>`. The rig authors a small set of arm and
 * mouth variants, but it does not author a sheet per variant: `raise` exists only
 * inside the `rain` sheet, `out` only inside `wind`, `small` only inside `fog`.
 *
 * This table is the single place that knows which sheet each variant lives in, so
 * the app, the widget, and the studio all resolve a pose the same way. Adding a
 * variant means adding it here and to the rig's own parts modules.
 */

export const POSE_VARIANT_SHEETS: Record<string, string> = {
  // Arm poses. `hang` is the neutral rest pose and appears in most sheets.
  hang: 'neutral',
  raise: 'rain',
  out: 'wind',
  // Mouth shapes.
  pant: 'heat',
  chatter: 'cold',
  small: 'fog',
  default: 'neutral',
  // Thermal effects. These belong to a specific state sheet, so a temperature
  // band that asks for sweat has to name the variant that locates it —
  // otherwise the studio looks for fx-sweat in a snow sheet and renders nothing.
  sweat: 'heat',
  frost: 'cold',
};

/**
 * Resolves `<part>:<variant>` to the sheet that holds that part.
 *
 * An unknown variant falls back to the requested base art, which keeps a mood
 * readable rather than rendering nothing — the variant simply contributes its
 * part from whatever sheet the base art already uses.
 *
 * Note the fallback is deliberate for poses, but wrong for state-scoped effects:
 * `fx-sweat` only exists in the heat sheet, so a caller that wants sweat names
 * the variant `sweat` rather than relying on the base art being heat.
 */
export function sheetForReference(reference: string, baseArt: string): { part: string; sheet: string } {
  const [part, variant] = reference.split(':');
  const sheet = (variant && POSE_VARIANT_SHEETS[variant]) || baseArt;
  return { part, sheet };
}