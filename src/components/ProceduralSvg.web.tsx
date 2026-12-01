import {Children,Fragment,createElement,isValidElement,useLayoutEffect,useRef,type ReactElement} from 'react';
import Svg,{G,Path,Ellipse,Circle,Defs,ClipPath,Mask,Image,Rect,Filter,FeGaussianBlur,RadialGradient,Stop} from 'react-native-svg';
import {resolveAssetUri} from 'react-native-svg/src/lib/resolveAssetUri';
import {assetForPart} from '../art/partAssets';
import {nativePart} from '../art/nativeParts.generated';
import {svgTransform} from '../animation/procedural/transforms';
import type {PrimitiveNode} from '../animation/procedural/types';
import {NativeGestureMask} from './NativeGestureMask';
import {NativeGestureGroup} from './NativeGestureGroup';

type Node={tag:string;props:Record<string,string|number>;children:Node[]};
type Retained={element:SVGElement;tag:string;props:Record<string,string>;children:Retained[]};
const NS='http://www.w3.org/2000/svg';
const components={svg:Svg,g:G,path:Path,ellipse:Ellipse,circle:Circle,defs:Defs,clipPath:ClipPath,mask:Mask,image:Image,rect:Rect,filter:Filter,feGaussianBlur:FeGaussianBlur,radialGradient:RadialGradient,stop:Stop};
const tagFor=new Map<unknown,string>(Object.entries(components).map(([tag,component])=>[component,tag]));
const preserved=new Set(['viewBox','preserveAspectRatio','maskUnits','maskContentUnits','clipPathUnits','filterUnits','stdDeviation','gradientUnits','gradientTransform','patternUnits','patternContentUnits','patternTransform','refX','refY','markerWidth','markerHeight','markerUnits']);
const attribute=(key:string)=>preserved.has(key)?key:key.replace(/[A-Z]/g,c=>'-'+c.toLowerCase());
const assets=new Map<string,ReturnType<typeof nativePart>>();
function describe(node:PrimitiveNode):Node {
 if(!Object.hasOwn(components,node.tag))throw Error('Unsupported native procedural node: '+node.tag);
 const props={...node.props};
 if(node.transform)props.transform=svgTransform(node.transform);
 if(node.asset){
  const key=node.asset.sheet+'/'+node.asset.part;
  if(!assets.has(key))assets.set(key,nativePart(node.asset.sheet,node.asset.part));
  const crop=assets.get(key);
  const cropped=crop&&props.x===0&&props.y===0&&props.width===crop.canvasWidth&&props.height===crop.canvasHeight;
  const source=cropped?crop.source:assetForPart(node.asset.sheet,node.asset.part);
  const href=resolveAssetUri(source??undefined)?.uri;if(!href)throw Error('Missing procedural artwork: '+key);
  if(cropped)Object.assign(props,{x:crop.x,y:crop.y,width:crop.width,height:crop.height});
  props.href=href;
 }
 return {tag:node.tag,props,children:node.children as Node[]};
}
// Reuse the native component's exact mask recognition, inverse clip and bounded
// nested-SVG surface. This adapts SVG structure only, never animation/content.
function reactNode(input:Node):ReactElement {
 const node=describe(input as PrimitiveNode);
 const type=node.tag==='g'?NativeGestureGroup:node.tag==='mask'?NativeGestureMask:components[node.tag as keyof typeof components];
 if(!type)throw Error('Unsupported procedural SVG tag: '+node.tag);
 return createElement(type as React.ElementType,node.props,...node.children.map(reactNode));
}
function nativeNodes(value:unknown):Node[]{
 return Children.toArray(value as React.ReactNode).flatMap(child=>{
  if(!isValidElement(child))throw Error('Unexpected native SVG child');
  const element=child as ReactElement<Record<string,unknown>>;
  if(element.type===Fragment)return nativeNodes(element.props.children);
  if(element.type===NativeGestureMask)return nativeNodes(NativeGestureMask(element.props));
  if(element.type===NativeGestureGroup)return nativeNodes(NativeGestureGroup(element.props));
  const tag=tagFor.get(element.type);if(!tag)throw Error('Unsupported native SVG component');
  const {children,...props}=element.props;
  return [{tag,props:props as Node['props'],children:nativeNodes(children)}];
 });
}
function adapt(node:PrimitiveNode|Node):Node[]{
 const value=describe(node as PrimitiveNode);
 // Only candidate groups need React structural recognition; ordinary primitive
 // branches are retained directly and never enter React's leaf reconciliation.
 if(value.tag==='mask'||value.tag==='g'&&value.children.length===2&&value.children[0].tag==='defs'&&value.children[1].tag==='g')return nativeNodes(reactNode(value));
 return [value];
}
function reconcile(parent:SVGElement,old:Retained[],nodes:readonly (PrimitiveNode|Node)[]):Retained[]{
 const next:Retained[]=[];let index=0;
 for(const source of nodes)for(const node of adapt(source)){
  let row=old[index];
  if(!row||row.tag!==node.tag){
   const element=parent.ownerDocument.createElementNS(NS,node.tag);
   if(row)row.element.replaceWith(element);else parent.append(element);
   row={element,tag:node.tag,props:{},children:[]};
  }
  const props:Record<string,string>={};
  for(const [key,value]of Object.entries(node.props)){
   if(key==='children')continue;
   const name=attribute(key),text=String(value);props[name]=text;
   if(row.props[name]!==text)row.element.setAttribute(name,text);
  }
  for(const name of Object.keys(row.props))if(!(name in props))row.element.removeAttribute(name);
  row.props=props;row.children=reconcile(row.element,row.children,node.children);next.push(row);index++;
 }
 for(let i=index;i<old.length;i++)old[i].element.remove();
 return next;
}
/** Web platform adapter: retain DOM leaves for the native component's typed frame. */
export function ProceduralSvg({nodes,size=1024,stretch=false,testID}:{nodes:readonly PrimitiveNode[];size?:number;stretch?:boolean;testID?:string}){
 const svg=useRef<SVGSVGElement>(null),tree=useRef<Retained[]>([]);
 useLayoutEffect(()=>{if(svg.current)tree.current=reconcile(svg.current,tree.current,nodes);},[nodes]);
 return <svg ref={svg} data-testid={testID} width="100%" height="100%" viewBox={`0 0 ${size} ${size}`} preserveAspectRatio={stretch?'none':'xMidYMid meet'} pointerEvents="none"/>;
}
