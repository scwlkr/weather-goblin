import type {PropsWithChildren} from 'react';
import {Pressable,StyleSheet,View,type StyleProp,type ViewStyle} from 'react-native';
import type {WeatherTheme} from './weatherTheme';
import {WeatherIcon,type WeatherIconName} from './WeatherIcon';
export function WeatherSurface({children,theme,style}:{theme:WeatherTheme;style?:StyleProp<ViewStyle>}&PropsWithChildren){
 return <View style={[styles.surface,{backgroundColor:theme.surface,borderColor:theme.border},style]}>{children}</View>;
}
export function WeatherIconButton({label,icon,onPress,theme,variant='surface'}:{label:string;icon:WeatherIconName;onPress:()=>void;theme:WeatherTheme;variant?:'surface'|'glass'}){
 const glass=variant==='glass';
 return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({pressed})=>[styles.icon,glass&&styles.glass,{backgroundColor:glass?theme.glassSurface:theme.surface,borderColor:glass?theme.glassBorder:undefined,opacity:pressed?(glass ? .82 : .6):1}]}><WeatherIcon name={icon} color={theme.ink} size={glass?20:24}/></Pressable>;
}
const styles=StyleSheet.create({surface:{borderRadius:24,borderWidth:1,overflow:'hidden'},icon:{width:44,height:44,borderRadius:24,alignItems:'center',justifyContent:'center'},glass:{borderWidth:1,shadowColor:'#20382A',shadowOffset:{width:0,height:2},shadowOpacity:.05,shadowRadius:6}});
