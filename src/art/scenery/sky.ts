import type { PrimitiveNode } from '../../animation/procedural/types';
import { eligible } from '../kit/context';
import { rand, weighted, type Rand } from '../kit/rand';
import { circle, ellipse, group, path, translateNodes } from '../kit/shapes';
import { finishNodes, type ScenePalette } from '../kit/tone';
import type { KitContext, SkyItem } from '../kit/types';
import { SKY } from '../kit/registry';
import { celestialPick, celestialSpot } from '../kit/items/celestial';
import type { ConditionValue } from '../../state/layers';
import type { VarietyPins } from '../../state/variety';

/**
 * The sky: stars, the real moon (or the sun), at most one sky effect, and a
 * layered cloud deck whose tiers follow the condition. Then the weather that
 * lies on the ground: fog banks.
 *
 * Composition: small things high (y < 120, above the copy), mid clouds to the
 * right of the copy, big banks low behind the far hills where they peek out
 * under the copy and frame the widget. Clouds keep off a clear-sky sun.
 */
export interface SkyPlan {
  celestial: string | null;
  celestialAt: readonly [number, number] | null;
  effect: string | null;
  clouds: { id: string; x: number; y: number; scale: number }[];
  stars: number;
}

/** One layer of the deck. `base` is where the cloud's bottom sits; `x` bounds its centre. */
interface Tier { tags: readonly string[]; count: readonly [number, number]; scale: readonly [number, number]; base: readonly [number, number]; x?: readonly [number, number] }
const tier = (tags: string[], count: [number, number], scale: [number, number], base: [number, number], x?: [number, number]): Tier => ({ tags, count, scale, base, x });

const HIGH = ['heap', 'wisp', 'lens', 'shaped', 'patch'];
const CLOUD_DECK: Record<ConditionValue, readonly Tier[]> = {
  clear: [tier(HIGH, [1, 2], [0.26, 0.42], [40, 100]), tier(['heap'], [0, 1], [0.45, 0.7], [372, 396], [-40, 170])],
  partlyCloudy: [
    tier(['wisp', 'patch'], [0, 1], [0.6, 0.9], [34, 84]),
    tier(['heap', 'shaped', 'lens'], [1, 3], [0.34, 0.55], [58, 108]),
    tier(['heap'], [1, 1], [0.5, 0.72], [130, 186], [330, 450]),
    tier(['heap'], [1, 1], [0.85, 1.25], [372, 398], [-50, 150]),
    tier(['heap'], [0, 1], [0.85, 1.2], [360, 390], [260, 450]),
  ],
  cloudy: [
    tier(['deck', 'layer'], [2, 3], [1, 1.35], [40, 110]),
    tier(['heap', 'deck'], [1, 2], [0.7, 1], [140, 200], [300, 450]),
    tier(['heap', 'layer'], [1, 2], [1, 1.4], [366, 398], [-60, 170]),
    tier(['heap', 'layer'], [1, 1], [1, 1.4], [350, 390], [250, 450]),
  ],
  fog: [
    tier(['layer', 'deck'], [1, 2], [1, 1.4], [70, 140]),
    tier(['layer'], [2, 3], [1, 1.5], [200, 300]),
    tier(['layer'], [1, 2], [1.2, 1.6], [366, 398]),
  ],
  rain: [
    tier(['rain', 'deck'], [2, 3], [1, 1.35], [70, 140]),
    tier(['heap', 'rain'], [1, 2], [0.7, 1], [200, 280], [240, 440]),
    tier(['layer', 'heap'], [1, 2], [1, 1.4], [366, 398]),
  ],
  heavyRain: [
    tier(['rain', 'deck'], [3, 4], [1.15, 1.5], [64, 112]),
    tier(['tower'], [0, 1], [1.34, 1.42], [386, 398], [40, 130]),
    tier(['rain'], [1, 2], [0.8, 1.1], [220, 300], [240, 440]),
    tier(['layer'], [1, 2], [1.2, 1.6], [366, 398]),
  ],
  sleet: [
    tier(['deck', 'rain'], [2, 3], [1.05, 1.45], [60, 140]),
    tier(['heap', 'deck'], [1, 2], [0.7, 1], [200, 280], [240, 440]),
    tier(['layer'], [1, 2], [1.1, 1.5], [366, 398]),
  ],
  snow: [
    tier(['deck', 'layer'], [2, 3], [1.05, 1.45], [56, 136]),
    tier(['heap', 'deck'], [1, 2], [0.7, 1], [200, 280], [240, 440]),
    tier(['heap', 'layer'], [1, 2], [1, 1.4], [366, 398]),
  ],
  thunderstorm: [
    tier(['rain', 'deck'], [2, 3], [1.1, 1.5], [56, 112]),
    tier(['tower'], [0, 1], [1.34, 1.42], [386, 398], [40, 130]),
    tier(['layer'], [1, 2], [1.2, 1.6], [370, 398]),
  ],
};

