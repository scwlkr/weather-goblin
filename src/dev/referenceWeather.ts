import type {WeatherSnapshot} from '../domain/weather';
/** Explicit development fixture, never used for live weather or widget updates. */
export const REFERENCE_WEATHER:WeatherSnapshot={
 observedAtMs:Date.UTC(2026,9,20,15,42),temperatureC:18,highC:24,lowC:14,precipitationChance:12,weatherCode:3,
 windSpeedKph:12.875,windGustKph:20,humidityPercent:58,apparentTemperatureC:18,windDirectionDegrees:315,
 sunsetAtMs:Date.UTC(2026,9,20,23,52),timezone:'America/Chicago',
 hourly:[19,21,23,24,24,23,22,21,20,19,18].map((temperatureC,index)=>({timestampMs:Date.UTC(2026,9,20,16+index),temperatureC,weatherCode:index<2?3:index<5?2:0,precipitationChance:12,windSpeedKph:12,windGustKph:20})),
 daily:[
  {localDate:'2026-10-20',lowC:14,highC:24,weatherCode:2,precipitationChance:12},
  {localDate:'2026-10-21',lowC:14,highC:26,weatherCode:0,precipitationChance:0},
  {localDate:'2026-10-22',lowC:15,highC:28,weatherCode:0,precipitationChance:0},
  {localDate:'2026-10-23',lowC:16,highC:27,weatherCode:2,precipitationChance:8},
  {localDate:'2026-10-24',lowC:17,highC:26,weatherCode:3,precipitationChance:18},
  {localDate:'2026-10-25',lowC:18,highC:25,weatherCode:3,precipitationChance:22},
  {localDate:'2026-10-26',lowC:17,highC:24,weatherCode:3,precipitationChance:25},
  {localDate:'2026-10-27',lowC:16,highC:22,weatherCode:61,precipitationChance:45},
  {localDate:'2026-10-28',lowC:14,highC:22,weatherCode:63,precipitationChance:60},
  {localDate:'2026-10-29',lowC:12,highC:21,weatherCode:2,precipitationChance:10},
 ],
};
