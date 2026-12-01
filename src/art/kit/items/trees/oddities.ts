import type { PrimitiveNode } from '../../../../animation/procedural/types';
import type { Rand } from '../../rand';
import { blob, circle, ellipse, group, mound, only, path, rect, smooth, stroke, taper, type Pt } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { KitContext, SceneryItem } from '../../types';
import { Pal, LEAF, BUSHY, Crown, crown, paint, bareLimbs, dots, hotDry } from './shared';

/** Odd trees: spooky, giant mushroom, hot-country, garden. */
export const ITEMS: SceneryItem[] = [
  {
    id: 'tree.spooky',
    title: 'A dead crooked tree that comes out in fog. Something blinks in the hole.',
    kind: 'tree',
    tags: ['tree', 'bog', 'ruins', 'woods', 'forest', 'halloween'],
    gate: { when: (ctx) => ctx.condition === 'fog' || ctx.holiday === 'halloween' || (ctx.light === 'night' && (ctx.season === 'autumn' || ctx.season === 'winter')) || (ctx.overcast && ctx.season === 'autumn') },
    weight: 0.7,
    size: { w: 92, h: 118 },
    draw: (_ctx, r) => {
      const wood = '#4D4642';
      const limb = (pts: Pt[], w: number) => path(taper(pts, w, 1.2), wood);
      const j = () => r.range(-4, 4);
      return [
        path(taper([[0, 4], [-6, -26], [5, -52], [-1, -76]], 18, 8), wood),
        path(taper([[-5, 0], [-10, -24], [0, -48]], 4, 2), '#6E6660', { opacity: 0.6 }),
        limb([[-1, -72], [-14 + j(), -86], [-12, -100], [-26 + j(), -112]], 7),
        limb([[2, -70], [16, -84 + j()], [30, -88], [38 + j(), -104]], 7),
        limb([[0, -76], [3 + j(), -96], [-2, -116]], 5),
        limb([[3, -50], [22, -56 + j()], [34, -50], [44, -58 + j()]], 6),
        limb([[-4, -38], [-22, -44 + j()], [-32, -40], [-40, -48]], 5),
        limb([[-13, -96], [-4, -106]], 3), limb([[28, -88], [30, -100]], 3),
        ellipse(-1, -36, 4.6, 7, '#1E1B19'),
        only('glow', [circle(-2.8, -37, 1.2, '#F4E36B'), circle(0.8, -37, 1.2, '#F4E36B')]),
        only('snowy', [stroke(smooth([[-14, -88], [-12, -99], [-24, -110]], false), '$snow', 2.6), stroke(smooth([[16, -86], [30, -90]], false), '$snow', 2.6), stroke(smooth([[22, -58], [34, -52]], false), '$snow', 2.4), stroke(smooth([[-22, -46], [-32, -42]], false), '$snow', 2.2)]),
      ];
    },
  },
  {
    id: 'tree.mushroom',
    title: 'A mushroom the size of a tree. Its gills glow faintly after dark.',
    kind: 'tree',
    tags: ['tree', 'glade', 'forest', 'bog', 'woods', 'weird'],
    weight: 0.35,
    size: { w: 96, h: 108 },
    draw: (_ctx, r) => {
      const lean = r.range(-6, 6), cap = r.pick([['$mushroom', '#8E3526', '$mushroomLight'], ['#C98C3A', '#8F5E28', '#E7B566'], ['#8C6A9E', '#5E4570', '#B497C2']]);
      const top = -70;
      return [
        path(taper([[0, 4], [lean * 0.3, -36], [lean, top + 2]], 20, 13), '$stalk'),
        path(taper([[5, 2], [lean * 0.3 + 5, -36], [lean + 4, top + 4]], 6, 4), '#CDBB98', { opacity: 0.75 }),
        path(`M${f(lean - 13)} -50Q${f(lean)} -44 ${f(lean + 13)} -50L${f(lean + 11)} -46Q${f(lean)} -40 ${f(lean - 11)} -46Z`, '#E4D3B0'),
        ellipse(lean, top + 2, 42, 7, '#D9C6A2'),
        only('glow', [ellipse(lean, top + 2, 40, 6, '#C8EBA6', { opacity: 0.9 })]),
        path(mound(lean, top, 46, 38, r, 7, 0.05), cap[0]),
        path(mound(lean + 16, top, 30, 30, r, 5, 0.08), cap[1], { opacity: 0.45 }),
        path(blob(lean - 18, top - 24, 12, 7, r, 6, 0.15), cap[2], { opacity: 0.7 }),
        ...[[-26, -10], [-6, -28], [14, -18], [28, -8], [-14, -18]].map(([x, y]) => ellipse(lean + x + r.range(-3, 3), top + y, r.range(3, 5), r.range(2, 3.4), '$stalk')),
        path(mound(-30, 3, 6, 7, r, 4, 0.1), cap[0]), path(taper([[-30, 4], [-30, -2]], 3, 2), '$stalk'),
        only('snowy', [path(mound(lean - 6, top - 26, 34, 12, r, 6, 0.2), '$snow')]),
      ];
    },
  },
  {
    id: 'tree.acacia',
    title: 'Flat-topped acacia that only shows up when it is properly hot.',
    kind: 'tree',
    tags: ['tree', 'dry', 'coast'],
    gate: { when: hotDry },
    size: { w: 124, h: 88 },
    draw: (_ctx, r) => {
      const lean = r.range(-4, 4);
      return [
        path(taper([[0, 4], [-2, -30], [lean - 16, -62]], 9, 4), '$bark'),
        path(taper([[-1, -24], [12, -46], [lean + 22, -64]], 7, 3), '$bark'),
        path(taper([[-1, -30], [lean, -66]], 4, 2), '$barkDark'),
        ellipse(lean, -60, 54, 6, '#4F6A33', { opacity: 0.7 }),
        path(mound(lean, -60, 58, 24, r, 9, 0.2), '#5E7A3A'),
        path(mound(lean - 4, -63, 50, 20, r, 8, 0.2), '#7A9446'),
        path(mound(lean - 22, -70, 24, 11, r, 5, 0.2), '#A0B160', { opacity: 0.8 }),
        path(mound(lean + 24, -60, 26, 8, r, 5, 0.2), '#4F6A33', { opacity: 0.5 }),
      ];
    },
  },
  {
    id: 'tree.palm',
    title: 'A scraggly palm with one broken frond, for heatwaves and the coast.',
    kind: 'tree',
    tags: ['tree', 'coast', 'dry'],
    gate: { when: hotDry },
    size: { w: 96, h: 124 },
    draw: (_ctx, r) => {
      const c: Pt = [r.range(10, 16), -112];
      const frond = (dx: number, dy: number, fill: string, w = 9) => path(taper([c, [c[0] + dx * 0.5, c[1] + dy * 0.5 - 12], [c[0] + dx, c[1] + dy]], w, 1.4), fill);
      return [
        path(taper([[0, 4], [6, -40], [c[0] - 4, -86], c], 11, 6), '#A08560'),
        path(taper([[3, 2], [9, -40], [c[0] - 2, -86]], 4, 2), '#7A6446', { opacity: 0.55 }),
        ...[-18, -40, -62, -84].map((y) => stroke(`M${f((-y / 112) * c[0] - 4)} ${y}l8 -2`, '#7A6446', 1.5, { opacity: 0.7 })),
        frond(-14, 36, '#9C8452', 6),
        frond(44, 14, '#3F6638'), frond(-48, 12, '#3F6638'),
        frond(34, -10, '#5E8A45'), frond(-40, -8, '#5E8A45'), frond(6, -26, '#87AC5A', 8), frond(-16, -22, '#87AC5A', 8),
        circle(c[0] - 4, c[1] + 4, 3.6, '#5E4632'), circle(c[0] + 3, c[1] + 5, 3.4, '#6B4A30'),
      ];
    },
  },
  {
    id: 'tree.sapling',
    title: 'A brave little sapling tied to a stake, three leaves to its name.',
    kind: 'tree',
    tags: ['tree', 'deciduous', 'small', 'garden', 'farm', 'village', 'orchard'],
    size: { w: 30, h: 56 },
    draw: (_ctx, r) => {
      const lean = r.range(-3, 4);
      return [
        path('M-8 4L-7 -38L-4.5 -38L-4.5 4Z', '$wood'),
        path(taper([[0, 4], [1, -26], [lean, -46]], 3.4, 2), '$bark'),
        stroke('M-6 -16L0.6 -16', '#C9B48A', 1.6), stroke('M-6 -30L1 -30', '#C9B48A', 1.6),
        only('bare', [stroke(smooth([[lean, -40], [lean - 6, -50]], false), '$bark', 1.4), stroke(smooth([[lean, -42], [lean + 6, -52]], false), '$bark', 1.4), only('snowy', [path(mound(-6, -38, 3, 2.5, r, 3, 0.1), '$snow')])]),
        only('leafy', [
          path(blob(lean, -48, 10, 8, r, 6, 0.2), '$leafDark'),
          path(blob(lean - 2, -50, 8, 6, r, 6, 0.2), '$leaf'),
          path(blob(lean + 7, -40, 5, 4, r, 5, 0.2), '$leaf'),
          path(blob(lean - 4, -53, 3.6, 3, r, 5, 0.2), '$leafLight', { opacity: 0.85 }),
          only('snowy', [path(mound(lean - 1, -54, 7, 4, r, 4, 0.2), '$snow')]),
        ]),
      ];
    },
  },
  {
    id: 'tree.topiary',
    title: 'A clipped lollipop topiary; sometimes a double poodle ball.',
    kind: 'tree',
    tags: ['tree', 'garden', 'village'],
    size: { w: 44, h: 92 },
    draw: (_ctx, r) => {
      const twin = r.chance(0.4), potted = r.chance(0.5);
      const ball = (y: number, s: number) => [
        path(blob(1, y, 20 * s, 19 * s, r, 10, 0.04), BUSHY.dark),
        path(blob(-1.5, y - 1.5, 17 * s, 16 * s, r, 10, 0.05), BUSHY.mid),
        path(blob(-8 * s, y - 8 * s, 7 * s, 5.5 * s, r, 6, 0.12), BUSHY.light, { opacity: 0.85 }),
        only('snowy', [path(mound(-2, y - 12 * s, 14 * s, 7 * s, r, 5, 0.15), '$snow')]),
      ];
      return [
        rect(-2, twin ? -78 : -46, 4, twin ? 80 : 48, '$barkDark'),
        ...(potted ? [path('M-12 4L-14 -12L14 -12L12 4Z', '#B5633F'), rect(-15, -15, 30, 4, '#C9774F'), path('M4 -12L14 -12L12 4L6 4Z', '#8E4A30', { opacity: 0.5 })] : [path(mound(0, 4, 10, 4, r, 4, 0.2), '#6B5A40')]),
        ...ball(-50, 1),
        ...(twin ? ball(-80, 0.62) : []),
      ];
    },
  },
];
