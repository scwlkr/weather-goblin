import { composeLifecycle, composeScene } from './compose';
import {
  BACKGROUND_DIALOGUE,
  CONDITION_DIALOGUE,
  LIFECYCLE_DIALOGUE,
  MOOD_DIALOGUE,
  TEMPERATURE_DIALOGUE,
  WIND_DIALOGUE,
} from './dialogue';
import { displayLabelFor } from './displayLabel';
import type {
  ConditionValue,
  GubScene,
  LayerValues,
  LifecycleMode,
  TimeOfDayValue,
} from './layers';
import { seededIndex } from './seed';
import { LIFECYCLE_VARIETY, SLOW_BLOCK_BUCKETS, type SceneVariety } from './variety';
import { bandForCelsius, bandForFahrenheit } from './temperatureLadder';
import { windBandFor } from './windLadder';
import type { WeatherSnapshot } from '../domain/weather';

/**
 * Deriving layer values from raw weather, and choosing who speaks.
 *
 * Split out from the resolver so the resolver itself stays a short decision
 * function. Everything here is still pure and seed-driven.
 */

const THUNDERSTORM_CODES = new Set([95, 96, 99]);
const HEAVY_RAIN_CODES = new Set([65, 82]);
const SLEET_CODES = new Set([56, 57, 66, 67]);
const SNOW_CODES = new Set([71, 73, 75, 77, 85, 86]);
const RAIN_CODES = new Set([51, 53, 55, 61, 63, 80, 81]);
const FOG_CODES = new Set([45, 48]);

export function conditionForWeatherCode(weatherCode: number): ConditionValue {
  if (THUNDERSTORM_CODES.has(weatherCode)) {
    return 'thunderstorm';
  }
  if (SLEET_CODES.has(weatherCode)) {
    return 'sleet';
  }
  if (SNOW_CODES.has(weatherCode)) {
    return 'snow';
  }
  if (HEAVY_RAIN_CODES.has(weatherCode)) {
    return 'heavyRain';
  }
  if (RAIN_CODES.has(weatherCode)) {
    return 'rain';
  }
  if (FOG_CODES.has(weatherCode)) {
    return 'fog';
  }
  if (weatherCode === 0) {
    return 'clear';
  }
  if (weatherCode === 1 || weatherCode === 2) {
    return 'partlyCloudy';
  }
  if (weatherCode === 3) {
    return 'cloudy';
  }
  return 'clear';
}

export function timeOfDayForHour(hour: number): TimeOfDayValue {
  if (hour < 5) {
    return 'night';
  }
  if (hour < 7) {
    return 'dawn';
  }
  if (hour < 11) {
    return 'morning';
  }
  if (hour < 14) {
    return 'midday';
  }
  if (hour < 17) {
    return 'afternoon';
  }
  if (hour < 19) {
    return 'dusk';
  }
  if (hour < 22) {
    return 'evening';
  }
  return 'night';
}

export const LIFECYCLE_LABEL: Record<LifecycleMode, string> = {
  loading: 'GUB IS LOOKING',
  offline: 'GUB IS OFFLINE',
  locationDenied: 'GUB IS LOST',
  weatherError: 'SKY UNREADABLE',
  confused: 'STRANGE SKIES',
};

/** Every WMO weather code the app is willing to interpret. */
export const KNOWN_WEATHER_CODES: ReadonlySet<number> = new Set([
  0, 1, 2, 3, 45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77, 80, 81, 82, 85, 86,
  95, 96, 99,
]);

/**
 * Screen/snapshot fields that must all be finite, a weather code the app knows
 * how to interpret, and a usable timestamp, for a snapshot to be usable.
 *
 * An unrecognised code is unusable rather than a licence to invent a scene: the
 * shipped implementation also answered it with `confused`.
 *
 * `observedAtMs` is required rather than defaulted to the wall clock. A wall-clock
 * fallback would make mood, gag, and time of day depend on when the resolver was
 * called, which contradicts the determinism the app and widget agreement rests on.
 * Refusing the snapshot is better than resolving a scene that is not reproducible.
 */
export function snapshotIsUsable(snapshot: WeatherSnapshot | undefined): snapshot is WeatherSnapshot {
  if (!snapshot) {
    return false;
  }
  return (
    [
      snapshot.temperatureC,
      snapshot.weatherCode,
      snapshot.windSpeedKph,
      snapshot.windGustKph,
      snapshot.observedAtMs,
    ].every(Number.isFinite) &&
    [snapshot.highC,snapshot.lowC,snapshot.precipitationChance].every(value=>value===undefined||Number.isFinite(value)) &&
    KNOWN_WEATHER_CODES.has(snapshot.weatherCode) &&
    timezoneIsUsable(snapshot.timezone)
  );
}

