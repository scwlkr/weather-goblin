import {StyleSheet,Text,useWindowDimensions,View} from 'react-native';
import Svg,{Defs,LinearGradient,Rect,Stop} from 'react-native-svg';
import type {DailyForecastRow} from '../lib/dailyForecastPresentation';
import {WeatherIcon,iconForWeather} from './ui/WeatherIcon';
import {WeatherSurface} from './ui/WeatherSurface';
import {weatherType,type WeatherTheme} from './ui/weatherTheme';

function TemperatureRangeBar({row,theme}:{row:DailyForecastRow;theme:WeatherTheme}) {
 return <View style={styles.range} importantForAccessibility="no-hide-descendants">
  <Svg width="100%" height={14} viewBox="0 0 100 14" preserveAspectRatio="none">
   <Defs><LinearGradient id={`range-${row.localDate}`} x1="0" x2="100" y1="0" y2="0" gradientUnits="userSpaceOnUse"><Stop offset="0" stopColor="#94B9A3"/><Stop offset={0.5} stopColor="#BBC77C"/><Stop offset="1" stopColor="#E7B257"/></LinearGradient></Defs>
   <Rect x={0} y={3.5} width={100} height={7} rx={3.5} fill={theme.icon}/>
   <Rect x={row.rangeStart*100} y={3.5} width={Math.max(1,(row.rangeEnd-row.rangeStart)*100)} height={7} rx={3.5} fill={`url(#range-${row.localDate})`}/>
  </Svg>
  {row.currentPosition!==undefined?<View style={[styles.currentDot,{left:`${row.currentPosition*100}%`,backgroundColor:theme.ink,borderColor:theme.surface}]}/>:null}
 </View>;
}

function DailyRow({row,theme,largeText,fontScale,last}:{row:DailyForecastRow;theme:WeatherTheme;largeText:boolean;fontScale:number;last:boolean}) {
 const values=<View style={[styles.values,largeText&&styles.expandedValues]}>
  <Text numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={2} style={[styles.temperature,{width:Math.ceil(38*Math.max(1,fontScale)),color:theme.muted}]}>{row.low}</Text>
  <TemperatureRangeBar row={row} theme={theme}/>
  <Text numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={2} style={[styles.temperature,styles.high,{width:Math.ceil(38*Math.max(1,fontScale)),color:theme.ink}]}>{row.high}</Text>
 </View>;
 const condition=<View style={[styles.condition,largeText&&styles.expandedCondition]}>
  {row.code===undefined?<Text style={[styles.unknown,{color:theme.muted}]}>—</Text>:<WeatherIcon name={iconForWeather(row.code)} size={27} color={theme.muted} weather/>}
  {row.precipitation?<Text maxFontSizeMultiplier={1.5} style={[styles.probability,{color:theme.muted}]}>{row.precipitation}</Text>:null}
 </View>;
 return <View accessible accessibilityRole="text" accessibilityLabel={`${row.label}, ${row.fullDate}. ${row.condition}. Low ${row.low}, high ${row.high}.${row.precipitation?` Precipitation chance ${row.precipitation}.`:''}${row.currentTemperature?` Current temperature ${row.currentTemperature}.`:''}`} style={[styles.row,largeText&&styles.expandedRow,!last&&{borderBottomWidth:1,borderColor:theme.border}]}>
  {largeText?<><View style={styles.rowHeading}><Text style={[styles.day,{color:theme.ink}]}>{row.label}</Text>{condition}</View>{values}</>:<><Text style={[styles.day,styles.dayColumn,{color:theme.ink}]}>{row.label}</Text>{condition}{values}</>}
 </View>;
}

export function DailyForecastCard({rows,theme,observedAt}:{rows:DailyForecastRow[];theme:WeatherTheme;observedAt:string}) {
 const {fontScale}=useWindowDimensions(),largeText=fontScale>1.3;
 return <WeatherSurface theme={theme} style={styles.card}>
  <View style={[styles.heading,largeText&&styles.expandedHeading]}><Text testID="daily-forecast" accessibilityRole="header" style={[styles.eyebrow,{color:theme.muted}]}>10-DAY FORECAST</Text><Text maxFontSizeMultiplier={1.2} style={[styles.updated,{color:theme.muted}]}>Updated {observedAt}</Text></View>
  {rows.length?rows.map((row,index)=><DailyRow key={row.localDate} row={row} theme={theme} largeText={largeText} fontScale={fontScale} last={index===rows.length-1}/>):<Text style={[styles.unavailable,{color:theme.muted}]}>Daily forecast unavailable.</Text>}
  {rows.length>0&&rows.length<10?<Text style={[styles.availability,{color:theme.muted}]}>{rows.length} forecast {rows.length===1?'day':'days'} available.</Text>:null}
 </WeatherSurface>;
}

const styles=StyleSheet.create({
 card:{paddingHorizontal:15},heading:{paddingTop:14,paddingBottom:5,flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8},expandedHeading:{alignItems:'flex-start',flexDirection:'column',gap:4},eyebrow:{fontFamily:weatherType.mono,fontWeight:'600',fontSize:10,letterSpacing:1.1},updated:{fontFamily:weatherType.body,fontSize:9},
 row:{minHeight:57,paddingVertical:11,flexDirection:'row',alignItems:'center',gap:8},day:{fontFamily:weatherType.strong,fontSize:15},dayColumn:{width:49},condition:{width:36,alignItems:'center',justifyContent:'center',gap:1},probability:{fontFamily:weatherType.strong,fontSize:9},unknown:{fontFamily:weatherType.body,fontSize:18},values:{flex:1,flexDirection:'row',alignItems:'center',gap:8},temperature:{fontFamily:weatherType.strong,fontSize:18,letterSpacing:-.3,textAlign:'right'},high:{textAlign:'left'},range:{flex:1,height:14},currentDot:{position:'absolute',top:2,width:10,height:10,borderRadius:5,borderWidth:2,marginLeft:-5},
 expandedRow:{alignItems:'stretch',flexDirection:'column',gap:9,paddingVertical:14},rowHeading:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12},expandedCondition:{width:undefined,flexDirection:'row',gap:8},expandedValues:{flex:0,width:'100%'},unavailable:{fontFamily:weatherType.body,fontSize:14,paddingVertical:22},availability:{fontFamily:weatherType.body,fontSize:11,paddingTop:8,paddingBottom:14},
});
