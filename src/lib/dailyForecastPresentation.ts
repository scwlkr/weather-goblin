import type {WeatherSnapshot} from '../domain/weather';
import {KNOWN_WEATHER_CODES,conditionForWeatherCode} from '../state/composeWeather';
import {dateKeyInZone} from '../state/seed';
import {formatTemperature,type TemperatureUnit} from './weatherFormatting';

export interface DailyForecastRow {
  localDate:string; label:string; fullDate:string; low:string; high:string;
  lowC:number; highC:number; code?:number; condition:string; precipitation?:string;
  rangeStart:number; rangeEnd:number; currentPosition?:number; currentTemperature?:string;
}

const DAY_MS=86_400_000;
function validDate(value:string):boolean {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
  const instant=Date.parse(`${value}T12:00:00Z`);
  return Number.isFinite(instant)&&new Date(instant).toISOString().slice(0,10)===value;
}
function conditionLabel(code:number|undefined):string {
  if(code===undefined)return 'Condition unavailable';
  return ({clear:'Clear',partlyCloudy:'Partly cloudy',cloudy:'Cloudy',fog:'Fog',rain:'Rain',heavyRain:'Heavy rain',sleet:'Freezing rain',snow:'Snow',thunderstorm:'Thunderstorms'})[conditionForWeatherCode(code)];
}

/** Calendar identity follows the weather location; an old observation never becomes today's dot. */
export function dailyForecastPresentation(weather:WeatherSnapshot,unit:TemperatureUnit,locale:string,nowMs:number):DailyForecastRow[] {
  const today=dateKeyInZone(nowMs,weather.timezone);
  const lastDate=new Date(Date.parse(`${today}T12:00:00Z`)+9*DAY_MS).toISOString().slice(0,10);
  const seen=new Set<string>();
  const days=(weather.daily??[]).filter(day=>validDate(day.localDate)&&day.localDate>=today&&day.localDate<=lastDate&&Number.isFinite(day.lowC)&&Number.isFinite(day.highC)&&day.lowC<=day.highC)
    .sort((a,b)=>a.localDate.localeCompare(b.localDate)).filter(day=>{if(seen.has(day.localDate))return false;seen.add(day.localDate);return true;}).slice(0,10);
  if(!days.length)return [];
  const min=Math.min(...days.map(day=>day.lowC)),max=Math.max(...days.map(day=>day.highC)),span=max-min;
  const position=(value:number)=>span===0?.5:(value-min)/span;
  const observationIsToday=dateKeyInZone(weather.observedAtMs,weather.timezone)===today;
  return days.map(day=>{
    const instant=Date.parse(`${day.localDate}T12:00:00Z`);
    const code=day.weatherCode!==undefined&&KNOWN_WEATHER_CODES.has(day.weatherCode)?day.weatherCode:undefined;
    const probability=day.precipitationChance;
    const wet=code!==undefined&&['rain','heavyRain','sleet','snow','thunderstorm'].includes(conditionForWeatherCode(code));
    const showProbability=probability!==undefined&&Number.isFinite(probability)&&probability>=0&&probability<=100&&(probability>=20||(wet&&probability>0));
    return {
      localDate:day.localDate,label:day.localDate===today?'Today':new Intl.DateTimeFormat(locale,{weekday:'short',timeZone:'UTC'}).format(instant),
      fullDate:new Intl.DateTimeFormat(locale,{weekday:'long',month:'long',day:'numeric',timeZone:'UTC'}).format(instant),
      low:formatTemperature(day.lowC,unit,locale),high:formatTemperature(day.highC,unit,locale),lowC:day.lowC,highC:day.highC,
      code,condition:conditionLabel(code),precipitation:showProbability?`${Math.round(probability)}%`:undefined,
      rangeStart:span===0?0:position(day.lowC),rangeEnd:span===0?1:position(day.highC),
      currentPosition:day.localDate===today&&observationIsToday&&Number.isFinite(weather.temperatureC)?position(Math.max(day.lowC,Math.min(day.highC,weather.temperatureC))):undefined,
      currentTemperature:day.localDate===today&&observationIsToday&&Number.isFinite(weather.temperatureC)?formatTemperature(weather.temperatureC,unit,locale):undefined,
    };
  });
}
