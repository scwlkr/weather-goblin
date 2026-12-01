import {Easing} from 'react-native';
/** Animated.timing's established default, shared with exact authoring seeks. */
export const playbackEasing=Easing.inOut(Easing.ease);
export function loopingTimingProgress(seconds:number,durationMs:number) {
 const cycles=Math.max(0,seconds)*1000/durationMs;
 return playbackEasing(cycles-Math.floor(cycles));
}
export function alternatingTimingProgress(seconds:number,durationMs:number) {
 const cycles=Math.max(0,seconds)*1000/durationMs;
 const progress=playbackEasing(cycles-Math.floor(cycles));
 return Math.floor(cycles)%2?1-progress:progress;
}
