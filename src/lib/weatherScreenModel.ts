import type {WeatherScreenModel} from '../components/WeatherScreen';
import type {WeatherDisplayValues} from './weatherFormatting';
import type {GubScene,LifecycleMode} from '../state/layers';
import {composeLifecycle,composeScene} from '../state/compose';
import {withAlpha} from '../state/color';

const ACTIONS:Record<LifecycleMode,string|undefined>={loading:undefined,offline:'TRY AGAIN',locationDenied:'OPEN SETTINGS',weatherError:'TRY AGAIN',confused:undefined};

/** Presentation shared by the live app and controlled Studio previews. */
export function buildWeatherScreenModel({scene,display,location}:{scene:GubScene;display:WeatherDisplayValues|null;location:string}):WeatherScreenModel {
 const show=scene.mode==='weather'&&Boolean(display);
 const composed=scene.layers?composeScene(scene.layers):null;
 return {
  scene,location,
  wash:composed?.wash?withAlpha(composed.wash.color,composed.wash.opacity):null,
  grade:composed?.grade?withAlpha(composed.grade.color,composed.grade.opacity):null,
  starOpacity:composed?.starOpacity??composeLifecycle().starOpacity,
  temperature:show?display!.temperature:undefined,high:show?display!.high:undefined,low:show?display!.low:undefined,
  precipitation:show?display!.precipitationChance:undefined,actionLabel:scene.mode==='weather'?undefined:ACTIONS[scene.mode],
  accessibilitySummary:show&&display?`Weather in ${location}. Current ${display.temperature}, high ${display.high}, low ${display.low}, precipitation chance ${display.precipitationChance}. ${scene.displayLabel}. Gub says ${scene.dialogue}`:`${scene.displayLabel}. Gub says ${scene.dialogue}`,
 };
}
