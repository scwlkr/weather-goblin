import {stageProceduralPosters,pruneProceduralPosters} from './proceduralCache';
import {widgetArtworkFileName} from './artworkFileName';
import {PERFORMANCE_POSTERS} from '../animation/assets.generated';
import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import { getLocales } from 'expo-localization';
import { widgetsDirectory } from 'expo-widgets';

import type { WeatherSnapshot } from '../domain/weather';
import { resolveTemperatureUnit } from '../lib/weatherFormatting';
import {stageWidgetScenery,pruneWidgetScenery} from './sceneryCache';
import {weatherGoblinSceneEntries,timelineForSceneEntries,type WeatherGoblinSceneEntry} from './buildTimeline';
import {
  buildWeatherGoblinTimeline,
  type WeatherGoblinTimelineOptions,
  type WidgetArtworkUris,
} from './buildTimeline';
import { WeatherGoblinWidget } from './WeatherGoblinWidget';
import {widgetFigureSelection} from './artworkSelection';
import type {GubScene} from '../state/layers';
import { WIDGET_ART_MODULES } from './widgetArtModules.generated';

export {
  buildWeatherGoblinTimeline,
  type WeatherGoblinTimelineOptions,
  type WidgetArtworkUris,
} from './buildTimeline';

/**
 * Stage one precomposed figure per entry. Performance posters use their content
 * hashes as cache revisions; legacy figures retain their versioned handle.
 * A re-export therefore updates existing widget installs automatically.
 */
const ARTWORK_MODULES = {...WIDGET_ART_MODULES,...PERFORMANCE_POSTERS};

async function stageArtworkFile(figureKey: string): Promise<string> {
  if (!widgetsDirectory) {
    throw new Error('The iOS widget shared directory is unavailable.');
  }

  const moduleId = ARTWORK_MODULES[figureKey];
  if (moduleId === undefined) {
    throw new Error(`No widget artwork module for figure key: ${figureKey}`);
  }

  const destination = new File(widgetsDirectory, widgetArtworkFileName(figureKey));

  if (!destination.exists) {
    const asset = await Asset.fromModule(moduleId).downloadAsync();
    if (!asset.localUri) {
      throw new Error(`Could not load widget artwork: ${figureKey}.`);
    }

    await new File(asset.localUri).copy(destination);
  }

  return destination.uri;
}

export async function stageWeatherGoblinWidgetArtwork(scenes:readonly GubScene[]): Promise<WidgetArtworkUris> {
  const staged = await Promise.all(
    [...new Set(scenes.map(scene=>widgetFigureSelection(scene).bundled))].map(async (key) => [key, await stageArtworkFile(key)] as const)
  );

  return { figures: Object.fromEntries(staged) };
}

export async function updateWeatherGoblinWidget(
  snapshot: WeatherSnapshot,
  options: WeatherGoblinTimelineOptions = {}
): Promise<void> {
  const [deviceLocale] = getLocales();
  await publishWeatherGoblinEntries(weatherGoblinSceneEntries(snapshot,options.currentTimeMs),{
    ...options,locale:options.locale??deviceLocale.languageTag,
    temperatureUnit:options.temperatureUnit??resolveTemperatureUnit(deviceLocale.temperatureUnit),
  });
}

let latestUpdate=0;
/** Native delivery path shared by live weather and explicit development auditions. */
export async function publishWeatherGoblinEntries(entries:readonly WeatherGoblinSceneEntry[],options:WeatherGoblinTimelineOptions={}) {
 const generation=++latestUpdate,started=Date.now();
 const scenes=entries.map(entry=>entry.scene);
 const previous=await WeatherGoblinWidget.getTimeline().catch(()=>[]);
 const [artworkUris,scenery,acting]=await Promise.all([stageWeatherGoblinWidgetArtwork(scenes),stageWidgetScenery(scenes),stageProceduralPosters(scenes)]);
 Object.assign(artworkUris.figures,acting.uris);
 if(generation!==latestUpdate)return;
 const timeline=timelineForSceneEntries(entries,{...artworkUris,scenery:scenery.uris},options);
 WeatherGoblinWidget.updateTimeline(timeline);
 pruneWidgetScenery([...previous,...timeline].flatMap(entry=>entry.props.scenery?.uri?[entry.props.scenery.uri]:[]));
 pruneProceduralPosters([...previous,...timeline].map(entry=>entry.props.artUris[entry.props.layer.figureKey]).filter(Boolean));
 if(__DEV__)console.info('[Gub widget scenery]',JSON.stringify({entries:entries.length,durationMs:Date.now()-started,bundledFigures:Object.keys(artworkUris.figures).length-Object.keys(acting.uris).length,scenery:scenery.stats,acting:acting.stats}));
}