/** Shapes of a few constellations, in sky units around their first star. */
const CONSTELLATIONS: readonly (readonly (readonly [number, number])[])[] = [
  [[0, 0], [16, 4], [28, 10], [40, 14], [42, 28], [62, 32], [66, 16]], // the Plough
  [[0, 0], [8, -3], [16, -6], [-12, -28], [26, -30], [-10, 22], [24, 20]], // Orion
  [[0, 0], [12, 10], [22, 2], [34, 12], [44, 0]], // Cassiopeia
];

function starField(ctx: KitContext, opacity: number, avoid: readonly [number, number] | null): PrimitiveNode[] {
  const field = rand(ctx.slow, 'stars');
  const dots: PrimitiveNode[] = [];
  const clear = (x: number, y: number) => !avoid || Math.hypot(x - avoid[0], y - avoid[1]) > 36;
  const star = (x: number, y: number, r: number, color: string, alpha: number) => {
    dots.push(circle(x, y, r, color, { opacity: alpha }));
    if (r > 1.35) dots.push(path(`M${x} ${y - r * 3}L${x + r * 0.45} ${y}L${x} ${y + r * 3}L${x - r * 0.45} ${y}Z M${x - r * 3} ${y}L${x} ${y - r * 0.45}L${x + r * 3} ${y}L${x} ${y + r * 0.45}Z`, color, { opacity: alpha * 0.65 }));
  };
  for (let i = 0; i < 58; i++) {
    const x = Math.round(field.range(0, 400) * 10) / 10, y = Math.round(330 * field.next() ** 1.35 * 10) / 10;
    const big = field.chance(0.1), r = big ? field.range(1.3, 1.9) : field.range(0.45, 1.05);
    const tint = field.next(), color = tint < 0.72 ? '#FFF8E2' : tint < 0.86 ? '#FFE2C4' : '#DDEAFF';
    if (clear(x, y)) star(x, y, r, color, field.range(0.4, 1));
  }
  if (field.chance(0.55)) {
    const shape = field.pick(CONSTELLATIONS), right = field.chance(0.6), s = field.range(0.85, 1.1);
    const ox = right ? field.range(262, 320) : field.range(30, 150), oy = field.range(right ? 30 : 22, right ? 70 : 56) + (shape === CONSTELLATIONS[1] ? 30 : 0);
    for (const [dx, dy] of shape) {
      const x = Math.round((ox + dx * s) * 10) / 10, y = Math.round((oy + dy * s) * 10) / 10;
      if (clear(x, y)) star(x, y, field.range(1.15, 1.6), '#FFF8E2', field.range(0.8, 1));
    }
  }
  return [group(dots, { opacity })];
}

interface Placed { id: string; x: number; y: number; scale: number; base: number }

