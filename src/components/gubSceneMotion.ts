import { Animated } from 'react-native';

import type { SceneMotion } from '../state/layers';

/**
 * Figure motion transforms for the composed scene.
 *
 * Wind owns sway/shiver; bob is the character's idle breathing. Reduce Motion
 * callers suppress wind and shiver but leave bob alone.
 */

export function effectiveMotionVariant(
  variant: SceneMotion['variant'],
  reduceMotion: boolean
): SceneMotion['variant'] {
  // Reduce motion suppresses wind and shiver. Bob is left alone: it is the
  // character's idle breathing rather than a weather reaction.
  if (reduceMotion && (variant === 'sway' || variant === 'shiver')) {
    return 'still';
  }
  return variant;
}

export function motionStyle(variant: SceneMotion['variant'], progress: Animated.Value) {
  if (variant === 'sway') {
    return {
      transform: [
        { translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [-4, 7] }) },
        { rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ['-1deg', '2deg'] }) },
      ],
    };
  }
  if (variant === 'shiver') {
    return {
      transform: [{ translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [-2, 2] }) }],
    };
  }
  if (variant === 'bob') {
    return {
      transform: [
        { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [2, -4] }) },
        { rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-0.5deg'] }) },
      ],
    };
  }
  return { transform: [{ translateY: 0 }] };
}
