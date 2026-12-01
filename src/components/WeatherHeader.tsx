import {Pressable,StyleSheet,Text,View} from 'react-native';
import {WeatherIcon} from './ui/WeatherIcon';
import {weatherType,type WeatherTheme} from './ui/weatherTheme';
export function WeatherHeader({location,preview,refreshing,onRefresh,theme}:{location:string;preview?:boolean;refreshing?:boolean;onRefresh:()=>void;theme:WeatherTheme}){
 return <View style={styles.header}><Pressable accessibilityRole="button" accessibilityLabel={`Refresh weather for ${location}`} onPress={onRefresh} style={({pressed})=>[styles.locationButton,{opacity:pressed?.6:1}]}>
  <WeatherIcon name="location" color={theme.ink} size={18}/><View style={styles.locationWrap}><Text numberOfLines={1} maxFontSizeMultiplier={1.25} style={[styles.location,{color:theme.ink}]}>{location}</Text><Text maxFontSizeMultiplier={1.25} style={[styles.eyebrow,{color:theme.muted}]}>{preview?'GUB IS HERE · PREVIEW':refreshing?'CHECKING THE SKY…':'GUB IS HERE'}</Text></View>
 </Pressable></View>;
}
const styles=StyleSheet.create({header:{height:53,flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12,zIndex:3},locationButton:{flex:1,minHeight:44,flexDirection:'row',alignItems:'flex-start',paddingTop:6,gap:6},locationWrap:{flex:1},location:{fontFamily:weatherType.strong,fontSize:18,lineHeight:23,letterSpacing:-.4},eyebrow:{fontFamily:weatherType.mono,fontSize:8,fontWeight:'600',letterSpacing:1.5,marginTop:3}});
