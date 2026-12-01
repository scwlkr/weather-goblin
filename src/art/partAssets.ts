import type { ImageSourcePropType } from 'react-native';

/**
 * Part assets from the rigged sheets.
 *
 * Each entry is `<state>/<part>`. Metro requires `require()` to be static, so
 * every possible part PNG is enumerated here. The generator ensures these files
 * exist, so a missing PNG is a build failure rather than a runtime gap.
 */
const PART_ASSETS: Record<string, ImageSourcePropType> = {
  // neutral sheet
  'neutral/ear-right': require('../../assets/gub/sheet/neutral/parts/ear-right.png'),
  'neutral/ear-left': require('../../assets/gub/sheet/neutral/parts/ear-left.png'),
  'neutral/arm-right': require('../../assets/gub/sheet/neutral/parts/arm-right.png'),
  'neutral/leg-right': require('../../assets/gub/sheet/neutral/parts/leg-right.png'),
  'neutral/foot-right': require('../../assets/gub/sheet/neutral/parts/foot-right.png'),
  'neutral/leg-left': require('../../assets/gub/sheet/neutral/parts/leg-left.png'),
  'neutral/foot-left': require('../../assets/gub/sheet/neutral/parts/foot-left.png'),
  'neutral/torso': require('../../assets/gub/sheet/neutral/parts/torso.png'),
  'neutral/tunic': require('../../assets/gub/sheet/neutral/parts/tunic.png'),
  'neutral/arm-left': require('../../assets/gub/sheet/neutral/parts/arm-left.png'),
  'neutral/head': require('../../assets/gub/sheet/neutral/parts/head.png'),
  'neutral/eye-right': require('../../assets/gub/sheet/neutral/parts/eye-right.png'),
  'neutral/brow-right': require('../../assets/gub/sheet/neutral/parts/brow-right.png'),
  'neutral/eye-left': require('../../assets/gub/sheet/neutral/parts/eye-left.png'),
  'neutral/brow-left': require('../../assets/gub/sheet/neutral/parts/brow-left.png'),
  'neutral/nose': require('../../assets/gub/sheet/neutral/parts/nose.png'),
  'neutral/freckles': require('../../assets/gub/sheet/neutral/parts/freckles.png'),
  'neutral/mouth': require('../../assets/gub/sheet/neutral/parts/mouth.png'),
  'neutral/hair': require('../../assets/gub/sheet/neutral/parts/hair.png'),

  // heat sheet
  'heat/ear-right': require('../../assets/gub/sheet/heat/parts/ear-right.png'),
  'heat/ear-left': require('../../assets/gub/sheet/heat/parts/ear-left.png'),
  'heat/arm-right': require('../../assets/gub/sheet/heat/parts/arm-right.png'),
  'heat/leg-right': require('../../assets/gub/sheet/heat/parts/leg-right.png'),
  'heat/foot-right': require('../../assets/gub/sheet/heat/parts/foot-right.png'),
  'heat/leg-left': require('../../assets/gub/sheet/heat/parts/leg-left.png'),
  'heat/foot-left': require('../../assets/gub/sheet/heat/parts/foot-left.png'),
  'heat/torso': require('../../assets/gub/sheet/heat/parts/torso.png'),
  'heat/tunic': require('../../assets/gub/sheet/heat/parts/tunic.png'),
  'heat/arm-left': require('../../assets/gub/sheet/heat/parts/arm-left.png'),
  'heat/head': require('../../assets/gub/sheet/heat/parts/head.png'),
  'heat/eye-right': require('../../assets/gub/sheet/heat/parts/eye-right.png'),
  'heat/brow-right': require('../../assets/gub/sheet/heat/parts/brow-right.png'),
  'heat/eye-left': require('../../assets/gub/sheet/heat/parts/eye-left.png'),
  'heat/brow-left': require('../../assets/gub/sheet/heat/parts/brow-left.png'),
  'heat/nose': require('../../assets/gub/sheet/heat/parts/nose.png'),
  'heat/freckles': require('../../assets/gub/sheet/heat/parts/freckles.png'),
  'heat/mouth': require('../../assets/gub/sheet/heat/parts/mouth.png'),
  'heat/hair': require('../../assets/gub/sheet/heat/parts/hair.png'),
  'heat/prop-sun': require('../../assets/gub/sheet/heat/parts/prop-sun.png'),
  'heat/fx-sweat': require('../../assets/gub/sheet/heat/parts/fx-sweat.png'),

  // rain sheet
  'rain/ear-right': require('../../assets/gub/sheet/rain/parts/ear-right.png'),
  'rain/ear-left': require('../../assets/gub/sheet/rain/parts/ear-left.png'),
  'rain/arm-right': require('../../assets/gub/sheet/rain/parts/arm-right.png'),
  'rain/leg-right': require('../../assets/gub/sheet/rain/parts/leg-right.png'),
  'rain/foot-right': require('../../assets/gub/sheet/rain/parts/foot-right.png'),
  'rain/leg-left': require('../../assets/gub/sheet/rain/parts/leg-left.png'),
  'rain/foot-left': require('../../assets/gub/sheet/rain/parts/foot-left.png'),
  'rain/torso': require('../../assets/gub/sheet/rain/parts/torso.png'),
  'rain/tunic': require('../../assets/gub/sheet/rain/parts/tunic.png'),
  'rain/arm-left': require('../../assets/gub/sheet/rain/parts/arm-left.png'),
  'rain/head': require('../../assets/gub/sheet/rain/parts/head.png'),
  'rain/eye-right': require('../../assets/gub/sheet/rain/parts/eye-right.png'),
  'rain/brow-right': require('../../assets/gub/sheet/rain/parts/brow-right.png'),
  'rain/eye-left': require('../../assets/gub/sheet/rain/parts/eye-left.png'),
  'rain/brow-left': require('../../assets/gub/sheet/rain/parts/brow-left.png'),
  'rain/nose': require('../../assets/gub/sheet/rain/parts/nose.png'),
  'rain/freckles': require('../../assets/gub/sheet/rain/parts/freckles.png'),
  'rain/mouth': require('../../assets/gub/sheet/rain/parts/mouth.png'),
  'rain/hair': require('../../assets/gub/sheet/rain/parts/hair.png'),
  'rain/prop-umbrella': require('../../assets/gub/sheet/rain/parts/prop-umbrella.png'),
  'rain/fx-rain': require('../../assets/gub/sheet/rain/parts/fx-rain.png'),

  // storm sheet
  'storm/ear-right': require('../../assets/gub/sheet/storm/parts/ear-right.png'),
  'storm/ear-left': require('../../assets/gub/sheet/storm/parts/ear-left.png'),
  'storm/arm-right': require('../../assets/gub/sheet/storm/parts/arm-right.png'),
  'storm/leg-right': require('../../assets/gub/sheet/storm/parts/leg-right.png'),
  'storm/foot-right': require('../../assets/gub/sheet/storm/parts/foot-right.png'),
  'storm/leg-left': require('../../assets/gub/sheet/storm/parts/leg-left.png'),
  'storm/foot-left': require('../../assets/gub/sheet/storm/parts/foot-left.png'),
  'storm/torso': require('../../assets/gub/sheet/storm/parts/torso.png'),
  'storm/tunic': require('../../assets/gub/sheet/storm/parts/tunic.png'),
  'storm/arm-left': require('../../assets/gub/sheet/storm/parts/arm-left.png'),
  'storm/head': require('../../assets/gub/sheet/storm/parts/head.png'),
  'storm/eye-right': require('../../assets/gub/sheet/storm/parts/eye-right.png'),
  'storm/brow-right': require('../../assets/gub/sheet/storm/parts/brow-right.png'),
  'storm/eye-left': require('../../assets/gub/sheet/storm/parts/eye-left.png'),
  'storm/brow-left': require('../../assets/gub/sheet/storm/parts/brow-left.png'),
  'storm/nose': require('../../assets/gub/sheet/storm/parts/nose.png'),
  'storm/freckles': require('../../assets/gub/sheet/storm/parts/freckles.png'),
  'storm/mouth': require('../../assets/gub/sheet/storm/parts/mouth.png'),
  'storm/hair': require('../../assets/gub/sheet/storm/parts/hair.png'),
  'storm/fx-lightning': require('../../assets/gub/sheet/storm/parts/fx-lightning.png'),
  'storm/prop-bucket': require('../../assets/gub/sheet/storm/parts/prop-bucket.png'),

  // snow sheet
  'snow/ear-right': require('../../assets/gub/sheet/snow/parts/ear-right.png'),
  'snow/ear-left': require('../../assets/gub/sheet/snow/parts/ear-left.png'),
  'snow/arm-right': require('../../assets/gub/sheet/snow/parts/arm-right.png'),
  'snow/leg-right': require('../../assets/gub/sheet/snow/parts/leg-right.png'),
  'snow/foot-right': require('../../assets/gub/sheet/snow/parts/foot-right.png'),
  'snow/leg-left': require('../../assets/gub/sheet/snow/parts/leg-left.png'),
  'snow/foot-left': require('../../assets/gub/sheet/snow/parts/foot-left.png'),
  'snow/torso': require('../../assets/gub/sheet/snow/parts/torso.png'),
  'snow/tunic': require('../../assets/gub/sheet/snow/parts/tunic.png'),
  'snow/arm-left': require('../../assets/gub/sheet/snow/parts/arm-left.png'),
  'snow/head': require('../../assets/gub/sheet/snow/parts/head.png'),
  'snow/eye-right': require('../../assets/gub/sheet/snow/parts/eye-right.png'),
  'snow/brow-right': require('../../assets/gub/sheet/snow/parts/brow-right.png'),
  'snow/eye-left': require('../../assets/gub/sheet/snow/parts/eye-left.png'),
  'snow/brow-left': require('../../assets/gub/sheet/snow/parts/brow-left.png'),
  'snow/nose': require('../../assets/gub/sheet/snow/parts/nose.png'),
  'snow/freckles': require('../../assets/gub/sheet/snow/parts/freckles.png'),
  'snow/mouth': require('../../assets/gub/sheet/snow/parts/mouth.png'),
  'snow/hair': require('../../assets/gub/sheet/snow/parts/hair.png'),
  'snow/fx-snowfall': require('../../assets/gub/sheet/snow/parts/fx-snowfall.png'),

  // wind sheet
  'wind/ear-right': require('../../assets/gub/sheet/wind/parts/ear-right.png'),
  'wind/ear-left': require('../../assets/gub/sheet/wind/parts/ear-left.png'),
  'wind/arm-right': require('../../assets/gub/sheet/wind/parts/arm-right.png'),
  'wind/leg-right': require('../../assets/gub/sheet/wind/parts/leg-right.png'),
  'wind/foot-right': require('../../assets/gub/sheet/wind/parts/foot-right.png'),
  'wind/leg-left': require('../../assets/gub/sheet/wind/parts/leg-left.png'),
  'wind/foot-left': require('../../assets/gub/sheet/wind/parts/foot-left.png'),
  'wind/torso': require('../../assets/gub/sheet/wind/parts/torso.png'),
  'wind/tunic': require('../../assets/gub/sheet/wind/parts/tunic.png'),
  'wind/arm-left': require('../../assets/gub/sheet/wind/parts/arm-left.png'),
  'wind/head': require('../../assets/gub/sheet/wind/parts/head.png'),
  'wind/eye-right': require('../../assets/gub/sheet/wind/parts/eye-right.png'),
  'wind/brow-right': require('../../assets/gub/sheet/wind/parts/brow-right.png'),
  'wind/eye-left': require('../../assets/gub/sheet/wind/parts/eye-left.png'),
  'wind/brow-left': require('../../assets/gub/sheet/wind/parts/brow-left.png'),
  'wind/nose': require('../../assets/gub/sheet/wind/parts/nose.png'),
  'wind/freckles': require('../../assets/gub/sheet/wind/parts/freckles.png'),
  'wind/mouth': require('../../assets/gub/sheet/wind/parts/mouth.png'),
  'wind/hair': require('../../assets/gub/sheet/wind/parts/hair.png'),
  'wind/fx-windlines': require('../../assets/gub/sheet/wind/parts/fx-windlines.png'),
  'wind/fx-leaves': require('../../assets/gub/sheet/wind/parts/fx-leaves.png'),

  // cold sheet
  'cold/ear-right': require('../../assets/gub/sheet/cold/parts/ear-right.png'),
  'cold/ear-left': require('../../assets/gub/sheet/cold/parts/ear-left.png'),
  'cold/arm-right': require('../../assets/gub/sheet/cold/parts/arm-right.png'),
  'cold/leg-right': require('../../assets/gub/sheet/cold/parts/leg-right.png'),
  'cold/foot-right': require('../../assets/gub/sheet/cold/parts/foot-right.png'),
  'cold/leg-left': require('../../assets/gub/sheet/cold/parts/leg-left.png'),
  'cold/foot-left': require('../../assets/gub/sheet/cold/parts/foot-left.png'),
  'cold/torso': require('../../assets/gub/sheet/cold/parts/torso.png'),
  'cold/tunic': require('../../assets/gub/sheet/cold/parts/tunic.png'),
  'cold/arm-left': require('../../assets/gub/sheet/cold/parts/arm-left.png'),
  'cold/head': require('../../assets/gub/sheet/cold/parts/head.png'),
  'cold/eye-right': require('../../assets/gub/sheet/cold/parts/eye-right.png'),
  'cold/brow-right': require('../../assets/gub/sheet/cold/parts/brow-right.png'),
  'cold/eye-left': require('../../assets/gub/sheet/cold/parts/eye-left.png'),
  'cold/brow-left': require('../../assets/gub/sheet/cold/parts/brow-left.png'),
  'cold/nose': require('../../assets/gub/sheet/cold/parts/nose.png'),
  'cold/freckles': require('../../assets/gub/sheet/cold/parts/freckles.png'),
  'cold/mouth': require('../../assets/gub/sheet/cold/parts/mouth.png'),
  'cold/hair': require('../../assets/gub/sheet/cold/parts/hair.png'),
  'cold/prop-scarf': require('../../assets/gub/sheet/cold/parts/prop-scarf.png'),
  'cold/fx-frost': require('../../assets/gub/sheet/cold/parts/fx-frost.png'),

  // fog sheet
  'fog/ear-right': require('../../assets/gub/sheet/fog/parts/ear-right.png'),
  'fog/ear-left': require('../../assets/gub/sheet/fog/parts/ear-left.png'),
  'fog/arm-right': require('../../assets/gub/sheet/fog/parts/arm-right.png'),
  'fog/leg-right': require('../../assets/gub/sheet/fog/parts/leg-right.png'),
  'fog/foot-right': require('../../assets/gub/sheet/fog/parts/foot-right.png'),
  'fog/leg-left': require('../../assets/gub/sheet/fog/parts/leg-left.png'),
  'fog/foot-left': require('../../assets/gub/sheet/fog/parts/foot-left.png'),
  'fog/torso': require('../../assets/gub/sheet/fog/parts/torso.png'),
  'fog/tunic': require('../../assets/gub/sheet/fog/parts/tunic.png'),
  'fog/arm-left': require('../../assets/gub/sheet/fog/parts/arm-left.png'),
  'fog/head': require('../../assets/gub/sheet/fog/parts/head.png'),
  'fog/eye-right': require('../../assets/gub/sheet/fog/parts/eye-right.png'),
  'fog/brow-right': require('../../assets/gub/sheet/fog/parts/brow-right.png'),
  'fog/eye-left': require('../../assets/gub/sheet/fog/parts/eye-left.png'),
  'fog/brow-left': require('../../assets/gub/sheet/fog/parts/brow-left.png'),
  'fog/nose': require('../../assets/gub/sheet/fog/parts/nose.png'),
  'fog/freckles': require('../../assets/gub/sheet/fog/parts/freckles.png'),
  'fog/mouth': require('../../assets/gub/sheet/fog/parts/mouth.png'),
  'fog/hair': require('../../assets/gub/sheet/fog/parts/hair.png'),
  'fog/fx-fog': require('../../assets/gub/sheet/fog/parts/fx-fog.png'),
};

/**
 * Returns the image source for a specific part from a specific sheet.
 *
 * Falls back to the neutral base if the requested part doesn't exist in the
 * requested sheet, which keeps poses readable rather than rendering nothing.
 */
export function assetForPart(sheet: string, part: string): ImageSourcePropType | null {
  const key = `${sheet}/${part}`;
  if (PART_ASSETS[key]) {
    return PART_ASSETS[key];
  }
  // Fallback to neutral if the part doesn't exist in the requested sheet
  const neutralKey = `neutral/${part}`;
  return PART_ASSETS[neutralKey] ?? null;
}
