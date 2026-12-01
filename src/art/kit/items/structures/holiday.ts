import type { PrimitiveNode } from '../../../../animation/procedural/types';
import type { Rand } from '../../rand';
import { circle, ellipse, group, mound, only, path, rect, smooth, stroke, taper, type Pt } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { SceneryItem } from '../../types';
import { poly, GLASS, IRON, SMOKE, STRAW, pane, smoke, snowOn, stringLights, jackLantern, gable } from './shared';

/** Holiday-only structures. */
export const ITEMS: SceneryItem[] = [
  {
    id: 'structure.pumpkinStand',
    title: 'A Halloween pumpkin stand; one of them has been carved and lit.',
    kind: 'structure',
    tags: ['halloween', 'structure', 'small', 'farm'],
    gate: { holidays: ['halloween'] },
    size: { w: 64, h: 40 },
    draw: (_ctx, r) => [
      stroke('M-26 2L-26 -14M26 2L26 -14', '$woodDark', 2.4),
      rect(-30, -16, 60, 4, '$wood'),
      ...[[-18, -16, 7], [-4, -16, 8.5], [13, -16, 6.5]].map(([x, y, s]) => group([
        ellipse(x, y - s * 0.75, s, s * 0.78, r.pick(['#D9822B', '#C9772A', '#E09A4A'])),
        path(`M${f(x + 1)} ${f(y - s * 1.5)}Q${f(x + s)} ${f(y - s)} ${f(x + s * 0.6)} ${f(y - 0.5)}Q${f(x + s * 0.4)} ${f(y - s)} ${f(x + 1)} ${f(y - s * 1.5)}Z`, '#A85A20', { opacity: 0.5 }),
        rect(x - 0.7, y - s * 1.7, 1.6, 2.6, '#5E6B3A'),
      ])),
      snowOn([[-30, -16], [30, -16]], 1.4),
      jackLantern(18, 1.1),
      jackLantern(-14, 0.8),
    ],
  },
  {
    id: 'structure.lightPosts',
    title: 'Two posts strung with coloured winter lights, sagging a bit.',
    kind: 'structure',
    tags: ['winterLights', 'structure'],
    gate: { holidays: ['winterLights'] },
    size: { w: 112, h: 66 },
    draw: (_ctx, r) => {
      const h1 = r.range(56, 62), h2 = r.range(50, 58);
      return [
        path(taper([[-50, 2], [-50, -h1]], 4.4, 3.6), '$wood'),
        path(taper([[50, 2], [50, -h2]], 4.4, 3.6), '$woodDark'),
        ...stringLights([-50, -h1 + 4], [50, -h2 + 4], 10, 12),
        ...stringLights([-50, -h1 + 14], [50, -h2 + 14], 6, 10),
        only('snowy', [ellipse(-50, -h1, 3.6, 1.8, '$snow'), ellipse(50, -h2, 3.6, 1.8, '$snow')]),
      ];
    },
  },
];
