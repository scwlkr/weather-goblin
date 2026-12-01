/**
 * The Gub art kit: one authoring format for every piece of variety art.
 *
 * An item is data plus a draw function returning PrimitiveNode trees, the same
 * typed tree the procedural renderer already ships on native and in the studio.
 * The composers own placement, depth toning, time-of-day light, season foliage
 * and the snow/wet/night variants, so an author only draws the thing itself in
 * plain daylight colours.
 *
 */
import type { PrimitiveNode } from '../../animation/procedural/types';
import type { ConditionValue, TimeOfDayValue, WindValue } from '../../state/layers';
import type { HolidayValue, SeasonValue } from '../../state/variety';
import type { Rand } from './rand';

export type Light = 'day' | 'twilight' | 'night';

/** Everything an item may depend on. Pure data derived from one scene. */
export interface KitContext {
  condition: ConditionValue;
  time: TimeOfDayValue;
  light: Light;
  /** The temperature band's name in °F (the band's top edge). */
  tempF: number;
  wind: WindValue;
  /** 0 calm … 4 extreme. */
  windLevel: number;
  season: SeasonValue;
  holiday: HolidayValue;
  /** 0 new … 0.5 full … 1 new. */
  moon: number;
  /** Rain, heavy rain, sleet or thunder: puddles and sheen. */
  wet: boolean;
  /** Snow on the ground: snowing, sleeting, or a deep-winter freeze. */
  snowy: boolean;
  /** At or below freezing: frost, breath, icicles. */
  frosty: boolean;
  /** 88°F band and above: shimmer, wilt, ice cream. */
  hot: boolean;
  /** Sky has no direct sun: overcast, fog, any precipitation. */
  overcast: boolean;
  seed: string;
  slow: string;
}

/** Declarative eligibility. Every listed field must match; absent means any. */
export interface Gate {
  conditions?: readonly ConditionValue[];
  notConditions?: readonly ConditionValue[];
  times?: readonly TimeOfDayValue[];
  lights?: readonly Light[];
  seasons?: readonly SeasonValue[];
  holidays?: readonly HolidayValue[];
  /** Inclusive band bounds in °F. */
  minF?: number;
  maxF?: number;
  minWind?: WindValue;
  maxWind?: WindValue;
  snowy?: boolean;
  wet?: boolean;
  overcast?: boolean;
  /** Escape hatch for a rule the fields cannot express. Must stay pure. */
  when?: (ctx: KitContext) => boolean;
}

export interface KitItem {
  /** `family.name`, unique across the whole kit. */
  id: string;
  /** One line: what it is and why it is funny or nice. Shown in the studio. */
  title: string;
  gate?: Gate;
  /** Relative pick weight among eligible items. Default 1. */
  weight?: number;
  /** Free tags biomes and slots select by. */
  tags: readonly string[];
}

/**
 * Landscape art. Drawn around its ground contact point: (0,0) is the bottom
 * centre, up is negative y, units are landscape units at scale 1 (the portrait
 * landscape is 400 × 640). No outlines; flat fills with shade and light shapes.
 */
export interface SceneryItem extends KitItem {
  kind: 'tree' | 'bush' | 'rock' | 'structure' | 'prop' | 'flora' | 'far' | 'water';
  /** Natural bounding box at scale 1, used for spacing and lint. */
  size: { w: number; h: number };
  draw(ctx: KitContext, rand: Rand): PrimitiveNode[];
}

/** Full-width horizon silhouettes and sky pieces drawn in viewport units. */
export interface SkyItem extends KitItem {
  kind: 'cloud' | 'celestial' | 'skyfx';
  /** Cloud and celestial: natural size around a centre origin. Sky FX: full frame. */
  size: { w: number; h: number };
  draw(ctx: KitContext, rand: Rand): PrimitiveNode[];
}

export type AmbientMotion = 'drift' | 'flutter' | 'hover' | 'hop' | 'twinkle' | 'fall' | 'bob' | 'still' | 'cross' | 'walk' | 'circle' | 'swoop' | 'sway' | 'rise' | 'tumble' | 'streak';
export type AmbientLane = 'high' | 'sky' | 'low' | 'ground' | 'everywhere';

/**
 * Animated critters and gags, drawn over the sky behind Gub. Ink-outlined like
 * Gub. Drawn around a centre origin in a box of `size`; the motion is sampled
 * by the procedural renderer every frame.
 */
export interface AmbientItem extends KitItem {
  kind: 'critter' | 'gag';
  size: { w: number; h: number };
  lane: AmbientLane;
  motion: AmbientMotion;
  /** Seconds per motion cycle. */
  period: number;
  /** How many copies wander about together (fireflies, ducks). */
  flock?: readonly [number, number];
  /** Drawn at time t (seconds) so wings can flap. Keep it under ~30 nodes. */
  draw(ctx: KitContext, t: number, index: number): PrimitiveNode[];
}

export type WardrobeSlot = 'hat' | 'face' | 'neck' | 'held' | 'chest' | 'tunic';

/**
 * Things Gub wears or holds. Drawn in Gub's 1024 sheet space, outlined in Gub's
 * ink at Gub's stroke weights (silhouette 18, detail 13). The renderer attaches
 * the drawing to the part named by `anchor` so it moves with the rig.
 */
export interface WardrobeItem extends KitItem {
  kind: 'wardrobe';
  slot: WardrobeSlot;
  anchor: 'head' | 'torso' | 'hand';
  /** Slots this item blocks (a hood blocks a hat). */
  blocks?: readonly WardrobeSlot[];
  /**
   * Repaint the anchor part's own source colours, e.g. a tunic dye:
   * `{ '#9A4F32': '#4E6F8F', '#6F3426': '#34506B' }`. Only the tunic and torso
   * are vector parts; other parts ignore this.
   */
  recolor?: Readonly<Record<string, string>>;
  draw(ctx: KitContext): PrimitiveNode[];
}

/** A place Gub stands. Chooses the terrain shape, horizon and dressing. */
export interface Biome extends KitItem {
  kind: 'biome';
  /** Tags of far silhouettes this biome may show on the horizon. */
  far: readonly string[];
  /** 0 flat … 1 dramatic. Shapes the seeded terrain curves. */
  roughness: number;
  /** What sits on the hills, by zone. Tags select eligible scenery items. */
  dressing: readonly { zone: ZoneId; count: readonly [number, number]; tags: readonly string[] }[];
  /** Tags for the meadow marks scattered over the main hill. */
  flora: readonly string[];
  /** Ground colour shift for this place, as a token-free daylight hex pair. */
  ground?: { hill?: string; meadow?: string };
}

export type ZoneId = 'far' | 'ridge' | 'crestLeft' | 'crestRight' | 'meadow' | 'foreLeft';
