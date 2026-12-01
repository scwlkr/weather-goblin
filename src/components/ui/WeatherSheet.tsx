import type {PropsWithChildren} from 'react';
import {Modal,Pressable,StyleSheet,Text,View,ScrollView} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {WeatherIconButton} from './WeatherSurface';
import {weatherType,type WeatherTheme} from './weatherTheme';
export function WeatherSheet({title,visible,onClose,theme,children}:{title:string;visible:boolean;onClose:()=>void;theme:WeatherTheme}&PropsWithChildren){
 const insets=useSafeAreaInsets();
 return <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} presentationStyle="overFullScreen">
  <View style={styles.overlay}><Pressable accessibilityLabel="Dismiss details" accessibilityRole="button" onPress={onClose} style={StyleSheet.absoluteFill}/>
   <View accessibilityViewIsModal style={[styles.sheet,{backgroundColor:theme.ground,paddingBottom:Math.max(insets.bottom,22)}]}>
    <View style={styles.grabber}/><View style={styles.header}><Text accessibilityRole="header" maxFontSizeMultiplier={1.4} style={[styles.title,{color:theme.ink}]}>{title}</Text><WeatherIconButton label="Close details" icon="close" onPress={onClose} theme={theme}/></View><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>{children}</ScrollView>
   </View>
  </View>
 </Modal>;
}
const styles=StyleSheet.create({overlay:{flex:1,justifyContent:'flex-end',backgroundColor:'rgba(20,35,25,0.3)'},body:{gap:18},sheet:{maxHeight:'85%',borderTopLeftRadius:32,borderTopRightRadius:32,padding:24,gap:18},grabber:{height:5,width:34,borderRadius:3,backgroundColor:'#879783',alignSelf:'center'},header:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},title:{fontFamily:weatherType.heavy,fontSize:25,flex:1,flexShrink:1,marginRight:12}});
