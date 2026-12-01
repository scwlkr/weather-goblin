import {useState} from 'react';
import {Image, Pressable, StyleSheet, View} from 'react-native';
import {PERFORMANCE_POSTERS} from '../animation/assets.generated';
import {PERFORMANCE_CONTENT, performanceFrame, performancePosterKey, type PerformanceId} from '../animation/performance';
import {GubNativeRig} from './GubNativeRig';
import {useGubClock} from './useGubClock';

/** Studio-authored geometry interpolates between samples on each display callback. */
export function GubPerformance({id, accessibilityLabel, onLongPress, seekSeconds,renderer='rig',includeScenery=true,onReplay}: {
  includeScenery?: boolean;
  onReplay?:()=>void;
  seekSeconds?: number;
  renderer?: 'rig'|'atlas';
  id: PerformanceId; accessibilityLabel: string; onLongPress?: () => void;
}) {
  const [size,setSize]=useState(0);
  const {fps,duration,columns}=PERFORMANCE_CONTENT.export;
  const rows=Math.ceil(fps*duration/columns);
  const atlas:number|undefined=__DEV__&&renderer==='atlas'?require('../animation/atlasComparison.generated').PERFORMANCE_ATLASES[id]:undefined;
  const raster=atlas!==undefined;
  // The app's new meadow replaces only the established decorative pond ground.
  // Custom scenery and explicit studio auditions keep their authored content.
  const preserveScenery=includeScenery||PERFORMANCE_CONTENT.performances[id].scenery!=='pondEdge';
  const {seconds,reduceMotion,replay}=useGubClock(`${id}/${raster}`,seekSeconds,duration);
  const frame=performanceFrame(seconds);
  return <Pressable accessibilityLabel={accessibilityLabel} accessibilityRole="imagebutton"
    accessibilityHint="Double tap to replay Gub's greeting" onPress={()=>{replay();onReplay?.();}}
    onLongPress={onLongPress} delayLongPress={700}
    onLayout={e=>setSize(Math.min(e.nativeEvent.layout.width,e.nativeEvent.layout.height))}
    style={styles.stage}>
    <View pointerEvents="none" style={{width:size,height:size,overflow:'hidden'}}>
      {reduceMotion&&preserveScenery?<Image source={PERFORMANCE_POSTERS[performancePosterKey(id)]} style={{width:size,height:size}} />:
        atlas?<Image source={atlas} resizeMode="stretch" fadeDuration={0}
          style={{position:'absolute',width:size*columns,height:size*rows,left:-(frame%columns)*size,top:-Math.floor(frame/columns)*size}} />:
        <GubNativeRig id={id} seconds={seconds} size={size} includeScenery={preserveScenery}/>}
    </View>
  </Pressable>;
}
const styles=StyleSheet.create({stage:{width:'100%',height:'100%',alignItems:'center',justifyContent:'center'}});
