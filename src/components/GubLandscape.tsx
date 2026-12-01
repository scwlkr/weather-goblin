import { useId, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { buildLandscapeSvg } from '../art/gubLandscape';
import type { GubScene } from '../state/layers';

/** Native vector scenery. The existing rig, weather effects and stars sit above it. */
export function GubLandscape({ scene, framing = 'portrait' }: { scene: GubScene; framing?: 'portrait' | 'poster' }) {
  const instance = 'gub-landscape-' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const xml = useMemo(() => buildLandscapeSvg(scene, framing, instance), [scene, framing, instance]);
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.landscape}>
      <SvgXml xml={xml} width="100%" height="100%" />
    </View>
  );
}

const styles = StyleSheet.create({
  landscape: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
});
