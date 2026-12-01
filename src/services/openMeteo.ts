import {
  type Coordinates,
  type HourlyForecast,
  type WeatherSnapshot,
} from '../domain/weather';
import { coarsenCoordinates } from '../domain/locationPrivacy';
import {parseDailyWeather, precipitationProbability} from './openMeteoDaily';

const FORECAST_ENDPOINT = 'https://api.open-meteo.com/v1/forecast';

type UnknownRecord = Record<string, unknown>;

export class WeatherDataError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WeatherDataError';
  }
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requiredRecord(parent: UnknownRecord, key: string): UnknownRecord {
  const value = parent[key];
  if (!isRecord(value)) {
    throw new WeatherDataError(`Missing ${key} weather data.`);
  }
  return value;
}

function requiredNumber(parent: UnknownRecord, key: string): number {
  const value = parent[key];
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new WeatherDataError(`Invalid ${key} weather value.`);
  }
  return value;
}

function requiredString(parent: UnknownRecord, key: string): string {
  const value = parent[key];
  if (typeof value !== 'string' || value.length === 0) {
    throw new WeatherDataError(`Invalid ${key} weather value.`);
  }
  return value;
}

function numberArray(parent: UnknownRecord, key: string): number[] {
  const value = parent[key];
  if (
    !Array.isArray(value) ||
    !value.every((item) => typeof item === 'number' && Number.isFinite(item))
  ) {
    throw new WeatherDataError(`Invalid ${key} weather series.`);
  }
  return value;
}

function optionalNumber(parent: UnknownRecord, key: string, min = -Infinity, max = Infinity): number | undefined {
  if (parent[key] === undefined || parent[key] === null) return undefined;
  const value = requiredNumber(parent, key);
  if (value < min || value > max) throw new WeatherDataError(`Invalid ${key} weather range.`);
  return value;
}

function timestamp(seconds: number): number {
  const milliseconds = seconds * 1000;
  if (seconds <= 0 || !Number.isFinite(new Date(milliseconds).getTime())) {
    throw new WeatherDataError('Invalid weather timestamp.');
  }
  return milliseconds;
}

function timezoneFor(payload: UnknownRecord): string {
  const timezone = requiredString(payload, 'timezone');
  try { new Intl.DateTimeFormat('en', {timeZone: timezone}); }
  catch { throw new WeatherDataError('Invalid weather timezone.'); }
  return timezone;
}

function validateCoordinates(coordinates: Coordinates): void {
  if (
    !Number.isFinite(coordinates.latitude) ||
    !Number.isFinite(coordinates.longitude) ||
    Math.abs(coordinates.latitude) > 90 ||
    Math.abs(coordinates.longitude) > 180
  ) {
    throw new WeatherDataError('Invalid weather coordinates.');
  }
}

export function buildForecastUrl(coordinates: Coordinates): string {
  validateCoordinates(coordinates);
  const coarseCoordinates = coarsenCoordinates(coordinates);

  const query = new URLSearchParams({
    // City-scale coordinates are sufficient and avoid sending precise location.
    latitude: coarseCoordinates.latitude.toFixed(2),
    longitude: coarseCoordinates.longitude.toFixed(2),
    current: 'temperature_2m,weather_code,wind_speed_10m,wind_gusts_10m,relative_humidity_2m,apparent_temperature,wind_direction_10m',
    hourly: 'temperature_2m,weather_code,wind_speed_10m,wind_gusts_10m,precipitation_probability',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunset',
    temperature_unit: 'celsius',
    wind_speed_unit: 'kmh',
    forecast_days: '10',
    forecast_hours: '24',
    timezone: 'auto',
    timeformat: 'unixtime',
  });

  return `${FORECAST_ENDPOINT}?${query.toString()}`;
}

export function parseOpenMeteoResponse(payload: unknown): WeatherSnapshot {
  if (!isRecord(payload)) {
    throw new WeatherDataError('Weather response is not an object.');
  }

  const current = requiredRecord(payload, 'current');
  const hourly = requiredRecord(payload, 'hourly');
  const observedAtMs = timestamp(requiredNumber(current, 'time'));
  const timezone = timezoneFor(payload);
  const daily = parseDailyWeather(payload.daily, payload.utc_offset_seconds, observedAtMs, timezone);
  const times = numberArray(hourly, 'time');
  const temperatures = numberArray(hourly, 'temperature_2m');
  const weatherCodes = numberArray(hourly, 'weather_code');
  const windSpeeds = numberArray(hourly, 'wind_speed_10m');
  const windGusts = numberArray(hourly, 'wind_gusts_10m');
  const seriesLength = times.length;

  if (
    seriesLength === 0 ||
    [temperatures, weatherCodes, windSpeeds, windGusts].some(
      (series) => series.length !== seriesLength
    )
  ) {
    throw new WeatherDataError('Hourly weather series are misaligned.');
  }

  const chances = Array.isArray(hourly.precipitation_probability) && hourly.precipitation_probability.length === seriesLength
    ? hourly.precipitation_probability : undefined;
  const timeline: HourlyForecast[] = times.slice(0, 24).map((time, index) => ({
    timestampMs: timestamp(time),
    temperatureC: temperatures[index],
    precipitationChance: precipitationProbability(chances?.[index]),
    weatherCode: weatherCodes[index],
    windSpeedKph: windSpeeds[index],
    windGustKph: windGusts[index],
  }));

  return {
    observedAtMs,
    temperatureC: requiredNumber(current, 'temperature_2m'),
    highC: daily.today?.highC,
    lowC: daily.today?.lowC,
    precipitationChance: daily.today?.precipitationChance,
    weatherCode: requiredNumber(current, 'weather_code'),
    windSpeedKph: requiredNumber(current, 'wind_speed_10m'),
    windGustKph: requiredNumber(current, 'wind_gusts_10m'),
    humidityPercent: optionalNumber(current, 'relative_humidity_2m', 0, 100),
    apparentTemperatureC: optionalNumber(current, 'apparent_temperature'),
    windDirectionDegrees: optionalNumber(current, 'wind_direction_10m', 0, 360),
    sunsetAtMs: daily.sunsetAtMs,
    hourly: timeline,
    daily: daily.daily,
    timezone,
  };
}

export async function fetchWeather(
  coordinates: Coordinates,
  signal?: AbortSignal
): Promise<WeatherSnapshot> {
  const response = await fetch(buildForecastUrl(coordinates), {
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    throw new WeatherDataError(`Weather service returned ${response.status}.`);
  }

  return parseOpenMeteoResponse(await response.json());
}
