import type {
  ConditionValue,
  GagValue,
  MoodValue,
  TimeOfDayValue,
  WindValue,
} from './layers';

/**
 * What one layer contributes to the composed scene.
 *
 * These fragments replace the exhaustive per-state theme table. That table
 * cannot survive composition: the scene space is combinatorial, so there is no
 * finite set of themes to tabulate. What replaces it is a small fragment per
 * layer value, plus an explicit manifest check at build time — the same class of
 * guarantee the old table gave, moved from compile time to build time.
 *
 * Layer ownership of render properties:
 *
 *   Background  base canvas colour, ambient wash, background elements
 *   Condition   sky gradient, horizon, precipitation, ink and muted ink
 *   Temperature colour grade over the composed scene, Gub's thermal treatment
 *   Wind        figure motion (the only layer that owns motion)
 *   Mood        pose overlay, expression, accent colour
 *
 * Where two layers touch the same property the result is z-order and opacity,
 * never absence. Stars render behind heavy cloud at reduced opacity. A
 * temperature grade multiplies over whatever sky the condition produced. A mood
 * pose draws over the base figure.
 */
export interface RenderFragment {
  /** Painted under everything else. */
  background?: string;
  /** Horizon band colour. */
  horizon?: string;
  /** Preferred ink for text over the composed scene. */
  ink?: string;
  mutedInk?: string;
  accent?: string;
  /** Drawn over the composed scene at this opacity. */
  grade?: { color: string; opacity: number };
  /** Ambient wash over the whole scene. */
  wash?: { color: string; opacity: number };
  /** Elements drawn behind the figure. Drawn even when the sky is heavy, dimmed. */
  backgroundElements?: { id: string; opacity: number }[];
  /** Parts drawn over the figure. */
  poseOverlay?: string[];
}

/** A palette-bearing layer value also carries a headline for the display label. */
export interface LabelledFragment extends RenderFragment {
  headline: string;
}

/** A fragment table keyed by one layer's values. */
export type FragmentTable<K extends string> = Record<K, RenderFragment>;

/* ------------------------------------------------------------------ *
 * Condition — the sky.
 *
 * These carry the shipped themes verbatim, so a clear day still looks exactly
 * as it did before the refactor.
 * ------------------------------------------------------------------ */

export const CONDITION_FRAGMENTS: FragmentTable<ConditionValue> = {
  clear: {
    background: '#F0C76C',
    horizon: '#DA8E43',
    ink: '#20231D',
    mutedInk: '#51492E',
    accent: '#9A4F32',
  },
  partlyCloudy: {
    background: '#C4D2C4',
    horizon: '#95AE91',
    ink: '#20231D',
    mutedInk: '#4D594D',
    accent: '#8D5638',
  },
  cloudy: {
    background: '#ADB5AB',
    horizon: '#858F83',
    ink: '#20231D',
    mutedInk: '#3A433B',
    accent: '#7B4C37',
  },
  fog: {
    background: '#C3CDCA',
    horizon: '#A4B7B3',
    ink: '#29322F',
    mutedInk: '#41504C',
    accent: '#7C5941',
  },
  rain: {
    background: '#7895A0',
    horizon: '#577481',
    ink: '#122229',
    mutedInk: '#192C33',
    accent: '#F1C66A',
  },
  heavyRain: {
    background: '#536E79',
    horizon: '#354E5B',
    ink: '#FFF7E7',
    mutedInk: '#EFF5EF',
    accent: '#F1C66A',
  },
  sleet: {
    background: '#8DA6AB',
    horizon: '#657D84',
    ink: '#18282B',
    mutedInk: '#26383B',
    accent: '#E6C868',
  },
  snow: {
    background: '#DBE8E6',
    horizon: '#AECACE',
    ink: '#26312F',
    mutedInk: '#566967',
    accent: '#8C563B',
  },
  thunderstorm: {
    background: '#343B45',
    horizon: '#584B65',
    ink: '#FFF1C7',
    mutedInk: '#D2CEDB',
    accent: '#F2C84B',
  },
};

/** How much a condition dims the stars behind it. Heavy sky never erases them. */
export const CONDITION_STAR_DIM: Record<ConditionValue, number> = {
  clear: 0,
  partlyCloudy: 0.3,
  cloudy: 0.72,
  fog: 0.6,
  rain: 0.7,
  heavyRain: 0.85,
  sleet: 0.6,
  snow: 0.55,
  thunderstorm: 0.8,
};

/* ------------------------------------------------------------------ *
 * Wind — motion only. It contributes no palette, so a hot windy day reads as
 * both hot and windy at once rather than one replacing the other.
 * ------------------------------------------------------------------ */

export const WIND_FRAGMENTS: FragmentTable<WindValue> = {
  calm: {},
  breezy: {},
  windy: {},
  gale: {},
  extreme: {},
};

