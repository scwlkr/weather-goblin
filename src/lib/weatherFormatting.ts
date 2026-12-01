export type TemperatureUnit = 'celsius' | 'fahrenheit';

export interface LocationLabelParts {
  city?: string | null;
  district?: string | null;
  subregion?: string | null;
  region?: string | null;
  country?: string | null;
}

export interface WeatherDisplayValues {
  temperature: string;
  high: string;
  low: string;
  precipitationChance: string;
  observedAt: string;
}

export const DEFAULT_LOCATION_LABEL = 'Current location';

export function resolveTemperatureUnit(
  deviceUnit: TemperatureUnit | null | undefined
): TemperatureUnit {
  return deviceUnit === 'fahrenheit' ? 'fahrenheit' : 'celsius';
}

export function celsiusToDisplayTemperature(
  temperatureC: number,
  unit: TemperatureUnit
): number {
  return unit === 'fahrenheit' ? (temperatureC * 9) / 5 + 32 : temperatureC;
}

export function formatTemperature(
  temperatureC: number | undefined,
  unit: TemperatureUnit,
  locale = 'en-US'
): string {
  if (temperatureC === undefined || !Number.isFinite(temperatureC)) {
    return '—';
  }

  const value = celsiusToDisplayTemperature(temperatureC, unit);
  const rounded = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(value);
  return `${rounded}°`;
}

export function formatWeatherDate(
  timestampMs: number,
  timezone: string,
  locale = 'en-US'
): string {
  if (!Number.isFinite(timestampMs)) {
    return '—';
  }

  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    timeZone: timezone,
    weekday: 'short',
  }).format(new Date(timestampMs));
}

export function formatWeatherTime(
  timestampMs: number,
  timezone: string,
  locale = 'en-US'
): string {
  if (!Number.isFinite(timestampMs)) {
    return '—';
  }

  return new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: timezone,
  }).format(new Date(timestampMs));
}

function cleanPart(value: string | null | undefined): string | null {
  const cleaned = value?.trim();
  return cleaned ? cleaned : null;
}

export function formatLocationLabel(address?: LocationLabelParts | null): string {
  if (!address) {
    return DEFAULT_LOCATION_LABEL;
  }

  const locality =
    cleanPart(address.city) ??
    cleanPart(address.district) ??
    cleanPart(address.subregion) ??
    cleanPart(address.region) ??
    cleanPart(address.country);
  const region = cleanPart(address.region);

  if (!locality) {
    return DEFAULT_LOCATION_LABEL;
  }

  if (region && locality.localeCompare(region, undefined, { sensitivity: 'base' }) !== 0) {
    return `${locality}, ${region}`;
  }

  return locality;
}

export function formatWeatherDisplay(
  weather: {
    temperatureC: number;
    highC?: number;
    lowC?: number;
    precipitationChance?: number;
    observedAtMs: number;
    timezone: string;
  },
  unit: TemperatureUnit,
  locale = 'en-US'
): WeatherDisplayValues {
  return {
    temperature: formatTemperature(weather.temperatureC, unit, locale),
    high: formatTemperature(weather.highC, unit, locale),
    low: formatTemperature(weather.lowC, unit, locale),
    precipitationChance: formatPrecipitationChance(weather.precipitationChance),
    observedAt: formatWeatherTime(weather.observedAtMs, weather.timezone, locale),
  };
}

export function formatPrecipitationChance(chance: number | undefined): string {
  return chance !== undefined && Number.isFinite(chance) && chance >= 0 && chance <= 100
    ? `${Math.round(chance)}%` : '—';
}
