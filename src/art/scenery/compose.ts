import { blend } from '../../state/color';
import type { GubScene } from '../../state/layers';
import type { PrimitiveNode } from '../../animation/procedural/types';
import { kitContext, eligible } from '../kit/context';
import { rand, weighted, weightedDistinct, type Rand } from '../kit/rand';
import { group, path, translateNodes } from '../kit/shapes';
import { svgOf, countNodes } from '../kit/svg';
import { finishNodes, lit, type ScenePalette } from '../kit/tone';
import type { Biome, KitContext, SceneryItem, SkyItem, ZoneId } from '../kit/types';
import { BIOMES, SCENERY, SKY } from '../kit/registry';
import { fillPath, groundLine, farBase, hillBase, nearBase, ridgeBase, yAt, type GroundLine } from './terrain';
import { skyNodes, type SkyPlan } from './sky';

/**
 * The scenery composer. Pure: one scene in, one SVG and its plan out.
 *
 * Layers back to front: sky gradient, stars, celestial, sky FX, clouds, far
 * horizon, ridge (+ small far things), main hill (+ things on its crest), meadow
 * marks, near band, meadow things, weather on the ground, mist.
 */
export interface PlacedItem { id: string; zone: ZoneId; x: number; y: number; scale: number; flip: boolean; depth: number }
export interface SceneryPlan {
  biome: string;
  far: PlacedItem[];
  items: PlacedItem[];
  flora: number;
  sky: SkyPlan;
  nodes: number;
}

interface ZoneSpec { x: readonly [number, number]; line: 'far' | 'ridge' | 'hill'; drop: readonly [number, number]; scale: readonly [number, number]; depth: number; maxH: number }
/** Where things may stand. maxH keeps tall art out of the copy and off Gub. */
const ZONES: Record<ZoneId, ZoneSpec> = {
  far: { x: [-10, 410], line: 'far', drop: [2, 4], scale: [0.8, 1.15], depth: 0.74, maxH: 140 },
  ridge: { x: [-10, 410], line: 'ridge', drop: [1, 3], scale: [0.26, 0.42], depth: 0.52, maxH: 70 },
  crestLeft: { x: [12, 150], line: 'hill', drop: [2, 6], scale: [0.5, 0.82], depth: 0.24, maxH: 110 },
  crestRight: { x: [318, 400], line: 'hill', drop: [2, 5], scale: [0.42, 0.62], depth: 0.28, maxH: 90 },
  meadow: { x: [4, 150], line: 'hill', drop: [16, 40], scale: [0.5, 0.75], depth: 0.1, maxH: 60 },
  foreLeft: { x: [-12, 60], line: 'hill', drop: [40, 60], scale: [0.95, 1.2], depth: 0, maxH: 70 },
};

/** Dressing every place gets from the weather and the calendar, by tag. */
const WEATHER_DRESSING: readonly { when: (ctx: KitContext) => boolean; zone: ZoneId; count: readonly [number, number]; tags: readonly string[] }[] = [
  { when: (ctx) => ctx.wet, zone: 'meadow', count: [1, 3], tags: ['puddle'] },
  { when: (ctx) => ctx.snowy, zone: 'meadow', count: [0, 1], tags: ['snowman'] },
  { when: (ctx) => ctx.season === 'autumn' && !ctx.snowy, zone: 'meadow', count: [0, 2], tags: ['leafPile'] },
  { when: (ctx) => ctx.holiday === 'halloween', zone: 'crestLeft', count: [1, 2], tags: ['halloween'] },
  { when: (ctx) => ctx.holiday === 'winterLights', zone: 'crestLeft', count: [1, 1], tags: ['winterLights'] },
  { when: (ctx) => ctx.holiday === 'valentine', zone: 'meadow', count: [1, 1], tags: ['valentine'] },
  { when: (ctx) => ctx.holiday === 'newYear', zone: 'meadow', count: [1, 1], tags: ['newYear'] },
];

export function sceneryPalette(base: ScenePalette, biome: Biome, ctx: KitContext): ScenePalette {
  if (!biome.ground || ctx.snowy) return base;
  return {
    ...base,
    hill: biome.ground.hill ? blend(base.hill, lit(biome.ground.hill, ctx), 0.55) : base.hill,
    meadow: biome.ground.meadow ? blend(base.meadow, lit(biome.ground.meadow, ctx), 0.55) : base.meadow,
  };
}

