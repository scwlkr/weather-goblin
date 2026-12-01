import type { PrimitiveNode } from '../../../../animation/procedural/types';
import type { Rand } from '../../rand';
import { blob, circle, ellipse, mound, only, path, rect, smooth, stroke, taper, type Pt } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { KitContext, SceneryItem } from '../../types';
import { puddle, puddleWeather, ball, twig, leafHeap } from './shared';

/** Holiday props. */
export const ITEMS: SceneryItem[] = [
  // ---- holidays ----
  {
    id: 'prop.pumpkinPatch',
    title: 'Pumpkins on the vine; on Halloween one is carved and lit.',
    kind: 'prop',
    tags: ['halloween', 'prop', 'small', 'farm', 'garden', 'village'],
    gate: { when: (ctx) => ctx.holiday === 'halloween' || (ctx.season === 'autumn' && !ctx.snowy) },
    size: { w: 64, h: 28 },
    draw: (_ctx, r) => {
      const pumpkin = (x: number, s: number) => [
        path(blob(x, -9 * s, 12 * s, 9 * s, r, 8, 0.06), '#D9782E'),
        path(`M${f(x)} ${f(-17.6 * s)}Q${f(x - 4 * s)} ${f(-9 * s)} ${f(x)} ${f(-0.4 * s)}Q${f(x + 10 * s)} ${f(-3 * s)} ${f(x + 11 * s)} ${f(-9 * s)}Q${f(x + 9 * s)} ${f(-16 * s)} ${f(x)} ${f(-17.6 * s)}Z`, '#B45A22', { opacity: 0.55 }),
        ellipse(x - 6 * s, -12 * s, 3.4 * s, 2.4 * s, '#EFA458', { opacity: 0.8 }),
        path(taper([[x, -17 * s], [x + 2 * s, -22 * s]], 2.6 * s, 2 * s), '#5E6A32'),
        only('snowy', [path(mound(x - s, -15.6 * s, 8 * s, 3 * s, r, 4, 0.2), '$snow')]),
      ];
      const face = (fill: string) => [
        path('M-8 -15L-5 -12L-9 -11.4Z', fill), path('M2 -15L5 -12L1 -11.4Z', fill),
        path('M-9 -7Q-3 -2 4 -7L2 -6L0 -7.4L-2 -5.6L-5 -7.4L-7 -5.8Z', fill),
      ];
      return [
        stroke(smooth([[-30, 0], [-20, -3], [-8, 0], [8, -2], [26, 0]], false), '#5E6A32', 1.6),
        path('M-22 -2Q-26 -8 -20 -9Q-16 -6 -22 -2Z', '#6E8044'),
        ...pumpkin(-20, 0.62),
        ...pumpkin(18, 0.76),
        ...pumpkin(-2, 1),
        only('halloween', [
          only('day', face('#4A2A14')),
          only('glow', [ellipse(-2, -9, 16, 13, '$glowHot', { opacity: 0.25 }), ...face('#FFD25A')]),
        ]),
      ];
    },
  },
  {
    id: 'prop.scarecrow',
    title: 'A slumped scarecrow; on Halloween it wears a pumpkin for a head.',
    kind: 'prop',
    tags: ['halloween', 'prop', 'farm'],
    weight: 0.7,
    size: { w: 56, h: 74 },
    draw: (_ctx, r) => {
      const pumpkinFace = (fill: string) => path('M-5 -58l2 2.6l-3.4 0.4Z M3 -58l2 2.6l-3.4 0.4Z M-5 -52Q0 -48 5 -52L3 -51.4L1 -52.4L-1 -51.2L-3 -52.4Z', fill);
      return [
        path('M-1.6 3L-1.2 -56L1.6 -56L2 3Z', '$woodDark'),
        path('M-24 -44L24 -46L24 -42.6L-24 -41Z', '$woodDark'),
        path('M-10 -46Q-14 -30 -12 -22L12 -22Q14 -30 10 -46Z', '#5E7A9A'),
        path('M3 -46Q8 -30 6 -22L12 -22Q14 -30 10 -46Z', '#465E7A', { opacity: 0.7 }),
        rect(-6, -36, 5, 5, '#B5402F'),
        path('M-22 -46L-10 -46L-10 -41L-22 -41Z', '#5E7A9A'), path('M10 -46L22 -47L22 -42L10 -41Z', '#465E7A'),
        path('M-22 -46L-27 -47L-25 -44L-27 -41L-22 -41Z', '#D8B65A'), path('M22 -47L27 -48L25 -45L27 -42L22 -42Z', '#D8B65A'),
        path('M-9 -22L-7 -14L-4 -21L0 -13L3 -21L6 -14L9 -22Z', '#D8B65A'),
        path(blob(0, -55, 8.4, 8, r, 7, 0.1), '#D9C49A'),
        circle(-3, -56, 1, '#4A3A28'), circle(3, -56, 1, '#4A3A28'), stroke('M-3 -51.6L3 -51.6', '#4A3A28', 0.9),
        only('halloween', [
          path(blob(0, -55, 10.4, 8.8, r, 8, 0.06), '#D9782E'),
          path('M4 -63Q10 -60 9 -52Q6 -47 1 -46.4Q7 -52 4 -63Z', '#B45A22', { opacity: 0.5 }),
          only('day', [pumpkinFace('#4A2A14')]),
          only('glow', [ellipse(0, -55, 15, 12, '$glowHot', { opacity: 0.25 }), pumpkinFace('#FFD25A')]),
        ]),
        rect(-12, -63, 24, 2.6, '#B8964A'), path('M-7 -62.4Q-6 -72 0 -72Q6 -72 7 -62.4Z', '#C8A64E'),
        only('snowy', [path(mound(-1, -71, 7, 2.6, r, 3, 0.2), '$snow'), path(mound(-16, -46, 7, 2.4, r, 3, 0.2), '$snow'), path(mound(16, -47, 7, 2.4, r, 3, 0.2), '$snow')]),
      ];
    },
  },
  {
    id: 'prop.lightTree',
    title: 'A little fir strung with coloured lights, a star on top.',
    kind: 'prop',
    tags: ['winterLights', 'prop', 'village', 'garden', 'meadow'],
    gate: { holidays: ['winterLights'] },
    size: { w: 46, h: 66 },
    draw: (_ctx, r) => {
      const tiers = [[-6, 22, 26], [-22, 17, 22], [-36, 12, 20]].map(([base, w, h]) => ({ base, w, h }));
      const bulbs: Pt[] = [[-14, -12], [-4, -9], [7, -10], [16, -12], [-10, -27], [0, -25], [10, -27], [-5, -41], [5, -42]];
      const colors = ['#E24A3A', '#F2C14E', '#4A8FD9', '#5FB36A'];
      return [
        rect(-3, -8, 6, 11, '$barkDark'),
        ...tiers.flatMap(({ base, w, h }) => [
          path(`M${-w} ${base}Q${f(-w * 0.45)} ${f(base - h * 0.45)} 0 ${base - h}Q${f(w * 0.45)} ${f(base - h * 0.45)} ${w} ${base}Q0 ${base + 4} ${-w} ${base}Z`, '$pine'),
          path(`M0 ${base - h}Q${f(w * 0.45)} ${f(base - h * 0.45)} ${w} ${base}Q${f(w * 0.4)} ${base + 3} ${f(w * 0.1)} ${base + 3}Z`, '$pineDark', { opacity: 0.6 }),
          only('snowy', [path(`M${f(-w * 0.5)} ${f(base - h * 0.32)}Q0 ${f(base - h * 1.05)} ${f(w * 0.5)} ${f(base - h * 0.32)}Q0 ${f(base - h * 0.6)} ${f(-w * 0.5)} ${f(base - h * 0.32)}Z`, '$snow')]),
        ]),
        stroke('M-16 -10Q0 -6 17 -13', '#2E3A2E', 0.8), stroke('M-11 -25Q0 -22 11 -28', '#2E3A2E', 0.8), stroke('M-6 -40Q0 -38 6 -43', '#2E3A2E', 0.8),
        only('day', bulbs.map(([x, y], i) => circle(x, y, 1.8, colors[i % 4]))),
        only('glow', [
          ...bulbs.map(([x, y], i) => circle(x, y, 4.4, colors[i % 4], { opacity: 0.22 })),
          ...bulbs.map(([x, y], i) => circle(x, y, 2.3, colors[i % 4] === '#4A8FD9' ? '#8EC2FF' : colors[i % 4] === '#5FB36A' ? '#9BEA9E' : colors[i % 4] === '#E24A3A' ? '#FF7A62' : '#FFE08A')),
        ]),
        path('M0 -66L1.6 -61.6L6 -61.4L2.6 -58.6L3.8 -54L0 -56.8L-3.8 -54L-2.6 -58.6L-6 -61.4L-1.6 -61.6Z', '#F2C14E'),
        only('glow', [circle(0, -59, 6, '$glow', { opacity: 0.25 }), path('M0 -66L1.6 -61.6L6 -61.4L2.6 -58.6L3.8 -54L0 -56.8L-3.8 -54L-2.6 -58.6L-6 -61.4L-1.6 -61.6Z', '#FFE08A')]),
      ];
    },
  },
  {
    id: 'prop.heartTopiary',
    title: 'A hedge clipped into a heart, with a pink bow. Somebody tried.',
    kind: 'prop',
    tags: ['valentine', 'prop', 'garden', 'village', 'small'],
    gate: { holidays: ['valentine'] },
    size: { w: 48, h: 58 },
    draw: (_ctx, r) => {
      const heart = (s: number, dy: number) => `M0 ${f(-22 * s + dy)}C${f(-4 * s)} ${f(-30 * s + dy)} ${f(-22 * s)} ${f(-32 * s + dy)} ${f(-22 * s)} ${f(-44 * s + dy)}C${f(-22 * s)} ${f(-54 * s + dy)} ${f(-8 * s)} ${f(-56 * s + dy)} 0 ${f(-46 * s + dy)}C${f(8 * s)} ${f(-56 * s + dy)} ${f(22 * s)} ${f(-54 * s + dy)} ${f(22 * s)} ${f(-44 * s + dy)}C${f(22 * s)} ${f(-32 * s + dy)} ${f(4 * s)} ${f(-30 * s + dy)} 0 ${f(-22 * s + dy)}Z`;
      return [
        rect(-2, -22, 4, 14, '$barkDark'),
        path('M-10 3L-12 -9L12 -9L10 3Z', '#B5633F'), rect(-13, -11, 26, 3.4, '#C9774F'), path('M3 -9L12 -9L10 3L5 3Z', '#8E4A30', { opacity: 0.5 }),
        path(heart(1, 0), '$bushDark'),
        path(heart(0.88, -3), '$bush'),
        path(blob(-11, -46, 6, 4.6, r, 6, 0.15), '$bushLight', { opacity: 0.85 }),
        path('M0 -19L-5 -22L-5 -16Z M0 -19L5 -22L5 -16Z', '#E58FA6'), circle(0, -19, 1.4, '#C96A86'),
        only('snowy', [path(mound(-11, -50, 8, 4, r, 4, 0.2), '$snow'), path(mound(11, -50, 8, 4, r, 4, 0.2), '$snow')]),
      ];
    },
  },
  {
    id: 'prop.streamers',
    title: 'Party streamers tied to a stick in a field, for nobody in particular.',
    kind: 'prop',
    tags: ['newYear', 'prop', 'small', 'meadow', 'village'],
    gate: { holidays: ['newYear'] },
    size: { w: 44, h: 56 },
    draw: (_ctx, r) => [
      path(taper([[0, 3], [1, -52]], 3, 2), '$wood'),
      ...['#E24A3A', '#F2C14E', '#4A8FD9', '#D96BB0'].map((c, i) => stroke(smooth([[1, -50], [6 + i * 2, -44 + i * 3], [10 + i * 3, -36 + i * 5], [16 + i * 3, -30 + i * 6 + r.range(-2, 2)], [20 + i * 2, -22 + i * 7]], false), c, 1.8)),
      path('M1 -52L-12 -49L1 -45Z', '#F2C14E'),
      ...Array.from({ length: 6 }, (_, i) => rect(-16 + i * 6 + r.range(-2, 2), -1 - r.range(0, 2), 2, 1.4, ['#E24A3A', '#F2C14E', '#4A8FD9', '#D96BB0'][i % 4])),
      only('snowy', [path(mound(1, -51, 3, 2, r, 3, 0.1), '$snow')]),
    ],
  },
];
