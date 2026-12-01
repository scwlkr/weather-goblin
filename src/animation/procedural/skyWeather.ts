import {mod} from './motion';
import {node} from './primitives';
import {scale} from './transforms';
import type {GubScene} from '../../state/layers';
import type {PrimitiveNode} from './types';
import {weatherStyle} from './weather';

/**
 * Precipitation across the whole hero, behind Gub. The figure's own fx-rain /
 * fx-snowfall stay in front of him; this layer is what makes the far hills and
 * the sky over the temperature wet too. Units are points of the hero frame.
 */
export function sampleSkyWeather(scene:GubScene,t:number,viewport:{width:number;height:number}):PrimitiveNode[] {
 const condition=scene.layers?.condition;
 if(!condition||!['rain','heavyRain','sleet','snow','thunderstorm'].includes(condition))return [];
 const {width:W,height:H}=viewport,style=weatherStyle({scene,art:scene.art.base});
 const wind=({calm:0,breezy:.15,windy:.35,gale:.55,extreme:.75} as const)[scene.layers!.wind];
 const snowy=condition==='snow',sleet=condition==='sleet',heavy=condition==='heavyRain'||condition==='thunderstorm';
 const count=snowy?34:heavy?56:sleet?40:style.rain==='needles'?48:36;
 const drops=Array.from({length:count},(_,i)=>{
  const fall=snowy?9+i%4*2:heavy?.7+i%3*.1:1.05+i%4*.12;
  const p=mod(t/fall+i*.618034,1),drift=(wind*H)*(p-.5);
  const x=mod(i*137.508+drift+(snowy?Math.sin(t*.8+i)*10:0),W+40)-20,y=p*(H+30)-15;
  const fade=Math.min(p*10,(1-p)*10,1);
  if(snowy||(sleet&&i%2===0)){
   const r=snowy?2.4+i%3*.9:1.6;
   return node('circle',{cx:Number(x.toFixed(1)),cy:Number(y.toFixed(1)),r,fill:"#F7F8F2",opacity:Number((fade*.92).toFixed(3))});
  }
  const length=(style.rain==='drops'?6:style.rain==='needles'?16:11)*(heavy?1.3:1),angle=Math.atan2(wind*H,H);
  const dx=Math.sin(angle)*length,dy=Math.cos(angle)*length;
  return node('path',{d:`M${x.toFixed(1)} ${y.toFixed(1)}l${dx.toFixed(1)} ${dy.toFixed(1)}`,fill:'none',stroke:'#7FA3AE',strokeWidth:style.rain==='drops'?2.4:1.3,strokeLinecap:'round',opacity:Number((fade*(heavy?.55:.42)).toFixed(3))});
 });
 return [{...node('g',{},drops),role:'sky-weather',transform:[scale(1024/W,1024/H)]}];
}
