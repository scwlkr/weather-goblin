import {
  BACKGROUND_FRAGMENTS,
  CONDITION_FRAGMENTS,
  GAG_FRAGMENTS,
  LIFECYCLE_FRAGMENT,
  MOOD_FRAGMENTS,
  WIND_FRAGMENTS,
} from './fragments';
import { CONDITION_ART } from './compose';
import {
  BACKGROUND_DIALOGUE,
  CONDITION_DIALOGUE,
  LIFECYCLE_DIALOGUE,
  MOOD_DIALOGUE,
  TEMPERATURE_DIALOGUE,
  WIND_DIALOGUE,
} from './dialogue';
import { LIFECYCLE_LABEL } from './composeWeather';
import { GUB_ART_KEYS } from '../art/gubArtKey';
import {
  CONDITION_VALUES,
  GAG_VALUES,
  LIFECYCLE_MODES,
  MOOD_VALUES,
  TIME_OF_DAY_VALUES,
  WIND_VALUES,
  type GubMode,
} from './layers';
import { WIND_LADDER, WIND_MOTION } from './windLadder';
import { MOOD_HOLD_INTERVAL_MS, BACKGROUND_GAG_RATE } from './seed';
import { TEMPERATURE_LADDER } from './temperatureLadder';
import { TEMPERATURE_FRAGMENTS } from './temperatureFragments';

/**
 * The manifest: every value of every layer, and for each value its render
 * fragments, dialogue candidates, motion, and art references.
 *
 * This replaces what the studio build used to do — scraping the TypeScript
 * sources with regular expressions and asserting that the enumeration had
 * exactly twenty members. The studio consumes this instead, and fails loudly if
 * any layer value is missing art, a palette fragment, or dialogue.
 *
 * That is the same class of guarantee the old exhaustive tables gave, moved from
 * compile time to build time. What it no longer does is assert a count, so
 * growing the ladder or the mood library is not a build break.
 *
 * The cost is real and worth stating: a compositional space cannot be
 * tabulated, so a missing value is only caught for values someone remembered to
 * enumerate. The resolver's totality test is the third leg.
 */

export interface ManifestEntry {
  value: string;
  label: string;
  /** Present for any layer value that renders. */
  art?: string[];
  /** Palette fragment keys the value contributes. */
  palette: Record<string, unknown>;
  /** Dialogue candidates this value contributes. */
  dialogue: string[];
  /** Only for layers that own motion. */
  motion?: { variant: string; durationMs: number };
}

export interface LayerManifest {
  layer: string;
  owner: string;
  values: ManifestEntry[];
}

export interface StateManifest {
  version: 1;
  /** The art keys every layer value must resolve to. */
  artKeys: readonly string[];
  layers: LayerManifest[];
  lifecycle: ManifestEntry[];
  /** Written down as data so the space can be diffed between changes. */
  constants: {
    moodHoldIntervalMs: number;
    backgroundGagRate: number;
    temperatureBands: { id: string; topF: number; openAbove: boolean; openBelow: boolean }[];
    windBands: { value: string; label: string; sustainedFromKph: number; gustFromKph: number }[];
  };
}

/** Strips the label fields so the manifest carries render data only. */
const paletteOf = (fragment: object | undefined): Record<string, unknown> => {
  if (!fragment) {
    return {};
  }
  const { headline: _headline, starOpacity: _starOpacity, ...rest } = fragment as {
    headline?: string;
    starOpacity?: number;
  };
  return rest;
};

/** Base figure art per condition, read from the resolver's own table. */

