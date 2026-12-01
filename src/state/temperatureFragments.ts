import { TEMPERATURE_LADDER } from './temperatureLadder';
import type { LabelledFragment } from './fragments';

/**
 * The temperature layer's fragment.
 *
 * Temperature owns a colour grade laid over the composed scene and Gub's own
 * thermal treatment — sweat, frost, blush — as overlays on the figure. It does
 * not own the sky: a hot night is the background and condition layers with a
 * warm grade over them, not an orange sky pretending to be noon.
 *
 * The whole table is derived from the ladder, so adding a rung needs no change
 * here. Grade opacity rises toward both ends so extreme readings visibly tint
 * the scene without ever hiding what the sky is doing.
 */

const gradeFor = (topF: number): { color: string; opacity: number } => {
  const distance = Math.min(1, Math.abs(topF - 7) / 120);
  const opacity = Number((0.06 + distance * 0.2).toFixed(3));

  // Above the midpoint the grade is warm; below it, cool.
  return topF > 7 ? { color: '#FF8A3C', opacity } : { color: '#7FB4D6', opacity };
};

/**
 * Gub's thermal treatment.
 *
 * These are state-scoped effects — sweat exists only in the heat sheet, frost only
 * in the cold one — so each names the variant that locates its sheet. Without
 * that the studio would look for fx-sweat in whatever sheet the condition happened
 * to be, and render nothing at all: a silent gap, found only by looking.
 */
const thermalOverlayFor = (topF: number): string[] => {
  if (topF >= 87) {
    return ['fx-sweat:sweat'];
  }
  if (topF <= -43) {
    return ['fx-frost:frost'];
  }
  return [];
};

const headlineFor = (topF: number): string => {
  if (topF >= 117) {
    return 'HEAT ABSOLUTE';
  }
  if (topF >= 97) {
    return 'HEATWAVE';
  }
  if (topF >= 87) {
    return 'SCORCHING';
  }
  if (topF >= 77) {
    return 'BAKING';
  }
  if (topF >= 57) {
    return 'HOT';
  }
  if (topF >= 37) {
    return 'WARM';
  }
  if (topF >= 27) {
    return 'MILD';
  }
  if (topF >= 17) {
    return 'COOL';
  }
  if (topF >= 7) {
    return 'CHILLY';
  }
  if (topF >= -13) {
    return 'COLD';
  }
  if (topF >= -33) {
    return 'FREEZING';
  }
  if (topF >= -63) {
    return 'DEEP FREEZE';
  }
  if (topF >= -93) {
    return 'BITTER';
  }
  if (topF >= -113) {
    return 'PERMAFROST';
  }
  return 'ABSOLUTE COLD';
};

/**
 * Short qualifier used when this band is the headline of the display label, so
 * "freezing fog" reads as a phrase rather than as a list of layer values.
 */
export const TEMPERATURE_QUALIFIER: Record<string, string> = Object.fromEntries(
  TEMPERATURE_LADDER.map((entry) => [entry.id, headlineFor(entry.topF)])
);

export const TEMPERATURE_FRAGMENTS: Record<string, LabelledFragment> = Object.fromEntries(
  TEMPERATURE_LADDER.map((entry) => [
    entry.id,
    {
      grade: gradeFor(entry.topF),
      poseOverlay: thermalOverlayFor(entry.topF),
      headline: headlineFor(entry.topF),
    },
  ])
);