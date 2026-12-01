import {node} from './primitives';
import {translate,scale} from './transforms';
import type {GubScene} from '../../state/layers';
import type {GestureSample} from './gesture';
import type {PrimitiveNode,TransformOp} from './types';
import {pickWardrobe} from '../../art/kit/picks';
import {kitContext} from '../../art/kit/context';
import {finishNodes} from '../../art/kit/tone';
import {landscapePalette} from '../../art/gubLandscape';
import type {WardrobeItem} from '../../art/kit/types';

/**
 * Gub's wardrobe. Items come from the art kit and ride the rig: hats and
 * glasses take the head's live transform, scarves and badges the tunic's, held
 * things the free hand's. Drawn in the 1024 sheet space, never toned (Gub is
 * not toned either; the scene's wash and grade sit over both).
 */
const HEAD_GROUP=['head','eye-right','eye-left','brow-right','brow-left','nose','freckles','mouth','hair','fx-sweat','fx-frost'];
/** Fist centres at rest, in sheet space. arm-left is the character's left (screen right). */
const HANDS:Record<string,{x:number;y:number;mirror:boolean}>={'arm-left':{x:678,y:814,mirror:false},'arm-right':{x:346,y:814,mirror:true}};

const recolor=(nodes:PrimitiveNode[],map:Readonly<Record<string,string>>):PrimitiveNode[]=>nodes.map(n=>{
 const props={...n.props};
 for(const key of ['fill','stroke'] as const){const v=props[key];if(typeof v==='string'&&map[v.toUpperCase()])props[key]=map[v.toUpperCase()];}
 return {...n,props,children:recolor(n.children,map)};
});

export function applyWardrobe(actor:PrimitiveNode[],scene:GubScene,gestures:ReadonlyMap<string,GestureSample>):WardrobeItem[] {
 const worn=pickWardrobe(scene);
 if(!worn.length)return worn;
 const ctx=kitContext(scene),palette=landscapePalette(scene);
 const find=(role:string)=>actor.findIndex(layer=>layer.role===role);
 const draw=(item:WardrobeItem)=>finishNodes(item.draw(ctx),ctx,palette,0,{light:false});
 const insertAt=(index:number,layer:PrimitiveNode)=>actor.splice(Math.max(0,Math.min(actor.length,index)),0,layer);
 for(const item of worn){
  const role='wear-'+item.slot;
  if(item.anchor==='head'){
   const head=actor[find('head')];if(!head)continue;
   const layer={...node('g',{},draw(item)),role,transform:head.transform};
   const top=Math.max(...HEAD_GROUP.map(find));
   // Goggles pushed up ride over any hat; a clown nose sits on the nose; glasses tuck under it.
   if(item.tags.includes('forehead'))insertAt(Math.max(top,find('wear-hat'))+1,layer);
   else if(item.slot==='face'&&!item.tags.includes('overNose')&&find('nose')>=0)insertAt(find('nose'),layer);
   else insertAt(top+1,layer);
  }else if(item.anchor==='torso'){
   const index=find('tunic')>=0?find('tunic'):find('torso');if(index<0)continue;
   const target=actor[index];
   if(item.recolor)actor[index]={...target,children:recolor(target.children,Object.fromEntries(Object.entries(item.recolor).map(([k,v])=>[k.toUpperCase(),v])))};
   const nodes=draw(item);
   // In front of a resting near arm (a scarf wraps outside the shoulder), behind an acting one.
   const arm=gestures.has('arm-left')?-1:find('arm-left');
   if(nodes.length)insertAt(Math.max(index,arm)+1,{...node('g',{},nodes),role,transform:target.transform});
  }else{
   const umbrella=find('prop-umbrella')>=0;
   const arm=['arm-left','arm-right'].find(id=>find(id)>=0&&!gestures.has(id)&&!(id==='arm-right'&&umbrella));
   if(!arm)continue;
   const hand=HANDS[arm],index=find(arm),holder=actor[index];
   const transform:TransformOp[]=[...(holder.transform??[]),translate(hand.x,hand.y),scale(hand.mirror?-1:1,1)];
   insertAt(index,{...node('g',{},draw(item)),role,transform});
  }
 }
 return worn;
}