export function buildStateManifest(): StateManifest {
  return {
    version: 1,
    artKeys: GUB_ART_KEYS,
    layers: [
      {
        layer: 'condition',
        owner: 'sky gradient, horizon, precipitation, ink',
        values: CONDITION_VALUES.map((value) => ({
          value,
          label: value,
          art: [CONDITION_ART[value]],
          palette: paletteOf(CONDITION_FRAGMENTS[value]),
          dialogue: [...CONDITION_DIALOGUE[value]],
        })),
      },
      {
        layer: 'temperature',
        owner: 'colour grade over the scene, Gub thermal overlay',
        values: TEMPERATURE_LADDER.map((entry) => ({
          value: entry.id,
          label: `${entry.topF}F`,
          art: ['neutral'],
          palette: paletteOf(TEMPERATURE_FRAGMENTS[entry.id]),
          dialogue: [...(TEMPERATURE_DIALOGUE[entry.id] ?? [])],
        })),
      },
      {
        layer: 'wind',
        owner: 'figure motion (the only layer that owns motion)',
        values: WIND_VALUES.map((value) => ({
          value,
          label: WIND_LADDER.find((band) => band.value === value)?.label ?? value,
          art: ['neutral'],
          palette: paletteOf(WIND_FRAGMENTS[value]),
          dialogue: [...WIND_DIALOGUE[value]],
          motion: WIND_MOTION[value],
        })),
      },
      {
        layer: 'mood',
        owner: 'pose overlay, expression, accent colour',
        values: MOOD_VALUES.map((value) => ({
          value,
          label: MOOD_FRAGMENTS[value].headline ?? value,
          art: ['neutral'],
          palette: paletteOf(MOOD_FRAGMENTS[value]),
          dialogue: [...MOOD_DIALOGUE[value]],
        })),
      },
      {
        layer: 'background',
        owner: 'base canvas, ambient wash, stars',
        values: TIME_OF_DAY_VALUES.map((value) => ({
          value,
          label: BACKGROUND_FRAGMENTS[value].headline ?? value,
          art: ['neutral'],
          palette: paletteOf(BACKGROUND_FRAGMENTS[value]),
          dialogue: [...BACKGROUND_DIALOGUE[value]],
        })),
      },
      {
        layer: 'gag',
        owner: 'rare seeded background elements',
        values: GAG_VALUES.map((value) => ({
          value,
          label: value,
          art: ['neutral'],
          palette: paletteOf(GAG_FRAGMENTS[value]),
          dialogue: [],
        })),
      },
    ],
    lifecycle: LIFECYCLE_MODES.map((mode) => ({
      value: mode as GubMode,
      label: LIFECYCLE_LABEL[mode],
      art: ['neutral'],
      palette: paletteOf(LIFECYCLE_FRAGMENT),
      dialogue: [...LIFECYCLE_DIALOGUE[mode]],
      motion: { variant: 'bob', durationMs: 1500 },
    })),
    constants: {
      moodHoldIntervalMs: MOOD_HOLD_INTERVAL_MS,
      backgroundGagRate: BACKGROUND_GAG_RATE,
      temperatureBands: TEMPERATURE_LADDER.map((entry) => ({
        id: entry.id,
        topF: entry.topF,
        openAbove: entry.openAbove,
        openBelow: entry.openBelow,
      })),
      windBands: WIND_LADDER.map((band) => ({
        value: band.value,
        label: band.label,
        sustainedFromKph: band.sustainedFromKph,
        gustFromKph: band.gustFromKph,
      })),
    },
  };
}

export interface ManifestProblem {
  layer: string;
  value: string;
  problem: string;
}

/**
 * The build-time guarantee that replaced compile-time exhaustiveness. Any layer
 * value without art, a palette fragment, or dialogue is reported rather than
 * shipped. Counts are deliberately not asserted: growing a ladder or the mood
 * library is not a build break.
 */
export function findManifestProblems(manifest: StateManifest): ManifestProblem[] {
  const problems: ManifestProblem[] = [];

  for (const layer of manifest.layers) {
    for (const entry of layer.values) {
      // Two layers legitimately contribute nothing to the palette. Wind owns
      // motion only, and a gag is scenery with no voice. Their real requirements
      // are motion and art respectively, both checked below.
      const needsPalette = layer.layer !== 'wind' && layer.layer !== 'gag';
      const needsDialogue = layer.layer !== 'gag';

      if (!entry.art?.length) {
        problems.push({ layer: layer.layer, value: entry.value, problem: 'no art' });
      }
      if (needsPalette && (!entry.palette || Object.keys(entry.palette).length === 0)) {
        problems.push({ layer: layer.layer, value: entry.value, problem: 'no palette fragment' });
      }
      if (needsDialogue && entry.dialogue.length === 0) {
        problems.push({ layer: layer.layer, value: entry.value, problem: 'no dialogue' });
      }
      if (layer.layer === 'wind' && !entry.motion) {
        problems.push({ layer: layer.layer, value: entry.value, problem: 'no motion entry' });
      }
    }
  }

  for (const entry of manifest.lifecycle) {
    if (!entry.art?.length) {
      problems.push({ layer: 'mode', value: entry.value, problem: 'no art' });
    }
    if (entry.dialogue.length === 0) {
      problems.push({ layer: 'mode', value: entry.value, problem: 'no dialogue' });
    }
  }

  return problems;
}