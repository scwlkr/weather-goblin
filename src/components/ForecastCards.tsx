import {useState} from 'react';
import {Pressable,ScrollView,StyleSheet,Text,useWindowDimensions,View} from 'react-native';
import type {ForecastPresentation,WeatherMetric} from '../lib/forecastPresentation';
import {WeatherIcon,iconForWeather} from './ui/WeatherIcon';
import {WeatherSurface} from './ui/WeatherSurface';
import {weatherType,type WeatherTheme} from './ui/weatherTheme';

export function HourlyForecastCard({forecast,theme}:{forecast:ForecastPresentation;theme:WeatherTheme}) {
 const {fontScale}=useWindowDimensions();
 const largeText=fontScale>1.3;
 const [expanded,setExpanded]=useState(false);
 const points=expanded?forecast.hourly:forecast.hourly.slice(0,6);
 return <WeatherSurface theme={theme}>
  <Pressable accessibilityRole="button" accessibilityLabel={expanded?'Show next six hours':'Show next twelve hours'} accessibilityState={{expanded}} onPress={()=>setExpanded(!expanded)} style={({pressed})=>[styles.cardHeading,largeText&&styles.stackedHeading,{opacity:pressed?.6:1}]}>
   <Text style={[styles.eyebrow,{color:theme.muted}]}>HOURLY FORECAST</Text><View style={styles.inline}><Text style={[styles.caption,{color:theme.muted}]}>{expanded?'Next 6 Hours':'Next 12 Hours'}</Text><WeatherIcon name="chevron" size={15} color={theme.muted}/></View>
  </Pressable>
  <ScrollView testID="hourly-forecast" horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hourRow}>
   {points.map((point,index)=><View key={point.id} accessible accessibilityRole="text" accessibilityLabel={`${point.time}, temperature ${point.temperature}`} style={[styles.hour,{minWidth:Math.ceil(54*Math.max(1,fontScale))},index>0&&{borderLeftWidth:1,borderColor:theme.border}]}>
    <Text maxFontSizeMultiplier={1.2} style={[styles.hourTime,{color:theme.muted}]}>{point.time}</Text><WeatherIcon name={iconForWeather(point.code)} size={30} weather color={theme.muted}/><Text style={[styles.hourValue,{color:theme.ink}]}>{point.temperature}</Text>
   </View>)}
  </ScrollView>
 </WeatherSurface>;
}

export function WeatherMetrics({metrics,theme}:{metrics:WeatherMetric[];theme:WeatherTheme}) {
 const {fontScale}=useWindowDimensions();
 const largeText=fontScale>1.3;
 return <View style={styles.grid}>{metrics.map(metric=><View key={metric.kind} style={[styles.metricWrap,largeText&&styles.fullWidthMetric]}><WeatherSurface theme={theme}>
  <View accessible accessibilityRole="text" accessibilityLabel={`${metric.label}, ${metric.value}${metric.suffix?` ${metric.suffix}`:''}`} style={styles.metric}>
   <View style={[styles.metricIcon,{backgroundColor:theme.icon}]}><WeatherIcon name={metric.kind} color={theme.ink} size={22}/></View>
   <View style={styles.metricText}><Text style={[styles.metricLabel,{color:theme.muted}]}>{metric.label}</Text><View style={styles.metricValueRow}><Text maxFontSizeMultiplier={largeText?undefined:1.1} numberOfLines={1} adjustsFontSizeToFit style={[styles.metricValue,{color:theme.ink}]}>{metric.value}</Text>{metric.suffix?<Text maxFontSizeMultiplier={largeText?undefined:1.1} style={[styles.metricSuffix,{color:theme.muted}]}>{metric.suffix}</Text>:null}</View></View>
  </View>
 </WeatherSurface></View>)}</View>;
}

const styles=StyleSheet.create({
 stackedHeading:{flexDirection:'column',alignItems:'flex-start',gap:6,paddingBottom:9},fullWidthMetric:{width:'100%'},cardHeading:{minHeight:44,paddingHorizontal:15,paddingTop:9,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},eyebrow:{fontFamily:weatherType.mono,fontWeight:'600',fontSize:10,letterSpacing:1.1},inline:{flexDirection:'row',alignItems:'center',gap:3},caption:{fontFamily:weatherType.body,fontSize:11},hourRow:{paddingHorizontal:8,paddingTop:4,paddingBottom:11,flexGrow:1},hour:{minWidth:54,flex:1,alignItems:'center',gap:5},hourTime:{fontFamily:weatherType.body,fontSize:11},hourValue:{fontFamily:weatherType.strong,fontSize:18},grid:{flexDirection:'row',flexWrap:'wrap',gap:9},metricWrap:{width:'48.7%',flexGrow:1},metric:{minHeight:57,paddingVertical:9,paddingHorizontal:10,flexDirection:'row',alignItems:'center',gap:9},metricIcon:{width:35,height:35,borderRadius:20,alignItems:'center',justifyContent:'center'},metricText:{flex:1},metricLabel:{fontFamily:weatherType.body,fontSize:11},metricValueRow:{flexDirection:'row',alignItems:'baseline',gap:4},metricValue:{flexShrink:1,fontFamily:weatherType.strong,fontSize:18,lineHeight:22,letterSpacing:-.5},metricSuffix:{fontFamily:weatherType.body,fontSize:12}
});
