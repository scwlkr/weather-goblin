import { circle, ellipse, group, only, path, smooth, stroke, taper, type Pt } from '../shapes';
import { formatNumber as f } from '../svg';
import type { KitContext, SceneryItem } from '../types';

/**
 * Meadow marks: tiny, many, strewn by the composer over the main hill (~84 per
 * scene, scaled 0.3–0.75). Keep each one a handful of nodes; the landscape
 * budget is shared. Ground contact (0,0), up is -y.
 */
const TUFT = 'M0 0C-15-15-17-30-11-31C-5-32-1-12 0-7C-3-36 7-49 12-43C17-37 7-15 4-5C15-29 25-32 26-25C27-18 13-6 8 0Z';

/** A leaf blade from the ground: a pointed curve, `w` wide. */
const blade = (tip: Pt, w: number, bend = 0.3) => {
  const [x, y] = tip;
  return `M${f(-w / 2)} 0Q${f(x * bend - w)} ${f(y * 0.55)} ${f(x)} ${f(y)}Q${f(x * bend + w * 0.6)} ${f(y * 0.5)} ${f(w / 2)} 0Z`;
};
const notSnowy = { snowy: false } as const;
/** A serrated fern frond along a curve a→b→c. */
function frond(a: Pt, b: Pt, c: Pt, width: number, teeth: number): string {
  const n = teeth * 2 + 1;
  const pts = Array.from({ length: n + 1 }, (_, i): Pt => {
    const t = i / n, u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  });
  const left: Pt[] = [], right: Pt[] = [];
  pts.forEach((p, i) => {
    const prev = pts[Math.max(0, i - 1)], next = pts[Math.min(n, i + 1)];
    const dx = next[0] - prev[0], dy = next[1] - prev[1], len = Math.hypot(dx, dy) || 1, t = i / n;
    const w = (width / 2) * Math.pow(1 - t, 0.6) * Math.min(1, t * 4 + 0.15) * (i % 2 ? 1 : 0.6);
    left.push([p[0] - (dy / len) * w, p[1] + (dx / len) * w]);
    right.push([p[0] + (dy / len) * w, p[1] - (dx / len) * w]);
  });
  return 'M' + [...left, ...right.reverse()].map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + 'Z';
}
const hotDry = (ctx: KitContext) => !ctx.snowy && !ctx.wet && (ctx.hot || (ctx.season === 'summer' && ctx.tempF >= 77));

