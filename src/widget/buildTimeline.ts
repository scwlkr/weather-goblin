import type { WidgetTimelineEntry } from 'expo-widgets';

import type {TemperatureUnit} from '../lib/weatherFormatting';
import { resolveGubScene } from '../state/resolver';
import type { GubScene } from '../state/layers';
import type { HourlyForecast, WeatherSnapshot } from '../domain/weather';
import {widgetPropsFor, type WeatherGoblinWidgetProps, type WidgetArtworkUris} from './widgetPresentation';

/**
 * The widget timeline.
 *
 * WidgetKit entries are precomputed per forecast hour, so every layer value has
 * to be derivable at timeline-build time. The seeding design guarantees it: every
 * layer is a pure function of the timestamp and the snapshot, and the mood bucket
 * divides the hour, so a forecast entry landing on the hour always lands on a
 * bucket boundary and the app and widget agree structurally.
 *
 * The widget receives every layer and the composed colours, plus one precomposed
 * figure URI keyed by base × pose. Baking pose offline keeps a single image per
 * entry — stacking overlays on flat base art would grow a second arm, and
 * enumerating the full 55,125-scene space as flats is not an option.
 *
 * Background gags are deliberately not carried: they are least appreciated on a
 * Home Screen, and each one would be another staged asset for a joke.
 */

export type {WeatherGoblinWidgetProps, WidgetArtworkUris, WidgetLayerProps} from './widgetPresentation';

export interface WeatherGoblinTimelineOptions {
  currentTimeMs?: number;
  locale?: string;
  temperatureUnit?: TemperatureUnit;
}

/** Resolves one instant, from the same snapshot shape the app passes. */
function sceneAt(
  snapshot: WeatherSnapshot,
  at: {
    temperatureC: number;
    weatherCode: number;
    windSpeedKph: number;
    windGustKph: number;
    precipitationChance?: number;
  },
  timestampMs: number
): GubScene {
  return resolveGubScene({
    mode: 'weather',
    snapshot: { ...snapshot, observedAtMs: timestampMs, ...at },
  });
}

function forecastSnapshot(snapshot: WeatherSnapshot, forecast: HourlyForecast, timestampMs: number): WeatherSnapshot {
  return {
    ...snapshot,
    observedAtMs: timestampMs,
    temperatureC: forecast.temperatureC,
    weatherCode: forecast.weatherCode,
    windSpeedKph: forecast.windSpeedKph,
    windGustKph: forecast.windGustKph,
    precipitationChance: forecast.precipitationChance,
  };
}

export interface WeatherGoblinSceneEntry {date:Date;scene:GubScene;snapshot:WeatherSnapshot}
export function weatherGoblinSceneEntries(snapshot:WeatherSnapshot,currentTimeMs=Date.now()):WeatherGoblinSceneEntry[] {
 return [{date:new Date(currentTimeMs),scene:sceneAt(snapshot,snapshot,snapshot.observedAtMs),snapshot},
 ...snapshot.hourly.filter(point=>point.timestampMs>currentTimeMs).sort((a,b)=>a.timestampMs-b.timestampMs).slice(0,24).map(point=>({
  date:new Date(point.timestampMs),scene:sceneAt(snapshot,point,point.timestampMs),snapshot:forecastSnapshot(snapshot,point,point.timestampMs),
 }))];
}
export function timelineForSceneEntries(entries:readonly WeatherGoblinSceneEntry[],artworkUris:WidgetArtworkUris,options:WeatherGoblinTimelineOptions={}) {
 return entries.map(({date,scene,snapshot})=>({date,props:widgetPropsFor({scene,snapshot,artUris:artworkUris.figures,sceneryUris:artworkUris.scenery,
  temperatureUnit:options.temperatureUnit??'celsius',locale:options.locale??'en-US'})}));
}
export function buildWeatherGoblinTimeline(snapshot:WeatherSnapshot,artworkUris:WidgetArtworkUris,options:WeatherGoblinTimelineOptions={}):WidgetTimelineEntry<WeatherGoblinWidgetProps>[] {
 return timelineForSceneEntries(weatherGoblinSceneEntries(snapshot,options.currentTimeMs),artworkUris,options);
}
