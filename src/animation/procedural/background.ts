import {mod} from './motion';
import {node} from './primitives';
import {rotate,scale,translate} from './transforms';
import type {GubScene} from '../../state/layers';
import type {PrimitiveNode} from './types';
import {pickAmbient,type AmbientPick} from '../../art/kit/picks';
import {rand} from '../../art/kit/rand';
import {finishNodes} from '../../art/kit/tone';
import {landscapePalette} from '../../art/gubLandscape';
import type {AmbientItem} from '../../art/kit/types';

/**
 * The ambient plane: critters and gags from the art kit, behind Gub and over
 * the landscape. Positions are fractions of the hero frame; drawing sizes are
 * points. Stars moved into the landscape, behind cloud and hill.
 *
 * Lanes keep company out of the way: `high` is the sky over Gub's head, `sky`
 * the strip above the temperature (planes, geese, blimps passing through),
 * `low` beside Gub's body below the dialogue, `ground` the meadow at his feet.
 */
const LANES:Record<AmbientItem['lane'],{x:readonly [number,number];y:readonly [number,number]}>={
 high:{x:[.62,.92],y:[.06,.27]},
 sky:{x:[.15,.85],y:[.03,.09]},
 low:{x:[.3,.62],y:[.62,.78]},
 ground:{x:[.06,.4],y:[.89,.95]},
 everywhere:{x:[.1,.9],y:[.1,.8]},
};

interface Placement {x:number;y:number;angle:number;flip:boolean;opacity:number;size:number}

const smoothstep=(u:number)=>u*u*(3-2*u);
const fade=(u:number,edge=.1)=>Math.min(u/edge,(1-u)/edge,1);