export const FLORA_ITEMS: SceneryItem[] = [
  {
    id: 'flora.tuft',
    title: 'The established grass tuft.',
    kind: 'flora',
    tags: ['grass'],
    weight: 5,
    size: { w: 42, h: 48 },
    draw: (_ctx, r) => [path(TUFT, r.chance(0.66) ? '$grass' : '$lightGrass', { opacity: r.range(0.55, 0.95) }), only('snowy', [path('M-10-22C-6-27 6-30 12-24C6-24 -2-22 -10-22Z', '$snow', { opacity: 0.8 })])],
  },
  {
    id: 'flora.daisy',
    title: 'A daisy on a bent stem.',
    kind: 'flora',
    tags: ['flower'],
    gate: { seasons: ['spring', 'summer'], snowy: false },
    weight: 2,
    size: { w: 24, h: 40 },
    draw: (_ctx, r) => {
      const head: [number, number] = [r.range(-6, 6), -34];
      return [
        stroke(`M0 0Q${head[0] * 0.2} -18 ${head[0]} ${head[1]}`, '$grass', 3),
        group(Array.from({ length: 6 }, (_, i) => {
          const a = (i / 6) * Math.PI * 2;
          return circle(head[0] + Math.cos(a) * 6, head[1] + Math.sin(a) * 6, 4.4, r.chance(0.5) ? '$flowerC' : '$flowerB');
        })),
        circle(head[0], head[1], 3.6, '$flowerA'),
      ];
    },
  },
  {
    id: 'flora.tulip',
    title: 'A single tulip cup, standing very upright about it.',
    kind: 'flora',
    tags: ['flower'],
    gate: { seasons: ['spring'], snowy: false },
    size: { w: 20, h: 40 },
    draw: (_ctx, r) => {
      const x = r.range(-3, 3), c = r.pick([['#D9442F', '#A8301F'], ['#F2C14E', '#C8932E'], ['#E58FA6', '#B95A75'], ['#F4EEE0', '#CFC6B0']]);
      return [
        stroke(`M0 0Q${f(x * 0.3)} -16 ${f(x)} -28`, '$grass', 2.6),
        path(blade([-9, -20], 6), '$grass'),
        path(`M${f(x - 6)} -36Q${f(x - 7)} -26 ${f(x)} -25Q${f(x + 7)} -26 ${f(x + 6)} -36L${f(x + 3)} -32L${f(x)} -38L${f(x - 3)} -32Z`, c[0]),
        path(`M${f(x)} -25Q${f(x + 7)} -26 ${f(x + 6)} -36L${f(x + 3)} -32Z`, c[1], { opacity: 0.6 }),
      ];
    },
  },
  {
    id: 'flora.poppy',
    title: 'A red poppy nodding on a thin stem.',
    kind: 'flora',
    tags: ['flower'],
    gate: { seasons: ['summer'], snowy: false },
    weight: 1.5,
    size: { w: 22, h: 40 },
    draw: (_ctx, r) => {
      const x = r.range(-6, 6);
      return [
        stroke(`M0 0Q${f(x * 0.1)} -20 ${f(x)} -32`, '$grass', 2),
        path(`M${f(x - 7)} -33Q${f(x - 8)} -42 ${f(x)} -41Q${f(x + 8)} -42 ${f(x + 7)} -33Q${f(x)} -29 ${f(x - 7)} -33Z`, '#D9442F'),
        circle(x + 1, -35, 2, '#2B2320'),
      ];
    },
  },
  {
    id: 'flora.dandelion',
    title: 'A dandelion: yellow in spring, a seed clock by summer.',
    kind: 'flora',
    tags: ['flower', 'grass'],
    gate: { seasons: ['spring', 'summer'], snowy: false },
    weight: 1.5,
    size: { w: 26, h: 36 },
    draw: (_ctx, r) => {
      const x = r.range(-4, 4);
      return [
        path('M0 0C-8-2-13-5-12-8C-8-6-4-4 0-2C4-4 8-6 12-8C13-5 8-2 0 0Z', '$grass'),
        stroke(`M0 0Q${f(x * 0.2)} -14 ${f(x)} -26`, '$lightGrass', 1.6),
        only('spring', [circle(x, -28, 5, '#F2C94A'), circle(x - 1.4, -29.4, 2.4, '#F8DE7E')]),
        only('summer', [circle(x, -30, 7, '#F4F2E8', { opacity: 0.8 }), circle(x, -30, 1.6, '#B8B09A')]),
      ];
    },
  },
  {
    id: 'flora.clover',
    title: 'A clover patch. It is never the four-leaf one.',
    kind: 'flora',
    tags: ['grass'],
    gate: notSnowy,
    weight: 1.5,
    size: { w: 24, h: 18 },
    draw: (_ctx, r) => {
      const x = r.range(-3, 3);
      return [
        stroke(`M0 0L${f(x)} -10`, '$grass', 1.4),
        circle(x - 4, -12, 4, '$grass'), circle(x + 4, -12, 4, '$grass'), circle(x, -16, 4, '$lightGrass'),
        only('summer', [circle(x + 9, -16, 3.2, '#EBD3DA'), circle(x + 8.4, -17, 1.4, '#F7EEF0')]),
      ];
    },
  },
  {
    id: 'flora.cattail',
    title: 'Reeds with one brown cattail, for wet ground.',
    kind: 'flora',
    tags: ['reed'],
    size: { w: 20, h: 50 },
    draw: (_ctx, r) => {
      const x = r.range(-2, 4);
      return [
        only('leafy', [path(blade([-8, -40], 4, 0.4), '$leafDark'), path(blade([10, -32], 4, 0.4), '$grass')]),
        only('bare', [path(blade([-8, -40], 4, 0.4), '#9C8A5C'), path(blade([10, -32], 4, 0.4), '#B8A26A')]),
        stroke(`M0 0Q${f(x * 0.4)} -24 ${f(x)} -38`, '#7E7A4E', 1.4),
        path(`M${f(x - 2.6)} -38Q${f(x - 3)} -47 ${f(x)} -48Q${f(x + 3)} -47 ${f(x + 2.6)} -38Z`, '#6B4A30'),
        only('snowy', [ellipse(x - 0.4, -47.5, 2.6, 1.4, '$snow')]),
      ];
    },
  },
  {
    id: 'flora.mushrooms',
    title: 'Two little toadstools that came up overnight.',
    kind: 'flora',
    tags: ['mushroom'],
    gate: { snowy: false, when: (ctx) => ctx.season !== 'winter' },
    size: { w: 26, h: 20 },
    draw: (_ctx, r) => {
      const cap = r.pick(['$mushroom', '#B98A52', '#8E6A4A']);
      const one = (x: number, s: number) => [
        path(taper([[x, 0], [x + 0.5, -9 * s]], 3 * s, 2.4 * s), '$stalk'),
        path(`M${f(x - 6 * s)} ${f(-8 * s)}Q${f(x)} ${f(-18 * s)} ${f(x + 6 * s)} ${f(-8 * s)}Z`, cap),
      ];
      return [...one(-4, 1), ...one(6, r.range(0.55, 0.75)), circle(-6, -12, 1.2, '$stalk')];
    },
  },
  {
    id: 'flora.fern',
    title: 'One fern frond, curling at the tip in spring.',
    kind: 'flora',
    tags: ['fern'],
    gate: notSnowy,
    size: { w: 30, h: 36 },
    draw: (_ctx, r) => {
      const tip: Pt = [r.range(13, 18), -22];
      return [
        path(frond([0, 0], [-4, -24], [-r.range(13, 17), -18], 10, 6), '$leafDark'),
        path(frond([0, 0], [2, -28], tip, 11, 7), r.chance(0.5) ? '$leaf' : '$leafLight'),
        only('spring', [stroke('M-1 0Q-3 -16 1 -24Q4 -28 6 -25Q7 -22 4 -22', '$lightGrass', 1.8)]),
      ];
    },
  },
  {
    id: 'flora.lavender',
    title: 'A few spikes of lavender for the bees that are not drawn.',
    kind: 'flora',
    tags: ['flower'],
    gate: { seasons: ['summer'], snowy: false },
    size: { w: 22, h: 40 },
    draw: (_ctx, r) => [
      ...[-1, 0, 1].flatMap((u) => {
        const tip: Pt = [u * 8 + r.range(-1, 1), -30 - (1 - Math.abs(u)) * 6];
        return [stroke(`M${f(u * 2)} 0Q${f(u * 4)} -14 ${f(tip[0])} ${f(tip[1] + 8)}`, '#7E8C66', 1.4), path(taper([[tip[0], tip[1] + 9], [tip[0] + u, tip[1]]], 4.4, 2), u ? '#8E7CC3' : '#A592D6')];
      }),
    ],
  },
  {
    id: 'flora.crocus',
    title: 'A crocus that comes up early, through the last snow if it must.',
    kind: 'flora',
    tags: ['flower'],
    gate: { seasons: ['spring'] },
    size: { w: 18, h: 20 },
    draw: (_ctx, r) => {
      const c = r.pick([['#9A7CC9', '#6F55A0'], ['#F4EEE0', '#C9BFD9'], ['#F2C14E', '#C8932E']]);
      return [
        path(blade([-5, -12], 3), '$grass'), path(blade([6, -11], 3), '$grass'),
        path('M-4.5 -16Q-5 -8 0 -6Q5 -8 4.5 -16L2 -13L0 -18L-2 -13Z', c[0]),
        path('M0 -6Q5 -8 4.5 -16L2 -13Z', c[1], { opacity: 0.6 }),
      ];
    },
  },
  {
    id: 'flora.sunflower',
    title: 'A sunflower taller than its neighbours, looking slightly away.',
    kind: 'flora',
    tags: ['flower'],
    gate: { seasons: ['summer'], snowy: false },
    weight: 0.6,
    size: { w: 30, h: 62 },
    draw: (_ctx, r) => {
      const x = r.range(-4, 4);
      let petals = '';
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2, k = i % 2 ? 6 : 11;
        petals += `${i ? 'L' : 'M'}${f(x + Math.cos(a) * k)} ${f(-54 + Math.sin(a) * k)}`;
      }
      return [
        path(taper([[0, 0], [x * 0.4, -30], [x, -50]], 3.4, 2.4), '$grass'),
        path('M0 -26Q-10 -34 -14 -26Q-8 -22 0 -24Z', '$leaf'), path('M1 -36Q11 -44 14 -36Q8 -32 1 -34Z', '$leafDark'),
        path(petals + 'Z', '#F2B93A'),
        circle(x + 0.8, -53.4, 5, '#6B4A30'),
      ];
    },
  },
  {
    id: 'flora.fallenLeaves',
    title: 'A few fallen leaves in the grass.',
    kind: 'flora',
    tags: ['leafLitter', 'grass'],
    gate: { seasons: ['autumn'], snowy: false },
    weight: 2.5,
    size: { w: 34, h: 10 },
    draw: (_ctx, r) => Array.from({ length: r.int(3, 4) }, (_, i) => {
      const x = -14 + i * 9 + r.range(-2, 2), y = -1 - r.range(0, 3), s = r.range(3.4, 5), t = r.range(-2, 2);
      return path(`M${f(x - s)} ${f(y + t)}Q${f(x)} ${f(y - s * 0.7)} ${f(x + s)} ${f(y - t)}Q${f(x)} ${f(y + s * 0.5)} ${f(x - s)} ${f(y + t)}Z`, r.pick(['$leaf', '$leafLight', '$leafDark', '$leafAlt']));
    }),
  },
  {
    id: 'flora.snowTuft',
    title: 'A snow drift with a grass tip poking out of it.',
    kind: 'flora',
    tags: ['grass', 'flower', 'reed', 'mushroom', 'fern', 'leafLitter'],
    gate: { snowy: true },
    weight: 4,
    size: { w: 40, h: 22 },
    draw: (_ctx, r) => [
      path(blade([r.range(-6, 6), -22], 4), '$grass', { opacity: 0.8 }),
      path(`M-20 2Q-12 ${f(-r.range(8, 12))} 0 ${f(-r.range(9, 13))}Q12 ${f(-r.range(6, 10))} 20 2Z`, '$snow'),
      path('M2 2Q12 -6 20 2Z', '$snowShade', { opacity: 0.6 }),
    ],
  },
  {
    id: 'flora.heather',
    title: 'A heather sprig, purple when it is in the mood.',
    kind: 'flora',
    tags: ['flower'],
    gate: { seasons: ['summer', 'autumn'], snowy: false },
    size: { w: 22, h: 26 },
    draw: (_ctx, r) => [
      stroke('M0 0Q-2 -10 -6 -20', '#5D5A4A', 1.6), stroke('M0 0Q3 -10 7 -18', '#5D5A4A', 1.6),
      path(taper([[-3, -10], [-6, -22]], 5, 2), r.chance(0.5) ? '#A86FA6' : '#8E5E8E'),
      path(taper([[4, -9], [7, -20]], 5, 2), '#B983B4'),
    ],
  },
  {
    id: 'flora.wheat',
    title: 'A stray wheat stalk: green in spring, gold the rest of the year.',
    kind: 'flora',
    tags: ['grass'],
    gate: notSnowy,
    weight: 0.5,
    size: { w: 18, h: 48 },
    draw: (_ctx, r) => {
      const x = r.range(-6, 2);
      let left = '', right = '';
      for (let k = 0; k < 5; k++) {
        const y = -32 - k * 3.6, w = 3.4 - k * 0.35;
        left += `L${f(x - w)} ${f(y - 2.4)}L${f(x - w * 0.35)} ${f(y - 3.2)}`;
        right = `L${f(x + w * 0.35)} ${f(y - 3.2)}L${f(x + w)} ${f(y - 2.4)}` + right;
      }
      const head = `M${f(x)} -31${left}L${f(x)} -52${right}Z M${f(x - 1)} -50L${f(x - 4)} -58M${f(x)} -51L${f(x)} -60M${f(x + 1)} -50L${f(x + 4)} -58`;
      return [
        only('spring', [stroke(`M0 0Q${f(x * 0.3)} -18 ${f(x)} -32`, '$lightGrass', 1.6), path(head, '$grass', { stroke: '$grass', strokeWidth: 0.6 })]),
        only('summer', [stroke(`M0 0Q${f(x * 0.3)} -18 ${f(x)} -32`, '#C8A64E', 1.6), path(head, '#D8B65A', { stroke: '#D8B65A', strokeWidth: 0.6 })]),
        only('autumn', [stroke(`M0 0Q${f(x * 0.3)} -18 ${f(x)} -32`, '#B8964A', 1.6), path(head, '#C8A04A', { stroke: '#C8A04A', strokeWidth: 0.6 })]),
        only('winter', [stroke(`M0 0Q${f(x * 0.3)} -18 ${f(x)} -32`, '#A08A5A', 1.6), path(head, '#B09A6A', { stroke: '#B09A6A', strokeWidth: 0.6 })]),
      ];
    },
  },
  {
    id: 'flora.bluebell',
    title: 'Bluebells nodding in a shady spot.',
    kind: 'flora',
    tags: ['flower'],
    gate: { seasons: ['spring'], snowy: false },
    size: { w: 24, h: 34 },
    draw: (_ctx, r) => [
      path(blade([-6, -18], 4), '$grass'),
      stroke('M0 0Q2 -22 10 -28', '$grass', 1.4),
      ...[[3, -22], [7.4, -26], [11.4, -26.6]].map(([x, y], i) => path(`M${f(x - 1)} ${f(y)}Q${f(x - 3)} ${f(y + 2.6)} ${f(x - 3.4)} ${f(y + 6)}L${f(x - 1.6)} ${f(y + 5)}L${f(x)} ${f(y + 6.4)}L${f(x + 1.6)} ${f(y + 5)}L${f(x + 3.4)} ${f(y + 6)}Q${f(x + 3)} ${f(y + 2.6)} ${f(x + 1)} ${f(y)}Z`, i === 1 || r.chance(0.3) ? '#8C98DA' : '#6F7FC8')),
    ],
  },
  {
    id: 'flora.thistle',
    title: 'A thistle: prickly, purple-topped, not to be sat on.',
    kind: 'flora',
    tags: ['flower'],
    gate: { seasons: ['summer', 'autumn'], snowy: false },
    weight: 0.7,
    size: { w: 22, h: 40 },
    draw: () => [
      stroke('M0 0L0 -28', '#6E8458', 2),
      path('M0 -12L-9 -18L-4 -16L-8 -22L0 -16Z', '#6E8458'), path('M0 -18L8 -24L4 -21L9 -27L0 -22Z', '#6E8458'),
      path('M-5 -28Q-6 -33 0 -34Q6 -33 5 -28Q0 -25 -5 -28Z', '#7E8C5E'),
      path('M-4.5 -33L-3 -40L0 -35L3 -40L4.5 -33Q0 -32 -4.5 -33Z', '#A86FA6'),
    ],
  },
  {
    id: 'flora.dryTuft',
    title: 'Straw-dry grass on a scorching day.',
    kind: 'flora',
    tags: ['grass'],
    gate: { when: hotDry },
    weight: 3,
    size: { w: 42, h: 40 },
    draw: (_ctx, r) => [path(TUFT, r.chance(0.6) ? '#B8A86A' : '#CDBE84', { opacity: r.range(0.6, 0.95) })],
  },
  {
    id: 'flora.pebble',
    title: 'A small stone in the grass.',
    kind: 'flora',
    tags: ['grass'],
    weight: 0.6,
    size: { w: 14, h: 8 },
    draw: (_ctx, r) => [
      path(`M-6 1Q-6 -6 0 ${f(-r.range(5, 7))}Q6 -6 7 1Z`, '$rock'),
      path('M-4 -2Q-3 -5 0 -5Q-2 -3 -4 -2Z', '$rockLight', { opacity: 0.8 }),
      only('snowy', [path('M-5 -2Q0 -9 6 -2Q0 -5 -5 -2Z', '$snow')]),
    ],
  },
];
