/**
 * Weather effect animation timing and transform logic.
 *
 * Pure functions for weather effect motion. These calculate
 * how far an effect has moved at a given point in its loop, independent of React
 * or the render tree.
 *
 * The studio uses a twin-copy technique: each scrolling effect renders the art
 * plus a second copy parked exactly one `travel` distance behind it, so when the
 * loop completes the twin arrives at the start position and the cycle is seamless.
 */

/**
 * Canvas dimensions from the rig. FX measurements are in these units.
 */
export const RIG_CANVAS_SIZE = { width: 1024, height: 1024 };

/**
 * Precomputed sine wave lookup table for snow sway.
 * 29 samples (0..28) over one 2800ms period, with endpoint at index 28 matching
 * index 0 for seamless looping. Using interpolate with these values keeps
 * useNativeDriver: true.
 */
export const SNOW_SWAY_LUT = Array.from({ length: 29 }, (_, i) => {
  const phase = (i / 28) * Math.PI * 2;
  return Math.sin(phase) * 18; // 18 canvas px amplitude
});

// Removed: LIGHTNING_FLASH_KEYFRAMES (stale, use flashingFxOpacity pattern instead)

/**
 * How far the effect must scroll before the loop repeats: the art's own extent
 * along the scroll axis. Measured from the shipped PNG alpha bounds (WLK-194 evidence).
 */
export interface ScrollingFxConfig {
  /** Scroll axis */
  axis: 'x' | 'y';
  /** Full loop period in milliseconds */
  periodMs: number;
  /** Alpha bounding box of the artwork (canvas units) */
  band: { top?: number; bottom?: number; left?: number; right?: number };
  /** For snowfall: horizontal sway amplitude (canvas units) */
  sway?: number;
  /** For snowfall: sway period in milliseconds */
  swayPeriodMs?: number;
}

/**
 * Lightning flash pattern: alternating on/off durations.
 */
export interface FlashingFxConfig {
  /** Flash on/off durations in milliseconds */
  flash: number[];
  /** Dark period duration in milliseconds */
  darkForMs: number;
  /** Opacity when not flashing */
  restOpacity: number;
}

/**
 * Weather effect configurations.
 * Measurements from WLK-194 evidence.
 */
export const FX_CONFIG = {
  'fx-rain': {
    axis: 'y' as const,
    periodMs: 1000,
    band: { top: 54, bottom: 649 },
  } satisfies ScrollingFxConfig,

  'fx-snowfall': {
    axis: 'y' as const,
    periodMs: 3400,
    band: { top: 364, bottom: 712 },
    sway: 18,
    swayPeriodMs: 2800,
  } satisfies ScrollingFxConfig,

  'fx-fog': {
    axis: 'x' as const,
    periodMs: 9000,
    band: { left: 11, right: 1006 },
  } satisfies ScrollingFxConfig,

  'fx-lightning': {
    flash: [70, 50, 50],
    darkForMs: 2600,
    restOpacity: 0.12,
  } satisfies FlashingFxConfig,

  // Snowdrift is static art that rides the figure's bob/sway motion.
  // No scrolling config; it inherits the figure's transform.
  'fx-snowdrift': {
    static: true as const,
  },
};

export type FxPartId = keyof typeof FX_CONFIG;

/**
 * FX parts that animate as independent scene layers.
 * Snowdrift is figure-anchored (rides bob/sway) and is not a layer FX.
 */
export type LayerFxPartId = Exclude<FxPartId, 'fx-snowdrift'>;

/**
 * Narrows a part id to an independent layer FX (not figure-anchored snowdrift).
 */
export function isLayerFxPartId(partId: string): partId is LayerFxPartId {
  return partId in FX_CONFIG && partId !== 'fx-snowdrift';
}

/**
 * Travel distance: how far the artwork scrolls before the twin lands at the start.
 */
export function fxTravel(config: ScrollingFxConfig): number {
  return config.axis === 'y'
    ? (config.band.bottom ?? 0) - (config.band.top ?? 0)
    : (config.band.right ?? 0) - (config.band.left ?? 0);
}

/**
 * Transform for a scrolling effect at the given elapsed time.
 *
 * Returns the main art's offset and the twin's offset. The twin is parked one
 * `travel` behind, so when the main wraps the twin is already in position.
 *
 * The scroll wraps within [0, travel) so at
 * exactly one period the main is back at 0 and the twin is at -travel.
 */
export function scrollingFxTransform(
  config: ScrollingFxConfig,
  elapsedMs: number
): { main: { x: number; y: number }; twin: { x: number; y: number } } {
  const travel = fxTravel(config);
  // Wrap scroll within [0, travel) matching studio's double-modulo pattern
  const progress = (elapsedMs / config.periodMs) * travel;
  const scroll = ((progress % travel) + travel) % travel;

  let mainX = 0,
    mainY = 0,
    twinX = 0,
    twinY = 0;

  if (config.axis === 'y') {
    mainY = scroll;
    twinY = scroll - travel;
    if (config.sway && config.swayPeriodMs) {
      const swayProgress = (elapsedMs % config.swayPeriodMs) / config.swayPeriodMs;
      const swayOffset = Math.sin(swayProgress * Math.PI * 2) * config.sway;
      mainX = swayOffset;
      twinX = swayOffset;
    }
  } else {
    mainX = scroll;
    twinX = scroll - travel;
  }

  return {
    main: { x: mainX, y: mainY },
    twin: { x: twinX, y: twinY },
  };
}

/**
 * Opacity for a flashing effect at the given elapsed time.
 *
 * Cycles through the flash pattern (on/off/on) then stays at rest opacity for
 * the dark period. Returns 1.0 during flashes, restOpacity otherwise.
 */
export function flashingFxOpacity(config: FlashingFxConfig, elapsedMs: number): number {
  const cycleDuration = config.flash.reduce((sum, d) => sum + d, 0) + config.darkForMs;
  const t = elapsedMs % cycleDuration;

  let edge = 0;
  for (let i = 0; i < config.flash.length; i++) {
    edge += config.flash[i];
    if (t < edge) {
      return i % 2 === 0 ? 1.0 : config.restOpacity;
    }
  }

  return config.restOpacity;
}

/**
 * Reduce Motion still frame: the transform/opacity to show when animations stop.
 *
 * Scrolling effects stop at their starting position (0,0). Flashing effects show
 * at rest opacity.
 */
export function reduceMotionFrame(
  partId: FxPartId
): { transform: { x: number; y: number }; opacity: number } {
  const config = FX_CONFIG[partId];

  if ('flash' in config) {
    return { transform: { x: 0, y: 0 }, opacity: config.restOpacity };
  }

  return { transform: { x: 0, y: 0 }, opacity: 1.0 };
}
