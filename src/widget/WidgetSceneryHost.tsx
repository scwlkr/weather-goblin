import {useEffect,useMemo,useRef,useState} from 'react';
import {AppState,PixelRatio,StyleSheet,View} from 'react-native';
import Svg,{parse,SvgAst,type SvgProps,type XmlAST} from 'react-native-svg';
import {sceneryExporter,type SceneryRequest} from './sceneryExport';

type Job={id:number;request:SceneryRequest;signal:AbortSignal;resolve:(png:string)=>void;reject:(error:Error)=>void};

/** Offscreen native SVG surface; never participates in the visible Phone layout. */
export function WidgetSceneryHost() {
 const [job,setJob]=useState<Job>();
 const svg=useRef<Svg>(null),sequence=useRef(0),current=useRef<Job|undefined>(undefined),capturing=useRef(0);
 useEffect(()=>{
  let unregister:(()=>void)|undefined;
  const change=(state:string)=>{
   unregister?.();unregister=undefined;
   if(state!=='active'){current.current?.reject(new Error('Scenery app backgrounded'));current.current=undefined;setJob(undefined);return;}
   unregister=sceneryExporter.register((request,signal)=>new Promise((resolve,reject)=>{
    const cancel=()=>finish(new Error('Scenery render aborted'));
    const finish=(error?:Error,png?:string)=>{signal.removeEventListener('abort',cancel);error?reject(error):resolve(png!);};
    const next={id:++sequence.current,request,signal,resolve:(png:string)=>finish(undefined,png),reject:(error:Error)=>finish(error)};
    signal.addEventListener('abort',cancel,{once:true});current.current=next;setJob(next);
   }));
  };
  change(AppState.currentState);
  const subscription=AppState.addEventListener('change',change);
  return ()=>{unregister?.();subscription.remove();current.current?.reject(new Error('Scenery renderer unmounted'));current.current=undefined;};
 },[]);
 const capture=(active:Job)=>{
  if(current.current!==active||active.signal.aborted||capturing.current===active.id)return;
  capturing.current=active.id;
  // Image onLoad arrives before its queued native invalidation; let that
  // update commit before capturing the complete bitmap-backed scene.
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(current.current!==active||active.signal.aborted)return;
   try {
    if(!svg.current)throw new Error('Scenery SVG ref unavailable');
    svg.current.toDataURL(png=>{if(current.current===active&&!active.signal.aborted)active.resolve(png);},{width:active.request.width/PixelRatio.get(),height:active.request.height/PixelRatio.get()});
   }catch(error){active.reject(error instanceof Error?error:new Error(String(error)));}
  }));
 };
 const prepared=useMemo(()=>{
  if(!job)return undefined;
  const pending=new Set<number>();
  let laidOut=false,index=0;
  const ready=()=>{if(laidOut&&pending.size===0)capture(job);};
  try{
   const ast=parse(job.request.svg,root=>{
    const visit=(node:XmlAST)=>{
     if(node.tag==='image'){
      const id=index++;pending.add(id);
      // The SVG parser's scalar prop type excludes native event callbacks.
      Object.assign(node.props,{onLoad:()=>{pending.delete(id);ready();}});
     }
     for(const child of node.children)if(typeof child!=='string')visit(child);
    };
    visit(root);return root;
   });
   return {status:'ready' as const,ast,onLayout:()=>{laidOut=true;ready();}};
  }catch(error){return {status:'error' as const,error:error instanceof Error?error:new Error(String(error))};}
 },[job]);
 useEffect(()=>{if(prepared?.status==='error')job?.reject(prepared.error);},[prepared,job]);
 const width=(job?.request.width??840)/PixelRatio.get(),height=(job?.request.height??756)/PixelRatio.get();
 const override={ref:svg,width,height} as SvgProps;
 return <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.hidden}>
  {job&&prepared?.status==='ready'?<View key={job.id} style={{width,height}} onLayout={prepared.onLayout}><SvgAst ast={prepared.ast} override={override}/></View>:null}
 </View>;
}
const styles=StyleSheet.create({hidden:{position:'absolute',left:-10000,top:0,width:400,height:360}});
