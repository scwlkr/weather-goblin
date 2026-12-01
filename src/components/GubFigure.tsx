import { useMemo } from 'react';
import {
  Animated,
  Image,
  Pressable,
  StyleSheet,
  View,
  type LayoutChangeEvent,
} from 'react-native';

import { partsFor, resolvePartReference } from '../art/composeParts';
import { assetForPart } from '../art/partAssets';
import { assetForFxPart } from '../art/weatherFxAssets';
import { fxPartsForArtKey } from '../art/weatherFxComposition';
import { sheetForReference } from '../state/artSheets';

/**
 * The posed figure: rigged parts in z-order, plus figure-anchored snowdrift.
 *
 * Pose overlays replace their base parts (e.g. a raised arm replaces the
 * neutral arm). Snowdrift rides inside the motion container so it inherits
 * bob/sway/shiver with the figure.
 */

interface GubFigureProps {
  baseArt: string;
  poseOverlay: readonly string[];
  /** Motion transform from gubSceneMotion (may include Animated interpolations). */
  animatedStyle: object;
  accessibilityLabel: string;
  onLongPress?: () => void;
  onLayout: (event: LayoutChangeEvent) => void;
  containerSize: { width: number; height: number } | null;
  fit?: boolean;
}

export function GubFigure({
  baseArt,
  poseOverlay,
  animatedStyle,
  accessibilityLabel,
  onLongPress,
  onLayout,
  containerSize,
  fit = false,
}: GubFigureProps) {
  // Animated FX parts are handled separately; exclude them from figure composition
  const animatedFxPartIds = useMemo(() => {
    const fxParts = fxPartsForArtKey(baseArt);
    return new Set(fxParts.map((p) => p.partId));
  }, [baseArt]);

  // Compose the figure from individual parts, applying pose overlays
  const figureParts = useMemo(() => {
    const allParts = partsFor(baseArt, poseOverlay);
    // Filter out animated FX parts - they're rendered separately
    return allParts.filter((partRef) => {
      const partId = partRef.split(':')[0];
      return !animatedFxPartIds.has(partId);
    });
  }, [baseArt, poseOverlay, animatedFxPartIds]);

  // Snowdrift renders inside figure container (not in behindParts/frontParts)
  const snowdrift = useMemo(() => {
    return fxPartsForArtKey(baseArt).find((p) => p.partId === 'fx-snowdrift');
  }, [baseArt]);

  const gub = (
    <Animated.View testID="gub-motion" style={[styles.gubMotion, animatedStyle]}>
      <View style={styles.gubParts}>
        {figureParts.map((partRef, index) => {
          const { part, sheet } = resolvePartReference(partRef, baseArt, sheetForReference);
          const source = assetForPart(sheet, part);
          if (!source) {
            return null;
          }
          return (
            <Image
              key={`${part}-${sheet}-${index}`}
              resizeMode="contain"
              source={source}
              style={styles.gubPart}
            />
          );
        })}
      </View>
      {snowdrift && (() => {
        const fxSource = assetForFxPart(snowdrift.partId);
        if (!fxSource || !containerSize) return null;
        return (
          <View
            key={snowdrift.partId}
            pointerEvents="none"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={StyleSheet.absoluteFill}
          >
            <Image source={fxSource} resizeMode="contain" style={styles.gubPart} />
          </View>
        );
      })()}
    </Animated.View>
  );

  if (onLongPress) {
    return (
      <Pressable
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="imagebutton"
        delayLongPress={700}
        onLongPress={onLongPress}
        style={[styles.gubPressable, fit && styles.fitted]}
        onLayout={onLayout}
      >
        {gub}
      </Pressable>
    );
  }

  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="image"
      style={[styles.gubPressable, fit && styles.fitted]}
      onLayout={onLayout}
    >
      {gub}
    </View>
  );
}

const styles = StyleSheet.create({
  fitted: { width: '100%', height: '100%' },
  gubPressable: {
    width: '118%',
    height: '118%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gubMotion: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gubParts: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gubPart: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
});
