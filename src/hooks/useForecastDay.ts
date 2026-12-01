import {useEffect,useState} from 'react';
import {AppState} from 'react-native';
import {observeForecastDay} from './forecastDayClock';

/** Preview dates stay pinned; live dates follow the weather location's calendar. */
export function useForecastDay(timezone:string|undefined,previewMs:number|undefined):number {
 const [nowMs,setNowMs]=useState(Date.now);
 useEffect(()=>{
  if(!timezone||previewMs!==undefined)return;
  return observeForecastDay(timezone,setNowMs,{
   now:Date.now,
   everyMinute:refresh=>{const timer=setInterval(refresh,60_000);return()=>clearInterval(timer);},
   onForeground:refresh=>{const subscription=AppState.addEventListener('change',state=>{if(state==='active')refresh();});return()=>subscription.remove();},
  });
 },[timezone,previewMs]);
 return previewMs??nowMs;
}
