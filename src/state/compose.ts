import { AA_CONTRAST_MINIMUM, blend, contrastRatio, ensureLegible, resolveMutedInk } from './color';
import {
  BACKGROUND_FRAGMENTS,
  CONDITION_FRAGMENTS,
  CONDITION_STAR_DIM,
  GAG_FRAGMENTS,
  LIFECYCLE_FRAGMENT,
  MOOD_FRAGMENTS,
  WIND_FRAGMENTS,
  type RenderFragment,
} from './fragments';
import { TEMPERATURE_FRAGMENTS } from './temperatureFragments';
import { WIND_MOTION } from './windLadder';
import type {
  ConditionValue,
  GagValue,
  LayerValues,
  MoodValue,
  SceneArt,
  SceneMotion,
  SceneRender,
  TimeOfDayValue,
  WindValue,
} from './layers';

/**
 * Merges the per-layer fragments into one scene.
 *
 * This is where composition stops being a table and becomes arithmetic. The
 * space is combinatorial and cannot be enumerated, so each layer contributes a
 * fragment and the resolver layers them:
 *
 *   1. background canvas      (background layer)
 *   2. sky                    (condition layer, over the canvas)
 *   3. ambient wash           (background layer)
 *   4. temperature grade      (temperature layer, over everything so far)
 *
 * No step removes anything. Stars behind heavy cloud keep rendering at reduced
 * opacity. A mood pose draws over the base figure during a gale.
 */

export interface ComposedScene {
  render: SceneRender;
  motion: SceneMotion;
  art: SceneArt;
  /** Kept so the studio can show the layering rather than only the result. */
  wash: { color: string; opacity: number } | null;
  grade: { color: string; opacity: number } | null;
  starOpacity: number;
}

/**
 * Base figure art per condition. Existing shipped art, retained as-is.
 *
 * Exported so the manifest reads the same table the resolver composes from.
 * Duplicated, the two would drift and the manifest check would police the wrong copy.
 */
export const CONDITION_ART: Record<ConditionValue, string> = {
  clear: 'neutral',
  partlyCloudy: 'neutral',
  cloudy: 'neutral',
  fog: 'fog',
  rain: 'rain',
  heavyRain: 'rain',
  sleet: 'rain',
  snow: 'snow',
  thunderstorm: 'storm',
};

/** A lifecycle scene: no layers to compose, so it renders as shipped. */
export function composeLifecycle(): ComposedScene {
  const fragment = LIFECYCLE_FRAGMENT;
  const background = fragment.background!;
  const ink = fragment.ink!;

  return {
    render: {
      background,
      horizon: fragment.horizon!,
      ink,
      mutedInk: fragment.mutedInk!,
      accent: fragment.accent!,
      statusBar: 'dark',
    },
    motion: { variant: 'bob', durationMs: 1500 },
    art: { base: 'neutral', poseOverlay: [], backgroundElements: [] },
    starOpacity: 0,
    wash: null,
    grade: null,
  };
}

