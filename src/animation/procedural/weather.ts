import {mod} from './motion';
import {node} from './primitives';
import {rand} from '../../art/kit/rand';
import {about,rotate,translate} from './transforms';
import type {ActingEntry,ActingPose,PrimitiveNode} from './types';

export const worldParts=new Set(['fx-rain','fx-snowfall','fx-fog','fx-windlines','fx-lightning','fx-leaves','prop-sun','fx-snowdrift']);
export function precipitation(entry:ActingEntry) {
 const kind=entry.scene?.layers?.condition??entry.layers?.condition??'rain';
 return kind==='heavyRain'?{kind,count:42,length:42,variation:9,width:4.6,period:.64,spread:.085,opacity:.66}
  :kind==='sleet'?{kind,count:32,length:12,variation:3,width:3.4,period:.9,spread:.09,opacity:.74}
  :{kind:'rain',count:26,length:25,variation:6,width:4.2,period:1.12,spread:.13,opacity:.56};
}
/**
 * Weather looks vary by the scene's variety seed, so one rainy hour is a fine
 * slanting drizzle and the next fat drops. Pure functions of (scene, t).
 */
export type RainStyle='streak'|'drops'|'needles';
export type SnowStyle='flakes'|'stars'|'clumps';
export function weatherStyle(entry:ActingEntry):{rain:RainStyle;snow:SnowStyle;bolt:number;boltX:number;flashAt:number} {
 const r=rand(entry.scene?.variety?.seed??'weather','weather-style');
 return {rain:r.pick(['streak','drops','needles'] as const),snow:r.pick(['flakes','stars','clumps'] as const),bolt:r.int(0,BOLTS.length-1),boltX:r.range(-60,560),flashAt:r.range(3.2,6.4)};
}
const BOLTS=[
 'M182 46 L130 118 L170 118 L145 188 L240 91 L195 91 L222 46 Z',
 'M200 30 L170 92 L196 96 L158 170 L176 172 L150 236 L238 140 L208 136 L236 82 L212 80 L240 30 Z',
 'M170 40 L150 100 L180 104 L140 196 L220 108 L190 104 L214 40 Z M162 150 L118 186 L152 166 Z',
 'M210 34 L188 84 L214 86 L176 150 L206 150 L168 230 L262 128 L228 126 L256 70 L232 70 L254 34 Z',
];
export function sampleRain(t:number,entry:ActingEntry):PrimitiveNode[] {
 const base=precipitation(entry),style=weatherStyle(entry).rain;
 const profile=style==='drops'?{...base,count:Math.round(base.count*.7),length:base.length*.55,width:base.width*1.5}
  :style==='needles'?{...base,count:Math.round(base.count*1.35),length:base.length*1.25,width:base.width*.6,period:base.period*.85}:base;
 const wind={calm:0,breezy:.2,windy:.48,gale:.76,extreme:1}[entry.scene.layers?.wind??entry.layers?.wind??'calm'];
 const drift=-18+wind*185;
 return Array.from({length:profile.count},(_,i)=>{
  const pellet=profile.kind==='sleet'&&i%3!==0,r=3.2+i%3*.6;
  const duration=profile.period+i%5*profile.spread-(pellet?.13:0),p=mod(t/duration+i*.618034,1);
  const x=mod(40+i*137.5+drift*(p-.5),1024),y=p*900-45;
  const angle=pellet?t*(120+i%4*35)+i*41:Math.atan2(-drift,900)*180/Math.PI;
  const face=Math.exp(-(((x-512)/180)**2+((y-410)/205)**2));
  const visibility=(pellet?.86:profile.opacity)*(1-face*.64);
  return node('path',{
   ...(pellet?{d:`M0 ${-r} L${r} ${-r*.3} L${r*.65} ${r} L${-r*.75} ${r*.7} L${-r} ${-r*.35} Z`,fill:'#bfd5db',stroke:'#637f89',strokeWidth:1.4}
    :style==='drops'?{d:`M0 ${-profile.length} C${profile.width*1.4} ${-profile.length*.2} ${profile.width*1.6} ${profile.width*1.6} 0 ${profile.width*1.6} C${-profile.width*1.6} ${profile.width*1.6} ${-profile.width*1.4} ${-profile.length*.2} 0 ${-profile.length} Z`,fill:'#86AEBB',stroke:'#4F7883',strokeWidth:1.6}
    :{d:`M0 0 v${profile.length+i%5*profile.variation}`,fill:'none',stroke:'#6f99a6',strokeWidth:profile.width+i%3*.4,strokeLinecap:'round'}),
   transform:`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(2)})`,opacity:Math.min(p*12,(1-p)*12,1)*visibility,
  });
 });
}
function star(r:number):string {
 return Array.from({length:3},(_,k)=>{const a=k*Math.PI/3,c=Math.cos(a)*r,s=Math.sin(a)*r;return `M${(-c).toFixed(1)} ${(-s).toFixed(1)}L${c.toFixed(1)} ${s.toFixed(1)}`;}).join('');
}
export function sampleSnow(t:number,entry?:ActingEntry):PrimitiveNode[] {
 const style=entry?weatherStyle(entry).snow:'flakes';
 const count=style==='clumps'?16:style==='stars'?24:22;
 return Array.from({length:count},(_,i)=>{
  const p=mod(t/(7+i%4)+i*.618034,1),x=40+(i*137.5)%940+Math.sin(t*.9+i)*16,y=p*870,fade=Math.min(p*12,(1-p)*12,.85);
  const transform=`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${((t*20+i*37)%360).toFixed(1)})`;
  if(style==='stars'&&i%3!==0)return node('path',{d:star(6+i%4*1.5),fill:'none',stroke:'#f2f4e6',strokeWidth:2.6,strokeLinecap:'round',transform,opacity:fade});
  if(style==='clumps'){const r=6+i%5*1.6;return node('path',{d:`M${-r} 0C${-r} ${-r*.9} ${-r*.2} ${-r*1.1} ${r*.2} ${-r*.8}C${r} ${-r} ${r*1.1} ${-r*.1} ${r*.8} ${r*.4}C${r*.6} ${r} ${-r*.4} ${r*1.1} ${-r*.8} ${r*.5}Z`,fill:'#f2f4e6',stroke:'#d4ddd2',strokeWidth:2,transform,opacity:fade});}
  return node('circle',{r:4+i%5,fill:'#f2f4e6',stroke:'#d4ddd2',strokeWidth:2,transform:`translate(${x.toFixed(2)} ${y.toFixed(2)})`,opacity:fade});
 });
}
/** Wind-borne leaves in the season's colours, replacing the single raster sprig. */
function sampleLeaves(t:number,entry:ActingEntry):PrimitiveNode[] {
 const season=entry.scene?.variety?.season??'summer';
 const colors={spring:['#78A04E','#A8C66A'],summer:['#5C7F3E','#8EAA55'],autumn:['#C47A35','#B04F2E','#E2A94A'],winter:['#8E9E86','#7D8A78']}[season];
 const wind={calm:.3,breezy:.5,windy:.75,gale:1,extreme:1.2}[entry.scene?.layers?.wind??'windy'];
 return Array.from({length:9},(_,i)=>{
  const p=mod(t*(.28+wind*.22)/(1+i%3*.3)+i*.381966,1),x=-80+p*1180,y=380+((i*173)%420)+Math.sin(t*2.1+i)*40;
  return node('path',{d:'M0 -14C10 -10 14 2 0 14C-14 2 -10 -10 0 -14Z M0 -12V12',fill:colors[i%colors.length],stroke:'#20231D',strokeWidth:2.5,strokeLinejoin:'round',
   transform:`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((t*(140+i*25)+i*50)%360).toFixed(1)}) scale(${(1+i%3*.25).toFixed(2)} 1)`,opacity:Math.min(p*10,(1-p)*10,1)});
 });
}
export function sampleWeather(id:string,t:number,entry:ActingEntry,prefix:string,asset={sheet:entry.art,part:id}):PrimitiveNode {
 const image=():PrimitiveNode=>({...node('image',{x:0,y:0,width:1024,height:1024}),asset});
 if(id==='fx-rain')return node('g',{},sampleRain(t,entry));
 if(id==='fx-snowfall')return node('g',{},sampleSnow(t,entry));
 if(id==='fx-fog'){
  const filter=prefix+'-fog-blur';
  return node('g',{opacity:.32},[
   node('defs',{},[node('filter',{id:filter,x:'-100%',y:'-100%',width:'300%',height:'300%',colorInterpolationFilters:'sRGB'},[node('feGaussianBlur',{stdDeviation:18})])]),
   node('g',{fill:'#d7dfd8',filter:`url(#${filter})`},[[160,690,340,48],[875,770,380,60],[450,920,500,52]].map(([cx,cy,rx,ry],i)=>
    node('ellipse',{cx,cy,rx,ry,transform:`translate(${Math.sin(t/(5+i)+i)*55} ${Math.sin(t/9+i)*7})`}))),
  ]);
 }
 if(id==='fx-lightning'){
  const style=weatherStyle(entry),p=mod(t,8),f=style.flashAt;
  const opacity=p>f&&p<f+.08?.9:p>f+.21&&p<f+.3?1:0;
  return {...node('g',{opacity},[node('path',{d:BOLTS[style.bolt],fill:'#D7A83F',stroke:'#6a6036',strokeWidth:6,strokeLinejoin:'round'})]),transform:[translate(style.boltX-182,0)]};
 }
 if(id==='fx-windlines'){
  const position=mod(t,2.4)/2.4*1024;
  return {...node('g',{opacity:.65},[image(),{...node('g',{},[image()]),transform:[translate(-1024)]}]),transform:[translate(position)]};
 }
 // The landscape owns the sun now (src/art/kit/items/celestial.ts); the sheet's
 // sun would double it, and used to shine at night on hot evenings.
 if(id==='prop-sun')return node('g',{});
 if(id==='fx-leaves')return node('g',{},sampleLeaves(t,entry));
 if(id==='fx-snowdrift')return image();
 throw new Error('Unsupported procedural weather part: '+id);
}
export function sampleWind(pose:ActingPose,palette:Record<string,string>):PrimitiveNode {
 const strength=Math.max(0,Math.min(1,pose.severity??0)),gust=Math.max(0,Math.min(1,pose.gust??0));
 return node('g',{opacity:strength*(.12+gust*.55),fill:'none',stroke:palette.sky,strokeWidth:3,strokeLinecap:'round'},
  [[40,450],[95,625],[38,835],[805,365],[850,575],[790,790]].map(([xx,yy],i)=>{
   const p=mod(pose.t/(2.3-strength*.9)+i*.618034,1),x=xx+(p-.5)*(32+strength*62),y=yy+Math.sin(p*Math.PI*2+i)*3;
   return node('path',{d:`M0 0 Q32 ${i%2?-7:7} 70 0`,transform:`translate(${x.toFixed(2)} ${y.toFixed(2)})`,opacity:Math.min(p*9,(1-p)*9,.68)});
  }));
}
