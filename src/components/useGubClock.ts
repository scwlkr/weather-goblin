import {useEffect,useRef,useState} from 'react';
import {AccessibilityInfo,AppState} from 'react-native';

/** One elapsed clock suspends in background; explicit Studio time never drifts. */
export function useGubClock(identity:string,seekSeconds:number|undefined,duration?:number) {
 const [seconds,setSeconds]=useState(0),[reduceMotion,setReduceMotion]=useState(true);
 const [active,setActive]=useState(AppState.currentState==='active'),[replay,setReplay]=useState(0);
 const timeline=useRef({identity,replay,seekSeconds,elapsed:0});
 useEffect(()=>{
  let mounted=true;
  void AccessibilityInfo.isReduceMotionEnabled().then(value=>{if(mounted)setReduceMotion(value);});
  const motion=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduceMotion);
  const app=AppState.addEventListener('change',state=>setActive(state==='active'));
  return()=>{mounted=false;motion.remove();app.remove();};
 },[]);
 useEffect(()=>{
  const old=timeline.current;
  if(old.identity!==identity||old.replay!==replay||old.seekSeconds!==seekSeconds){
   timeline.current={identity,replay,seekSeconds,elapsed:0};
   // Seeks are derived directly below; mirroring every shared clock tick into
   // component state would render authored performances twice per frame.
   if(seekSeconds===undefined)setSeconds(0);
  }
  if(seekSeconds!==undefined||reduceMotion||!active)return;
  const current=timeline.current,started=global.performance.now(),offset=current.elapsed;
  if(duration!==undefined&&offset>=duration)return;
  let request=0;
  const tick=()=>{
   const next=offset+(global.performance.now()-started)/1000;
   setSeconds(duration===undefined?next:Math.min(duration,next));
   if(duration===undefined||next<duration)request=requestAnimationFrame(tick);
  };
  request=requestAnimationFrame(tick);
  return()=>{
   current.elapsed=offset+(global.performance.now()-started)/1000;
   if(duration!==undefined)current.elapsed=Math.min(duration,current.elapsed);
   cancelAnimationFrame(request);
  };
 },[identity,replay,seekSeconds,reduceMotion,active,duration]);
 const changed=timeline.current.identity!==identity||timeline.current.replay!==replay||timeline.current.seekSeconds!==seekSeconds;
 return {seconds:reduceMotion?2.5:seekSeconds??(changed?0:seconds),reduceMotion,replay:()=>setReplay(value=>value+1)};
}
