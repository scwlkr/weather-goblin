import type { PrimitiveNode } from '../../../../animation/procedural/types';
import type { Rand } from '../../rand';
import { blob, circle, ellipse, mound, only, path, rect, smooth, stroke, taper, type Pt } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { KitContext, SceneryItem } from '../../types';
import { puddle, puddleWeather, ball, twig, leafHeap } from './shared';

/** Weather dressing: puddles, snowmen, leaf piles. */
export const ITEMS: SceneryItem[] = [
  // ---- puddles (the composer adds 1–3 when wet) ----
  {
    id: 'prop.puddle',
    title: 'A round puddle reflecting the sky. Rings when it rains, ice when it freezes.',
    kind: 'water',
    tags: ['puddle', 'small', 'meadow', 'farm', 'village', 'pond', 'bog'],
    gate: { when: puddleWeather },
    size: { w: 56, h: 10 },
    draw: (_ctx, r) => puddle(0, r.range(20, 26), r.range(4, 5.5), r),
  },
  {
    id: 'prop.puddlePair',
    title: 'A big puddle and its little sibling.',
    kind: 'water',
    tags: ['puddle', 'small', 'meadow', 'farm', 'village', 'bog'],
    gate: { when: puddleWeather },
    size: { w: 70, h: 10 },
    draw: (_ctx, r) => [...puddle(-10, r.range(16, 22), 4.4, r), ...puddle(r.range(18, 24), 8, 2.6, r)],
  },
  {
    id: 'prop.puddleLong',
    title: 'A long wandering puddle, with a leaf sailing on it in autumn.',
    kind: 'water',
    tags: ['puddle', 'small', 'meadow', 'farm', 'woods', 'bog'],
    gate: { when: puddleWeather },
    size: { w: 80, h: 10 },
    draw: (_ctx, r) => [
      ...puddle(0, r.range(32, 38), 4.2, r),
      only('autumn', [path('M6 -1Q10 -4 14 -1Q10 1 6 -1Z', '$leafLight'), stroke('M14 -1L16 -1.6', '$leafDark', 0.8)]),
    ],
  },
  // ---- snow (the composer adds one now and then when snowy) ----
  {
    id: 'prop.snowman',
    title: 'A proper snowman: coal eyes, carrot nose, stick arms, sometimes a hat.',
    kind: 'prop',
    tags: ['snowman', 'prop', 'small', 'meadow', 'village', 'garden', 'farm'],
    gate: { snowy: true },
    size: { w: 44, h: 58 },
    draw: (_ctx, r) => {
      const hat = r.pick(['top', 'bucket', 'none']), scarf = r.pick(['#B5402F', '#3E6F8E', '#D9A43A']);
      return [
        ...ball(0, -10, 15, 12, r), ...ball(0, -29, 11, 9.5, r),
        twig([[-9, -30], [-18, -36], [-22, -42]]), twig([[9, -30], [18, -34], [24, -32]]), twig([[-18, -36], [-20, -32]], 1.2),
        ...ball(0, -44, 8.5, 8, r),
        path('M-8 -38Q0 -34 8 -38L8 -35Q0 -31 -8 -35Z', scarf), path('M4 -36L8 -26L4.5 -25.5L2 -35Z', scarf),
        circle(-3, -46, 1.2, '#20231D'), circle(2.6, -46.4, 1.2, '#20231D'),
        path('M0 -44L8 -42.6L0 -42.2Z', '#E07A2E'),
        circle(0, -29, 1.1, '#20231D'), circle(0, -24, 1.1, '#20231D'),
        ...(hat === 'top' ? [rect(-6, -60, 12, 9, '#2B2A28'), rect(-9, -52.5, 18, 2.4, '#2B2A28')] : hat === 'bucket' ? [path('M-7 -51L-5.4 -61L5.4 -61L7 -51Z', '#8C949A'), path('M1 -51L2.6 -61L5.4 -61L7 -51Z', '#6A7277', { opacity: 0.7 })] : []),
      ];
    },
  },
  {
    id: 'prop.snowGoblin',
    title: 'A lopsided snow-goblin, clearly built by Gub: huge ears, potato nose.',
    kind: 'prop',
    tags: ['snowman', 'prop', 'small', 'meadow', 'village', 'farm', 'woods'],
    gate: { snowy: true },
    weight: 0.8,
    size: { w: 60, h: 48 },
    draw: (_ctx, r) => [
      ...ball(0, -11, 16, 13, r),
      ...ball(3, -32, 13, 11, r),
      path('M-8 -36Q-22 -42 -34 -40Q-26 -31 -9 -30Z', '$snow'), path('M14 -36Q26 -42 36 -42Q30 -32 15 -29Z', '$snow'),
      path('M15 -33Q26 -38 33 -40Q28 -33 15 -30Z', '$snowShade', { opacity: 0.7 }),
      path('M-13 -8Q0 -2 14 -9L12 -2Q4 0 -2 -2L-6 1L-9 -3Z', '#9A4F32'),
      stroke('M-5 -40L1 -39M6 -38.6L11 -40', '#5E4632', 1.4),
      circle(-2, -36, 1.4, '#20231D'), circle(8, -35, 1.1, '#20231D'),
      path(blob(4, -30, 4.8, 3.6, r, 6, 0.2), '#A88050'),
      path('M-1 -25L0.4 -22L1.6 -25Z', '#E9E1CC'), path('M6 -25L7.2 -22.4L8.4 -25Z', '#E9E1CC'),
      twig([[14, -14], [26, -20], [30, -28]]), twig([[26, -20], [30, -18]], 1.2),
      stroke('M1 -42L0 -48M4 -42.6L5.4 -48M-2 -41.6L-4.6 -46', '#5E4632', 1.2),
    ],
  },
  {
    id: 'prop.snowmanTrio',
    title: 'Three tiny snowmen in a row. One has already fallen over.',
    kind: 'prop',
    tags: ['snowman', 'prop', 'small', 'meadow', 'village', 'garden'],
    gate: { snowy: true },
    weight: 0.6,
    size: { w: 56, h: 26 },
    draw: (_ctx, r) => [
      ...[-18, -3].flatMap((x, i) => [...ball(x, -6, 6.5, 5.5, r), ...ball(x, -16, 4.6, 4.4, r), circle(x - 1.4, -17, 0.8, '#20231D'), circle(x + 1.4, -17, 0.8, '#20231D'), path(`M${x} -16L${x + 4 + i} -15.4L${x} -15Z`, '#E07A2E')]),
      ...ball(16, -5, 6.5, 5.5, r), ...ball(26, -4, 4.4, 4, r),
      circle(27, -5, 0.8, '#20231D'), path('M27 -3L28 1L26 -3Z', '#E07A2E'),
    ],
  },
  // ---- autumn leaf piles ----
  {
    id: 'prop.leafPile',
    title: 'A raked pile of leaves, just waiting to be jumped in.',
    kind: 'prop',
    tags: ['leafPile', 'prop', 'small', 'meadow', 'village', 'garden', 'woods', 'farm', 'orchard'],
    gate: { seasons: ['autumn'], snowy: false },
    size: { w: 54, h: 20 },
    draw: (_ctx, r) => leafHeap(0, 26, 18, r),
  },
  {
    id: 'prop.leafPileRake',
    title: 'A leaf pile with the rake still standing in it. Job half done.',
    kind: 'prop',
    tags: ['leafPile', 'prop', 'small', 'meadow', 'village', 'garden', 'farm', 'orchard'],
    gate: { seasons: ['autumn'], snowy: false },
    size: { w: 60, h: 48 },
    draw: (_ctx, r) => [
      path(taper([[6, -8], [16, -46]], 2.6, 2.2), '$wood'),
      ...leafHeap(-4, 26, 16, r),
      path('M10 -6L22 -10L22.6 -8L11 -3.6Z', '#7C7F80'),
      ...[0, 1, 2, 3].map((i) => stroke(`M${f(12 + i * 3)} ${f(-6 - i * 1)}L${f(11 + i * 3)} ${f(-1 - i * 1)}`, '#7C7F80', 0.9)),
    ],
  },
];