/** Pure function of time: the same t always lands in the same place. */
export function sampleMotion(item:AmbientItem,t:number,index:number,key:string):Placement {
 const r=rand(key,'lane',index),lane=LANES[item.lane];
 const ax=r.range(lane.x[0],lane.x[1]),ay=r.range(lane.y[0],lane.y[1]),offset=r.next(),size=r.range(.85,1.15);
 const spread=item.flock?index===0?0:1:0;
 const fx=ax+spread*r.range(-.09,.09),fy=ay+spread*r.range(-.05,.05);
 const p=t/item.period+offset,w=Math.PI*2*p;
 const base={angle:0,flip:false,opacity:1,size};
 // Travellers move as one flock: shared heading, height and phase, followers
 // trailing the leader in a loose V. `along(u)` runs u 0→1 from fully off one
 // edge to fully off the other, so wrapping never pops on screen.
 const g=rand(key,'lane','flock'),gx=g.range(lane.x[0],lane.x[1]),gy=g.range(lane.y[0],lane.y[1]),gp=t/item.period+g.next(),right=g.chance(.5);
 const rank=Math.ceil(index/2),side=index%2?1:-1;
 const tx=-rank*.045+spread*r.range(-.01,.01),ty=gy+side*rank*.016+spread*r.range(-.008,.008);
 const m=item.size.w/720+.04+(item.flock?item.flock[1]*.025:0);
 const along=(u:number)=>right?-m+(1+2*m)*u+tx:1+m-(1+2*m)*u-tx;
 const heading={flip:!right};
 switch(item.motion){
  case 'drift':return {...base,...heading,x:along(mod(gp*.2,1)),y:ty+Math.sin(w*1.3+index)*.012};
  case 'cross':{
   const phase=mod(gp,1),active=phase<.5;
   return {...base,...heading,x:active?along(phase/.5):-1,y:ty+Math.sin(w*3)*.01,opacity:active?1:0};
  }
  case 'walk':return {...base,...heading,x:along(mod(gp,1)),y:ty-Math.abs(Math.sin(t*Math.PI*2.4+index))*.006,angle:Math.sin(t*Math.PI*2.4+index)*2.5};
  case 'hop':{
   const u=mod(gp,1),air=Math.min(u/.42,1),s=Math.floor(gp)+smoothstep(air);
   return {...base,...heading,x:along(mod(s*.035,1)),y:ty-Math.sin(Math.PI*air)*.035,angle:(u<.42?-1:0)*Math.sin(Math.PI*air)*10};
  }
  case 'tumble':{
   const phase=mod(gp,1),active=phase<.7,u=phase/.7,spin=u*(1+2*m)*360/(item.size.h/2)*57.3;
   return {...base,...heading,x:active?along(u):-1,y:ty-Math.abs(Math.sin(Math.PI*u*5))*.05*(1-.5*u),angle:spin,opacity:active?1:0};
  }
  case 'streak':{
   const phase=mod(gp,1),v=phase/.12,active=phase<.12;
   return {...base,...heading,x:gx+(v-.5)*.45*(right?1:-1),y:gy+(v-.5)*.18,angle:right?23:-23,opacity:active?Math.sin(Math.PI*v):0};
  }
  case 'flutter':return {...base,x:fx+Math.sin(w)*.12+Math.sin(t*1.7+index)*.025,y:fy+Math.sin(w*2)*.05+Math.sin(t*2.3)*.012,flip:Math.cos(w)<0,angle:Math.sin(t*3)*8};
  case 'circle':return {...base,x:fx+Math.cos(w)*.12,y:fy+Math.sin(w)*.045,flip:Math.sin(w)>0,angle:Math.cos(w)*6};
  case 'swoop':return {...base,x:fx+Math.sin(w)*.13+Math.sin(t*2.7+index*2)*.02,y:fy+Math.sin(w*2)*.045+Math.sin(t*3.9+index)*.018,flip:Math.cos(w)<0,angle:Math.sin(t*3.9+index)*12};
  case 'hover':return {...base,x:fx+Math.sin(w)*.03,y:fy+Math.sin(t*1.3+index)*.015,angle:Math.sin(w)*3};
  case 'twinkle':return {...base,x:fx+Math.sin(t*.4+index*1.3)*.04,y:fy+Math.sin(t*.55+index)*.03,opacity:.25+.75*Math.max(0,Math.sin(w+index*2.1))};
  case 'fall':{
   const u=mod(p+index*.37,1);
   return {...base,x:fx+Math.sin(t*1.4+index)*.05,y:-.08+u*1.1,angle:t*70+index*40,opacity:fade(u)};
  }
  case 'sway':{
   const u=mod(p+index*.37,1),swing=w*2.5+index;
   return {...base,x:fx+Math.sin(swing)*.07+u*.1,y:-.08+u*1.12,angle:Math.sin(swing+.6)*38,opacity:fade(u)};
  }
  case 'rise':{
   const u=mod(p+index*.37,1);
   return {...base,x:fx+Math.sin(w*1.5+index)*.03+u*.05,y:1-u*1.15,angle:Math.sin(w*1.5+index)*6,opacity:fade(u)};
  }
  case 'bob':return {...base,x:fx,y:fy+Math.sin(w)*.015,angle:Math.sin(w)*2};
  case 'still':return {...base,x:fx,y:fy};
 }
}

function ambientNode(pick:AmbientPick,scene:GubScene,t:number,W:number,H:number):PrimitiveNode {
 const {item,ctx,key}=pick,palette=landscapePalette(scene);
 const copies=item.flock?rand(key,'flock').int(item.flock[0],item.flock[1]):1;
 const children=Array.from({length:copies},(_,index)=>{
  const at=sampleMotion(item,t,index,ctx.seed+key);
  const drawing=finishNodes(item.draw(ctx,t,index),ctx,palette,0);
  return {...node('g',{opacity:Number(at.opacity.toFixed(3))},drawing),
   transform:[translate(Number((at.x*W).toFixed(2)),Number((at.y*H).toFixed(2))),rotate(Number(at.angle.toFixed(2))),scale((at.flip?-1:1)*at.size,at.size)]};
 });
 return {...node('g',{},children),role:(item.kind==='gag'?'gag-':'ambient-')+item.id.replace(/^[a-z]+\./,''),transform:[scale(1024/W,1024/H)]};
}

export function sampleBackgroundGags(scene:GubScene,t:number,viewport:{width:number;height:number},_prefix='procedural-scene'):PrimitiveNode[] {
 return pickAmbient(scene).map(pick=>ambientNode(pick,scene,t,viewport.width,viewport.height));
}
