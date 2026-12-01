/**
 * The Gub state system.
 *
 * Weather states are a first-class module rather than a sub-feature of the
 * Weather screen. A Gub scene is the resolved combination of five independent
 * layers — sky condition, temperature band, wind severity, mood, background —
 * plus a lifecycle mode, which is a separate concern because it exists
 * precisely when there is no weather data to compose from.
 *
 * `resolveGubScene` is the single source of the decision. The app, the widget,
 * the studio, and the CLI all go through it, so none of them can drift apart.
 */

export { resolveGubScene, resolveLayerValues, gagFor, moodFor, type ResolveInput } from './resolver';

export {
  sceneFromLayers,
  sceneFromLifecycle,
  conditionForWeatherCode,
  timeOfDayForHour,
  snapshotIsUsable,
  LIFECYCLE_LABEL,
} from './composeWeather';

export { composeScene, composeLifecycle, type ComposedScene } from './compose';

export {
  TEMPERATURE_LADDER,
  TEMPERATURE_BAND_IDS,
  bandForCelsius,
  bandForFahrenheit,
  bandRangeF,
  celsiusToFahrenheit,
  fahrenheitToCelsius,
  describeBand,
  type TemperatureBand,
  type TemperatureBandId,
} from './temperatureLadder';

export { WIND_LADDER, WIND_MOTION, windBandFor, type WindBand } from './windLadder';

export { TEMPERATURE_FRAGMENTS, TEMPERATURE_QUALIFIER } from './temperatureFragments';

export {
  BACKGROUND_FRAGMENTS,
  CONDITION_FRAGMENTS,
  CONDITION_STAR_DIM,
  GAG_FRAGMENTS,
  LIFECYCLE_FRAGMENT,
  MOOD_FRAGMENTS,
  WIND_FRAGMENTS,
  type FragmentTable,
  type LabelledFragment,
  type RenderFragment,
} from './fragments';

export {
  BACKGROUND_DIALOGUE,
  CONDITION_DIALOGUE,
  LIFECYCLE_DIALOGUE,
  MOOD_DIALOGUE,
  TEMPERATURE_DIALOGUE,
  WIND_DIALOGUE,
} from './dialogue';

export {
  CONDITION_VALUES,
  GAG_VALUES,
  LIFECYCLE_MODES,
  MOOD_VALUES,
  TIME_OF_DAY_VALUES,
  WIND_VALUES,
  isLifecycleMode,
  type ConditionValue,
  type GubMode,
  type GubScene,
  type LayerValues,
  type LifecycleMode,
  type MoodValue,
  type PartialLayerValues,
  type SceneArt,
  type SceneMotion,
  type SceneRender,
  type TimeOfDayValue,
  type WindValue,
} from './layers';

export {
  BACKGROUND_GAG_RATE,
  MOOD_HOLD_INTERVAL_MS,
  dateKeyInZone,
  localHourInZone,
  moodBucket,
  seededIndex,
  seededPick,
} from './seed';

export { buildStateManifest, findManifestProblems, type StateManifest } from './manifest';

export { displayLabelFor } from './displayLabel';

export { POSE_VARIANT_SHEETS, sheetForReference } from './artSheets';

export {
  blend,
  contrastRatio,
  readableInk,
  withAlpha,
  AA_CONTRAST_MINIMUM,
} from './color';