import {G,type GProps} from 'react-native-svg';

/** Browser SVG groups retain the original authoring coordinate space. */
export function NativeGestureGroup(props:GProps){return <G {...props}/>;}
