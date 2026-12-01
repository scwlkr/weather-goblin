import {rotate,translate} from './transforms';
import type {PrimitiveNode,SourceVector,Transform} from './types';
interface BodyPose {bend?:number;kneeFlex?:number|Readonly<Record<string,number>>}

const number='[+-]?(?:\\d*\\.\\d+|\\d+\\.?\\d*)(?:[eE][+-]?\\d+)?';
const tokens=new RegExp(`${number}|[A-Za-z]`,'g');
const arity:Record<string,number>={M:2,L:2,C:6,Q:4,Z:0};
const rounded=(n:number)=>Number(n.toFixed(4));
export function parseBodyPath(d:string,allowQuadratic=false) {
 const raw=d.match(tokens)??[];
 if(d.replace(tokens,'').replace(/[\s,]/g,''))throw new Error(`Gub body: invalid path ${d}`);
 const result:{command:string;values:number[]}[]=[];let i=0;
 while(i<raw.length){
  const command=raw[i++];
  if(!(command in arity)||(command==='Q'&&!allowQuadratic))throw new Error(`Gub body: unsupported path command ${command}`);
  const values:number[]=[];
  while(i<raw.length&&!/^[A-Za-z]$/.test(raw[i]))values.push(Number(raw[i++]));
  const count=arity[command];
  if((count===0&&values.length)||(count&&(!values.length||values.length%count)))throw new Error(`Gub body: malformed ${command} path segment`);
  result.push({command,values});
 }
 if(result[0]?.command!=='M')throw new Error('Gub body: path must start with absolute M');
 return result;
}
function spine(y:number,bend:number) {
 if(!Number.isFinite(bend))throw new Error('Gub body: bend must be finite');
 const raw=(786-y)/200,u=Math.max(0,Math.min(1.2,raw)),shift=bend*u*u;
 const derivative=raw>0&&raw<1.2?-bend*u/100:0;
 return {shift,theta:-Math.atan(derivative)};
}
export function warpPoint(x:number,y:number,bend:number) {
 const {shift,theta}=spine(y,bend);
 return {x:512+shift+Math.cos(theta)*(x-512),y:y+Math.sin(theta)*(x-512)};
}
export function chestFrame(bend:number,y=594):Transform {
 const {shift,theta}=spine(y,bend);
 return [translate(rounded(shift)),translate(512,y),rotate(rounded(theta*180/Math.PI)),translate(-512,-y)];
}
export function warpLegPoint(x:number,y:number,flex:number) {
 if(!Number.isFinite(flex))throw new Error('Gub body: knee flex must be finite');
 if(y<=786||y>=916)return {x,y};
 const phase=(y-786)/130;
 return {x:x+flex*Math.sin(Math.PI*phase),y};
}
export function sampleBodyPath(original:string,id:string,pose:BodyPose):string {
 const leg=id.startsWith('leg-'),bend=leg
  ?typeof pose.kneeFlex==='object'&&pose.kneeFlex!==null?pose.kneeFlex[id]??0:(pose.kneeFlex??0)*(id==='leg-right'?1:-1)
  :pose.bend??0;
 if(!Number.isFinite(bend))throw new Error('Gub body: bend must be finite');
 if(bend===0)return original;
 return parseBodyPath(original,leg).map(({command,values})=>{
  const coords:string[]=[];
  for(let i=0;i<values.length;i+=2){
   const p=(leg?warpLegPoint:warpPoint)(values[i],values[i+1],bend);
   coords.push(`${rounded(p.x)} ${rounded(p.y)}`);
  }
  return `${command}${coords.join(' ')}`;
 }).join(' ');
}

/** Trusted source paths are adapted without reparsing SVG markup at runtime. */
export function mapBodyPaths(nodes:PrimitiveNode[],id:string,pose:BodyPose):PrimitiveNode[] {
 return nodes.map(node=>({...node,props:node.tag==='path'?{...node.props,d:sampleBodyPath(String(node.props.d),id,pose)}:{...node.props},children:mapBodyPaths(node.children,id,pose)}));
}
export type {SourceVector};
