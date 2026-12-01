import { useEffect, useRef, useMemo } from 'react';
import { Animated, Image, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import {loopingTimingProgress,playbackEasing} from './playbackTiming';

import {
  FX_CONFIG,
  fxTravel,
  reduceMotionFrame,
  RIG_CANVAS_SIZE,
  SNOW_SWAY_LUT,
  flashingFxOpacity,
  type FxPartId,
} from '../art/weatherFxTiming';

/**
 * Renders a single weather effect layer with studio-matching animation.
 *
 * Scrolling effects (rain, snow, fog) use the twin-copy technique: the art renders
 * twice, with the second copy parked one `travel` behind. When the main completes
 * its loop the twin is already in position, creating a seamless cycle.
 *
 * Flashing effects (lightning) animate opacity through the documented pattern,
 * using step interpolation to avoid fading between states.
 *
 * All effects scale proportionally with the figure (min(w,h)/1024, like
 * resizeMode="contain") and use canvas-unit measurements scaled to that ratio,
 * so they stay registered to the figure at any screen size.
 */

interface WeatherEffectLayerProps {
  clockSeconds?: number;
  partId: FxPartId;
  source: ImageSourcePropType;
  reduceMotion: boolean;
  /** Container size for scaling (from onLayout) */
  containerSize: { width: number; height: number } | null;
}

export function WeatherEffectLayer({
  partId,
  source,
  reduceMotion,
  containerSize,
  clockSeconds,
}: WeatherEffectLayerProps) {
  const scrollProgress = useRef(new Animated.Value(0)).current;
  const swayProgress = useRef(new Animated.Value(0)).current;
  const flashProgress = useRef(new Animated.Value(0)).current;

  const config = FX_CONFIG[partId];
  const isScrolling = 'axis' in config;
  const isFlashing = 'flash' in config;
  const isStatic = 'static' in config;

  // Scroll animation (rain, fog, snowfall)
  useEffect(() => {
    scrollProgress.stopAnimation();
    scrollProgress.setValue(0);
    if(clockSeconds!==undefined){if(isScrolling)scrollProgress.setValue(loopingTimingProgress(clockSeconds,config.periodMs));return;}
    if (reduceMotion || !isScrolling) return;

    const animation = Animated.loop(
      Animated.timing(scrollProgress, {
        toValue: 1,
        duration: config.periodMs,
        easing:playbackEasing,
        useNativeDriver: true,
      })
    );
    animation.start();
    return () => animation.stop();
  }, [partId, config, isScrolling, reduceMotion, scrollProgress,clockSeconds]);

  // Sway animation (snowfall only, independent 2.8s loop)
  useEffect(() => {
    swayProgress.stopAnimation();
    swayProgress.setValue(0);
    if(clockSeconds!==undefined){if(isScrolling&&'swayPeriodMs' in config&&config.swayPeriodMs)swayProgress.setValue(loopingTimingProgress(clockSeconds,config.swayPeriodMs));return;}
    if (reduceMotion || !isScrolling || !('sway' in config) || !config.sway) return;

    const animation = Animated.loop(
      Animated.timing(swayProgress, {
        toValue: 1,
        duration: config.swayPeriodMs!,
        easing:playbackEasing,
        useNativeDriver: true,
      })
    );
    animation.start();
    return () => animation.stop();
  }, [partId, config, isScrolling, reduceMotion, swayProgress,clockSeconds]);

  // Flash animation (lightning)
  useEffect(() => {
    flashProgress.stopAnimation();
    flashProgress.setValue(0);
    if(clockSeconds!==undefined){if(isFlashing){const cycle=config.flash.reduce((sum,d)=>sum+d,0)+config.darkForMs;flashProgress.setValue(loopingTimingProgress(clockSeconds,cycle));}return;}
    if (reduceMotion || !isFlashing) return;

    const cycleDuration = config.flash.reduce((sum, d) => sum + d, 0) + config.darkForMs;
    const animation = Animated.loop(
      Animated.timing(flashProgress, {
        toValue: 1,
        duration: cycleDuration,
        easing:playbackEasing,
        useNativeDriver: true,
      })
    );
    animation.start();
    return () => animation.stop();
  }, [partId, config, isFlashing, reduceMotion, flashProgress,clockSeconds]);

  // Scale: min(w,h) / 1024, like resizeMode="contain"
  const scale = useMemo(() => {
    if (!containerSize) return null;
    return Math.min(containerSize.width, containerSize.height) / RIG_CANVAS_SIZE.width;
  }, [containerSize]);

  // Offset to center the scaled canvas like resizeMode="contain"
  const offset = useMemo(() => {
    if (!containerSize || scale === null) return { x: 0, y: 0 };
    const s = Math.min(containerSize.width, containerSize.height);
    return {
      x: (containerSize.width - s) / 2,
      y: (containerSize.height - s) / 2,
    };
  }, [containerSize, scale]);

  const mainTransform = useMemo(() => {
    if (!scale) return [];
    if (reduceMotion) {
      const frame = reduceMotionFrame(partId);
      return [
        { translateX: frame.transform.x * scale },
        { translateY: frame.transform.y * scale },
      ];
    }
    if (isStatic) return [];

    if (isScrolling) {
      const travel = fxTravel(config);
      const transforms: Animated.WithAnimatedValue<any>[] = [];

      if (config.axis === 'y') {
        transforms.push({
          translateY: scrollProgress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, travel * scale],
          }),
        });

        if ('sway' in config && config.sway) {
          // Use precomputed sway LUT (29 samples over one 2π period) scaled to screen
          transforms.push({
            translateX: swayProgress.interpolate({
              inputRange: SNOW_SWAY_LUT.map((_, i) => i / 28),
              outputRange: SNOW_SWAY_LUT.map((v) => v * scale),
            }),
          });
        }
      } else {
        transforms.push({
          translateX: scrollProgress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, travel * scale],
          }),
        });
      }
      return transforms;
    }
    return [];
  }, [partId, config, isScrolling, isStatic, reduceMotion, scrollProgress, swayProgress, scale]);

  const mainOpacity = useMemo(() => {
    if (reduceMotion) return reduceMotionFrame(partId).opacity;
    if (!isFlashing) return 1;

    // Use flashingFxOpacity to compute the pattern, then build keyframes for interpolation
    const cycleDuration = config.flash.reduce((sum, d) => sum + d, 0) + config.darkForMs;
    const keyframes: { input: number; output: number }[] = [];

    // Sample at the key time points: start, flash edges, and end
    let t = 0;
    keyframes.push({ input: t / cycleDuration, output: flashingFxOpacity(config, t) });
    t += config.flash[0];
    keyframes.push({ input: t / cycleDuration, output: flashingFxOpacity(config, t - 0.1) });
    keyframes.push({ input: t / cycleDuration, output: flashingFxOpacity(config, t) });
    t += config.flash[1];
    keyframes.push({ input: t / cycleDuration, output: flashingFxOpacity(config, t - 0.1) });
    keyframes.push({ input: t / cycleDuration, output: flashingFxOpacity(config, t) });
    t += config.flash[2];
    keyframes.push({ input: t / cycleDuration, output: flashingFxOpacity(config, t - 0.1) });
    keyframes.push({ input: t / cycleDuration, output: flashingFxOpacity(config, t) });
    t += config.darkForMs;
    keyframes.push({ input: t / cycleDuration, output: flashingFxOpacity(config, t - 0.1) });
    keyframes.push({ input: 1.0, output: flashingFxOpacity(config, 0) });

    return flashProgress.interpolate({
      inputRange: keyframes.map((kf) => kf.input),
      outputRange: keyframes.map((kf) => kf.output),
    });
  }, [partId, isFlashing, reduceMotion, flashProgress, config]);

  const twinTransform = useMemo(() => {
    if (!isScrolling || reduceMotion || isStatic || !scale) return [];
    const travel = fxTravel(config);
    return config.axis === 'y' ? [{ translateY: -travel * scale }] : [{ translateX: -travel * scale }];
  }, [config, isScrolling, isStatic, reduceMotion, scale]);

  // Band clip: wrapper with overflow:'hidden' and exact positioning
  const clipWrapperStyle = useMemo(() => {
    if (!isScrolling || !config.band || !('top' in config.band) || !scale) return null;
    const top = config.band.top * scale;
    const height = (config.band.bottom - config.band.top) * scale;
    return {
      position: 'absolute' as const,
      top: top + offset.y,
      left: offset.x,
      width: RIG_CANVAS_SIZE.width * scale,
      height,
      overflow: 'hidden' as const,
    };
  }, [config, isScrolling, scale, offset]);

  if (isStatic || !scale) return null;

  const canvasSize = RIG_CANVAS_SIZE.width * scale;
  const content = (
    <>
      <Image source={source} style={styles.fxImage} resizeMode="contain" />
      {isScrolling && !reduceMotion && (
        <Animated.View style={[styles.twin, { transform: twinTransform }]}>
          <Image source={source} style={styles.fxImage} resizeMode="contain" />
        </Animated.View>
      )}
    </>
  );

  // If we need band clipping, wrap in a positioned View with overflow:hidden
  if (clipWrapperStyle) {
    let bandTop = 0;
    if (isScrolling && 'band' in config && 'top' in config.band) {
      bandTop = config.band.top;
    }
    return (
      <View style={clipWrapperStyle}>
        <Animated.View
          testID={`gub-${partId}`}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          pointerEvents="none"
          style={[
            styles.fxContainer,
            {
              width: canvasSize,
              height: canvasSize,
              top: -(bandTop * scale),
              opacity: mainOpacity,
              transform: mainTransform,
            },
          ]}
        >
          {content}
        </Animated.View>
      </View>
    );
  }

  return (
    <Animated.View
      testID={`gub-${partId}`}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={[
        styles.fxContainer,
        {
          width: canvasSize,
          height: canvasSize,
          top: offset.y,
          left: offset.x,
          opacity: mainOpacity,
          transform: mainTransform,
        },
      ]}
    >
      {content}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fxContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  fxImage: {
    width: '100%',
    height: '100%',
  },
  twin: {
    ...StyleSheet.absoluteFill,
  },
});
