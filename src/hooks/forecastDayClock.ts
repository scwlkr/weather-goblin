import {dateKeyInZone} from '../state/seed';

interface DayClockEvents {
 now:()=>number;
 everyMinute:(refresh:()=>void)=>()=>void;
 onForeground:(refresh:()=>void)=>()=>void;
}

/** Refresh calendar presentation without refetching weather or rerolling Gub. */
export function observeForecastDay(timezone:string,onDay:(nowMs:number)=>void,events:DayClockEvents):()=>void {
 let previousDay:string|undefined;
 const refresh=()=>{
  const nowMs=events.now(),day=dateKeyInZone(nowMs,timezone);
  if(day!==previousDay){previousDay=day;onDay(nowMs);}
 };
 refresh();
 const stopTimer=events.everyMinute(refresh),stopForeground=events.onForeground(refresh);
 return()=>{stopTimer();stopForeground();};
}
