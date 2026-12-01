import {
  conditionForWeatherCode,
  sceneFromLifecycle,
  sceneFromLayers,
  snapshotIsUsable,
  temperatureBandFor,
  timeOfDayForHour,
  windValueFor,
  withDerivedGust,
} from './composeWeather';
import { BACKGROUND_GAG_RATE, dateKeyInZone, localHourInZone, moodBucket, seededIndex } from './seed';
import { varietyFor, type SceneVariety } from './variety';
import { GAG_VALUES, MOOD_VALUES, type GagValue, type LayerValues, type LifecycleMode, type MoodValue, type PartialLayerValues } from './layers';
import type { WeatherSnapshot } from '../domain/weather';

/**
 * The resolver. One pure function is the whole state system.
 *
 * Two entry shapes on one function: raw provider data for the app and the
 * widget, explicit layer values for the studio and the CLI. That keeps a single
 * decision path rather than a fast path and a slow path that can disagree.
 *
 * Everything is a function of its inputs and a seed. There is no runtime
 * randomness anywhere, so the app, the widget timeline, the studio gallery, and
 * the CLI independently compute the same scene for the same moment.
 */

export type ResolveInput =
  | { mode: LifecycleMode }
  | {
      mode: 'weather';
      snapshot: WeatherSnapshot;
      localHour?: number;
      seed?: string;
      overrides?: PartialLayerValues;
      /** Pin or shuffle the art kit's picks without pretending to be weather. */
      variety?: Partial<SceneVariety>;
    };

/**
 * Mood is hashed from the date key, the resolved weather layers, and a mood time
 * bucket — never drawn from a random source. The bucket is derived by flooring
 * to the hold interval, so boundaries fall on the hour and the half hour and a
 * mood never changes under the user.
 *
 * A reroll is not guaranteed to change the mood; the hash may legitimately
 * return the same one. That is acceptable, and cheaper than tracking previous
 * values.
 */
export function moodFor(
  seed: { dateKey: string; condition: string; temperature: string; wind: string },
  bucket: number
): MoodValue {
  const index = seededIndex(
    [seed.dateKey, seed.condition, seed.temperature, seed.wind, bucket],
    MOOD_VALUES.length
  );
  return MOOD_VALUES[index];
}

/**
 * Gags are a separate seeded value layered on top of time of day. Both the
 * presence and the identity of a gag are hashed from the date key, the
 * time-of-day band, and the same mood bucket, so gags hold for the mood
 * interval and never flicker between renders.
 */
export function gagFor(dateKey: string, timeOfDay: string, bucket: number): GagValue {
  const candidates = GAG_VALUES.filter((value) => value !== 'none');

  // Roughly one bucket in twelve gets a gag, so a gag stays a surprise.
  if (seededIndex([dateKey, timeOfDay, bucket, 'gag-present'], BACKGROUND_GAG_RATE) !== 0) {
    return 'none';
  }

  return candidates[seededIndex([dateKey, timeOfDay, bucket, 'gag-which'], candidates.length)];
}

/**
 * Resolves the layer set from raw weather plus optional overrides.
 *
 * Overrides are applied after derivation, so the studio and the CLI can address
 * a scene directly without pretending to be a weather provider.
 *
 * Screens its own input rather than trusting the caller. This is exported from
 * the module, so a direct call with a bad timezone would otherwise throw from
 * `Intl` instead of degrading. `resolveGubScene` guards before calling, but the
 * guard belongs here too.
 */
export function resolveLayerValues(input: {
  snapshot: WeatherSnapshot;
  localHour?: number;
  seed?: string;
  overrides?: PartialLayerValues;
}): LayerValues {
  if (!snapshotIsUsable(input.snapshot)) {
    throw new Error('resolveLayerValues requires a usable snapshot; call resolveGubScene.');
  }

  const snapshot = withDerivedGust(input.snapshot);
  const overrides = input.overrides ?? {};
  // No wall-clock fallback: an unusable timestamp is screened out above, so every
  // value here is derived from the snapshot and therefore reproducible.
  const timestamp = snapshot.observedAtMs;
  const dateKey = input.seed ?? dateKeyInZone(timestamp, snapshot.timezone);
  const localHour = input.localHour ?? localHourInZone(timestamp, snapshot.timezone);
  const background = overrides.background ?? timeOfDayForHour(localHour);
  const bucket = moodBucket(timestamp);

  const condition = overrides.condition ?? conditionForWeatherCode(snapshot.weatherCode);
  const temperature = overrides.temperature ?? temperatureBandFor(snapshot);
  const wind = overrides.wind ?? windValueFor(snapshot);

  return {
    condition,
    temperature,
    wind,
    mood: overrides.mood ?? moodFor({ dateKey, condition, temperature, wind }, bucket),
    background,
    gag: overrides.gag ?? gagFor(dateKey, background, bucket),
  };
}

/**
 * The one decision. Total: every input resolves to a scene rather than falling
 * through to undefined.
 */
export function resolveGubScene(input: ResolveInput) {
  if (input.mode !== 'weather') {
    return sceneFromLifecycle(input.mode);
  }

  // Unusable input resolves to confused. This matches the shipped behaviour,
  // which also answered unusable weather data with `confused`.
  if (!snapshotIsUsable(input.snapshot)) {
    return sceneFromLifecycle('confused');
  }

  const layers = resolveLayerValues(input);
  const timestamp = input.snapshot.observedAtMs;
  const dateKey = input.seed ?? dateKeyInZone(timestamp, input.snapshot.timezone);

  const bucket = moodBucket(timestamp);
  const variety = varietyFor({
    timestampMs: timestamp,
    timezone: input.snapshot.timezone,
    bucket,
    override: input.seed && !input.variety?.seed ? { seed: `${input.seed}|v${bucket}`, slow: `${input.seed}|s${Math.floor(bucket / 6)}`, ...input.variety } : input.variety,
  });

  return sceneFromLayers(layers, { dateKey, bucket, variety });
}