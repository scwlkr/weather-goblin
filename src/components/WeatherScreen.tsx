import {useState} from 'react';
import {Pressable,ScrollView,StyleSheet,Text,useWindowDimensions,View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {StatusBar} from 'expo-status-bar';
import {performanceForDisplay,type PerformanceId} from '../animation/performance';
import {landscapePalette} from '../art/gubLandscape';
import type {ForecastPresentation} from '../lib/forecastPresentation';
import type {GubScene as GubSceneValue} from '../state/layers';
import {Attribution} from './Attribution';
import {GubScene} from './GubScene';
import {GubLandscape} from './GubLandscape';
import {HourlyForecastCard,WeatherMetrics} from './ForecastCards';
import {WeatherHeader} from './WeatherHeader';
import {DailyForecastCard} from './DailyForecastCard';
import {WeatherSheet} from './ui/WeatherSheet';
import {WeatherIconButton,WeatherSurface} from './ui/WeatherSurface';
import {weatherTheme,weatherType} from './ui/weatherTheme';

export interface WeatherScreenModel {
 scene:GubSceneValue;
 performance?:PerformanceId;
 performanceSeconds?:number;
 performanceRenderer?:'rig'|'atlas';
 wash:string|null;
 grade:string|null;
 starOpacity:number;
 location:string;
 temperature?:string;
 high?:string;
 low?:string;
 precipitation?:string;
 forecast?:ForecastPresentation;
 refreshing?:boolean;
 actionLabel?:string;
 accessibilitySummary:string;
}
interface WeatherScreenProps {
 model:WeatherScreenModel;onAction?:()=>void;onRefresh:()=>void;onGubLongPress?:()=>void;previewLabel?:string;
}

export function WeatherScreen({model,onAction,onRefresh,onGubLongPress,previewLabel}:WeatherScreenProps) {
 const {height,width,fontScale}=useWindowDimensions();
 const insets=useSafeAreaInsets();
 const [showActions,setShowActions]=useState(false);
 const theme=weatherTheme(model.scene),palette=landscapePalette(model.scene);
 const largeText=fontScale>1.3;
 const hasWeather=Boolean(model.temperature&&model.forecast);
 const heroHeight=hasWeather?Math.max(370,Math.min(464,height*.45)):Math.max(440,Math.min(490,height*.55));
 const gubHeight=Math.min(width*(hasWeather?.82:.65),360),gubWidth=Math.min(width*1.04,460),gubRight=hasWeather?-90:-55;
 const heroWidth=Math.min(width,500)-30;
 const gagFrame={left:-(heroWidth-gubWidth-gubRight),top:-(heroHeight-gubHeight+3),width:heroWidth,height:heroHeight};
 return <View testID="weather-screen" style={[styles.root,{backgroundColor:palette.mist}]}>
  <StatusBar style={theme.dark?'light':'dark'}/>
  {model.grade?<View pointerEvents="none" style={[StyleSheet.absoluteFill,{backgroundColor:model.grade,opacity:.18}]}/>:null}
   <ScrollView style={styles.safe} showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content,{paddingTop:insets.top+4,paddingBottom:insets.bottom+24}]}>
    <View pointerEvents="none" style={[styles.landscape,{height:width*1.6,backgroundColor:palette.mist}]}><GubLandscape scene={model.scene}/></View>
    <View style={[styles.hero,!largeText&&{height:heroHeight}]}>
     <WeatherHeader location={model.location} preview={Boolean(previewLabel)} refreshing={model.refreshing} onRefresh={onRefresh} theme={theme}/>
     <View pointerEvents="none" style={[styles.current,!hasWeather&&styles.lifecycleCurrent,largeText&&styles.expandedCurrent]}>
      {model.temperature?<View style={styles.temperatureFrame}><Text testID="current-temperature" accessibilityLabel={`Current temperature ${model.temperature}`} allowFontScaling={false} adjustsFontSizeToFit numberOfLines={1} style={[styles.temperature,{color:theme.ink}]}>{model.temperature}</Text></View>:<Text testID="lifecycle-title" maxFontSizeMultiplier={2} style={[styles.lifecycleTitle,{color:theme.ink},largeText&&styles.expandedTitle]}>{model.scene.mode==='loading'?'One moment.':'Oh, the weather.'}</Text>}
      <Text testID="weather-sentence" accessibilityRole="header" maxFontSizeMultiplier={largeText?2:1.3} style={[styles.dialogue,{color:hasWeather?theme.ink:theme.muted,textShadowColor:theme.dark?'rgba(10,24,20,0.85)':'rgba(250,252,240,0.95)'},hasWeather?styles.scribble:styles.lifecycleDialogue,largeText&&styles.expandedDialogue]}>{model.scene.dialogue}</Text>
     </View>
     <View testID="gub-scene" style={[styles.gub,{height:Math.min(width*(hasWeather?.82:.65),360),width:Math.min(width*1.04,460),right:gubRight},largeText&&styles.expandedGub]}>
      <GubScene scene={model.scene} gagFrame={gagFrame} clockSeconds={model.performanceSeconds} performance={performanceForDisplay(model.scene,model.performance)} performanceSeconds={model.performanceSeconds} performanceRenderer={model.performanceRenderer}
       accessibilityLabel={`Gub, ${model.scene.displayLabel}. ${model.scene.dialogue}`} baseArt={model.scene.art.base} compact={height<750} grade={model.grade} horizonColor={model.scene.render.horizon}
       motion={model.scene.motion} onLongPress={onGubLongPress} poseOverlay={model.scene.art.poseOverlay} starOpacity={model.starOpacity} wash={model.wash} scenic preserveAuthoredScenery={Boolean(model.performance)}/>
     </View>
    </View>
    <View style={[styles.cards,largeText&&styles.expandedCards]}>
     {hasWeather&&model.forecast?<><HourlyForecastCard forecast={model.forecast} theme={theme}/><WeatherMetrics metrics={model.forecast.metrics} theme={theme}/><DailyForecastCard rows={model.forecast.daily} observedAt={model.forecast.observedAt} theme={theme}/></>:<WeatherSurface theme={theme} style={styles.lifecycleCard}>
      <Text style={[styles.stateCopy,{color:theme.ink}]}>{model.scene.mode==='loading'?'Gub is checking your local sky.':model.scene.mode==='locationDenied'?'A little direction would help. Allow location to see the weather near you.':model.scene.mode==='offline'?'The sky is still there. The connection isn’t.':model.scene.mode==='weatherError'?'The weather service needs a moment. Give it another try.':'Gub needs a clearer reading before making a prediction.'}</Text>
      {model.actionLabel&&onAction?<Pressable accessibilityRole="button" onPress={onAction} style={({pressed})=>[styles.action,{backgroundColor:theme.ink,opacity:pressed?.65:1}]}><Text style={[styles.actionLabel,{color:theme.ground}]}>{model.actionLabel}</Text></Pressable>:null}
     </WeatherSurface>}
     {previewLabel?<Text style={[styles.preview,{color:theme.muted}]}>PREVIEW · {previewLabel}</Text>:null}
     <WeatherSurface theme={theme} style={styles.attribution}><Attribution color={theme.muted}/></WeatherSurface>
     <View style={styles.footerActions}><WeatherIconButton label="Weather actions" icon="more" onPress={()=>setShowActions(true)} theme={theme} variant="glass"/></View>
    </View>
   </ScrollView>
  <WeatherSheet title="Weather, according to Gub." visible={showActions} onClose={()=>setShowActions(false)} theme={theme}>
   <Text style={[styles.sheetCopy,{color:theme.muted}]}>Local weather. One goblin. No unnecessary fuss.</Text><Pressable accessibilityRole="button" onPress={()=>{setShowActions(false);onRefresh();}} style={({pressed})=>[styles.action,{backgroundColor:theme.ink,opacity:pressed?.65:1}]}><Text style={[styles.actionLabel,{color:theme.ground}]}>Refresh weather</Text></Pressable><Attribution color={theme.muted}/>
  </WeatherSheet>
 </View>;
}
// The 130pt native text line preserves Avenir ink; its 110pt slot keeps the dialogue baseline stable.
// Gub's line sits straight on the scene: a soft halo keeps it legible without a box (#78).
const styles=StyleSheet.create({
 expandedCurrent:{position:'relative',left:0,top:0,width:'100%',paddingHorizontal:7,marginTop:16},
 expandedTitle:{fontSize:30,lineHeight:36,letterSpacing:-.5,marginTop:0},
 expandedDialogue:{maxWidth:'100%',marginTop:12},
 expandedGub:{position:'relative',alignSelf:'flex-end',marginTop:20,right:0,bottom:0},
 expandedCards:{gap:16},footerActions:{alignItems:'center',marginTop:3},
scribble:{fontFamily:weatherType.heavy,fontSize:20,lineHeight:22,letterSpacing:-.3,maxWidth:150,marginTop:6,transform:[{rotate:'-5deg'}]},attribution:{padding:9},root:{flex:1},safe:{flex:1},landscape:{position:'absolute',top:0,left:0,right:0},content:{paddingHorizontal:15,paddingTop:4,paddingBottom:28,alignSelf:'center',width:'100%',maxWidth:500},hero:{position:'relative'},current:{position:'absolute',left:7,top:59,zIndex:2,width:'68%'},temperatureFrame:{height:110,overflow:'visible'},temperature:{position:'absolute',top:-14,left:0,right:0,height:130,fontFamily:weatherType.heavy,fontSize:106,lineHeight:130,letterSpacing:-8},dialogue:{fontFamily:weatherType.body,fontSize:21,lineHeight:25,letterSpacing:-.5,maxWidth:162,textShadowRadius:8,textShadowOffset:{width:0,height:0}},lifecycleCurrent:{width:'95%'},lifecycleTitle:{fontFamily:weatherType.heavy,fontSize:42,lineHeight:47,letterSpacing:-1.5,marginTop:17},lifecycleDialogue:{marginTop:10,fontSize:21,lineHeight:24,maxWidth:250},gub:{position:'absolute',bottom:-3,right:-90,zIndex:1},cards:{gap:9},preview:{fontFamily:weatherType.mono,fontSize:8,textAlign:'center',letterSpacing:.6,marginTop:3},lifecycleCard:{padding:20,gap:16},stateCopy:{fontFamily:weatherType.body,fontSize:16,lineHeight:24},action:{minHeight:48,borderRadius:24,paddingHorizontal:22,alignItems:'center',justifyContent:'center'},actionLabel:{fontFamily:weatherType.strong,fontSize:15},sheetCopy:{fontFamily:weatherType.body,fontSize:16,lineHeight:24}});