function pickBiome(ctx: KitContext, pin?: string): Biome {
  const pinned = pin && BIOMES.find((biome) => biome.id === pin);
  if (pinned) return pinned;
  const options = eligible(BIOMES, ctx);
  return weighted(options.length ? options : BIOMES, rand(ctx.slow, 'biome'))!;
}

function place(zone: ZoneId, tags: readonly string[], count: number, ctx: KitContext, lines: Record<ZoneSpec['line'], GroundLine>, random: Rand, taken: PlacedItem[]): PlacedItem[] {
  const spec = ZONES[zone];
  const pool = eligible(SCENERY, ctx, tags).filter((item) => item.kind !== 'far' && item.kind !== 'flora' && item.size.h * spec.scale[0] <= spec.maxH);
  const chosen: PlacedItem[] = [];
  for (let n = 0; n < count; n++) {
    const item = weighted(pool, random);
    if (!item) break;
    const scale = Math.min(random.range(spec.scale[0], spec.scale[1]), spec.maxH / item.size.h);
    const half = (item.size.w * scale) / 2;
    // A few tries for a free spot; crowding is worse than one fewer thing.
    for (let attempt = 0; attempt < 6; attempt++) {
      const x = random.range(spec.x[0], spec.x[1]);
      const clash = [...taken, ...chosen].some((other) => other.zone === zone && Math.abs(other.x - x) < half + 6);
      if (clash) continue;
      const y = yAt(lines[spec.line], x) + random.range(spec.drop[0], spec.drop[1]);
      chosen.push({ id: item.id, zone, x, y, scale, flip: random.chance(0.5), depth: spec.depth });
      break;
    }
  }
  return chosen;
}

const byId = new Map<string, SceneryItem>();
export function sceneryItem(id: string): SceneryItem {
  if (!byId.size) for (const item of SCENERY) byId.set(item.id, item);
  const item = byId.get(id);
  if (!item) throw new Error('Unknown scenery item ' + id);
  return item;
}

function drawPlaced(placed: PlacedItem, ctx: KitContext, palette: ScenePalette): PrimitiveNode {
  const item = sceneryItem(placed.id);
  const random = rand(ctx.slow, 'draw', placed.id, Math.round(placed.x));
  const nodes = finishNodes(item.draw(ctx, random), ctx, palette, placed.depth);
  return translateNodes(placed.x, placed.y, nodes, placed.scale, placed.flip);
}

/** Meadow marks: many tiny flora items strewn over the hill, smaller toward the back. */
function floraNodes(biome: Biome, ctx: KitContext, palette: ScenePalette, hill: GroundLine): { marks: { y: number; node: PrimitiveNode }[]; count: number } {
  const pool = eligible(SCENERY, ctx, biome.flora).filter((item) => item.kind === 'flora');
  if (!pool.length) return { marks: [], count: 0 };
  const random = rand(ctx.slow, 'flora', biome.id);
  const count = 84;
  const marks: { x: number; y: number; node: PrimitiveNode }[] = [];
  for (let i = 0; i < count; i++) {
    const x = ((i * 0.618034 + random.range(0, 0.05)) % 1) * 430 - 15;
    const top = yAt(hill, x);
    const v = ((i * 0.414214 + 0.11) % 1);
    const y = top + 6 + v * v * 150;
    const depth = Math.max(0, 0.3 - v * 0.3);
    const item = weighted(pool, random)!;
    const scale = (0.3 + v * 0.45) * random.range(0.8, 1.2);
    const nodes = finishNodes(item.draw(ctx, random.fork(i)), ctx, palette, depth);
    marks.push({ x, y, node: translateNodes(x, y, nodes, scale, random.chance(0.5)) });
  }
  return { marks, count };
}

export interface ComposedScenery { nodes: PrimitiveNode[]; plan: SceneryPlan; palette: ScenePalette }

