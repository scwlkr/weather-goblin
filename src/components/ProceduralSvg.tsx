import {useMemo} from 'react';
import Svg,{G,Path,Ellipse,Circle,Defs,ClipPath,Mask,Image,Rect,Filter,FeGaussianBlur,RadialGradient,Stop} from 'react-native-svg';
import {assetForPart} from '../art/partAssets';
import {nativePart} from '../art/nativeParts.generated';
import {svgTransform} from '../animation/procedural/transforms';
import type {PrimitiveNode} from '../animation/procedural/types';
import {retainedSvgTree} from './retainedSvg';
import {NativeGestureMask} from './NativeGestureMask';
import {NativeGestureGroup} from './NativeGestureGroup';

const elements={g:NativeGestureGroup,path:Path,ellipse:Ellipse,circle:Circle,defs:Defs,clipPath:ClipPath,mask:NativeGestureMask,image:Image,rect:Rect,filter:Filter,feGaussianBlur:FeGaussianBlur,radialGradient:RadialGradient,stop:Stop};
function describe(node:PrimitiveNode) {
 const component=elements[node.tag];
 if(!component)throw new Error(`Unsupported native procedural node: ${node.tag}`);
 const crop=node.asset?nativePart(node.asset.sheet,node.asset.part):undefined;
 const cropped=crop&&node.props.x===0&&node.props.y===0&&node.props.width===crop.canvasWidth&&node.props.height===crop.canvasHeight;
 const href=cropped?crop.source:node.asset?assetForPart(node.asset.sheet,node.asset.part):undefined;
 if(node.asset&&!href)throw new Error(`Missing procedural artwork: ${node.asset.sheet}/${node.asset.part}`);
 return {tag:node.tag,component,children:node.children,
  props:{...node.props,...(cropped?{x:crop.x,y:crop.y,width:crop.width,height:crop.height}:{}),...(node.transform?{transform:svgTransform(node.transform)}:{}),...(href?{href}:{})}};
}

/** Typed source nodes render directly; unchanged native branches retain identity. */
export function ProceduralSvg({nodes,size=1024,stretch=false,testID}:{nodes:readonly PrimitiveNode[];size?:number;stretch?:boolean;testID?:string}) {
 const render=useMemo(()=>retainedSvgTree<PrimitiveNode>(describe),[]);
 return <Svg testID={testID} width="100%" height="100%" viewBox={`0 0 ${size} ${size}`} preserveAspectRatio={stretch?'none':'xMidYMid meet'} pointerEvents="none">{render(nodes)}</Svg>;
}