function placeClouds(ctx: KitContext, random: Rand, celestialAt: readonly [number, number] | null, celestialR: number): Placed[] {
  const shapes = eligible(SKY.filter((item) => item.kind === 'cloud'), ctx);
  const placed: Placed[] = [];
  CLOUD_DECK[ctx.condition].forEach((t) => {
    const pool = shapes.filter((item) => item.tags.some((tag) => t.tags.includes(tag)));
    const count = random.int(t.count[0], t.count[1]);
    const [x0, x1] = t.x ?? [-30, 430];
    // One slot per cloud across the tier, visited in a shuffled order, so they spread.
    const slots = Array.from({ length: count }, (_, i) => i);
    for (let i = slots.length - 1; i > 0; i--) { const j = random.int(0, i); [slots[i], slots[j]] = [slots[j], slots[i]]; }
    for (const slot of slots) {
      const shape = weighted(pool, random);
      if (!shape) break;
      for (let attempt = 0; attempt < 4; attempt++) {
        const scale = random.range(t.scale[0], t.scale[1]);
        const w = shape.size.w * scale, h = shape.size.h * scale;
        const cx = x0 + ((slot + random.range(0.1, 0.9)) / count) * (x1 - x0), base = random.range(t.base[0], t.base[1]);
        const left = cx - w / 2, top = base - h;
        if (celestialAt && !ctx.overcast) {
          const nx = Math.max(left, Math.min(celestialAt[0], left + w)), ny = Math.max(top, Math.min(celestialAt[1], base));
          if (Math.hypot(nx - celestialAt[0], ny - celestialAt[1]) < celestialR) continue;
        }
        placed.push({ id: shape.id, x: Math.round(left * 10) / 10, y: Math.round(top * 10) / 10, scale: Math.round(scale * 1000) / 1000, base });
        break;
      }
    }
  });
  // Higher clouds behind lower ones: the deck recedes toward the horizon.
  return placed.sort((a, b) => a.base - b.base);
}

/** Effects are rare; storms and holidays show theirs more often. */
function effectChance(ctx: KitContext, effects: readonly SkyItem[]): number {
  if (ctx.holiday !== 'none' && effects.some((item) => item.gate?.holidays)) return 0.7;
  return ctx.condition === 'thunderstorm' ? 0.6 : 0.4;
}

export function skyNodes(ctx: KitContext, palette: ScenePalette, starOpacity: number, pin?: VarietyPins): { back: PrimitiveNode[]; front: PrimitiveNode[]; plan: SkyPlan } {
  const random = rand(ctx.seed, 'sky');
  const back: PrimitiveNode[] = [];
  const finish = (nodes: PrimitiveNode[]) => finishNodes(nodes, ctx, palette, 0, { light: false });

  const celestial = pin?.celestial === 'none' ? undefined : (pin?.celestial && SKY.find((item) => item.id === pin.celestial)) || celestialPick(ctx);
  const spot = celestial ? celestialSpot(ctx, celestial) : null;

  // Stars live in the landscape, behind cloud and hill rather than over them.
  let stars = 0;
  if (starOpacity > 0.02) {
    const field = starField(ctx, starOpacity, celestial?.tags.includes('moon') ? spot : null);
    stars = field[0].children.length;
    back.push(...field);
  }

  if (celestial && spot) back.push(translateNodes(spot[0], spot[1], finish(celestial.draw(ctx, random.fork('celestial')))));

  const effects = eligible(SKY.filter((item) => item.kind === 'skyfx'), ctx);
  const effectRoll = rand(ctx.seed, 'skyfx');
  const effect = pin?.skyfx === 'none' ? undefined : (pin?.skyfx && SKY.find((item) => item.id === pin.skyfx)) || (effectRoll.chance(effectChance(ctx, effects)) ? weighted(effects, effectRoll) : undefined);
  const effectNodes = effect ? finish(effect.draw(ctx, effectRoll.fork('draw'))) : [];
  const effectFront = Boolean(effect?.tags.includes('front'));
  if (!effectFront) back.push(...effectNodes);

  const celestialR = celestial ? (celestial.tags.includes('low') ? 40 : 46) : 0;
  const clouds = placeClouds(ctx, random, spot, celestialR);
  for (const cloud of clouds) {
    const shape = SKY.find((item) => item.id === cloud.id)!;
    back.push(translateNodes(cloud.x, cloud.y, finish(shape.draw(ctx, rand(ctx.seed, 'cloud', cloud.x))), cloud.scale));
  }
  if (effectFront) back.push(...effectNodes);

  const front: PrimitiveNode[] = [];
  if (ctx.condition === 'fog') {
    const banks = rand(ctx.seed, 'fog');
    front.push(group(Array.from({ length: 5 }, (_, i) => ellipse(banks.range(-40, 440), 300 + i * 40 + banks.range(-10, 10), banks.range(150, 260), banks.range(16, 28), palette.mist, { opacity: 0.55 }))));
  }
  return {
    back,
    front,
    plan: { celestial: celestial?.id ?? null, celestialAt: celestial ? spot : null, effect: effect?.id ?? null, clouds: clouds.map(({ id, x, y, scale }) => ({ id, x, y, scale })), stars },
  };
}
