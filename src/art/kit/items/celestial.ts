import type { PrimitiveNode } from '../../../animation/procedural/types';
import { eligible } from '../context';
import { rand, weighted } from '../rand';
import { circle, group, path, smooth, stroke, taper, type Pt } from '../shapes';
import type { KitContext, SkyItem } from '../types';

/**
 * The sun and the moon. Drawn around a centre origin; sky.ts places the pick at
 * a spot from `celestialSpot`. Items tagged `low` sit on the left horizon (a
 * setting sun, a rising harvest moon) where the far hills cut them off; all
 * others sit upper right, clear of the temperature. Not relit: colours here are
 * what the light looks like.
 */

/** Moon disc with the real phase. 0 new, 0.5 full; waxing lit on the right. */
export function moonPhasePath(phase: number, radius: number): string {
  const p = ((phase % 1) + 1) % 1;
  const waxing = p < 0.5;
  const k = Math.cos(p * Math.PI * 2); // 1 new … -1 full
  const rx = Math.abs(k) * radius;
  const R = radius;
  // Lit limb (semicircle), then the terminator back to the top.
  const limb = waxing ? `M0 ${-R}A${R} ${R} 0 0 1 0 ${R}` : `M0 ${-R}A${R} ${R} 0 0 0 0 ${R}`;
  const gibbous = k < 0;
  const sweep = waxing ? (gibbous ? 1 : 0) : (gibbous ? 0 : 1);
  return `${limb}A${rx.toFixed(2)} ${R} 0 0 ${sweep} 0 ${-R}Z`;
}

/** Whether a point on a moon of radius R is on the lit side for this phase. */
function litAt(phase: number, R: number, x: number, y: number, margin: number): boolean {
  const p = ((phase % 1) + 1) % 1, k = Math.cos(p * Math.PI * 2);
  const s = Math.sqrt(Math.max(0, 1 - (y * y) / (R * R))) * R;
  return p < 0.5 ? x - margin > k * s : x + margin < -k * s;
}

/** Upper right, clear of the temperature (x < 260, y 100–330), the header and Gub's head. */
// Below the header row (location and menu end near y 100 on a phone) and above Gub's ears (y ≈ 175).
// Clear of the menu button too (x ≳ 345, y 70–115 on a phone).
export const CELESTIAL_SPOTS: readonly (readonly [number, number])[] = [[300, 132], [322, 128], [272, 138], [288, 124], [330, 140]];
/** The left horizon under the copy, where the far hills cut a low disc. */
export const LOW_SPOTS: readonly (readonly [number, number])[] = [[56, 356], [82, 350], [40, 360], [106, 348]];

/** The celestial the scene would pick (sky.ts honours a pin first). */
export function celestialPick(ctx: KitContext): SkyItem | undefined {
  return weighted(eligible(CELESTIAL_ITEMS, ctx), rand(ctx.slow, 'celestial-pick'));
}

/** Where a celestial sits. Sky effects use this to find the sun or the moon. */
export function celestialSpot(ctx: KitContext, item: SkyItem | undefined): readonly [number, number] {
  const low = item?.tags.includes('low');
  const spots = low ? LOW_SPOTS : CELESTIAL_SPOTS;
  return spots[rand(ctx.slow, low ? 'celestial-low' : 'celestial').int(0, spots.length - 1)];
}

const veil = (ctx: KitContext) => (!ctx.overcast ? 1 : ctx.condition === 'fog' || ctx.condition === 'cloudy' ? 0.45 : 0.2);

const MARIA: readonly (readonly [number, number, number])[] = [[-5, -4, 0.2], [6, 5, 0.15], [-2, 9, 0.12], [8, -7, 0.1], [-10, 4, 0.11], [2, -11, 0.09]];

/** The real-phase moon: soft glow, faint earthshine at night, maria only on the lit side. */
function moon(ctx: KitContext, R: number, colors: { lit: string; maria: string; glow: string }, glow = 1): PrimitiveNode[] {
  const full = 1 - Math.abs(ctx.moon - 0.5) * 2;
  const night = ctx.light === 'night';
  const nodes: PrimitiveNode[] = [
    circle(0, 0, R * 2.4, colors.glow, { opacity: (night ? 0.05 + 0.1 * full : 0.04) * glow }),
    circle(0, 0, R * 1.55, colors.glow, { opacity: (night ? 0.06 + 0.12 * full : 0.05) * glow }),
  ];
  // Earthshine: a whisper lighter than the night sky, never a dark ball on a bright one.
  if (night) nodes.push(circle(0, 0, R, '#DCE6E4', { opacity: 0.1 }));
  nodes.push(path(moonPhasePath(ctx.moon, R), colors.lit));
  for (const [mx, my, mr] of MARIA) {
    const x = (mx / 18) * R, y = (my / 18) * R, r = mr * R;
    if (litAt(ctx.moon, R, x, y, r * 1.1)) nodes.push(circle(x, y, r, colors.maria, { opacity: 0.5 }));
  }
  return nodes;
}

/** A wobbly ring for heat shimmer and halos. */
const ring = (radius: number, wobble: number, lobes: number, phase: number): string =>
  smooth(Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2, rr = radius + Math.sin(a * lobes + phase) * wobble;
    return [Math.cos(a) * rr, Math.sin(a) * rr] as Pt;
  }));

