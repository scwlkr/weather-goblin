/**
 * Weather data shapes, and nothing else.
 *
 * This module used to own the Gub state enumeration and the weather-to-state
 * decision. Both moved to src/state: the state space is now a composition of
 * layers rather than a flat list, so it cannot be expressed as a union here.
 * See src/state/README.md for the design.
 */

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface HourlyForecast {
  timestampMs: number;
  temperatureC: number;
  precipitationChance?: number;
  weatherCode: number;
  windSpeedKph: number;
  windGustKph: number;
}

/** A provider calendar day, rather than an instant in the device's timezone. */
export interface DailyWeatherPoint {
  localDate: string;
  lowC: number;
  highC: number;
  /** Missing/unknown condition must never be displayed as clear weather. */
  weatherCode?: number;
  precipitationChance?: number;
}

export interface WeatherSnapshot {
  observedAtMs: number;
  temperatureC: number;
  /** Optional provider aggregates for the observation's local date. */
  highC?: number;
  lowC?: number;
  precipitationChance?: number;
  weatherCode: number;
  windSpeedKph: number;
  windGustKph: number;
  hourly: HourlyForecast[];
  /** Optional for older snapshots and absent/invalid daily provider data. */
  daily?: DailyWeatherPoint[];
  /** Optional provider details; absence must never become a plausible zero. */
  humidityPercent?: number;
  apparentTemperatureC?: number;
  windDirectionDegrees?: number;
  sunsetAtMs?: number;
  /** IANA zone the observation was made in. Time of day comes from here. */
  timezone: string;
}

export function clampPrecipitationChance(value: number): number {
  return Math.min(100, Math.max(0, Math.round(value)));
}