export function composeScene(layers: LayerValues): ComposedScene {
  const backgroundLayer = BACKGROUND_FRAGMENTS[layers.background as TimeOfDayValue];
  const conditionLayer = CONDITION_FRAGMENTS[layers.condition as ConditionValue];
  const temperatureLayer = TEMPERATURE_FRAGMENTS[layers.temperature] ?? {};
  const windLayer = WIND_FRAGMENTS[layers.wind as WindValue];
  const moodLayer = MOOD_FRAGMENTS[layers.mood as MoodValue];
  const gagLayer = GAG_FRAGMENTS[layers.gag as GagValue];

  // 1. The canvas is the background layer. 2. The sky sits over it. A clear day
  // at midday is therefore near-identical to the shipped `clear` theme, and a
  // clear night is the same sky under a night canvas.
  let background = blend(
    backgroundLayer.background ?? '#E8DFC2',
    conditionLayer.background ?? '#E8DFC2',
    0.72
  );
  let horizon = blend(
    backgroundLayer.horizon ?? backgroundLayer.background ?? '#E8DFC2',
    conditionLayer.horizon ?? conditionLayer.background ?? '#ADB5AB',
    0.72
  );

  // 3. The ambient wash, then 4. the temperature grade.
  const washLayer = backgroundLayer.wash ?? null;
  if (washLayer) {
    background = blend(background, washLayer.color, washLayer.opacity);
    horizon = blend(horizon, washLayer.color, washLayer.opacity * 0.6);
  }

  const gradeLayer = temperatureLayer.grade ?? null;
  if (gradeLayer) {
    background = blend(background, gradeLayer.color, gradeLayer.opacity);
    horizon = blend(horizon, gradeLayer.color, gradeLayer.opacity * 0.5);
  }

  // Ink is a shared property, so both the sky and the mood reach for it. It is
  // resolved by measurement rather than by fixed precedence: whichever candidate
  // actually reads on the composed background wins, with a luminance fallback so
  // a mid-tone composition (a clear sky over a night canvas) still stays legible.
  const inkCandidates = [conditionLayer.ink, moodLayer.ink].filter(
    (value): value is string => typeof value === 'string'
  );
  const mutedCandidates = [conditionLayer.mutedInk, moodLayer.mutedInk].filter(
    (value): value is string => typeof value === 'string'
  );

  const ink = resolveInk(background, inkCandidates, '#F7F3E8');
  const mutedInk = resolveMutedInk(background, mutedCandidates, ink);

  // Composition can legitimately land on a mid-tone canvas where no ink reads.
  // Resolve the canvas rather than shipping an unreadable scene.
  const legibleBackground = ensureLegible(background, ink);

  // Stars are owned by the background layer and dimmed by the condition, never
  // removed by it. Heavy cloud at midnight still shows stars.
  const starOpacity = Number(
    ((backgroundLayer.starOpacity ?? 0) * (1 - CONDITION_STAR_DIM[layers.condition as ConditionValue])).toFixed(3)
  );

  const backgroundElements: string[] = [];
  if (starOpacity > 0) {
    backgroundElements.push('stars');
  }
  for (const element of [...(gagLayer.backgroundElements ?? [])]) {
    backgroundElements.push(element.id);
  }

  return {
    render: {
      background: legibleBackground,
      horizon,
      ink,
      mutedInk,
      accent: moodLayer.accent ?? conditionLayer.accent ?? '#9A4F32',
      statusBar: contrastRatio(legibleBackground, ink) >= 4.5 ? 'dark' : 'light',
    },
    motion: WIND_MOTION[layers.wind as WindValue],
    art: {
      base: CONDITION_ART[layers.condition as ConditionValue],
      poseOverlay: [...(temperatureLayer.poseOverlay ?? []), ...(moodLayer.poseOverlay ?? [])],
      backgroundElements,
    },
    wash: washLayer,
    grade: gradeLayer,
    starOpacity,
  };
}

/**
 * Chooses an ink that actually reads on `background`.
 *
 * Tries each layer's candidates in order, then falls back to the other extreme.
 * The fallback matters under composition: a clear sky laid over a night canvas
 * lands mid-tone, where neither of the sky's own inks is guaranteed to pass, and
 * picking the less-bad of two bad options would still be unreadable.
 */
function resolveInk(background: string, candidates: string[], fallback: string): string {
  const ordered = [...candidates, fallback];

  for (const candidate of ordered) {
    if (contrastRatio(background, candidate) >= AA_CONTRAST_MINIMUM) {
      return candidate;
    }
  }

  // Every candidate failed. Choose the one with the higher measured ratio, which
  // is the best available rather than a good one.
  return ordered.reduce((best, candidate) =>
    contrastRatio(background, candidate) > contrastRatio(background, best) ? candidate : best
  );
}

export type { RenderFragment };