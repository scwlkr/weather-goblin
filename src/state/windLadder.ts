import type { WindValue } from './layers';

/**
 * The wind ladder: severity bands over sustained speed in kilometres per hour.
 *
 * Thresholds are chosen so the previously shipped scene thresholds fall on band
 * boundaries: sustained 35 / gust 50 is the bottom of `windy`, and sustained 65
 * / gust 90 is the bottom of `extreme`. Existing weather therefore lands in the
 * band it used to, and the two bands between them (`breezy`, `gale`) are new
 * resolution rather than a re-labeling.
 *
 * Wind is its own layer rather than a condition override. That is a deliberate
 * behaviour change: rain plus strong wind used to promote the whole scene to
 * heavy rain. Under composition the condition stays `rain` and the wind layer
 * independently says `windy` or `gale`. Both facts are visible at once.
 */

export interface WindBand {
  readonly value: WindValue;
  readonly label: string;
  /** Inclusive lower bound on sustained speed in kph. */
  readonly sustainedFromKph: number;
  /** Inclusive lower bound on gust speed in kph, which can promote one band. */
  readonly gustFromKph: number;
}

export const WIND_LADDER: readonly WindBand[] = [
  { value: 'calm', label: 'CALM', sustainedFromKph: 0, gustFromKph: 0 },
  { value: 'breezy', label: 'BREEZY', sustainedFromKph: 12, gustFromKph: 22 },
  { value: 'windy', label: 'WINDY', sustainedFromKph: 35, gustFromKph: 50 },
  { value: 'gale', label: 'GALE', sustainedFromKph: 55, gustFromKph: 72 },
  { value: 'extreme', label: 'EXTREME WIND', sustainedFromKph: 65, gustFromKph: 90 },
];

/** Wind is the only layer that owns figure motion. */
export const WIND_MOTION: Record<WindValue, { variant: 'bob' | 'sway' | 'shiver' | 'still'; durationMs: number }> = {
  calm: { variant: 'bob', durationMs: 1500 },
  breezy: { variant: 'bob', durationMs: 1100 },
  windy: { variant: 'sway', durationMs: 1500 },
  gale: { variant: 'sway', durationMs: 800 },
  extreme: { variant: 'sway', durationMs: 420 },
};

/**
 * Total: any finite pair of speeds lands in exactly one band. The band is the
 * most severe of the sustained band and the gust band, which is what lets a gust
 * promote the scene one step without a separate rule.
 */
export function windBandFor(sustainedKph: number, gustKph: number): WindBand {
  let resolved = WIND_LADDER[0];

  for (const candidate of WIND_LADDER) {
    if (sustainedKph >= candidate.sustainedFromKph || gustKph >= candidate.gustFromKph) {
      resolved = candidate;
    }
  }

  return resolved;
}