import type { PrimitiveNode } from '../../../../animation/procedural/types';
import type { Rand } from '../../rand';
import { circle, ellipse, group, mound, only, path, rect, smooth, stroke, taper, type Pt } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { SceneryItem } from '../../types';
import { poly, GLASS, IRON, SMOKE, STRAW, pane, smoke, snowOn, stringLights, jackLantern, gable } from './shared';

/** Farm and garden structures. */
export const ITEMS: SceneryItem[] = [
  {
    id: 'structure.windmill',
    title: 'A cloth-sailed windmill; the window by the door lights at dusk.',
    kind: 'structure',
    tags: ['structure', 'farm', 'meadow'],
    size: { w: 124, h: 158 },
    draw: (_ctx, r) => {
      const hub: Pt = [0, -102], a0 = r.range(0, Math.PI / 2), len = 56;
      const blades = [0, 1, 2, 3].map((i) => {
        const a = a0 + (i * Math.PI) / 2, ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux;
        const at = (u: number, v: number): Pt => [hub[0] + ux * u + px * v, hub[1] + uy * u + py * v];
        return {
          sail: poly([at(10, 0), at(len, 0), at(len, 12), at(12, 10)]),
          spar: `M${f(hub[0])} ${f(hub[1])}L${f(at(len + 2, 0)[0])} ${f(at(len + 2, 0)[1])}`,
          lattice: [20, 32, 44].map((u) => `M${f(at(u, 0)[0])} ${f(at(u, 0)[1])}L${f(at(u, 11)[0])} ${f(at(u, 11)[1])}`).join(''),
        };
      });
      return [
        path(poly([[-19, 2], [-12, -96], [12, -96], [19, 2]]), '#E3D6B4'),
        path(poly([[3, 2], [3, -96], [12, -96], [19, 2]]), '#B9AA86', { opacity: 0.6 }),
        path('M-7 2L-7 -14Q0 -22 7 -14L7 2Z', '$woodDark'),
        ...pane(-3.5, -62, 7, 9),
        path('M-16 -94Q-14 -118 0 -120Q14 -118 16 -94Z', '$roof'),
        path('M2 -120Q14 -118 16 -94L6 -94Q8 -110 2 -120Z', '$roofDark', { opacity: 0.5 }),
        only('snowy', [path('M-14 -100Q-12 -118 0 -120Q12 -118 14 -102Q6 -106 0 -104Q-6 -107 -14 -100Z', '$snow')]),
        path(blades.map((b) => b.sail).join(''), '#EFE7D2', { opacity: 0.92 }),
        stroke(blades.map((b) => b.lattice).join(''), '$woodDark', 1, { opacity: 0.55 }),
        stroke(blades.map((b) => b.spar).join(''), '$woodDark', 2.4),
        circle(hub[0], hub[1], 3.4, '$woodDark'),
        only('winterLights', stringLights([-12, -96], [12, -96], 2, 4)),
      ];
    },
  },
  {
    id: 'structure.well',
    title: 'A stone well with a little roof and a bucket on a rope.',
    kind: 'structure',
    tags: ['structure', 'village', 'farm', 'ruins', 'small'],
    size: { w: 56, h: 60 },
    draw: (_ctx, r) => {
      const bucket = r.range(-30, -24);
      return [
        rect(-22, -20, 44, 22, '$rock'),
        rect(6, -20, 16, 22, '$rockDark', { opacity: 0.45 }),
        stroke('M-22 -10L22 -10M-12 -20L-12 -10M8 -20L8 -10M-2 -10L-2 2M16 -10L16 2', '$rockDark', 1.1, { opacity: 0.45 }),
        ellipse(0, -20, 23, 5.6, '$rockLight'),
        ellipse(0, -20, 17, 3.6, '#3E4A48'),
        only('wet', [ellipse(-3, -20.6, 11, 1.8, '$waterLight', { opacity: 0.7 })]),
        snowOn([[-23, -21], [-12, -24.5], [0, -25.5], [12, -24.5], [23, -21]], 2.6),
        rect(-21, -50, 4, 30, '$wood'), rect(17, -50, 4, 30, '$woodDark'),
        stroke('M-18 -40L19 -40', '$woodDark', 2.6),
        stroke(`M3 -40L3 ${f(bucket)}`, '$barkDark', 1),
        path(poly([[-1, bucket], [7, bucket], [6, bucket + 7], [0, bucket + 7]]), '$wood'),
        ...gable([-24, -46], [0, -62], [24, -46], '$roof', 4),
      ];
    },
  },
  {
    id: 'structure.fence',
    title: 'A run of crooked fence, each post leaning its own way.',
    kind: 'structure',
    tags: ['structure', 'small', 'farm', 'orchard', 'garden', 'meadow'],
    size: { w: 104, h: 34 },
    draw: (_ctx, r) => {
      const posts = [-48, -17, 15, 47].map((x) => ({ x: x + r.range(-3, 3), h: r.range(26, 32), lean: r.range(-3, 3) }));
      const railAt = (p: { x: number; lean: number }, y: number): Pt => [p.x + p.lean * (-y / 30), y];
      const rail = (y: number) => posts.slice(1).map((p, i) => {
        const a = railAt(posts[i], y + r.range(-1, 1)), b = railAt(p, y + r.range(-1, 1));
        return poly([[a[0], a[1] - 2], [b[0], b[1] - 2], [b[0], b[1] + 2], [a[0], a[1] + 2]]);
      }).join('');
      const upper = rail(-21), lower = rail(-10);
      return [
        path(upper + lower, '$woodLight'),
        stroke(posts.slice(1).map((p, i) => { const a = railAt(posts[i], -19), b = railAt(p, -19); return `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`; }).join(''), '$woodDark', 1, { opacity: 0.4 }),
        ...posts.map((p) => path(poly([[p.x - 2.6, 2], [p.x - 2.6 + p.lean, -p.h], [p.x + p.lean, -p.h - 4], [p.x + 2.6 + p.lean, -p.h], [p.x + 2.6, 2]]), '$wood')),
        ...posts.map((p) => path(poly([[p.x + 0.6, 2], [p.x + 0.6 + p.lean, -p.h - 1], [p.x + 2.6 + p.lean, -p.h], [p.x + 2.6, 2]]), '$woodDark', { opacity: 0.4 })),
        only('snowy', [stroke(posts.slice(1).map((p, i) => { const a = railAt(posts[i], -23.5), b = railAt(p, -23.5); return `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`; }).join(''), '$snow', 2.4)]),
      ];
    },
  },
  {
    id: 'structure.scarecrow',
    title: 'A scarecrow in a patched coat; a crow sits on its arm, unbothered.',
    kind: 'structure',
    tags: ['structure', 'farm', 'orchard', 'garden'],
    size: { w: 66, h: 94 },
    draw: (_ctx, r) => {
      const coat = r.pick(['#5E6F8A', '#7A5A44', '#6E7B4E', '#8A6A5A']), tilt = r.range(-3, 3);
      return [
        path(taper([[0, 2], [0, -40], [0, -78]], 4.5, 3.5), '$wood'),
        stroke(`M-30 ${f(-57 + tilt)}L30 ${f(-57 - tilt)}`, '$wood', 3.6),
        path(poly([[-28, -60 + tilt], [-14, -63], [-14, -53], [-28, -54 + tilt]]), coat),
        path(poly([[28, -60 - tilt], [14, -63], [14, -53], [28, -54 - tilt]]), coat),
        stroke(`M-30 ${f(-58 + tilt)}l-5 -3M-30 ${f(-56 + tilt)}l-6 1M-30 ${f(-54 + tilt)}l-4 4M30 ${f(-58 - tilt)}l5 -3M30 ${f(-56 - tilt)}l6 1M30 ${f(-54 - tilt)}l4 4`, STRAW, 1.4),
        path(poly([[-15, -64], [15, -64], [13, -28], [5, -30], [0, -26], [-6, -30], [-13, -28]]), coat),
        path(poly([[3, -64], [15, -64], [13, -28], [5, -30], [3, -40]]), '#2A2620', { opacity: 0.25 }),
        rect(-10, -48, 7, 7, r.pick(['#C9B98F', '#B86A44', '#7E9AA5'])),
        stroke('M-11 -29l-2 5M-4 -29l0 6M4 -29l1 6M10 -29l3 5', STRAW, 1.4),
        circle(0, -71, 8.5, '#D7C79E'),
        circle(3, -69, 6.5, '#B5A47C', { opacity: 0.5 }),
        circle(-3, -72, 1.2, '#3A352D'), circle(3, -72, 1.2, '#3A352D'),
        stroke('M-3 -67Q0 -65.5 3 -67.5', '#3A352D', 0.9),
        only('halloween', [
          ellipse(0, -71, 10.5, 9, '#D9822B'),
          path('M2 -79Q10 -76 9 -66Q8 -63 3 -63Q7 -70 2 -79Z', '#A85A20', { opacity: 0.55 }),
          path(poly([[-6, -74], [-3, -77], [-1, -74]]) + poly([[1, -74], [3, -77], [6, -74]]) + poly([[-6, -68], [6, -68], [3, -65], [-3, -65]]), '#5A3418'),
          only('glow', [circle(0, -71, 15, '$glowHot', { opacity: 0.14 }), path(poly([[-6, -74], [-3, -77], [-1, -74]]) + poly([[1, -74], [3, -77], [6, -74]]) + poly([[-6, -68], [6, -68], [3, -65], [-3, -65]]), '$glowHot')]),
        ]),
        ellipse(0, -78.5, 14, 2.8, '#5A4A3A'),
        path('M-8 -79L-6 -89Q0 -92 6 -89L8 -79Z', '#5A4A3A'),
        path('M-7 -82L7 -82L7.5 -80L-7.5 -80Z', '#9A4F32'),
        snowOn([[-14, -79.5], [-6, -82], [0, -91], [6, -82], [14, -79.5]], 2.2),
        snowOn([[-15, -64], [0, -65], [15, -64]], 1.8),
        ...(r.chance(0.5) ? [path(`M20 ${f(-60 - tilt)}Q22 ${f(-67 - tilt)} 27 ${f(-66 - tilt)}L30 ${f(-67 - tilt)}L28 ${f(-64 - tilt)}Q28 ${f(-60 - tilt)} 20 ${f(-60 - tilt)}Z`, '#2E2E2C')] : []),
      ];
    },
  },
  {
    id: 'structure.haystack',
    title: 'A round haystack; sometimes a pitchfork left in it.',
    kind: 'structure',
    tags: ['structure', 'small', 'farm'],
    size: { w: 68, h: 46 },
    draw: (_ctx, r) => [
      path(mound(0, 2, 32, 44, r, 6, 0.08), STRAW),
      path(mound(10, 2, 22, 36, r, 5, 0.1), '#A88A45', { opacity: 0.5 }),
      path(mound(-10, -16, 14, 18, r, 5, 0.15), '#E7CF8A', { opacity: 0.7 }),
      stroke('M-22 -12l6 -3M-10 -30l5 -2M8 -24l6 -3M16 -8l5 -3M-4 -6l5 -2', '#A88A45', 1.2, { opacity: 0.8 }),
      only('snowy', [path(mound(-2, -28, 22, 16, r, 6, 0.2), '$snow')]),
      ...(r.chance(0.5) ? [stroke('M18 -26L34 -52', '$wood', 2.2), stroke('M15 -30l-3 -5M17 -27l-1 -6M19 -25l1 -5', IRON, 1.1)] : []),
    ],
  },
  {
    id: 'structure.mailbox',
    title: 'A mailbox on a post, flag up: something has arrived for Gub.',
    kind: 'structure',
    tags: ['structure', 'small', 'village', 'farm', 'meadow'],
    size: { w: 32, h: 54 },
    draw: (_ctx, r) => {
      const box = r.pick(['#6E7F95', '#5F6A5A', '#A4553A', '#C9B98F']), flagUp = r.chance(0.6);
      return [
        path(taper([[0, 2], [0, -34]], 5, 4.4), '$wood'),
        path('M-13 -32L-13 -43Q-13 -51 -4 -51L5 -51Q14 -51 14 -43L14 -32Z', box),
        path('M3 -51L5 -51Q14 -51 14 -43L14 -32L3 -32Z', '#2A2620', { opacity: 0.25 }),
        path('M-14 -32L-14 -44Q-14 -50 -10 -50L-10 -32Z', '#2A2620', { opacity: 0.3 }),
        ...(r.chance(0.3) ? [path(poly([[-18, -39], [-12, -40], [-12, -35], [-18, -34]]), '#F3EEDF')] : []),
        flagUp ? stroke('M10 -42L10 -58', IRON, 1.2) : stroke('M10 -42L18 -42', IRON, 1.2),
        flagUp ? rect(10, -58, 6, 4.6, '#C8553D') : rect(14, -42, 4.6, 6, '#C8553D'),
        snowOn([[-13, -44], [-9, -50], [0, -51.5], [9, -50], [14, -44]], 2.6),
      ];
    },
  },
  {
    id: 'structure.beehive',
    title: 'A straw bee skep on a stool, humming quietly.',
    kind: 'structure',
    tags: ['structure', 'small', 'orchard', 'garden', 'farm', 'meadow'],
    size: { w: 36, h: 42 },
    draw: (_ctx, r) => [
      stroke('M-12 2L-10 -12M12 2L10 -12', '$woodDark', 2.2),
      rect(-15, -15, 30, 4, '$wood'),
      path('M-14 -15Q-15 -38 0 -40Q15 -38 14 -15Z', '#C9A85A'),
      path('M3 -40Q15 -38 14 -15L5 -15Q8 -30 3 -40Z', '#A88A45', { opacity: 0.55 }),
      stroke('M-14 -20Q0 -18 14 -20M-14 -26Q0 -24 14 -26M-12 -32Q0 -30 12 -32M-7 -37Q0 -36 7 -37', '#A88A45', 1.1, { opacity: 0.8 }),
      path('M-3 -15Q-3 -20 0 -20Q3 -20 3 -15Z', '#3A352D'),
      only('snowy', [path('M-11 -31Q-9 -40 0 -40.5Q9 -40 11 -31Q5 -34 0 -33Q-5 -35 -11 -31Z', '$snow')]),
      ...(r.chance(0.6) ? [only('summer', [circle(10, -24, 0.9, '#3A352D'), circle(15, -30, 0.9, '#3A352D'), circle(-16, -28, 0.9, '#3A352D')])] : []),
    ],
  },
  {
    id: 'structure.windpump',
    title: 'A farm windpump: a lattice tower with a many-bladed wheel and a tail vane.',
    kind: 'structure',
    tags: ['structure', 'farm', 'dry'],
    size: { w: 56, h: 112 },
    draw: (_ctx, r) => {
      const hub: Pt = [0, -94], spin = r.range(0, 0.4);
      const spokes = Array.from({ length: 12 }, (_, i) => {
        const a = spin + (i / 12) * Math.PI * 2;
        return `M${f(hub[0] + Math.cos(a) * 4)} ${f(hub[1] + Math.sin(a) * 4)}L${f(hub[0] + Math.cos(a) * 15)} ${f(hub[1] + Math.sin(a) * 15)}`;
      }).join('');
      return [
        stroke('M-16 2L-3 -86M16 2L3 -86', '#6E716B', 2.2),
        stroke('M-13 -12L11 -30L-9 -48L7 -64L-5 -78M13 -12L-11 -30L9 -48L-7 -64L5 -78', '#6E716B', 1, { opacity: 0.8 }),
        path(poly([[2, -92], [26, -98], [30, -86], [2, -89]]), '#C9C5B8'),
        path(poly([[16, -95], [26, -98], [30, -86], [16, -88]]), '#9B978C', { opacity: 0.6 }),
        stroke(spokes, '#D9D5C8', 2.6),
        circle(hub[0], hub[1], 15.5, '#D9D5C8', { opacity: 0.25 }),
        circle(hub[0], hub[1], 3, IRON),
        ...(r.chance(0.6) ? [path(poly([[-26, 2], [-26, -8], [-8, -8], [-8, 2]]), '#7E8580'), ellipse(-17, -8, 9, 1.6, '$water'), only('wet', [ellipse(-19, -8.3, 5, 0.8, '$waterLight')])] : []),
        only('snowy', [path(poly([[2, -93], [26, -99], [26, -97], [2, -91]]), '$snow')]),
      ];
    },
  },
];
