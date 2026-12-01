import type { PrimitiveNode } from '../../../../animation/procedural/types';
import type { Rand } from '../../rand';
import { blob, circle, ellipse, group, mound, only, path, rect, smooth, stroke, taper, type Pt } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { KitContext, SceneryItem } from '../../types';
import { Pal, LEAF, BUSHY, Crown, crown, paint, bareLimbs, dots, hotDry } from './shared';

/** Evergreens: hold snow on every tier. */
export const ITEMS: SceneryItem[] = [
  {
    id: 'tree.pine',
    title: 'Stacked pine: evergreen, holds snow on every tier.',
    kind: 'tree',
    tags: ['tree', 'evergreen', 'forest', 'highland', 'woods'],
    size: { w: 70, h: 140 },
    draw: (_ctx, r) => {
      const tiers = r.int(3, 4);
      const tierNodes = Array.from({ length: tiers }, (_, i) => {
        const base = -16 - i * (110 / tiers) * 0.85, w = 34 - i * (22 / tiers), h = 52 - i * 6;
        const d = `M${-w} ${base}Q${-w * 0.45} ${base - h * 0.45} 0 ${base - h}Q${w * 0.45} ${base - h * 0.45} ${w} ${base}Q0 ${base + 7} ${-w} ${base}Z`;
        return group([
          path(d, '$pine'),
          path(`M0 ${base - h}Q${w * 0.45} ${base - h * 0.45} ${w} ${base}Q${w * 0.4} ${base + 5} ${w * 0.1} ${base + 5}Z`, '$pineDark', { opacity: 0.6 }),
          path(`M${-w * 0.8} ${base - 2}Q${-w * 0.4} ${base - h * 0.4} ${-w * 0.08} ${base - h * 0.88}Q${-w * 0.25} ${base - h * 0.42} ${-w * 0.5} ${base - 3}Z`, '$pineLight', { opacity: 0.45 }),
          only('snowy', [path(`M${-w * 0.55} ${base - h * 0.3}Q${-w * 0.2} ${base - h * 0.75} 0 ${base - h}Q${w * 0.25} ${base - h * 0.7} ${w * 0.6} ${base - h * 0.3}Q${w * 0.2} ${base - h * 0.45} 0 ${base - h * 0.55}Q${-w * 0.25} ${base - h * 0.42} ${-w * 0.55} ${base - h * 0.3}Z`, '$snow')]),
        ]);
      });
      return [path('M-5 4L-4 -24L4 -24L5 4Z', '$barkDark'), ...tierNodes];
    },
  },
  {
    id: 'tree.cypress',
    title: 'Italian cypress: a dark green flame by old walls and gardens.',
    kind: 'tree',
    tags: ['tree', 'evergreen', 'garden', 'ruins', 'village', 'coast', 'dry'],
    size: { w: 34, h: 140 },
    draw: (_ctx, r) => {
      const t = r.range(-5, 5), h = r.range(124, 140), k = (y: number) => t * (-y / h);
      const outline: Pt[] = [[t, -h], [k(-h * 0.84) + 8, -h * 0.84], [k(-h * 0.57) + 14, -h * 0.57], [15, -h * 0.29], [10, -8], [0, -4], [-10, -8], [-15, -h * 0.29], [k(-h * 0.57) - 13, -h * 0.57], [k(-h * 0.84) - 7, -h * 0.84]];
      const right: Pt[] = [[t, -h], [k(-h * 0.84) + 8, -h * 0.84], [k(-h * 0.57) + 14, -h * 0.57], [15, -h * 0.29], [10, -8], [2, -5], [3, -h * 0.4], [k(-h * 0.8) + 1, -h * 0.8]];
      return [
        path('M-3 4L-2.5 -10L2.5 -10L3 4Z', '$barkDark'),
        path(smooth(outline, true, 0.8), '$pine'),
        path(smooth(right, true, 0.8), '$pineDark', { opacity: 0.6 }),
        path(smooth([[k(-h * 0.8) - 3, -h * 0.8], [k(-h * 0.55) - 9, -h * 0.55], [-10, -h * 0.25], [-6, -h * 0.28], [k(-h * 0.6) - 4, -h * 0.6]], true, 0.8), '$pineLight', { opacity: 0.45 }),
        only('snowy', [
          path(smooth([[t, -h], [k(-h * 0.88) + 4, -h * 0.88], [k(-h * 0.86), -h * 0.83], [k(-h * 0.88) - 4, -h * 0.87]], true, 0.8), '$snow'),
          ...[0.62, 0.4].map((v) => path(mound(k(-h * v) - 5, -h * v, 6, 3, r, 4, 0.2), '$snow')),
        ]),
      ];
    },
  },
  {
    id: 'tree.fir',
    title: 'Narrow blue fir with drooping skirts; every shelf holds snow.',
    kind: 'tree',
    tags: ['tree', 'evergreen', 'forest', 'woods', 'highland', 'bog'],
    size: { w: 64, h: 150 },
    draw: (_ctx, r) => {
      const n = r.int(6, 7), top = -150 + r.range(0, 10), span = -top - 14;
      const layer = (i: number) => ({ y: top + ((i + 1) / n) * span, w: 6 + ((i + 1) / n) * 26 * r.range(0.9, 1.08) });
      let left = '', right = '';
      for (let i = 0; i < n; i++) {
        const { y, w } = layer(i), notch = i ? layer(i - 1) : { y: top, w: 0 };
        left += `Q${f(-notch.w * 0.6 - w * 0.4)} ${f(y - 4)} ${f(-w)} ${f(y + 4)}L${f(-w * 0.5)} ${f(y)}`;
        right = `L${f(w * 0.5)} ${f(y)}L${f(w)} ${f(y + 4)}Q${f(notch.w * 0.6 + w * 0.4)} ${f(y - 4)} ${f(notch.w * 0.5)} ${f(notch.y)}` + right;
      }
      const silhouette = `M0 ${f(top)}${left}${right}Z`;
      const shelves = Array.from({ length: n }, (_, i) => layer(i));
      return [
        path('M-4 4L-3 -16L3 -16L4 4Z', '$barkDark'),
        path(silhouette, '#3C5E55'),
        path(`M0 ${f(top)}L${f(shelves[n - 1].w)} ${f(shelves[n - 1].y + 4)}L2 ${f(shelves[n - 1].y + 2)}Z`, '#2A453F', { opacity: 0.6 }),
        ...shelves.filter((_, i) => i % 2 === 0).map((s) => path(`M${f(-s.w)} ${f(s.y + 4)}Q${f(-s.w * 0.6)} ${f(s.y - 8)} ${f(-s.w * 0.15)} ${f(s.y - 14)}L${f(-s.w * 0.4)} ${f(s.y)}Z`, '#628676', { opacity: 0.5 })),
        only('snowy', shelves.map((s) => path(`M${f(-s.w * 0.85)} ${f(s.y + 2)}Q${f(-s.w * 0.4)} ${f(s.y - 7)} 0 ${f(s.y - 9)}Q${f(s.w * 0.4)} ${f(s.y - 7)} ${f(s.w * 0.8)} ${f(s.y + 2)}Q${f(s.w * 0.3)} ${f(s.y - 3)} 0 ${f(s.y - 4)}Q${f(-s.w * 0.4)} ${f(s.y - 2)} ${f(-s.w * 0.85)} ${f(s.y + 2)}Z`, '$snow'))),
      ];
    },
  },
  {
    id: 'tree.juniper',
    title: 'A windswept juniper, combed sideways by years of weather.',
    kind: 'tree',
    tags: ['tree', 'evergreen', 'highland', 'coast', 'dry', 'ruins'],
    size: { w: 84, h: 72 },
    draw: (_ctx, r) => {
      const clumps = [[20, -58, 24, 9], [-12, -46, 17, 7.5], [6, -34, 15, 6.5]].map(([x, y, rx, ry]) => ({ x: x + r.range(-2, 2), y, rx, ry }));
      return [
        path(taper([[0, 4], [-6, -18], [6, -36], [16, -54]], 10, 4), '$bark'),
        path(taper([[0, -26], [-12, -42]], 5, 2), '$bark'),
        path(taper([[2, 2], [-3, -18]], 4, 2), '$barkDark', { opacity: 0.5 }),
        ...clumps.flatMap((c) => [
          path(blob(c.x + 3, c.y + 1, c.rx, c.ry, r, 8, 0.18), '#33524A'),
          path(blob(c.x, c.y - 1, c.rx * 0.85, c.ry * 0.8, r, 7, 0.18), '#46695A'),
          path(blob(c.x - c.rx * 0.35, c.y - c.ry * 0.45, c.rx * 0.4, c.ry * 0.35, r, 5, 0.2), '#6B8E78', { opacity: 0.85 }),
          only('snowy', [path(mound(c.x - 2, c.y - c.ry * 0.4, c.rx * 0.75, c.ry * 0.6, r, 5, 0.2), '$snow')]),
        ]),
      ];
    },
  },
];
