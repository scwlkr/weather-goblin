import type {PrimitiveNode} from './procedural/types';
import {svgTransform} from './procedural/transforms';
const escape=(value:string|number)=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[char]!));
const attribute=(name:string)=>['maskUnits','maskContentUnits','viewBox','preserveAspectRatio','filterUnits','stdDeviation'].includes(name)?name:name.replace(/[A-Z]/g,char=>'-'+char.toLowerCase());
/** Serializer of the exact sampled tree, for static WidgetKit export only. */
export function proceduralNodesSvg(nodes:readonly PrimitiveNode[],assetUri:(sheet:string,part:string)=>string):string {
 return nodes.map(node=>{
  const props={...node.props,...(node.transform?{transform:svgTransform(node.transform)}:{}),...(node.asset?{href:assetUri(node.asset.sheet,node.asset.part)}:{})};
  return `<${node.tag}${Object.entries(props).map(([key,value])=>` ${attribute(key)}="${escape(value)}"`).join('')}>${proceduralNodesSvg(node.children,assetUri)}</${node.tag}>`;
 }).join('');
}
