import { WIND_VALUES, type GubScene, type TimeOfDayValue, type WindValue } from '../../state/layers';
import { LIFECYCLE_VARIETY } from '../../state/variety';
import type { Gate, KitContext, KitItem, Light } from './types';

const LIGHT: Record<TimeOfDayValue, Light> = {
  night: 'night', evening: 'night', dawn: 'twilight', dusk: 'twilight', morning: 'day', midday: 'day', afternoon: 'day',
};

/** The one place a scene becomes art inputs. Lifecycle scenes get a calm day. */
export function kitContext(scene: GubScene): KitContext {
  const layers = scene.layers;
  const variety = scene.variety ?? LIFECYCLE_VARIETY;
  const condition = layers?.condition ?? 'partlyCloudy';
  const time = layers?.background ?? 'morning';
  const tempF = Number(layers?.temperature ?? '67');
  const wind = layers?.wind ?? 'calm';
  const snowFalling = condition === 'snow' || condition === 'sleet';
  return {
    condition,
    time,
    light: LIGHT[time],
    tempF,
    wind,
    windLevel: WIND_VALUES.indexOf(wind),
    season: variety.season,
    holiday: variety.holiday,
    // About one step a day: the drawn phase is honest without churning caches.
    moon: Math.round(variety.moon * 30) / 30,
    wet: ['rain', 'heavyRain', 'sleet', 'thunderstorm'].includes(condition),
    snowy: snowFalling || (tempF <= 27 && variety.season === 'winter'),
    frosty: tempF <= 37,
    hot: tempF >= 87,
    overcast: !['clear', 'partlyCloudy'].includes(condition),
    seed: variety.seed,
    slow: variety.slow,
  };
}

const windIndex = (wind: WindValue) => WIND_VALUES.indexOf(wind);

export function passes(gate: Gate | undefined, ctx: KitContext): boolean {
  if (!gate) return true;
  if (gate.conditions && !gate.conditions.includes(ctx.condition)) return false;
  if (gate.notConditions?.includes(ctx.condition)) return false;
  if (gate.times && !gate.times.includes(ctx.time)) return false;
  if (gate.lights && !gate.lights.includes(ctx.light)) return false;
  if (gate.seasons && !gate.seasons.includes(ctx.season)) return false;
  if (gate.holidays && !gate.holidays.includes(ctx.holiday)) return false;
  if (gate.minF !== undefined && ctx.tempF < gate.minF) return false;
  if (gate.maxF !== undefined && ctx.tempF > gate.maxF) return false;
  if (gate.minWind && ctx.windLevel < windIndex(gate.minWind)) return false;
  if (gate.maxWind && ctx.windLevel > windIndex(gate.maxWind)) return false;
  if (gate.snowy !== undefined && gate.snowy !== ctx.snowy) return false;
  if (gate.wet !== undefined && gate.wet !== ctx.wet) return false;
  if (gate.overcast !== undefined && gate.overcast !== ctx.overcast) return false;
  if (gate.when && !gate.when(ctx)) return false;
  return true;
}

export function eligible<T extends KitItem>(items: readonly T[], ctx: KitContext, tags?: readonly string[]): T[] {
  return items.filter((item) => passes(item.gate, ctx) && (!tags || tags.some((tag) => item.tags.includes(tag))));
}
