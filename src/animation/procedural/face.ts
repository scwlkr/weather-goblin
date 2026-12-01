import {node} from './primitives';
import type {ActingPose,PrimitiveNode} from './types';

/** Exact authored eyelid/gaze geometry; clipping IDs belong to one scene. */
export function sampleFace(id:string,pose:ActingPose,prefix:string):PrimitiveNode[] {
 const cx=id==='eye-right'?443:581,pupilX=id==='eye-right'?435:589,side=id==='eye-right'?1:-1;
 const clip=`${prefix}-${id}-clip`;
 const odd=side<0?(pose.mood==='weird'?pose.thought*.38:pose.mood==='derp'?pose.thoughtLag*.24:0):0;
 const close=Math.max((1-pose.blink)/.94,odd);
 const edge=362+close*38-pose.alert*12,middle=326+close*80-pose.alert*16;
 const top=`M${cx-54} ${edge} Q${cx} ${middle} ${cx+54} ${edge}`;
 const shape=`${top} C${cx+54} 401 ${cx+28} 409 ${cx} 408 C${cx-28} 409 ${cx-54} 401 ${cx-54} ${edge} Z`;
 const derp=pose.mood==='derp'?1-pose.alert:0,focus=side>0?pose.thought:pose.thoughtLag;
 const desired=pupilX+pose.gazeX+derp*side*focus*15;
 const center=side>0?Math.max(414,Math.min(440,desired)):Math.max(584,Math.min(610,desired));
 const x=center-pupilX,y=pose.gazeY+derp*(side>0?8:-7)*focus;
 return [
  node('defs',{},[node('clipPath',{id:clip},[node('path',{d:shape})])]),
  node('path',{d:shape,fill:'#E5D8A8',stroke:'#20231D',strokeWidth:13,opacity:close>.72?0:1}),
  node('g',{clipPath:`url(#${clip})`},[node('ellipse',{cx:pupilX,cy:378,rx:12,ry:14,fill:'#20231D',opacity:close>.72?0:1,transform:`translate(${x.toFixed(3)} ${y.toFixed(3)})`})]),
  node('path',{d:close>.72?`M${cx-38} 387 Q${cx} 399 ${cx+38} 387`:top,fill:'none',stroke:'#20231D',strokeWidth:close>.72?9:13,strokeLinecap:'round'}),
  node('path',{d:`M${cx-30} 412 Q${cx} 423 ${cx+34} 408`,fill:'none',stroke:'#20231D',strokeWidth:9,opacity:close>.72?0:.35}),
 ];
}
