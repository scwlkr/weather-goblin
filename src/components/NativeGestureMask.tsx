import {Children,isValidElement,type ReactElement} from 'react';
import {Circle,ClipPath,Defs,G,Mask,Path,type MaskProps} from 'react-native-svg';

const exact=(props:Record<string,unknown>,keys:readonly string[])=>Object.keys(props).every(key=>keys.includes(key))&&keys.every(key=>key in props);
const number=(value:unknown)=>typeof value==='string'||typeof value==='number'?Number(value):NaN;

/** Lower only our exact white forearm/hand + black shoulder-circle mask.
 * Alpha coverage plus an inverse-circle clip preserves that binary coverage
 * without iOS's full-canvas luminance conversion on every animation frame.
 * Unrecognized authoring remains a standard SVG luminance mask.
 */
export function gestureMaskShapes(props:MaskProps) {
 const children=Children.toArray(props.children);
 const plain=children.every(child=>isValidElement(child));
 const [arm,hand,hole]=children as ReactElement<Record<string,unknown>>[];
 const maskKeys=Object.keys(props).filter(key=>key!=='children');
 const recognized=plain&&children.length===3&&maskKeys.length===6&&maskKeys.every(key=>['id','maskUnits','x','y','width','height'].includes(key))&&
  typeof props.id==='string'&&props.maskUnits==='userSpaceOnUse'&&number(props.x)===0&&number(props.y)===0&&number(props.width)===1024&&number(props.height)===1024&&
  arm.type===Path&&hand.type===Path&&hole.type===Circle&&
  exact(arm.props,['d','fill','stroke','strokeWidth','strokeLinecap','strokeLinejoin'])&&typeof arm.props.d==='string'&&arm.props.fill==='none'&&arm.props.stroke==='white'&&number(arm.props.strokeWidth)===84&&arm.props.strokeLinecap==='round'&&arm.props.strokeLinejoin==='round'&&
  exact(hand.props,['d','fill','stroke','strokeWidth'])&&typeof hand.props.d==='string'&&hand.props.fill==='white'&&hand.props.stroke==='white'&&number(hand.props.strokeWidth)===20&&
  exact(hole.props,['cx','cy','r','fill'])&&hole.props.fill==='black'&&number(hole.props.r)===55&&number(hole.props.cy)===594&&[434,590].includes(number(hole.props.cx));
 return recognized?[arm,hand] as const:null;
}

export function NativeGestureMask(props:MaskProps) {
 const shapes=gestureMaskShapes(props);
 if(!shapes)return <Mask {...props}/>;
 const [arm,hand]=shapes;
 const hole=Children.toArray(props.children)[2] as ReactElement<Record<string,unknown>>;
 const cx=number(hole.props.cx),cy=number(hole.props.cy),r=number(hole.props.r),id=`${props.id}-native-hole`;
 const inverse=`M0 0H1024V1024H0Z M${cx-r} ${cy}a${r} ${r} 0 1 0 ${r*2} 0a${r} ${r} 0 1 0 ${-r*2} 0Z`;
 return <><Defs><ClipPath id={id}><Path d={inverse} clipRule="evenodd" fillRule="evenodd"/></ClipPath></Defs>
  <Mask {...props} maskType="alpha"><G clipPath={`url(#${id})`} clipRule="evenodd">{arm}{hand}</G></Mask></>;
}
