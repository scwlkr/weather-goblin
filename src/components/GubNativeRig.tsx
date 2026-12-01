import {useId,useMemo} from 'react';
import Svg, {G, Path, Ellipse, Circle, Defs, ClipPath, Mask, Image as SvgImage} from 'react-native-svg';
import {RIG_IMAGES} from '../animation/nativeRig.images.generated';
import {NATIVE_RIG,rigPropsAt,rigTrackAt,type RigNode} from '../animation/nativeRig';
import type {PerformanceId} from '../animation/performance';
import {retainedSvgTree} from './retainedSvg';
import {NativeGestureMask} from './NativeGestureMask';
import {NativeGestureGroup} from './NativeGestureGroup';

const components={g:NativeGestureGroup,path:Path,ellipse:Ellipse,circle:Circle,defs:Defs,clipPath:ClipPath,mask:NativeGestureMask,image:SvgImage};
export type AttachmentChildren=Readonly<Record<string,RigNode[]>>;
function compile(id:PerformanceId,includeScenery:boolean,instance:string,attachmentChildren?:AttachmentChildren) {
 const nodes=NATIVE_RIG.performances[id].filter(node=>includeScenery||!node.name?.startsWith('scenery-')).map(node=>node.name&&attachmentChildren?.[node.name]?{...node,children:attachmentChildren[node.name]}:node);
 const tracks=new Set<number>();
 const visit=(node:RigNode)=>{
  Object.values(node.props).forEach(value=>{if(typeof value!=='string')tracks.add(value.track);});
  node.children.forEach(visit);
 };
 nodes.forEach(visit);
 const values:string[]=[];
 const render=retainedSvgTree<RigNode>(node=>{
  const props:Record<string,unknown>=Object.fromEntries(Object.entries(rigPropsAt(node,values)).map(([key,value])=>[key,key==='id'?instance+'-'+value:typeof value==='string'?value.replace(/url\(#([^)]+)\)/g,(_,id)=>`url(#${instance}-${id})`):value]));
  if(node.tag==='image'){
   const part=props.part as string;
   const {x,y,width,height}=NATIVE_RIG.images[part];
   Object.assign(props,{href:RIG_IMAGES[part],x,y,width,height});delete props.part;
  }
  return {tag:node.tag,props,children:node.children,component:components[node.tag as keyof typeof components]};
 });
 return (seconds:number)=>{
  tracks.forEach(index=>{values[index]=rigTrackAt(NATIVE_RIG.tracks[index],seconds);});
  return render(nodes);
 };
}

/** Sample only this performance's tracks; retain unchanged source SVG branches. */
export function GubNativeRig({id,seconds,size,includeScenery=true,attachmentChildren}:{id:PerformanceId;seconds:number;size:number;includeScenery?:boolean;attachmentChildren?:AttachmentChildren}) {
 const instance='gub-rig-'+useId().replace(/[^a-zA-Z0-9]/g,'');
 const render=useMemo(()=>compile(id,includeScenery,instance,attachmentChildren),[id,includeScenery,instance,attachmentChildren]);
 const inset=NATIVE_RIG.canvas*(1-NATIVE_RIG.fit)/2;
 return <Svg testID={`gub-native-rig-${id}`} width={size} height={size} viewBox="0 0 1024 1024">
  <G transform={`translate(${inset} ${inset}) scale(${NATIVE_RIG.fit})`}>{render(seconds)}</G>
 </Svg>;
}
