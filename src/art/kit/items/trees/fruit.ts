import type { PrimitiveNode } from '../../../../animation/procedural/types';
import type { Rand } from '../../rand';
import { blob, circle, ellipse, group, mound, only, path, rect, smooth, stroke, taper, type Pt } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { KitContext, SceneryItem } from '../../types';
import { Pal, LEAF, BUSHY, Crown, crown, paint, bareLimbs, dots, hotDry } from './shared';

/** Fruit and blossom trees. */
export const ITEMS: SceneryItem[] = [
  {
    id: 'tree.apple',
    title: 'Squat apple tree: pink blossom in spring, red apples in autumn.',
    kind: 'tree',
    tags: ['tree', 'deciduous', 'fruit', 'orchard', 'farm', 'garden', 'village', 'meadow'],
    size: { w: 96, h: 96 },
    draw: (_ctx, r) => {
      const lean = r.range(-5, 5), c = crown(lean, -64, 44, 28, r, 7);
      return [
        path(taper([[0, 4], [-3, -22], [lean, -42]], 13, 8), '$bark'),
        path(taper([[lean, -38], [lean - 16, -54]], 7, 3), '$bark'), path(taper([[lean, -38], [lean + 18, -56]], 7, 3), '$bark'),
        path(taper([[3, 2], [1, -22], [lean + 3, -38]], 4, 2), '$barkDark', { opacity: 0.45 }),
        bareLimbs(lean, -44, 70, 44, r, '$bark', 4, 6),
        only('leafy', paint(c, LEAF, [
          only('spring', dots(lean - 2, -66, 38, 22, 16, r, 2.6, ['#F8E8EA', '#EDB3C0', '#F8E8EA'])),
          only('summer', dots(lean, -62, 36, 20, 5, r, 3, ['#C9573A', '#B7B84A'])),
          only('autumn', dots(lean, -60, 36, 20, 9, r, 3.4, ['#C2392F', '#D9542F'])),
        ])),
        only('autumn', [circle(lean - 24, -2, 3.2, '#B5342B'), circle(lean + 18, -1, 3, '#C9452F')]),
        only('spring', [ellipse(lean - 30, 0, 2.2, 1, '#F3D5DA'), ellipse(lean + 26, 1, 2, 0.9, '#F3D5DA')]),
      ];
    },
  },
  {
    id: 'tree.cherry',
    title: 'Cherry tree in flat layered clouds; a pink froth in spring.',
    kind: 'tree',
    tags: ['tree', 'deciduous', 'garden', 'village', 'glade', 'orchard', 'meadow', 'fruit'],
    size: { w: 104, h: 92 },
    draw: (_ctx, r) => {
      const lean = r.range(-4, 6);
      const tiers = [[lean - 24, -56, 30, 14], [lean + 20, -60, 32, 15], [lean - 2, -78, 30, 15]].map(([x, y, rx, ry]) => ({
        mass: blob(x + 2, y, rx, ry, r, 8, 0.12), light: blob(x - rx * 0.3, y - ry * 0.35, rx * 0.45, ry * 0.4, r, 6, 0.15),
        shade: blob(x + rx * 0.3, y + ry * 0.45, rx * 0.5, ry * 0.25, r, 6, 0.15), cap: mound(x - 4, y - ry * 0.6, rx * 0.7, ry * 0.5, r, 5, 0.2),
      }));
      const tierPaint = (p: Pal) => tiers.flatMap((t) => [path(t.mass, p.mid), path(t.shade, p.dark, { opacity: 0.55 }), path(t.light, p.light, { opacity: 0.85 }), only('snowy', [path(t.cap, '$snow')])]);
      const blossom: Pal = { dark: '#C7848F', mid: '#E9AFBA', light: '#F8E0E4' };
      return [
        path(taper([[0, 4], [-4, -24], [lean + 4, -44]], 11, 7), '#5E4038'),
        path(taper([[lean + 2, -40], [lean - 26, -52]], 6, 2), '#5E4038'), path(taper([[lean + 3, -40], [lean + 26, -56]], 6, 2), '#5E4038'),
        stroke(smooth([[-4, -14], [3, -15]], false), '#8A6A5E', 1.2), stroke(smooth([[-4, -28], [3, -29]], false), '#8A6A5E', 1.2),
        bareLimbs(lean + 2, -42, 80, 40, r, '#5E4038', 3.4, 6),
        only('leafy spring', [...tierPaint(blossom), ellipse(lean - 32, 0, 2.2, 1, '#F0C6CE'), ellipse(lean + 28, 1, 2, 0.9, '#F0C6CE'), ellipse(lean + 6, 2, 1.8, 0.8, '#E9AFBA')]),
        only('leafy summer', tierPaint(LEAF)), only('leafy autumn', tierPaint(LEAF)), only('leafy winter', tierPaint(LEAF)),
      ];
    },
  },
  {
    id: 'tree.pear',
    title: 'An upright pear tree: white blossom, then pears that never quite ripen.',
    kind: 'tree',
    tags: ['tree', 'deciduous', 'fruit', 'orchard', 'farm', 'garden', 'village'],
    size: { w: 72, h: 112 },
    draw: (_ctx, r) => {
      const lean = r.range(-4, 4), c = crown(lean, -78, 28, 34, r, 6);
      const pears = (n: number, fill: string[]) => Array.from({ length: n }, () => {
        const x = lean + r.range(-22, 22), y = -78 + r.range(-18, 26);
        return path(`M${f(x)} ${f(y - 4)}Q${f(x + 1.4)} ${f(y - 1)} ${f(x + 2.6)} ${f(y + 1.6)}Q${f(x + 2.6)} ${f(y + 4)} ${f(x)} ${f(y + 4)}Q${f(x - 2.6)} ${f(y + 4)} ${f(x - 2.6)} ${f(y + 1.6)}Q${f(x - 1.4)} ${f(y - 1)} ${f(x)} ${f(y - 4)}Z`, r.pick(fill));
      });
      return [
        path(taper([[0, 4], [lean * 0.4, -36], [lean, -58]], 11, 6), '$bark'),
        path(taper([[3, 2], [lean * 0.4 + 2, -36], [lean + 2, -52]], 4, 2), '$barkDark', { opacity: 0.45 }),
        bareLimbs(lean, -52, 44, 56, r, '$bark', 3.6, 5),
        only('leafy', paint(c, LEAF, [
          only('spring', dots(lean - 2, -82, 24, 28, 14, r, 2.4, ['#FBF6EE', '#F1E6E0'])),
          only('summer', pears(4, ['#B8C24A', '#A8B444'])),
          only('autumn', pears(7, ['#D8C24A', '#C9A040'])),
        ])),
        only('autumn', [path('M-20 1Q-18 -5 -16 1Z', '#C9A040')]),
      ];
    },
  },
];
