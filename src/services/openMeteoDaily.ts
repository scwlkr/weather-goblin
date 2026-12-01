import type {DailyWeatherPoint} from '../domain/weather';

type RecordValue = Record<string, unknown>;
const record = (value: unknown): value is RecordValue => typeof value === 'object' && value !== null && !Array.isArray(value);
const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);

export function precipitationProbability(value: unknown): number | undefined {
  return finite(value) && value >= 0 && value <= 100 ? Math.round(value) : undefined;
}

function aligned(value: unknown, length: number): unknown[] | undefined {
  return Array.isArray(value) && value.length === length ? value : undefined;
}

function localDate(instant: number, timezone: string): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(instant);
  const value = (kind: string) => parts.find(part => part.type === kind)!.value;
  return `${value('year')}-${value('month')}-${value('day')}`;
}

/**
 * Daily timestamps use the response's fixed UTC offset, including across DST.
 * Preserve the provider calendar key; formatting the midnight instant directly
 * in an IANA zone can otherwise shift a forecast onto the previous date.
 * https://open-meteo.com/en/docs#api-documentation
 */
function providerDate(seconds: unknown, offset: unknown): string | undefined {
  if (!finite(seconds) || seconds <= 0 || !Number.isInteger(seconds) ||
      !finite(offset) || !Number.isInteger(offset) || Math.abs(offset) > 14 * 3600) return undefined;
  const shifted = new Date((seconds + offset) * 1000);
  if (!Number.isFinite(shifted.getTime()) || shifted.getUTCHours() !== 0 ||
      shifted.getUTCMinutes() !== 0 || shifted.getUTCSeconds() !== 0) return undefined;
  const date = shifted.toISOString().slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined;
}

export interface ParsedDailyWeather {
  daily?: DailyWeatherPoint[];
  today?: DailyWeatherPoint;
  sunsetAtMs?: number;
}

/** Daily omissions must not discard a valid current/hourly observation. */
export function parseDailyWeather(value: unknown, utcOffsetSeconds: unknown,
  observedAtMs: number, timezone: string): ParsedDailyWeather {
  if (!record(value) || !Array.isArray(value.time) || value.time.length === 0 || value.time.length > 16) return {};
  const times = value.time;
  const highs = aligned(value.temperature_2m_max, times.length);
  const lows = aligned(value.temperature_2m_min, times.length);
  const codes = aligned(value.weather_code, times.length);
  const chances = aligned(value.precipitation_probability_max, times.length);
  const sunsets = aligned(value.sunset, times.length);
  const todayDate = localDate(observedAtMs, timezone);
  const days = new Map<string, DailyWeatherPoint>();
  let sunsetAtMs: number | undefined;
  for (const [index, time] of times.entries()) {
    const date = providerDate(time, utcOffsetSeconds);
    if (!date || days.has(date)) continue;
    const sunset = sunsets?.[index];
    if (date === todayDate && finite(sunset) && sunset > 0 && Number.isFinite(new Date(sunset * 1000).getTime())) {
      // A sunset is an instant, not a provider's fixed-offset calendar key.
      if (localDate(sunset * 1000, timezone) === date) sunsetAtMs = sunset * 1000;
    }
    const highC = highs?.[index], lowC = lows?.[index];
    if (!finite(highC) || !finite(lowC) || highC < lowC) continue;
    const code = codes?.[index];
    days.set(date, {
      localDate: date, highC, lowC,
      weatherCode: finite(code) && Number.isInteger(code) && code >= 0 && code <= 99 ? code : undefined,
      precipitationChance: precipitationProbability(chances?.[index]),
    });
  }
  const daily = [...days.values()].sort((a, b) => a.localDate.localeCompare(b.localDate));
  return {daily: daily.length ? daily : undefined, today: days.get(todayDate), sunsetAtMs};
}
