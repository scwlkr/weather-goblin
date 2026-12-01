import {PROCEDURAL_REVISION} from '../animation/proceduralRevision.generated';
import {proceduralPosterSvg} from '../widget/proceduralPoster';
import {buildSceneScenery} from '../art/sceneScenery';
import type {WeatherSnapshot} from '../domain/weather';
import type {LifecycleMode,PartialLayerValues} from '../state/layers';
import type {SceneVariety} from '../state/variety';
import {performanceForDisplay,type PerformanceId} from '../animation/performance';
import {resolveGubScene} from '../state/resolver';
import {forecastPresentation} from '../lib/forecastPresentation';
import {formatWeatherDisplay,type TemperatureUnit} from '../lib/weatherFormatting';
import {buildWeatherScreenModel} from '../lib/weatherScreenModel';
import {widgetPropsFor} from '../widget/widgetPresentation';
import {REFERENCE_WEATHER} from './referenceWeather';
import {PREVIEW_SEEDS,PREVIEW_WEATHER} from './fixtures';

export interface StudioPreviewInput {
 snapshot:WeatherSnapshot;location:string;hour:number;lifecycle?:LifecycleMode|'';
 overrides?:PartialLayerValues;performance?:PerformanceId;seconds?:number;
 sampleCase?:'controls'|'landscape'|'night'|'animation-heat'|'animation-cold'|'animation-dab'|'animation-storm'|'animation-worst';availability?:'full'|'partial'|'unavailable';
 temperatureUnit?:TemperatureUnit;locale?:string;
 /** Studio variety controls (seed, season, pins). Absent: the default studio picture. */
 variety?:Partial<SceneVariety>;
}

/** Clearly labeled sample forecasts, pinned to the reference observation date. */
export function controlledWeather({tempF,code,windMph,gustMph,precip}:{tempF:number;code:number;windMph:number;gustMph:number;precip:number}):WeatherSnapshot {
 const temperatureC=(tempF-32)*5/9,delta=temperatureC-REFERENCE_WEATHER.temperatureC;
 return {...REFERENCE_WEATHER,temperatureC,weatherCode:code,windSpeedKph:windMph*1.60934,windGustKph:gustMph*1.60934,
  apparentTemperatureC:temperatureC,highC:REFERENCE_WEATHER.highC!+delta,lowC:REFERENCE_WEATHER.lowC!+delta,precipitationChance:precip,
  hourly:REFERENCE_WEATHER.hourly.map(point=>({...point,temperatureC:point.temperatureC+delta,precipitationChance:precip})),
  daily:REFERENCE_WEATHER.daily?.map((day,index)=>({...day,lowC:day.lowC+delta,highC:day.highC+delta,...(index===0?{precipitationChance:precip}:{})})),
 };
}

/** One model feeds the actual Phone component and native Widget view payload. */
export function build(input:StudioPreviewInput) {
 const fixture=input.sampleCase&&input.sampleCase!=='controls'?PREVIEW_SEEDS.find(seed=>seed.key===input.sampleCase):undefined;
 const source=fixture?(fixture.snapshot??PREVIEW_WEATHER):input.snapshot;
 const snapshot:WeatherSnapshot=input.availability==='unavailable'?{...source,daily:undefined,highC:undefined,lowC:undefined,precipitationChance:undefined}:input.availability==='partial'?{...source,daily:source.daily?.filter((_,index)=>index===0||index===7)}:source;
 const scene=resolveGubScene(input.lifecycle?{mode:input.lifecycle}:{mode:'weather',snapshot,...(fixture?{overrides:fixture.overrides}:{localHour:input.hour,seed:'studio',overrides:input.overrides}),...(input.variety?{variety:input.variety}:{})});
 const unit=input.temperatureUnit??'fahrenheit',locale=input.locale??'en-US';
 const display=formatWeatherDisplay(snapshot,unit,locale),location=fixture?.location??input.location;
 const model=buildWeatherScreenModel({scene,display,location});
 const forecast=scene.mode==='weather'?forecastPresentation(snapshot,unit,locale,snapshot.observedAtMs):undefined;
 const props=widgetPropsFor({scene,snapshot,temperatureUnit:unit,locale,artUris:{},performance:input.performance});
 const landscape=buildSceneScenery(scene,'poster');
 if(props.scenery)props.scenery.uri='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(landscape.svg);
 const key=props.layer.figureKey;
 props.artUris={[key]:key.startsWith('procedural-')?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(proceduralPosterSvg(scene,(sheet,part)=>`/assets/gub/sheet/${sheet}/parts/${part}.png`)):key.startsWith('weather-performance-')?`/assets/gub/performance/${key.slice('weather-performance-'.length)}-weather-poster.png`:key.startsWith('performance-')?`/assets/gub/performance/${key.slice('performance-'.length)}-poster.png`:`/assets/gub/widget/${key}.png`};
 return {snapshot,scene,model:{...model,forecast,performance:input.performance,performanceSeconds:input.seconds??0},widgetProps:props,
  previewLabel:fixture?.label,
  identity:{proceduralRevision:PROCEDURAL_REVISION,sampleCase:input.sampleCase??'controls',availability:input.availability??'full',observedAtMs:snapshot.observedAtMs,timezone:snapshot.timezone,unit,locale,overrides:fixture?.overrides??input.overrides,variety:scene.variety,seconds:input.seconds??0,performance:performanceForDisplay(scene,input.performance),requestedPerformance:input.performance??null},
 };
}
