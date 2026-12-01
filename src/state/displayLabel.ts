import type { ConditionValue, LayerValues } from './layers';
import { TEMPERATURE_QUALIFIER } from './temperatureFragments';

/**
 * The derived display label.
 *
 * A short human-readable phrase, on the pattern of a headline condition plus a
 * qualifier — for example a heatwave at night, or freezing fog. This exists
 * because the widget needs readable text, not because the layers collapse: the
 * layers underneath stay independent and inspectable.
 *
 * Generated rather than owner-authored per combination. That is the cheapest
 * thing to change later if authored copy is ever wanted.
 */

const CONDITION_HEADLINE: Record<ConditionValue, string> = {
  clear: 'CLEAR',
  partlyCloudy: 'PARTLY CLOUDY',
  cloudy: 'CLOUDY',
  fog: 'FOG',
  rain: 'RAIN',
  heavyRain: 'HEAVY RAIN',
  sleet: 'SLEET',
  snow: 'SNOW',
  thunderstorm: 'THUNDERSTORM',
};

/** Used when the temperature band is the headline, so the pair still reads. */
const CONDITION_NOUN: Record<ConditionValue, string> = {
  clear: 'DAY',
  partlyCloudy: 'DAY',
  cloudy: 'DAY',
  fog: 'FOG',
  rain: 'RAIN',
  heavyRain: 'RAIN',
  sleet: 'SLEET',
  snow: 'SNOW',
  thunderstorm: 'STORM',
};

/**
 * Only notable bands take the headline. An ordinary band stays in the
 * background so the label does not become a list of layer values.
 */
export function isNotableBand(bandId: string): boolean {
  const topF = Number(bandId);
  return Number.isFinite(topF) && (topF >= 87 || topF <= -33);
}

export function displayLabelFor(layers: LayerValues): string {
  const notable = isNotableBand(layers.temperature);
  const qualifier = TEMPERATURE_QUALIFIER[layers.temperature] ?? '';
  const night = layers.background === 'night' || layers.background === 'evening';

  if (notable) {
    return `${qualifier} ${CONDITION_NOUN[layers.condition]}`;
  }

  if (night) {
    return `${CONDITION_HEADLINE[layers.condition]} AT NIGHT`;
  }

  if (layers.wind === 'extreme' || layers.wind === 'gale') {
    return `${CONDITION_HEADLINE[layers.condition]} IN A GALE`;
  }

  return CONDITION_HEADLINE[layers.condition];
}