/* ------------------------------------------------------------------ *
 * Mood — pose overlay, expression, accent.
 *
 * Pose overlays reuse the existing rigged part system, so a new mood is a new
 * entry here rather than a new flat illustration. Each reference is
 * `<part>:<variant>`: the part is drawn over the base figure, and the variant
 * names the sheet that supplies its pixels.
 *
 * The variants available are the ones the rig already authors — `raise` (the
 * umbrella hold), `out` (the wind balance pose), `small` (the fog mouth) — so a
 * meme pose is Gub doing something recognisable with the vocabulary the
 * character already has, rather than bespoke artwork. Drawing genuinely new limb
 * geometry is out of scope for this work.
 * ------------------------------------------------------------------ */

export const MOOD_FRAGMENTS: Record<MoodValue, LabelledFragment> = {
  content: { poseOverlay: [], accent: '#9A4F32', headline: 'CONTENT' },
  silly: { poseOverlay: ['arm-right:raise'], accent: '#C25E3A', headline: 'SILLY' },
  sad: { poseOverlay: ['mouth:small'], accent: '#5C6B7A', headline: 'SAD' },
  weird: { poseOverlay: ['arm-right:out'], accent: '#7A5AA8', headline: 'WEIRD' },
  derp: { poseOverlay: ['mouth:small'], accent: '#8A7A3A', headline: 'DERP' },
  // The meme poses. Gub holds the umbrella arm up and leans into the other one,
  // which is the closest the existing rig vocabulary gets to either gesture.
  sixtySeven: {
    poseOverlay: ['arm-right:raise', 'arm-left:out'],
    accent: '#3F8F6F',
    headline: 'SIXTY-SEVEN',
  },
  dab: {
    poseOverlay: ['arm-right:raise', 'arm-left:raise'],
    accent: '#B04A6A',
    headline: 'DAB',
  },
};

/* ------------------------------------------------------------------ *
 * Background — base canvas, ambient wash, stars.
 * ------------------------------------------------------------------ */

export const BACKGROUND_FRAGMENTS: Record<TimeOfDayValue, LabelledFragment & { starOpacity: number }> = {
  night: {
    background: '#101632',
    horizon: '#1C2450',
    wash: { color: '#0A1030', opacity: 0.34 },
    starOpacity: 0.85,
    headline: 'NIGHT',
  },
  dawn: {
    background: '#E4B183',
    horizon: '#C97E7A',
    wash: { color: '#FFB27A', opacity: 0.16 },
    starOpacity: 0.12,
    headline: 'DAWN',
  },
  morning: {
    background: '#DDE3C8',
    horizon: '#A8BE96',
    wash: { color: '#FFF3C4', opacity: 0.12 },
    starOpacity: 0,
    headline: 'MORNING',
  },
  midday: {
    background: '#F0C76C',
    horizon: '#DA8E43',
    wash: { color: '#FFF0BE', opacity: 0.1 },
    starOpacity: 0,
    headline: 'MIDDAY',
  },
  afternoon: {
    background: '#E9CFA0',
    horizon: '#C79A63',
    wash: { color: '#FFD9A0', opacity: 0.12 },
    starOpacity: 0,
    headline: 'AFTERNOON',
  },
  dusk: {
    background: '#8E6E9E',
    horizon: '#C4718C',
    wash: { color: '#5C4470', opacity: 0.28 },
    starOpacity: 0.3,
    headline: 'DUSK',
  },
  evening: {
    background: '#2A3358',
    horizon: '#3E4470',
    wash: { color: '#1C2340', opacity: 0.3 },
    starOpacity: 0.62,
    headline: 'EVENING',
  },
};

/* ------------------------------------------------------------------ *
 * Gags — rare, seeded, drawn behind the figure.
 * ------------------------------------------------------------------ */

export const GAG_FRAGMENTS: FragmentTable<GagValue> = {
  none: {},
  ufo: { backgroundElements: [{ id: 'gag-ufo', opacity: 0.9 }] },
  moon: { backgroundElements: [{ id: 'gag-moon', opacity: 0.95 }] },
  birds: { backgroundElements: [{ id: 'gag-birds', opacity: 0.8 }] },
  balloon: { backgroundElements: [{ id: 'gag-balloon', opacity: 0.85 }] },
  confetti: { backgroundElements: [{ id: 'gag-confetti', opacity: 0.75 }] },
};

/** Lifecycle scenes are unchanged from the shipped implementation. */
export const LIFECYCLE_FRAGMENT: RenderFragment = {
  background: '#E8DFC2',
  horizon: '#C9BF91',
  ink: '#20231D',
  mutedInk: '#505447',
  accent: '#9A4F32',
};