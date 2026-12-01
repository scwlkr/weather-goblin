import type {PrimitiveNode,PrimitiveTag,SourceVector} from './types';

const tags=new Set<PrimitiveTag>(['g','path','ellipse','circle','defs','clipPath','mask','image','rect','filter','feGaussianBlur','radialGradient','stop']);
const attributes=new Set(['d','fill','stroke','strokeWidth','strokeLinecap','strokeLinejoin','strokeMiterlimit','opacity',
 'fillOpacity','strokeOpacity','fillRule','clipRule','clipPath','mask','maskUnits','maskContentUnits','id','transform',
 'cx','cy','r','rx','ry','x','y','width','height','filter','filterUnits','stdDeviation','result','in','colorInterpolationFilters','offset','stopColor','stopOpacity','gradientUnits']);
export const node=(tag:PrimitiveTag,props:Record<string,string|number>={},children:PrimitiveNode[]=[]):PrimitiveNode=>({tag,props,children});

/** Only generated trusted vectors enter here. Visual features cannot disappear. */
export function sourceNodes(vectors:readonly SourceVector[]):PrimitiveNode[] {
 return vectors.map(vector=>{
  if(!tags.has(vector.tag as PrimitiveTag))throw new Error('Unsupported procedural SVG tag: '+vector.tag);
  const props:Record<string,string|number>={};let role:string|undefined;
  for(const [raw,value]of Object.entries(vector.attrs)){
   if(raw.startsWith('data-')){if(raw==='data-lip')role='lip';continue;}
   const name=raw.replace(/-([a-z])/g,(_,letter:string)=>letter.toUpperCase());
   if(!attributes.has(name))throw new Error('Unsupported procedural SVG attribute: '+raw);
   props[name]=value;
  }
  return {...node(vector.tag as PrimitiveTag,props,sourceNodes(vector.children)),...(role?{role}:{})};
 });
}
export function instancePrefix(id:string):string {
 if(!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(id))throw new Error('Procedural instance ID must be a stable SVG identifier');
 return id;
}
