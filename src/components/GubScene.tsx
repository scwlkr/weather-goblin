import {useContext,useMemo,useState} from 'react';
import {Pressable,StyleSheet,View} from 'react-native';
import type {GubScene as Scene,SceneMotion} from '../state/layers';
import {programForScene,sampleProceduralFrame} from '../animation/proceduralProgram';
import type {PerformanceId} from '../animation/performance';
import type {PrimitiveNode} from '../animation/procedural/types';
import {translate,scale} from '../animation/procedural/transforms';
import {GubPerformance} from './GubPerformance';
import {ProceduralSvg} from './ProceduralSvg';
import {PlaybackClock} from './PlaybackClock';
import {useGubClock} from './useGubClock';

interface GubSceneProps {
 scene:Scene;gagFrame?:{left:number;top:number;width:number;height:number};
 performance?:PerformanceId|null;performanceSeconds?:number;performanceRenderer?:'rig'|'atlas';clockSeconds?:number;
 motion:SceneMotion;horizonColor:string;baseArt:string;poseOverlay:readonly string[];
 starOpacity:number;wash:string|null;grade:string|null;compact:boolean;accessibilityLabel:string;
 onLongPress?:()=>void;scenic?:boolean;preserveAuthoredScenery?:boolean;
}
let nextInstance=0;
/** One source-owned acting frame: distant gags, world FX, actor, foreground FX. */
export function GubScene({scene,gagFrame,performance,performanceSeconds,performanceRenderer,clockSeconds:explicitClock,
 horizonColor,starOpacity,wash,grade,compact,accessibilityLabel,onLongPress,scenic=false,preserveAuthoredScenery=false}:GubSceneProps) {
 const inheritedClock=useContext(PlaybackClock);
 const seek=performanceSeconds??explicitClock??inheritedClock;
 // Variety picks (place, critters, wardrobe) are part of the picture; the moon's
 // continuous phase is not, so it cannot churn the program between renders.
 const variety=scene.variety?{seed:scene.variety.seed,slow:scene.variety.slow,season:scene.variety.season,holiday:scene.variety.holiday,pin:scene.variety.pin}:null;
 const identity=JSON.stringify([scene.mode,scene.layers,scene.art,performance,variety]);
 const clock=useGubClock(identity,seek);
 const [instance]=useState(()=>`native-gub-${++nextInstance}`);
 const [viewport,setViewport]=useState({width:402,height:330});
 const program=useMemo(()=>programForScene(scene),[identity]);
 const frame=useMemo(()=>sampleProceduralFrame(program,clock.seconds,instance,{width:Math.max(1,gagFrame?.width??viewport.width),height:Math.max(1,gagFrame?.height??viewport.height)}),[program,clock.seconds,instance,viewport,gagFrame]);
 const fit=performance?1:scene.art.base==='storm'||['gale','extreme'].includes(scene.layers?.wind??'')?.84:.95;
 const stageNodes=useMemo(()=>{
  const fitted=(children:readonly PrimitiveNode[]):PrimitiveNode=>({tag:'g',props:{},children:[...children],transform:[translate((1-fit)*512,(1-fit)*512),scale(fit)]});
  return [fitted(frame.worldBack),...frame.viewportAir,fitted(frame.actor),fitted(frame.worldFront)];
 },[frame,fit]);
 const layers=(nodes:typeof frame.actor,front=false)=><View pointerEvents="none" style={[styles.layer,front&&styles.front]}><ProceduralSvg nodes={nodes} testID={front?'gub-procedural-front':'gub-procedural-back'}/></View>;
 return <View onLayout={event=>{const {width,height}=event.nativeEvent.layout;if(width>0&&height>0)setViewport({width,height});}} style={[styles.stage,compact&&styles.compact,scenic&&styles.scenic,!scenic&&wash?{backgroundColor:wash}:null]}>
  {!scenic?<View style={[styles.horizon,{backgroundColor:horizonColor}]}/>:null}
  <View pointerEvents="none" style={[styles.layer,gagFrame&&{left:gagFrame.left,top:gagFrame.top,width:gagFrame.width,height:gagFrame.height,right:undefined,bottom:undefined}]}><ProceduralSvg nodes={frame.backgroundGags} stretch/></View>
  {performance?<>
   {layers(frame.worldBack)}{layers(frame.viewportAir)}
   <View pointerEvents="box-none" style={styles.figure}>
    <GubPerformance id={performance} seekSeconds={Math.min(8,clock.seconds)} renderer={performanceRenderer} includeScenery={!scenic||preserveAuthoredScenery} accessibilityLabel={accessibilityLabel} onLongPress={onLongPress} onReplay={clock.replay}/>
    {layers(frame.worldFront,true)}
   </View>
  </>:<Pressable accessibilityLabel={accessibilityLabel} accessibilityRole="imagebutton" accessibilityHint="Double tap to replay Gub's acting" onPress={clock.replay} onLongPress={onLongPress} delayLongPress={700} style={styles.layer}><ProceduralSvg nodes={stageNodes} testID="gub-procedural-frame"/></Pressable>}
  {!scenic&&grade?<View pointerEvents="none" style={[styles.layer,{backgroundColor:grade,opacity:.18}]}/>:null}
 </View>;
}
const styles=StyleSheet.create({stage:{width:'100%',height:'100%',alignItems:'center',justifyContent:'center',overflow:'visible'},compact:{minHeight:0},scenic:{backgroundColor:'transparent'},layer:{...StyleSheet.absoluteFill},front:{zIndex:2},figure:{width:'100%',height:'100%',alignItems:'center',justifyContent:'center'},horizon:{position:'absolute',left:0,right:0,bottom:0,height:'22%',borderRadius:999}});