export function composeScenery(scene: GubScene, basePalette: ScenePalette): ComposedScenery {
  // The landscape is static art: it changes on the slow (3-hour) cadence only,
  // so the widget timeline stages a handful of scenery images, not one per hour.
  const kit = kitContext(scene);
  const ctx: KitContext = { ...kit, seed: kit.slow };
  const biome = pickBiome(ctx, scene.variety?.pin?.biome);
  const palette = sceneryPalette(basePalette, biome, ctx);
  const terrain = rand(ctx.slow, 'terrain', biome.id);
  const amp = 4 + biome.roughness * 18;
  const lines = {
    far: groundLine(farBase, terrain.fork('far'), amp * 0.8, 3),
    ridge: groundLine(ridgeBase, terrain.fork('ridge'), amp * 0.7, 3),
    hill: groundLine(hillBase, terrain.fork('hill'), 3 + biome.roughness * 5, 2),
  };
  const near = groundLine(nearBase, terrain.fork('near'), 4, 2);
  const placement = rand(ctx.slow, 'dressing', biome.id);

  // Horizon silhouettes: one or two, from the biome's far tags.
  const farPool = eligible(SCENERY, ctx, biome.far).filter((item) => item.kind === 'far');
  const farPin = scene.variety?.pin?.far && SCENERY.find((item) => item.id === scene.variety.pin!.far);
  const farPicks = scene.variety?.pin?.far === 'none' ? [] : farPin ? [farPin] : weightedDistinct(farPool, placement.chance(0.45) ? 2 : 1, placement.fork('far'));
  const far: PlacedItem[] = farPicks.map((item, i) => ({
    // Never mirrored and never left of the copy box: horizons are drawn low on
    // the left on purpose, with landmarks centred in the gap beside Gub.
    id: item.id, zone: 'far', x: i === 0 ? 200 : placement.range(200, 300), y: yAt(lines.far, 200) + 2,
    scale: 1, flip: false, depth: i === 0 ? 0.78 : 0.68,
  }));

  const items: PlacedItem[] = [];
  for (const dressing of biome.dressing) {
    const count = placement.int(dressing.count[0], dressing.count[1]);
    items.push(...place(dressing.zone, dressing.tags, count, ctx, lines, placement.fork(dressing.zone, dressing.tags.join()), items));
  }
  for (const dressing of WEATHER_DRESSING) {
    if (!dressing.when(ctx)) continue;
    const count = placement.int(dressing.count[0], dressing.count[1]);
    items.push(...place(dressing.zone, dressing.tags, count, ctx, lines, placement.fork('weather', dressing.tags.join()), items));
  }

  const sky = skyNodes(ctx, palette, scene.starOpacity, scene.variety?.pin);
  const flora = floraNodes(biome, ctx, palette, lines.hill);
  const byZone = (zone: ZoneId) => items.filter((item) => item.zone === zone).sort((a, b) => a.y - b.y).map((item) => drawPlaced(item, ctx, palette));

  const nodes: PrimitiveNode[] = [
    ...sky.back,
    ...far.map((item) => drawPlaced(item, ctx, palette)),
    path(fillPath(lines.ridge), palette.distant, { opacity: 0.62 }),
    ...byZone('ridge'),
    path(fillPath(lines.hill), 'url(#HILL)'),
    // Things on the hill and the meadow marks share one depth order, so grass in
    // front of a scarecrow covers its feet and grass behind it does not.
    ...[...flora.marks, ...items.filter((item) => item.zone === 'crestLeft' || item.zone === 'crestRight').map((item) => ({ y: item.y, node: drawPlaced(item, ctx, palette) }))]
      .sort((a, b) => a.y - b.y).map((mark) => mark.node),
    path(fillPath(near), palette.meadow, { opacity: 0.42 }),
    ...byZone('meadow'),
    ...byZone('foreLeft'),
    ...sky.front,
  ];
  return {
    nodes,
    palette,
    plan: { biome: biome.id, far, items, flora: flora.count, sky: sky.plan, nodes: countNodes(nodes) },
  };
}

export function scenerySvgBody(composed: ComposedScenery, ids: { hill: string }): string {
  return svgOf(composed.nodes).replace(/url\(#HILL\)/g, `url(#${ids.hill})`);
}

export { group };
export type { SkyItem };
