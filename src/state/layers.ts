import type { SceneVariety } from './variety';

/**
 * Layer values. A Gub scene is the resolved combination of these, plus a
 * lifecycle mode. Nothing here is an enumeration of scenes — the composition
 * space is combinatorial and is never tabulated.
 */

/** Sky state, derived from the WMO weather code by severity of precipitation. */
export const CONDITION_VALUES = [
  'clear',
  'partlyCloudy',
  'cloudy',
  'fog',
  'rain',
  'heavyRain',
  'sleet',
  'snow',
  'thunderstorm',
] as const;
export type ConditionValue = (typeof CONDITION_VALUES)[number];

/** Wind severity over sustained speed in kph, with gust promotion. */
export const WIND_VALUES = ['calm', 'breezy', 'windy', 'gale', 'extreme'] as const;
export type WindValue = (typeof WIND_VALUES)[number];

/** Mood: attitude, pose, and expression. */
export const MOOD_VALUES = [
  'content',
  'silly',
  'sad',
  'weird',
  'derp',
  'sixtySeven',
  'dab',
] as const;
export type MoodValue = (typeof MOOD_VALUES)[number];

/** Time of day, from the snapshot's own timezone. */
export const TIME_OF_DAY_VALUES = [
  'night',
  'dawn',
  'morning',
  'midday',
  'afternoon',
  'dusk',
  'evening',
] as const;
export type TimeOfDayValue = (typeof TIME_OF_DAY_VALUES)[number];

/** Rare seeded background gags. Absent from most scenes. */
export const GAG_VALUES = ['none', 'ufo', 'moon', 'birds', 'balloon', 'confetti'] as const;
export type GagValue = (typeof GAG_VALUES)[number];

/**
 * Mode is either the composed weather scene or one lifecycle scene. It is not a
 * veto over the weather layers; it is their absence. When there is no usable
 * snapshot there is nothing to compose, so the resolver returns a lifecycle
 * scene directly and `layers` is null.
 */
export type LifecycleMode = 'loading' | 'offline' | 'locationDenied' | 'weatherError' | 'confused';
export type GubMode = 'weather' | LifecycleMode;

export const LIFECYCLE_MODES: readonly LifecycleMode[] = [
  'loading',
  'offline',
  'locationDenied',
  'weatherError',
  'confused',
];

export interface LayerValues {
  condition: ConditionValue;
  temperature: string;
  wind: WindValue;
  mood: MoodValue;
  background: TimeOfDayValue;
  gag: GagValue;
}

export type PartialLayerValues = Partial<LayerValues>;

export interface SceneRender {
  /** Composed from every layer's palette fragment, in ownership order. */
  background: string;
  horizon: string;
  ink: string;
  mutedInk: string;
  accent: string;
  statusBar: 'dark' | 'light';
}

export interface SceneMotion {
  variant: 'bob' | 'sway' | 'shiver' | 'still';
  durationMs: number;
}

export interface SceneArt {
  /** The existing flat per-state figure art, retained as the base layer. */
  base: string;
  /** Rigged part ids drawn over the base figure. Mood owns these. */
  poseOverlay: string[];
  /** Elements drawn behind the figure. Background owns these. */
  backgroundElements: string[];
}

/** The composed scene. Inspectable: every layer that contributed is present. */
export interface GubScene {
  /** The art kit's seed: what Gub wears, where Gub stands, what wanders past. */
  variety: SceneVariety;
  mode: GubMode;
  layers: LayerValues | null;
  displayLabel: string;
  dialogue: string;
  render: SceneRender;
  motion: SceneMotion;
  art: SceneArt;
  /**
   * Star opacity after the condition has dimmed the background layer's stars.
   *
   * Carried on the scene rather than left to consumers, because re-deriving it
   * is how it silently goes wrong: the resolver has already composed this, and a
   * consumer that recomputes it can read the wrong field and render stars at full
   * strength through heavy cloud.
   */
  starOpacity: number;
  /** The ambient wash to lay over the scene, or null. */
  wash: { color: string; opacity: number } | null;
  /** The temperature grade to lay over the scene, or null. */
  grade: { color: string; opacity: number } | null;
}

export function isLifecycleMode(mode: GubMode): mode is LifecycleMode {
  return mode !== 'weather';
}