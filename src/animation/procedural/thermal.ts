import {mod} from './motion';
import {node} from './primitives';
import {scale,translate} from './transforms';
import type {ActingPose,PrimitiveNode} from './types';

export function frostNodes(palette:Record<string,string>):PrimitiveNode[] {
 const {ice,sky}=palette;
 return [[538,470,1],[424,466,.8],[607,488,.75]].map(([x,y,size])=>({
  ...node('g',{opacity:.76},[
   node('path',{d:'M-8 2 L-3 -8 L2 -1 L8 -6 L5 6 L-2 9 Z',fill:ice,stroke:sky,strokeWidth:1.5,strokeLinejoin:'round'}),
   node('path',{d:'M-3 -6 L0 2 L5 5',fill:'none',stroke:sky,strokeWidth:1.2,strokeLinecap:'round',opacity:.7}),
  ]),transform:[translate(x,y),scale(size)],
 }));
}
export function sampleBreath(pose:ActingPose):PrimitiveNode {
 const p=mod(pose.t-3.5,4.8)/4.8,progress=Math.min(1,p/.55);
 const opacity=p<.55?Math.sin(progress*Math.PI)*.45*pose.coldness:0;
 const cloud={...node('g',{fill:'#edf1e8'},[
  node('ellipse',{cx:0,cy:0,rx:28,ry:15}),node('ellipse',{cx:22,cy:-8,rx:25,ry:18}),node('ellipse',{cx:43,cy:1,rx:20,ry:13}),
 ]),transform:[translate(610+progress*135,564-progress*26),scale(.4+progress*.8)]};
 return {...node('g',{opacity},[cloud]),role:'thermal-breath',transform:[...pose.root,...pose.torso,...pose.chest,...pose.head]};
}