export const CELESTIAL_ITEMS: SkyItem[] = [
  {
    id: 'celestial.sun',
    title: 'A soft sun with halo rings and, some days, little rays; pale through cloud.',
    kind: 'celestial',
    tags: ['sun'],
    gate: { lights: ['day'] },
    weight: 2,
    size: { w: 100, h: 100 },
    draw: (ctx, r) => {
      const rays = !ctx.overcast && r.chance(0.5);
      const spin = r.range(0, Math.PI);
      return [group([
        circle(0, 0, 46, '#FFF3C2', { opacity: 0.16 }),
        circle(0, 0, 33, '#FFEBA8', { opacity: 0.32 }),
        ...(rays ? Array.from({ length: 10 }, (_, i) => {
          const a = spin + (i / 10) * Math.PI * 2, r0 = 28, r1 = i % 2 ? 37 : 42;
          return path(taper([[Math.cos(a) * r0, Math.sin(a) * r0], [Math.cos(a) * r1, Math.sin(a) * r1]], 4.5, 1), '#FFE6A0', { opacity: 0.55 });
        }) : []),
        circle(0, 0, 22, ctx.overcast ? '#FFF6DC' : '#FFDF86'),
        path('M12.6 -18A22 22 0 0 1 3.8 21.7A26 26 0 0 0 12.6 -18Z', '#F2C462', { opacity: ctx.overcast ? 0.15 : 0.45 }),
        circle(-7, -7, 9, '#FFF7DA', { opacity: 0.6 }),
      ], { opacity: veil(ctx) })];
    },
  },
  {
    id: 'celestial.hotSun',
    title: 'A white-hot sun throbbing with wobbly heat rings.',
    kind: 'celestial',
    tags: ['sun'],
    gate: { lights: ['day'], minF: 87, overcast: false },
    weight: 4,
    size: { w: 160, h: 160 },
    draw: (_ctx, r) => {
      const phase = r.range(0, 6);
      return [
        circle(0, 0, 78, '#FFE9B0', { opacity: 0.12 }),
        circle(0, 0, 48, '#FFEFC0', { opacity: 0.28 }),
        stroke(ring(38, 1.6, 7, phase), '#FFF4D2', 2.2, { opacity: 0.5 }),
        stroke(ring(54, 2.4, 9, phase + 1), '#FFF1C4', 2, { opacity: 0.32 }),
        stroke(ring(70, 3, 11, phase + 2), '#FFF1C4', 1.6, { opacity: 0.2 }),
        circle(0, 0, 27, '#FFEFB0'),
        circle(0, 0, 21, '#FFFBEA'),
        circle(-8, -8, 7, '#FFFFFF', { opacity: 0.7 }),
      ];
    },
  },
  {
    id: 'celestial.lowSun',
    title: 'A big low sun sinking (or rising) behind the left hills, barred with cloud.',
    kind: 'celestial',
    tags: ['sun', 'low'],
    gate: { lights: ['twilight'], conditions: ['clear', 'partlyCloudy', 'cloudy'] },
    weight: 2,
    size: { w: 130, h: 130 },
    draw: (ctx, r) => {
      const dawn = ctx.time === 'dawn';
      const disc = dawn ? '#FAC27A' : '#F2955A', halo = dawn ? '#FCE2AE' : '#F5AE86', bar = dawn ? '#E6A27C' : '#B9677A';
      const bars = r.int(1, 2);
      return [group([
        circle(0, 0, 62, halo, { opacity: 0.16 }),
        circle(0, 0, 42, halo, { opacity: 0.3 }),
        circle(0, 0, 29, disc),
        circle(-8, -9, 13, dawn ? '#FFE3A6' : '#F8BD7C', { opacity: 0.55 }),
        ...Array.from({ length: bars }, (_, i) => {
          const y = 6 + i * r.range(9, 12), w = r.range(56, 90), x = r.range(-24, 16);
          return path(smooth([[x - w / 2, y + 1], [x - w * 0.1, y - 4.5], [x + w / 2, y - 1], [x + w * 0.15, y + 3.5]], true, 0.9), bar, { opacity: 0.6 });
        }),
      ], { opacity: ctx.condition === 'cloudy' ? 0.55 : 1 })];
    },
  },
  {
    id: 'celestial.moon',
    title: "Tonight's actual moon phase, with a whisper of earthshine on the dark side.",
    kind: 'celestial',
    tags: ['moon'],
    gate: { lights: ['night', 'twilight'] },
    size: { w: 90, h: 90 },
    draw: (ctx) => [group(moon(ctx, 18, { lit: ctx.light === 'night' ? '#F2E9C4' : '#F6F0DA', maria: '#D8CFA6', glow: '#FFF6D8' }), { opacity: ctx.overcast ? 0.5 : 1 })],
  },
  {
    id: 'celestial.frostMoon',
    title: 'A cold white moon wearing a 22° halo ring on a frosty clear night.',
    kind: 'celestial',
    tags: ['moon'],
    gate: { lights: ['night'], maxF: 37, conditions: ['clear', 'partlyCloudy'] },
    weight: 2,
    size: { w: 110, h: 110 },
    draw: (ctx) => [
      stroke('M0 -47A47 47 0 1 1 0 47A47 47 0 1 1 0 -47Z', '#E3EEF2', 3.2, { opacity: 0.26 }),
      stroke('M0 -43A43 43 0 1 1 0 43A43 43 0 1 1 0 -43Z', '#F4D9C6', 1.4, { opacity: 0.14 }),
      ...moon(ctx, 16, { lit: '#F4F6EE', maria: '#CBD3D2', glow: '#E8F2F6' }),
    ],
  },
  {
    id: 'celestial.harvestMoon',
    title: 'A huge amber harvest moon heaving itself over the left hills.',
    kind: 'celestial',
    tags: ['moon', 'low'],
    gate: { lights: ['night', 'twilight'], seasons: ['autumn'], overcast: false, when: (ctx) => ctx.moon > 0.4 && ctx.moon < 0.6 },
    weight: 4,
    size: { w: 140, h: 140 },
    draw: (ctx) => moon(ctx, 30, { lit: '#F0B464', maria: '#C98346', glow: '#F7C77A' }, 1.6),
  },
];
