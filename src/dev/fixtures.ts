import {PERFORMANCE_CONTENT, type PerformanceId} from '../animation/performance';
import type {WeatherSnapshot} from '../domain/weather';
import {REFERENCE_WEATHER} from './referenceWeather';
import type { LayerValues, PartialLayerValues } from '../state/layers';

/**
 * Preview seeds, expressed as layer coordinates.
 *
 * These were twenty state names before; they are now the coordinates the
 * resolver actually thinks in, so exercising the app matches how the scene is
 * built. Long-pressing Gub cycles them.
 *
 * Lifecycle seeds use `mode`; weather seeds use `overrides`, and may pin only
 * some layers, leaving the rest to resolve from the preview weather.
 */

export interface PreviewSeed {
  key?: string;
  snapshot?: WeatherSnapshot;
  location?: string;
  /** Shown on the PREVIEW badge so a screenshot says what it is showing. */
  label: string;
  performance?: PerformanceId;
  mode?: 'loading' | 'offline' | 'locationDenied' | 'weatherError' | 'confused';
  overrides?: PartialLayerValues;
}

/** Coherent sample readings for thermal acting auditions; no live forecast claim. */
function actingWeather(tempF:number):WeatherSnapshot {
 const temperatureC=(tempF-32)*5/9,delta=temperatureC-REFERENCE_WEATHER.temperatureC;
 return {...REFERENCE_WEATHER,temperatureC,apparentTemperatureC:temperatureC,
  highC:REFERENCE_WEATHER.highC!+delta,lowC:REFERENCE_WEATHER.lowC!+delta,daily:undefined,
  hourly:REFERENCE_WEATHER.hourly.map(point=>({...point,temperatureC:point.temperatureC+delta}))};
}

/** A handful of coordinates worth looking at first, not a curated subset. */
export const PREVIEW_SEEDS: readonly PreviewSeed[] = [
  ...Object.entries(PERFORMANCE_CONTENT.performances).map(([id,p]): PreviewSeed => ({
    label: `${PERFORMANCE_CONTENT.skins[p.skin as keyof typeof PERFORMANCE_CONTENT.skins].label} · ${p.emotion} · ${p.emote}`,
    performance: id as PerformanceId,
    overrides: {condition:'clear', temperature:'67', wind:'calm', gag:'none',
      mood:(p.binding?.mood ?? 'content') as LayerValues['mood'], background:(p.binding?.backgrounds[0] ?? 'morning') as LayerValues['background']},
  })),
  { label: 'clear · midday', overrides: { condition: 'clear', background: 'midday', mood: 'content', gag: 'none' } },
  { key:'animation-dab',label: 'clear · 2am · dab', overrides: { condition: 'clear', background: 'night', mood: 'dab', gag: 'none' } },
  { key:'animation-storm',label: 'thunderstorm · gale', overrides: { condition: 'thunderstorm', wind: 'gale', mood: 'weird', gag: 'none' } },
  { key:'animation-cold',snapshot:actingWeather(-43),label: 'snow · -43', overrides: { condition: 'snow', temperature: '-43', wind: 'windy', mood: 'sad', gag: 'none' } },
  { label: 'fog · freezing · night', overrides: { condition: 'fog', temperature: '-33', background: 'night', mood: 'derp', gag: 'moon' } },
  { key:'animation-heat',snapshot:actingWeather(117),label: 'heatwave · 117', overrides: { condition: 'clear', temperature: '117', background: 'midday', mood: 'sixtySeven', gag: 'none' } },
  { label: 'heavy rain · extreme wind', overrides: { condition: 'heavyRain', wind: 'extreme', mood: 'silly', gag: 'none' } },
  {key:'animation-worst',label:'heavy rain · extreme wind · cold palms · confetti',snapshot:{...actingWeather(-43),weatherCode:65,windSpeedKph:130,windGustKph:150,precipitationChance:100},overrides:{condition:'heavyRain',temperature:'-43',wind:'extreme',mood:'sixtySeven',background:'night',gag:'confetti'}},
  { key:'landscape',label:'reference weather · illustration review',snapshot:REFERENCE_WEATHER,location:'Princeton, TX',overrides:{condition:'partlyCloudy',temperature:'67',wind:'calm',mood:'content',background:'midday',gag:'none'} },
  { key:'night',label:'night · landscape review',snapshot:REFERENCE_WEATHER,location:'Princeton, TX',overrides:{condition:'partlyCloudy',temperature:'67',wind:'breezy',mood:'derp',background:'night',gag:'moon'} },
  { label: 'loading', mode: 'loading' },
  { label: 'offline', mode: 'offline' },
  { label: 'location denied', mode: 'locationDenied' },
  { label: 'weather error', mode: 'weatherError' },
  { label: 'confused', mode: 'confused' },
];

/** The weather the preview seeds resolve against when they pin nothing else. */
export const PREVIEW_WEATHER: WeatherSnapshot = {
  observedAtMs: REFERENCE_WEATHER.observedAtMs,
  temperatureC: 24,
  highC: 27,
  lowC: 17,
  precipitationChance: 38,
  weatherCode: 0,
  windSpeedKph: 8,
  windGustKph: 14,
  hourly: [],
  daily: REFERENCE_WEATHER.daily?.map((day, index) => index === 0
    ? {...day, highC: 27, lowC: 17, precipitationChance: 38} : day),
  timezone: 'America/Chicago',
};

export type { LayerValues, PartialLayerValues };
