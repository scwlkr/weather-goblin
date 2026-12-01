import type { WeatherSnapshot } from '../domain/weather';
import {formatTemperature, formatWeatherTime, type TemperatureUnit} from './weatherFormatting';
import {KNOWN_WEATHER_CODES} from '../state/composeWeather';
import {dailyForecastPresentation,type DailyForecastRow} from './dailyForecastPresentation';

export interface ForecastPoint { id: number; time: string; temperature: string; value: number; code: number }
export type MetricKind = 'wind' | 'humidity' | 'sunset' | 'feelsLike';
export interface WeatherMetric { kind: MetricKind; label: string; value: string; suffix?: string }
export interface ForecastPresentation { hourly: ForecastPoint[]; daily: DailyForecastRow[]; metrics: WeatherMetric[]; observedAt: string }

/** Bounded, real hourly and daily values. No duplicate instants or made-up points. */
export function forecastPresentation(weather: WeatherSnapshot, unit: TemperatureUnit, locale: string, nowMs=Date.now()): ForecastPresentation {
  const seen = new Set<number>();
  const future = weather.hourly.filter(point => point.timestampMs > weather.observedAtMs && KNOWN_WEATHER_CODES.has(point.weatherCode))
    .sort((a,b) => a.timestampMs-b.timestampMs)
    .filter(point => {if(seen.has(point.timestampMs))return false; seen.add(point.timestampMs); return true;}).slice(0,11);
  const hourly = [{timestampMs:weather.observedAtMs, temperatureC:weather.temperatureC, weatherCode:weather.weatherCode},...future]
    .map((point,index) => ({id:point.timestampMs, time:index===0?'Now':new Intl.DateTimeFormat(locale,{hour:'numeric',timeZone:weather.timezone}).format(point.timestampMs),
      temperature:formatTemperature(point.temperatureC,unit,locale),value:point.temperatureC,code:point.weatherCode}));
  const windUnit = unit==='fahrenheit'?'mph':'km/h';
  const speed = Math.round(weather.windSpeedKph/(unit==='fahrenheit'?1.609344:1));
  const direction = weather.windDirectionDegrees===undefined?undefined:['N','NE','E','SE','S','SW','W','NW'][Math.round(weather.windDirectionDegrees/45)%8];
  const metrics: WeatherMetric[] = [
    {kind:'wind',label:'Wind',value:`${speed} ${windUnit}`,suffix:direction},
    {kind:'humidity',label:'Humidity',value:weather.humidityPercent===undefined?'—':`${Math.round(weather.humidityPercent)}%`},
    {kind:'sunset',label:'Sunset',value:weather.sunsetAtMs===undefined?'—':formatWeatherTime(weather.sunsetAtMs,weather.timezone,locale)},
    {kind:'feelsLike',label:'Feels Like',value:weather.apparentTemperatureC===undefined?'—':formatTemperature(weather.apparentTemperatureC,unit,locale)},
  ];
  return {hourly,daily:dailyForecastPresentation(weather,unit,locale,nowMs),metrics,observedAt:formatWeatherTime(weather.observedAtMs,weather.timezone,locale)};
}
