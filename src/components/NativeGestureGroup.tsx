import {Children,isValidElement,type ReactElement} from 'react';
import Svg,{Defs,G,type GProps,type MaskProps} from 'react-native-svg';
import {NativeGestureMask,gestureMaskShapes} from './NativeGestureMask';

/** Give the known forearm mask its conservative local drawing surface. */
export function NativeGestureGroup(props:GProps) {
 const children=Children.toArray(props.children);
 const [defs,paint]=children as ReactElement<Record<string,unknown>>[];
 const candidates=isValidElement(defs)&&defs.type===Defs?Children.toArray(defs.props.children as React.ReactNode):[];
 const mask=candidates[0] as ReactElement<MaskProps>|undefined;
 const shapes=candidates.length===1&&mask&&mask.type===NativeGestureMask?gestureMaskShapes(mask.props):null;
 const onlyMask=isValidElement(paint)&&paint.type===NativeGestureGroup&&Object.keys(paint.props).every(key=>['mask','children'].includes(key))&&paint.props.mask===`url(#${mask?.props.id})`;
 if(children.length!==2||!shapes||!onlyMask)return <G {...props}/>;
 const coordinates:number[][]=[];
 for(const shape of shapes){
  const d=String(shape.props.d);
  // Our exported paths are absolute M/L/Q/C/Z. Their control hull contains
  // every curve; reject unsupported commands/coordinates instead of guessing.
  if(/[a-df-z]/i.test(d.replace(/[MLQCZ]/g,'')))return <G {...props}/>;
  const values=(d.match(/[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:e[-+]?\d+)?/gi)??[]).map(Number);
  if(!values.length||values.length%2||!values.every(Number.isFinite))return <G {...props}/>;
  coordinates.push(values);
 }
 const xs=coordinates.flatMap(values=>values.filter((_,i)=>i%2===0)),ys=coordinates.flatMap(values=>values.filter((_,i)=>i%2===1));
 // 42px round forearm radius; hand miter reach <=40px; two pixels guard AA.
 const x=Math.floor(Math.min(...xs)-44),y=Math.floor(Math.min(...ys)-44);
 const width=Math.ceil(Math.max(...xs)+44)-x,height=Math.ceil(Math.max(...ys)+44)-y;
 if(width<=0||height<=0||width>1024||height>1024)return <G {...props}/>;
 return <G {...props}><G transform={`translate(${x} ${y})`}><Svg width={width} height={height} viewBox={`${x} ${y} ${width} ${height}`} pointerEvents="none">{children}</Svg></G></G>;
}
