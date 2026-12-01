import data from './nativeRig.generated.json';
import type {PerformanceId} from './performance';

export type RigTrack = {template?: string[]; precision?:number; keys?: [number,number[]][]; discrete?: [number,string][]};
export type RigNode = {tag:string; props:Record<string,string|{track:number}>; children:RigNode[]; name?:string};
export type NativeRig = {fps:number; duration:number; fit:number; canvas:number; tracks:RigTrack[]; performances:Record<PerformanceId,RigNode[]>;images:Record<string,{x:number;y:number;width:number;height:number;bytes:number;sha256:string}>};
export const NATIVE_RIG = data as unknown as NativeRig;

/** Stateless geometry interpolation: no frame holds, texture blends or drift. */
export function rigTrackAt(track:RigTrack,seconds:number):string {
  const keys=track.keys??track.discrete!;
  const t=Number.isFinite(seconds)?Math.max(0,seconds):0;
  let lo=0,hi=keys.length-1;
  while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(keys[mid][0]<=t)lo=mid;else hi=mid-1;}
  if(track.discrete)return track.discrete[lo][1];
  const [a,x]=track.keys![lo], [b,y]=track.keys![Math.min(lo+1,keys.length-1)];
  const p=b===a?0:Math.min(1,(t-a)/(b-a));
  return track.template!.map((s,i)=>s+(i<x.length?(x[i]+(y[i]-x[i])*p).toFixed(track.precision??3)+' ':'')).join('');
}

export function rigPropsAt(node:RigNode,values:readonly string[]):Record<string,string> {
  return Object.fromEntries(Object.entries(node.props).map(([k,v])=>[k,typeof v==='string'?v:values[v.track]]));
}