/**
 * Whether the snapshot names a timezone this runtime can format with.
 *
 * `Intl.DateTimeFormat` throws a RangeError on an unrecognised zone, so an unknown
 * zone has to be screened before it reaches the date helpers. Otherwise nonsense
 * input produces a stack trace rather than a defined result.
 */
export function timezoneIsUsable(timezone: string | undefined): timezone is string {
  if (!timezone || typeof timezone !== 'string') {
    return false;
  }
  try {
    new Intl.DateTimeFormat('en-GB', { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
}

/** A missing gust is not unusable; it falls back to the sustained speed. */
export function withDerivedGust(snapshot: WeatherSnapshot): WeatherSnapshot {
  return {
    ...snapshot,
    windGustKph: Number.isFinite(snapshot.windGustKph) ? snapshot.windGustKph : snapshot.windSpeedKph,
  };
}

export function temperatureBandFor(snapshot: WeatherSnapshot): string {
  return Number.isFinite(snapshot.temperatureC)
    ? bandForCelsius(snapshot.temperatureC).id
    : bandForFahrenheit(7).id;
}

export function windValueFor(snapshot: WeatherSnapshot) {
  return windBandFor(snapshot.windSpeedKph, snapshot.windGustKph).value;
}

/** Composes a scene from already-resolved layer values. */
export function sceneFromLayers(
  layers: LayerValues,
  seed: { dateKey: string; bucket: number; variety?: SceneVariety }
): GubScene {
  const composed = composeScene(layers);

  return {
    variety: seed.variety ?? {
      ...LIFECYCLE_VARIETY,
      seed: `${seed.dateKey}|v${seed.bucket}`,
      slow: `${seed.dateKey}|s${Math.floor(seed.bucket / SLOW_BLOCK_BUCKETS)}`,
    },
    mode: 'weather',
    layers,
    displayLabel: displayLabelFor(layers),
    dialogue: dialogueFor(layers, seed.dateKey, seed.bucket),
    render: composed.render,
    motion: composed.motion,
    art: composed.art,
    // Carried on the scene so no consumer has to re-derive what the resolver has
    // already composed.
    starOpacity: composed.starOpacity,
    wash: composed.wash,
    grade: composed.grade,
  };
}

/** Composes a lifecycle scene. Unchanged from the shipped implementation. */
export function sceneFromLifecycle(mode: LifecycleMode, seed = 'gub'): GubScene {
  const lifecycle = composeLifecycle();
  const candidates = LIFECYCLE_DIALOGUE[mode];

  return {
    variety: LIFECYCLE_VARIETY,
    mode,
    layers: null,
    displayLabel: LIFECYCLE_LABEL[mode],
    dialogue: candidates[seededIndex([seed, mode, 'line'], candidates.length)],
    render: lifecycle.render,
    motion: lifecycle.motion,
    art: lifecycle.art,
    starOpacity: lifecycle.starOpacity,
    wash: lifecycle.wash,
    grade: lifecycle.grade,
  };
}

/**
 * Who speaks. Each contributing layer offers candidates and the seed picks the
 * speaker; every candidate stays legal, the seed only decides who talks this
 * time, so the sentence always describes something visible on screen.
 */
function dialogueFor(layers: LayerValues, dateKey: string, bucket: number): string {
  const contributors = [
    { id: `condition:${layers.condition}`, lines: CONDITION_DIALOGUE[layers.condition] },
    { id: `temperature:${layers.temperature}`, lines: TEMPERATURE_DIALOGUE[layers.temperature] ?? [] },
    { id: `wind:${layers.wind}`, lines: WIND_DIALOGUE[layers.wind] },
    { id: `mood:${layers.mood}`, lines: MOOD_DIALOGUE[layers.mood] },
    { id: `background:${layers.background}`, lines: BACKGROUND_DIALOGUE[layers.background] },
  ].filter((entry) => entry.lines.length > 0);

  const speaker = contributors[seededIndex([dateKey, 'speaker', bucket], contributors.length)];
  return speaker.lines[seededIndex([dateKey, 'line', bucket, speaker.id], speaker.lines.length)];
}
