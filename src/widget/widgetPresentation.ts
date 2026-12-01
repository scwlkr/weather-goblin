import {buildSceneScenery} from '../art/sceneScenery';
import type {PerformanceId} from '../animation/performance';
import {widgetFigureSelection} from './artworkSelection';
import type {WeatherSnapshot} from '../domain/weather';
import {formatPrecipitationChance, formatTemperature, type TemperatureUnit} from '../lib/weatherFormatting';
import {composeScene} from '../state/compose';
import type {GubScene} from '../state/layers';

export interface WidgetArtworkUris { figures: Record<string,string>;scenery?:Record<string,string> }
export interface WidgetLayerProps {
  condition:string; temperature:string; wind:string; mood:string; background:string;
  starOpacity:number; baseArt:string; poseOverlay:string[]; figureKey:string;
  colors:{background:string; horizon:string; ink:string; mutedInk:string; accent:string};
}
export interface WidgetSceneryProps {identity:string;uri?:string;background:string;ink:string;muted:string;surface:string}
export interface WeatherGoblinWidgetProps {
  scenery?:WidgetSceneryProps;
  layer:WidgetLayerProps; artUris:Record<string,string>; displayLabel:string;
  detailsLabel:string; dialogue:string; temperatureLabel:string;
}
export interface WidgetPresentationInput {
  scene:GubScene;
  snapshot:Pick<WeatherSnapshot,'temperatureC'|'highC'|'lowC'|'precipitationChance'>;
  artUris:Record<string,string>;
  sceneryUris?:Record<string,string>;
  temperatureUnit?:TemperatureUnit;
  locale?:string;
  /** Explicit Studio audition; production timeline leaves this unset. */
  performance?:PerformanceId;
}

/** One payload owner for native timeline entries and controlled Studio samples. */
export function widgetPropsFor({scene,snapshot,artUris,temperatureUnit='celsius',
  locale='en-US',performance,sceneryUris}:WidgetPresentationInput):WeatherGoblinWidgetProps {
  const landscape=buildSceneScenery(scene,'poster');
  const rgba=landscape.theme.surface.match(/[\d.]+/g)!;
  const surface='#'+rgba.map((value,index)=>Math.round(Number(value)*(index===3?255:1)).toString(16).padStart(2,'0')).join('');
  const scenery={identity:landscape.identity,uri:sceneryUris?.[landscape.identity],background:landscape.background,ink:landscape.theme.ink,muted:landscape.theme.muted,surface};
  const {preferred,fallback}=widgetFigureSelection(scene,performance);
  const figureKey=!artUris[preferred]&&fallback&&artUris[fallback]?fallback:preferred;
  const colors = {background:scene.render.background,horizon:scene.render.horizon,
    ink:scene.render.ink,mutedInk:scene.render.mutedInk,accent:scene.render.accent};
  if (!scene.layers) {
    return {scenery,layer:{condition:'',temperature:'',wind:'',mood:'',background:'',
      starOpacity:scene.starOpacity,baseArt:scene.art.base,poseOverlay:scene.art.poseOverlay,figureKey,colors},
    artUris,displayLabel:scene.displayLabel,detailsLabel:`${scene.displayLabel} · WEATHER UNAVAILABLE`,
    dialogue:scene.dialogue,temperatureLabel:formatTemperature(snapshot.temperatureC,temperatureUnit,locale)};
  }
  return {scenery,layer:{condition:scene.layers.condition,temperature:scene.layers.temperature,
    wind:scene.layers.wind,mood:scene.layers.mood,background:scene.layers.background,
    starOpacity:composeScene(scene.layers).starOpacity,baseArt:scene.art.base,
    poseOverlay:scene.art.poseOverlay,figureKey,colors},
  artUris,displayLabel:scene.displayLabel,
  detailsLabel:`H ${formatTemperature(snapshot.highC,temperatureUnit,locale)}  ` +
    `L ${formatTemperature(snapshot.lowC,temperatureUnit,locale)}  • ${formatPrecipitationChance(snapshot.precipitationChance)}`,
  dialogue:scene.dialogue,temperatureLabel:formatTemperature(snapshot.temperatureC,temperatureUnit,locale)};
}
