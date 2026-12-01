import {Mask,type MaskProps} from 'react-native-svg';

/** Browsers retain the authored luminance mask; alpha lowering is native-only. */
export function NativeGestureMask(props:MaskProps){return <Mask {...props}/>;}
