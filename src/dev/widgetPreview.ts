import type {WeatherSnapshot} from '../domain/weather';
import type {GubScene} from '../state/layers';
import type {TemperatureUnit} from '../lib/weatherFormatting';
import {publishWeatherGoblinEntries} from '../widget/timeline';

/** Explicit native-widget audition; production weather continues to own its timeline. */
export async function publishWidgetPreview(scene:GubScene,snapshot:WeatherSnapshot,temperatureUnit:TemperatureUnit,locale:string) {
 if(!__DEV__)return;
 await publishWeatherGoblinEntries([{date:new Date(),scene,snapshot}],{temperatureUnit,locale});
 console.info('[Gub widget sample published]',scene.displayLabel,snapshot.observedAtMs);
}
