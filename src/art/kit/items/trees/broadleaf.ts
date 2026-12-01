import type { PrimitiveNode } from '../../../../animation/procedural/types';
import type { Rand } from '../../rand';
import { blob, circle, ellipse, group, mound, only, path, rect, smooth, stroke, taper, type Pt } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { KitContext, SceneryItem } from '../../types';
import { Pal, LEAF, BUSHY, Crown, crown, paint, bareLimbs, dots, hotDry } from './shared';

/** Broadleaf trees: leafy, bare in winter. */
export const ITEMS: SceneryItem[] = [
  {
    id: 'tree.oak',
    title: 'Round oak: the default nice tree. Bare in winter, gold in autumn.',
    kind: 'tree',
    tags: ['tree', 'deciduous', 'meadow', 'woods', 'farm', 'village', 'glade'],
    size: { w: 96, h: 124 },
    draw: (_ctx, r) => {
      const lean = r.range(-4, 4);
      // A crown is a clump of overlapping lobes: dark mass, mid, then lit top-left lobes.
      const lobes = Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2 + r.range(-0.3, 0.3);
        return { x: lean + Math.cos(a) * 26, y: -84 + Math.sin(a) * 20, rx: r.range(18, 24), ry: r.range(16, 20) };
      });
      return [
        path(taper([[0, 4], [lean * 0.5, -34], [lean, -66]], 14, 8), '$bark'),
        path(taper([[3, 2], [lean * 0.5 + 3, -34], [lean + 2, -60]], 5, 3), '$barkDark', { opacity: 0.45 }),
        only('bare', [
          stroke(smooth([[lean, -56], [lean - 18, -82], [lean - 30, -96]], false), '$bark', 5),
          stroke(smooth([[lean, -60], [lean + 16, -88], [lean + 26, -104]], false), '$bark', 5),
          stroke(smooth([[lean, -62], [lean + 2, -98], [lean - 4, -116]], false), '$bark', 4),
          stroke(smooth([[lean - 14, -78], [lean - 4, -94]], false), '$bark', 3),
          only('snowy', [stroke(smooth([[lean - 20, -86], [lean - 30, -98]], false), '$snow', 3), stroke(smooth([[lean + 18, -92], [lean + 26, -106]], false), '$snow', 3)]),
        ]),
        only('leafy', [
          path(blob(lean + 4, -82, 44, 36, r, 10, 0.1), '$leafDark'),
          ...lobes.map((lobe) => path(blob(lobe.x - 3, lobe.y - 3, lobe.rx, lobe.ry, r, 7, 0.12), '$leaf')),
          path(blob(lean - 4, -90, 30, 26, r, 8, 0.1), '$leaf'),
          ...lobes.filter((lobe) => lobe.x < lean + 4 && lobe.y < -80).map((lobe) => path(blob(lobe.x - 6, lobe.y - 6, lobe.rx * 0.55, lobe.ry * 0.5, r, 6, 0.15), '$leafLight', { opacity: 0.8 })),
          path(blob(lean + 14, -68, 22, 10, r, 6, 0.15), '$leafDark', { opacity: 0.5 }),
          only('snowy', [path(mound(lean - 6, -108, 30, 12, r, 6, 0.2), '$snow')]),
        ]),
      ];
    },
  },
  {
    id: 'tree.birch',
    title: 'Paper-white birch with a loose, airy crown and black scars.',
    kind: 'tree',
    tags: ['tree', 'deciduous', 'forest', 'woods', 'highland', 'glade', 'bog'],
    size: { w: 60, h: 132 },
    draw: (_ctx, r) => {
      const lean = r.range(-6, 6);
      const xAt = (y: number) => lean * Math.min(1, -y / 110);
      const scars = Array.from({ length: 5 }, (_, i) => {
        const y = -8 - i * 19 - r.range(0, 7);
        return ellipse(xAt(y) + r.range(-1, 1.5), y, r.range(1.6, 3.2), r.range(0.8, 1.3), '#3B3833');
      });
      return [
        path(taper([[0, 4], [lean * 0.5, -55], [lean, -112]], 8, 3.5), '#E9E4D6'),
        path(taper([[2, 3], [lean * 0.5 + 1.6, -55], [lean + 1, -100]], 3, 1.2), '#B5AE9E', { opacity: 0.7 }),
        ...scars,
        bareLimbs(lean, -66, 34, 58, r, '#8C7766', 2.6, 6),
        only('leafy', [
          ...paint(crown(lean - 2, -98, 22, 30, r, 5, 0.18), LEAF),
          path(blob(lean + 15, -64, 11, 10, r, 6, 0.2), '$leaf'),
          path(blob(lean + 13, -66, 6, 5, r, 5, 0.2), '$leafLight', { opacity: 0.8 }),
        ]),
      ];
    },
  },
  {
    id: 'tree.willow',
    title: 'Weeping willow: a green curtain that wants to be near water.',
    kind: 'tree',
    tags: ['tree', 'deciduous', 'pond', 'bog', 'meadow', 'village', 'glade'],
    size: { w: 120, h: 108 },
    draw: (_ctx, r) => {
      const lean = r.range(-5, 5), n = 9;
      const fronds = Array.from({ length: n }, (_, i) => {
        const u = i / (n - 1) - 0.5, x = lean + u * 92, sway = r.range(-3, 6);
        const end = -10 - r.range(0, 16) - Math.abs(u) * 20;
        return { d: taper([[x * 0.9, -76], [x + sway * 0.5, -46], [x + sway, end]], r.range(12, 16), 4), u };
      });
      const arches = Array.from({ length: 7 }, (_, i) => {
        const u = i / 6 - 0.5, x = lean + u * 80;
        return stroke(smooth([[lean + u * 20, -60], [x, -84 + Math.abs(u) * 12], [x + u * 18, -40], [x + u * 20, -14 - r.range(0, 10)]], false), '#A8964F', 1.6);
      });
      return [
        path(taper([[0, 4], [2, -28], [lean, -58]], 17, 10), '$bark'),
        path(taper([[4, 2], [5, -26], [lean + 3, -52]], 6, 3), '$barkDark', { opacity: 0.45 }),
        only('bare', [
          path(taper([[lean, -54], [lean - 18, -72]], 6, 2), '$bark'), path(taper([[lean, -54], [lean + 20, -74]], 6, 2), '$bark'),
          ...arches,
          only('snowy', [path(mound(lean - 4, -80, 30, 8, r, 5, 0.2), '$snow')]),
        ]),
        only('leafy', [
          ...fronds.filter((_, i) => i % 2).map((fr) => path(fr.d, '$leafDark')),
          ...paint(crown(lean, -78, 44, 24, r, 6), LEAF),
          ...fronds.filter((_, i) => !(i % 2)).map((fr) => path(fr.d, fr.u < -0.1 ? '$leafLight' : '$leaf')),
          only('snowy', fronds.filter((fr) => Math.abs(fr.u) < 0.3).map((fr) => path(mound(lean + fr.u * 82, -84, 9, 5, r, 4, 0.2), '$snow'))),
        ]),
      ];
    },
  },
  {
    id: 'tree.maple',
    title: 'Maple: an ordinary green tree until autumn sets it on fire.',
    kind: 'tree',
    tags: ['tree', 'deciduous', 'forest', 'woods', 'village', 'glade', 'meadow'],
    size: { w: 86, h: 122 },
    draw: (_ctx, r) => {
      const lean = r.range(-5, 5), c = crown(lean, -84, 37, 38, r, 7, 0.2);
      const fire: Pal = { dark: '#9A2E22', mid: '#D24A2B', light: '#F2A23E' };
      return [
        path(taper([[0, 4], [lean * 0.4, -40], [lean, -68]], 12, 7), '$bark'),
        path(taper([[3, 2], [lean * 0.4 + 2, -40], [lean + 2, -62]], 4, 2), '$barkDark', { opacity: 0.45 }),
        bareLimbs(lean, -60, 60, 62, r),
        only('leafy spring', paint(c, LEAF)), only('leafy summer', paint(c, LEAF)), only('leafy winter', paint(c, LEAF)),
        only('autumn', [
          ...paint(c, fire),
          ellipse(lean - 26, 0, 3, 1.3, '#D24A2B'), ellipse(lean + 20, 1, 2.6, 1.2, '#F2A23E'), ellipse(lean + 31, -1, 2.4, 1.1, '#B83A26'),
        ]),
      ];
    },
  },
  {
    id: 'tree.poplar',
    title: 'Lombardy poplar: a tall green exclamation mark along a lane.',
    kind: 'tree',
    tags: ['tree', 'deciduous', 'farm', 'village', 'coast', 'pond', 'meadow'],
    size: { w: 42, h: 140 },
    draw: (_ctx, r) => {
      const lean = r.range(-4, 4);
      const lobes = Array.from({ length: 5 }, (_, i) => blob(lean * (0.5 + i * 0.12) + (i % 2 ? 6 : -6), -36 - i * 20, r.range(10, 13), r.range(14, 18), r, 6, 0.14));
      return [
        path(taper([[0, 4], [lean * 0.5, -40]], 7, 5), '$bark'),
        only('bare', [
          ...[-1, -0.4, 0.3, 1].map((u) => path(taper([[lean * 0.4, -24], [lean * 0.6 + u * 8, -80], [lean + u * 12, -132 + Math.abs(u) * 14]], 3.4, 1), '$bark')),
          only('snowy', [stroke(smooth([[lean - 6, -96], [lean - 11, -116]], false), '$snow', 2), stroke(smooth([[lean + 5, -92], [lean + 9, -112]], false), '$snow', 2)]),
        ]),
        only('leafy', [
          path(blob(lean * 0.7 + 1, -82, 19, 58, r, 11, 0.08), '$leafDark'),
          ...lobes.map((d) => path(d, '$leaf')),
          path(blob(lean * 0.7 - 7, -106, 6, 13, r, 6, 0.15), '$leafLight', { opacity: 0.65 }),
          path(blob(lean * 0.6 + 8, -50, 8, 18, r, 6, 0.14), '$leafDark', { opacity: 0.5 }),
          only('snowy', [path(mound(lean - 2, -128, 11, 10, r, 4, 0.2), '$snow'), path(mound(lean - 8, -92, 8, 4, r, 4, 0.2), '$snow')]),
        ]),
      ];
    },
  },
];
