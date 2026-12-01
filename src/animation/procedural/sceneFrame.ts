import type {GubScene} from '../../state/layers';
import {sheetForReference} from '../../state/artSheets';
import {applyLip,PROP_ANCHORS,sampleLayerTransform} from './actor';
import {mapBodyPaths} from './body';
import {sampleFace} from './face';
import {sampleGesture,type GestureSample} from './gesture';
import {sampleActingPose} from './motion';
import {instancePrefix,node,sourceNodes} from './primitives';
import {frostNodes,sampleBreath} from './thermal';
import {sampleWeather,sampleWind,worldParts} from './weather';
import {sampleBackgroundGags} from './background';
import {applyWardrobe} from './wardrobe';
import {sampleSkyWeather} from './skyWeather';
import type {ActingEntry,PrimitiveNode,ProceduralFrame,ProceduralProgram,ProceduralSource} from './types';

export function createProceduralProgram(scene:GubScene,source:ProceduralSource):ProceduralProgram {
 const base=source.rig.zOrder[scene.art.base];
 if(!base)throw new Error('Missing procedural source art: '+scene.art.base);
 const overlays=new Map(scene.art.poseOverlay.map(ref=>[ref.split(':')[0],ref]));
 const refs=[...base.map(id=>overlays.get(id)??id),...scene.art.poseOverlay.filter(ref=>!base.includes(ref.split(':')[0]))];
 const parts=refs.map(ref=>{
  const resolved=sheetForReference(ref,scene.art.base),part=source.rig.parts.find(part=>part.id===resolved.part);
  if(!part)throw new Error('Missing procedural rig part: '+resolved.part);
  return {part,sheet:source.rig.states.includes(resolved.sheet)?resolved.sheet:scene.art.base};
 });
 // Static vector validation occurs before a renderer starts consuming frames.
 for(const vectors of Object.values(source.vectors.body))sourceNodes(vectors);
 sourceNodes(source.vectors.mouth);
 return Object.freeze({scene,source,parts:Object.freeze(parts)});
}

/** A new immutable-by-value result for any absolute time, including reverse seek. */
export function sampleProceduralFrame(program:ProceduralProgram,absoluteSeconds:number,instanceID:string,viewport={width:1024,height:1024}):ProceduralFrame {
 if(!Number.isFinite(absoluteSeconds)||absoluteSeconds<0)throw new Error('Procedural time must be finite and nonnegative');
 if(!Number.isFinite(viewport.width)||!Number.isFinite(viewport.height)||viewport.width<=0||viewport.height<=0)throw new Error('Procedural viewport must have finite positive dimensions');
 const prefix=instancePrefix(instanceID),{scene,source,parts}=program;
 const entry:ActingEntry={scene,art:scene.art.base,motion:scene.motion},pose=sampleActingPose(entry,absoluteSeconds);
 const actor:PrimitiveNode[]=[],worldBack:PrimitiveNode[]=[],worldFront:PrimitiveNode[]=[];
 const gestures=new Map<string,GestureSample>();
 const mood=scene.layers?.mood??'';
 for(const {part}of parts){
  const gesture=sampleGesture(part.id,mood,scene.mode,pose,source.palette,prefix);
  if(gesture)gestures.set(part.id,gesture);
 }
 const gestureBack:PrimitiveNode[]=[],gestureFront:PrimitiveNode[]=[];
 for(const {part,sheet}of parts){
  if(worldParts.has(part.id)){
   const weather=sampleWeather(part.id,pose.t,entry,prefix,{sheet,part:part.id});weather.role=part.id;
   (part.id==='fx-lightning'||part.id==='prop-sun'?worldBack:worldFront).push(weather);continue;
  }
  const holderID=PROP_ANCHORS[part.id],holder=holderID?source.rig.parts.find(item=>item.id===holderID):undefined;
  const gesture=gestures.get(holderID??part.id);
  const transform=sampleLayerTransform(part,pose,holder,gesture);
  let children:PrimitiveNode[];
  if(gestures.has(part.id))children=gestures.get(part.id)!.nodes;
  else if(part.id.startsWith('eye-'))children=sampleFace(part.id,pose,prefix);
  else if(source.vectors.body[part.id])children=mapBodyPaths(sourceNodes(source.vectors.body[part.id]),part.id,pose);
  else if(part.id==='mouth'&&sheet!=='heat')children=applyLip(sourceNodes(source.vectors.mouth),pose);
  else if(part.id==='fx-frost')children=frostNodes(source.palette);
  else children=[{...node('image',{x:0,y:0,width:1024,height:1024}),asset:{sheet,part:part.id}}];
  const layer={...node('g',{},children),role:part.id,transform};
  if(gestures.has(part.id)){
   gestureBack.push(layer);
   const g=gestures.get(part.id)!;
   gestureFront.push({...node('g',{opacity:g.foreground?1:0},g.foregroundNodes),role:part.id+'-foreground',transform});
  }else actor.push(layer);
 }
 const head=actor.findIndex(layer=>layer.role==='head');
 actor.splice(head<0?actor.length:head,0,...gestureBack);actor.push(...gestureFront);
 const umbrella=actor.find(layer=>layer.role==='prop-umbrella'),hand=actor.find(layer=>layer.role==='arm-right');
 if(umbrella&&hand&&!gestures.has('arm-right')){
  actor.splice(actor.indexOf(umbrella),1);actor.splice(actor.indexOf(hand),1);actor.push(umbrella,hand);
 }
 applyWardrobe(actor,scene,gestures);
 actor.push(sampleBreath(pose));
 return {backgroundGags:[...sampleSkyWeather(scene,pose.t,viewport),...sampleBackgroundGags(scene,pose.t,viewport,prefix)],worldBack,viewportAir:[sampleWind(pose,source.palette)],actor,worldFront,pose};
}
