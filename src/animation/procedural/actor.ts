import {sampleJoint} from './motion';
import {about,rotate,scale,translate} from './transforms';
import type {GestureSample} from './gesture';
import type {ActingPose,PrimitiveNode,RigPart,Transform,TransformOp} from './types';

export const PROP_ANCHORS:Readonly<Record<string,string>>={
 'prop-umbrella':'arm-right','prop-bucket':'head','prop-scarf':'torso','fx-sweat':'head','fx-frost':'head',
};
export function sampleLayerTransform(part:RigPart,pose:ActingPose,holder?:RigPart,gesture?:GestureSample|null):Transform {
 const transform:TransformOp[]=gesture?[...pose.root,...pose.torso,...pose.chest]:[...sampleJoint(holder??part,pose)];
 if(part.id==='prop-umbrella'&&gesture){
  const tilt=gesture.hand.x<350?-16:gesture.hand.x>620?16:0;
  transform.push(translate(gesture.hand.x-384,gesture.hand.y-466),...about(384,466,[rotate(tilt),scale(.85)]));
 }
 if(part.id==='prop-umbrella'&&pose.rainLoad)transform.push(...about(384,466,[rotate(-pose.rainLoad*6)]));
 if(part.id==='prop-scarf')transform.push(...pose.chest,...about(512,590,[rotate(Number(((pose.delayed-pose.settle)*2).toFixed(3)))]));
 if(part.id==='fx-sweat')transform.push(translate(0,Number((Math.sin(pose.t*1.5)*5).toFixed(3))));
 if(part.id==='prop-bucket')transform.push(translate(0,-70),...about(512,200,[scale(.8)]));
 return transform;
}
export function sampleLip(pose:ActingPose):{d:string;fill:string} {
 const pant=pose.heatness*pose.sigh;
 return {d:pant>.55&&pose.alert<=.35
  ?`M496 558 C496 ${548-pant*5} 536 ${548-pant*5} 536 558 C536 ${569+pant*10} 496 ${569+pant*10} 496 558 Z`
  :pose.alert>.35?'M489 562 C489 542 535 542 535 562 C535 587 489 587 489 562 Z'
  :`M446 556 Q516 ${598-(pose.mood==='derp'?pose.thought*26:pose.mood==='weird'?pose.thought*19:0)-pose.dab*30-Math.max(0,pose.action)*8-pose.coldness*45-pose.effort*85-(pose.mood==='sad'?45:0)+(pose.performance?.emotion.mouthLift??0)} 590 554`,
  fill:pose.alert>.35||pant>.55?'#20231D':'none'};
}
export function applyLip(nodes:PrimitiveNode[],pose:ActingPose):PrimitiveNode[] {
 return nodes.map(node=>({...node,props:node.role==='lip'?{...node.props,...sampleLip(pose)}:{...node.props},children:applyLip(node.children,pose)}));
}
