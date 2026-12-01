import type { PrimitiveNode } from '../../../../animation/procedural/types';
import type { Rand } from '../../rand';
import { blob, circle, ellipse, mound, only, path, rect, smooth, stroke, taper, type Pt } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { KitContext, SceneryItem } from '../../types';
import { puddle, puddleWeather, ball, twig, leafHeap } from './shared';

/** Everyday props. */
export const ITEMS: SceneryItem[] = [
  // ---- everyday things ----
  {
    id: 'prop.log',
    title: 'A fallen log with moss on its back and a toadstool at the end.',
    kind: 'prop',
    tags: ['prop', 'forest', 'woods', 'glade', 'bog', 'small', 'ruins', 'highland'],
    size: { w: 64, h: 20 },
    draw: (_ctx, r) => [
      path('M-30 2Q-33 -7 -28 -14L24 -16Q27 -7 24 2Z', '$bark'),
      path('M-30 2Q-32 -3 -30 -5L25 -5Q26 -2 24 2Z', '$barkDark', { opacity: 0.5 }),
      stroke('M-20 -11L-6 -11.6M2 -8L14 -8.6', '$barkDark', 1, { opacity: 0.6 }),
      ellipse(24, -7, 5, 9, '$woodLight'),
      ellipse(24, -7, 2.6, 5, 'none', { stroke: '$woodDark', strokeWidth: 0.8 }),
      only('notSnowy', [path(mound(-12, -12, 14, 5, r, 5, 0.3), '$moss'), path(taper([[-26, 2], [-26, -3]], 2.4, 2), '$stalk'), path('M-30 -2.6Q-26 -8 -22 -2.6Z', '$mushroom')]),
      only('snowy', [path(mound(-3, -13, 28, 5, r, 6, 0.2), '$snow')]),
    ],
  },
  {
    id: 'prop.stumpAxe',
    title: 'A chopping stump with the axe left in it and chips about.',
    kind: 'prop',
    tags: ['prop', 'forest', 'woods', 'farm', 'village', 'small'],
    size: { w: 40, h: 36 },
    draw: (_ctx, r) => [
      path('M-15 3Q-11 0 -11 -6L-11 -16L11 -16L11 -6Q11 0 16 3Z', '$bark'),
      path('M3 -16L11 -16L11 -6Q11 0 16 3L5 3Z', '$barkDark', { opacity: 0.5 }),
      ellipse(0, -16, 11, 3.6, '$woodLight'),
      ellipse(0, -16, 6, 1.9, 'none', { stroke: '$wood', strokeWidth: 0.8 }),
      path(taper([[2, -17], [12, -30], [16, -35]], 2.6, 2.2), '$woodDark'),
      path('M-2 -15L1 -21L7 -18.6L5 -15Z', '#8C949A'), path('M1 -21L7 -18.6L6.4 -17L1.6 -19Z', '#C9D0D3'),
      path('M-24 2L-20 0.6L-19 2.4Z', '$woodLight'), path('M20 2L25 1L24 3Z', '$woodLight'), path('M-18 3L-15 2L-14 3.6Z', '$woodLight'),
      only('snowy', [path(mound(-3, -16.6, 9, 3, r, 4, 0.2), '$snow')]),
    ],
  },
  {
    id: 'prop.campfire',
    title: 'A small campfire in a ring of stones; it lights the ground after dark.',
    kind: 'prop',
    tags: ['prop', 'forest', 'woods', 'glade', 'coast', 'highland', 'small', 'dry'],
    gate: { wet: false, maxWind: 'windy' },
    weight: 0.5,
    size: { w: 42, h: 34 },
    draw: (_ctx, r) => {
      const flame = 'M0 -30Q-4 -22 -9 -16Q-12 -8 -6 -4Q0 -2 6 -4Q12 -8 8 -17Q6 -12 3 -14Q4 -22 0 -30Z';
      const core = 'M0 -18Q-2 -12 -4 -9Q-4 -5 0 -5Q4 -5 4 -9Q2 -12 0 -18Z';
      return [
        only('glow', [ellipse(0, 1, 32, 6, '$glow', { opacity: 0.28 }), ellipse(0, 1, 18, 3.6, '$glowHot', { opacity: 0.35 })]),
        path(taper([[-14, 0], [12, -8]], 4.4, 3.6), '$bark'), path(taper([[14, 0], [-10, -9]], 4.4, 3.6), '$barkDark'),
        only('day', [path('M0 -22Q-3 -16 -7 -12Q-9 -6 -4 -3Q0 -2 4 -3Q9 -6 6 -12Q5 -9 2 -10Q3 -16 0 -22Z', '#F2A23E'), path(core, '#F8D36A'), stroke('M1 -26Q-4 -34 2 -42Q6 -48 1 -54', '#B8B8B0', 2, { opacity: 0.5 })]),
        only('glow', [path(flame, '#FFB85C'), path(core, '#FFE08A')]),
        ...[-18, -10, 0, 10, 18].map((x) => path(mound(x, 3, 5, x === 0 ? 4 : 6, r, 4, 0.15), Math.abs(x) === 10 ? '$rockDark' : '$rock')),
        only('snowy', [path(mound(-18, -2.6, 4, 2, r, 3, 0.1), '$snow'), path(mound(18, -2.6, 4, 2, r, 3, 0.1), '$snow')]),
      ];
    },
  },
  {
    id: 'prop.wheelbarrow',
    title: 'A wheelbarrow parked mid-job, half full of something.',
    kind: 'prop',
    tags: ['prop', 'farm', 'garden', 'village', 'small', 'orchard'],
    size: { w: 58, h: 26 },
    draw: (_ctx, r) => {
      const tray = r.pick([['#B5402F', '#7E2A20'], ['#7E8F96', '#56656B'], ['#4E6F5E', '#344D40']]);
      const load = r.pick(['soil', 'stones', 'leaves']);
      return [
        stroke('M-4 -10L-26 -4', '$woodDark', 2.2), stroke('M-8 -7L-12 2M8 -7L5 2', '$woodDark', 1.8),
        ...(load === 'soil' ? [path(mound(0, -16, 16, 5, r, 5, 0.2), '#6B4A30')] : load === 'stones' ? [path(mound(-6, -16, 6, 5, r, 4, 0.1), '$rock'), path(mound(4, -16, 7, 6, r, 4, 0.1), '$rockLight'), path(mound(11, -16, 5, 4, r, 4, 0.1), '$rockDark')] : [path(mound(0, -16, 15, 6, r, 5, 0.3), '$leaf'), path(mound(-4, -16, 7, 4, r, 4, 0.3), '$leafLight')]),
        path('M-18 -17L20 -17L14 -6L-10 -6Z', tray[0]),
        path('M6 -17L20 -17L14 -6L4 -6Z', tray[1], { opacity: 0.6 }),
        rect(-19, -18.4, 40, 2.4, tray[1]),
        only('wet', [ellipse(0, -18, 12, 1.2, '$waterLight', { opacity: 0.7 })]),
        circle(19, -4, 6.4, '#3A3A36'), circle(19, -4, 2, '#8C949A'),
        only('snowy', [path(mound(0, -18, 18, 6, r, 5, 0.2), '$snow')]),
      ];
    },
  },
  {
    id: 'prop.picnic',
    title: 'A checked picnic blanket and basket. Whoever owns it has wandered off.',
    kind: 'prop',
    tags: ['prop', 'meadow', 'garden', 'glade', 'coast', 'small'],
    gate: { seasons: ['summer'], lights: ['day'], wet: false },
    weight: 0.6,
    size: { w: 66, h: 22 },
    draw: (_ctx, r) => [
      path('M-32 2L-20 -8L32 -8L22 2Z', '#C8453A'),
      ...[-12, 4, 18].map((x) => path(`M${x - 6} 2L${x + 4} -8L${x + 8} -8L${x - 2} 2Z`, '#F3E7C6', { opacity: 0.75 })),
      path('M-27 -2L28 -2L26 -0.4L-29 -0.4Z', '#F3E7C6', { opacity: 0.75 }),
      path('M-19 -6L30 -6L29.4 -5L-18 -5Z', '#F3E7C6', { opacity: 0.6 }),
      path('M8 -4L24 -4L22 -16L10 -16Z', '#B8864A'),
      path('M18 -4L24 -4L22 -16L17 -16Z', '#8E6234', { opacity: 0.6 }),
      stroke('M11 -16Q16 -27 21 -16', '#8E6234', 1.6),
      circle(-8, -8, 3, '#C2392F'), path('M-1 -6L-1 -15L1.6 -15L1.6 -6Z', '#5E8A45'),
      circle(r.range(-22, -16), -3, 2.2, '#E9B949'),
    ],
  },
  {
    id: 'prop.boot',
    title: 'One abandoned wellington boot. A flower has moved in.',
    kind: 'prop',
    tags: ['prop', 'meadow', 'farm', 'bog', 'village', 'coast', 'small', 'pond'],
    weight: 0.35,
    size: { w: 34, h: 26 },
    draw: (_ctx, r) => {
      const color = r.pick([['#3E5A3E', '#2A402A'], ['#E0B03A', '#B5862A'], ['#B5402F', '#7E2A20']]);
      const flower = [stroke('M-8 -16Q-10 -22 -7 -26', '$grass', 1.4), circle(-7, -27, 2.6, '$flowerB'), circle(-7, -27, 1, '$flowerA')];
      return [
        path('M-14 2L-14 -18L-2 -18L-2 -8L12 -6Q16 -4 15 2Z', color[0]),
        path('M-4 -18L-2 -18L-2 -8L12 -6Q16 -4 15 2L-4 2Z', color[1], { opacity: 0.45 }),
        rect(-15, 0, 31, 2.6, '#2B2A28'),
        ellipse(-8, -18, 6, 1.8, '#1E1D1B'),
        only('wet', [ellipse(-8, -18, 4.6, 1.2, '$waterLight', { opacity: 0.8 })]),
        only('spring', flower), only('summer', flower),
        only('snowy', [path(mound(-8, -18.4, 7, 3, r, 3, 0.2), '$snow'), path(mound(6, -6, 7, 2.4, r, 3, 0.2), '$snow')]),
      ];
    },
  },
  {
    id: 'prop.bucket',
    title: 'A tin bucket that fills itself when it rains.',
    kind: 'prop',
    tags: ['prop', 'farm', 'village', 'garden', 'small', 'orchard'],
    size: { w: 24, h: 24 },
    draw: (_ctx, r) => [
      path('M-9 -18L9 -18L7 2L-7 2Z', '#9AA3A8'),
      path('M3 -18L9 -18L7 2L2 2Z', '#6E777C', { opacity: 0.7 }),
      path('M-7 -18L-4 -18L-4.6 0L-6 0Z', '#C9D0D3', { opacity: 0.7 }),
      ellipse(0, -18, 9, 2.4, '#5E666A'),
      only('wet', [ellipse(0, -17.6, 7.6, 1.6, '$water'), ellipse(-1, -17.8, 2.6, 0.6, 'none', { stroke: '$waterLight', strokeWidth: 0.6 })]),
      stroke('M-9 -17Q0 -32 9 -17', '#6E777C', 1),
      only('snowy', [path(mound(0, -18.6, 9, 4, r, 4, 0.2), '$snow')]),
    ],
  },
  {
    id: 'prop.questionSign',
    title: 'A small sign that just says "?". Nobody knows who put it there.',
    kind: 'prop',
    tags: ['prop', 'meadow', 'ruins', 'highland', 'woods', 'glade', 'small'],
    weight: 0.3,
    size: { w: 30, h: 44 },
    draw: (_ctx, r) => {
      const tilt = r.range(-1.5, 1.5);
      return [
        path('M-1.6 3L-1.4 -26L1.6 -26L1.8 3Z', '$woodDark'),
        path(`M-13 ${f(-40 + tilt)}L13 ${f(-40 - tilt)}L13 ${f(-24 - tilt)}L-13 ${f(-24 + tilt)}Z`, '$wood'),
        path(`M-13 ${f(-27 + tilt)}L13 ${f(-27 - tilt)}L13 ${f(-24 - tilt)}L-13 ${f(-24 + tilt)}Z`, '$woodDark', { opacity: 0.5 }),
        stroke('M-3.2 -35.4Q-3.2 -38.6 0 -38.6Q3.4 -38.6 3.4 -35.6Q3.4 -33 0 -32.2L0 -30.4', '#3A2A1E', 1.8),
        circle(0, -27.6, 1.1, '#3A2A1E'),
        only('snowy', [path(`M-14 ${f(-39.4 + tilt)}Q0 ${f(-45)} 14 ${f(-39.6 - tilt)}Z`, '$snow')]),
      ];
    },
  },
  {
    id: 'prop.haybale',
    title: 'A round hay bale, rolled and left to think.',
    kind: 'prop',
    tags: ['prop', 'farm'],
    size: { w: 48, h: 34 },
    draw: (_ctx, r) => [
      path('M-20 2Q-24 -14 -14 -30L12 -31Q20 -14 12 2Z', '#D8B65A'),
      path('M-4 2Q4 -14 -2 -30L12 -31Q20 -14 12 2Z', '#B8964A', { opacity: 0.45 }),
      ellipse(12, -14.5, 9, 16.4, '#E6C874'),
      stroke('M12 -14.5Q15 -16 14 -19Q11 -22 8 -18Q6 -13 10 -9Q15 -6 18 -11', '#B8964A', 1.2),
      stroke('M-18 -10L4 -11M-17 -20L2 -21', '#C8A64E', 1, { opacity: 0.7 }),
      only('snowy', [path(mound(-2, -28, 16, 5, r, 4, 0.2), '$snow')]),
    ],
  },
  {
    id: 'prop.wagonWheel',
    title: 'Half a wagon wheel sunk in the ground. The wagon is a mystery.',
    kind: 'prop',
    tags: ['prop', 'dry', 'farm', 'ruins', 'small'],
    weight: 0.5,
    size: { w: 40, h: 22 },
    draw: (_ctx, r) => [
      ...[200, 235, 270, 305, 340].map((deg) => {
        const a = (deg * Math.PI) / 180;
        return stroke(`M0 2L${f(Math.cos(a) * 15)} ${f(2 + Math.sin(a) * 15)}`, '$wood', 1.8);
      }),
      stroke('M-16 2C-16 -19 16 -19 16 2', '$woodDark', 3.4),
      stroke('M-13.4 1C-13.4 -15 13.4 -15 13.4 1', '$wood', 1.2, { opacity: 0.8 }),
      ellipse(0, 0, 4, 3, '$woodDark'),
      only('notSnowy', [path('M-20 3C-22 -4 -18 -8 -16 -2C-15 -8 -11 -6 -12 3Z', '$grass')]),
      only('snowy', [path(mound(-8, -10, 8, 3.4, r, 3, 0.2), '$snow'), path(mound(0, 3, 22, 4, r, 4, 0.2), '$snow')]),
    ],
  },
  {
    id: 'prop.rowboat',
    title: 'A little rowboat pulled up on the bank, an oar left beside it.',
    kind: 'prop',
    tags: ['prop', 'pond', 'coast', 'small'],
    weight: 0.7,
    size: { w: 72, h: 22 },
    draw: (_ctx, r) => {
      const hull = r.pick([['#4E6F8F', '#34506B'], ['#B5402F', '#7E2A20'], ['#D9CFB4', '#A89C80']]);
      return [
        path(taper([[-34, 1], [-10, -10]], 2.4, 2), '$wood'), path(blob(-34, 0, 4.4, 1.8, r, 5, 0.1), '$wood'),
        path('M-30 -12L30 -14Q34 -14 32 -10Q26 2 -22 2Q-30 -2 -30 -12Z', hull[0]),
        path('M-27 -5Q4 -3 32 -9Q26 2 -22 2Q-28 -1 -27 -5Z', hull[1], { opacity: 0.7 }),
        path('M-31 -12L30 -14L30 -16.4L-31 -14.6Z', '$woodLight'),
        stroke('M-26 -8Q2 -7 30 -11', hull[1], 0.9, { opacity: 0.6 }),
        only('wet', [stroke('M-22 -13L6 -14.2', '#EAF2F0', 1, { opacity: 0.6 })]),
        only('snowy', [path(mound(0, -14, 28, 5, r, 5, 0.2), '$snow')]),
      ];
    },
  },
  {
    id: 'prop.appleCrate',
    title: 'A wooden crate heaped with apples in season, straw the rest of the year.',
    kind: 'prop',
    tags: ['prop', 'orchard', 'farm', 'village', 'small'],
    size: { w: 36, h: 28 },
    draw: (_ctx, r) => {
      const apples = (fills: string[]) => [[-9, -20], [-2, -21], [5, -20], [11, -19.6], [-5, -25], [3, -25.4]].map(([x, y]) => circle(x + r.range(-0.6, 0.6), y, 3.6, r.pick(fills)));
      return [
        only('summer', apples(['#C2392F', '#D9542F', '#B7B84A'])), only('autumn', apples(['#C2392F', '#D9542F', '#A8302A'])),
        only('spring', [path(mound(0, -17, 14, 5, r, 5, 0.3), '#D8B65A')]), only('winter', [path(mound(0, -17, 14, 5, r, 5, 0.3), '#C8A64E')]),
        rect(-16, -18, 32, 20, '$wood'),
        rect(4, -18, 12, 20, '$woodDark', { opacity: 0.45 }),
        stroke('M-16 -11.4L16 -11.4M-16 -4.6L16 -4.6', '$woodDark', 1.1),
        rect(-16, -18.4, 32, 2.4, '$woodLight'),
        only('snowy', [path(mound(0, -22, 15, 6, r, 5, 0.2), '$snow')]),
      ];
    },
  },
];
