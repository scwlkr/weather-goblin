import type { PrimitiveNode } from '../../../../animation/procedural/types';
import type { Rand } from '../../rand';
import { circle, ellipse, group, mound, only, path, rect, smooth, stroke, taper, type Pt } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { SceneryItem } from '../../types';
import { poly, GLASS, IRON, SMOKE, STRAW, pane, smoke, snowOn, stringLights, jackLantern, gable } from './shared';

/** Landmarks, signs, stones and shrines. */
export const ITEMS: SceneryItem[] = [
  {
    id: 'structure.signpost',
    title: 'A signpost with arrows to everywhere, one of them pointing straight up.',
    kind: 'structure',
    tags: ['structure', 'small', 'meadow', 'highland', 'village', 'farm'],
    size: { w: 58, h: 60 },
    draw: (_ctx, r) => {
      const board = (y: number, dir: 1 | -1, len: number, tilt: number, fill: string) => {
        const x0 = -dir * 5, x1 = dir * len, pts: Pt[] = [[x0, y - 4.5 + tilt], [x1, y - 4.5 - tilt], [x1 + dir * 6, y - tilt * 0.2], [x1, y + 4.5 - tilt], [x0, y + 4.5 + tilt]];
        return [
          path(poly(pts), fill),
          path(poly([[x0, y + 1.5 + tilt], [x1, y + 1.5 - tilt], [x1 + dir * 2.6, y + 2 - tilt], [x1, y + 4.5 - tilt], [x0, y + 4.5 + tilt]]), '$woodDark', { opacity: 0.35 }),
          stroke(`M${f(x0 + dir * 4)} ${f(y - 0.5)}l${f(dir * 4)} -1l${f(dir * 3)} 1.5M${f(x0 + dir * 14)} ${f(y - 0.6)}l${f(dir * 5)} 0`, '$woodDark', 0.9, { opacity: 0.6 }),
          snowOn([[x0, y - 4.5 + tilt], [x1, y - 4.5 - tilt]], 1.8),
        ];
      };
      const up = r.chance(0.45);
      return [
        path(taper([[0, 2], [0.5, -30], [1, up ? -50 : -56]], 5, 4), '$wood'),
        path(taper([[1.6, 2], [2, -30], [2.3, -54]], 1.8, 1.4), '$woodDark', { opacity: 0.4 }),
        ...board(-46, 1, r.range(18, 24), r.range(-1.5, 1.5), '$woodLight'),
        ...board(-34, -1, r.range(16, 22), r.range(-1.5, 1.5), r.pick(['#C9B98F', '$woodLight'])),
        ...(r.chance(0.5) ? board(-23, 1, r.range(12, 16), r.range(-2, 2), '$wood') : []),
        ...(up ? [path(poly([[-2.6, -50], [-2.6, -58], [-5.6, -58], [1, -66], [7.6, -58], [4.6, -58], [4.6, -50]]), '#C9B98F'), snowOn([[-5.6, -58], [1, -66], [7.6, -58]], 1.4)] : []),
      ];
    },
  },
  {
    id: 'structure.lampPost',
    title: 'An old iron lamp post standing in the open; it lights itself at dusk.',
    kind: 'structure',
    tags: ['structure', 'village', 'garden', 'ruins'],
    size: { w: 30, h: 92 },
    draw: (_ctx, r) => {
      const bend = r.range(-3, 3);
      return [
        path(mound(0, 2, 6, 6, r, 4, 0.05), IRON),
        stroke(`M0 0Q${f(bend)} -40 ${f(bend * 0.6)} -74`, IRON, 3),
        path(poly([[bend * 0.6 - 5, -74], [bend * 0.6 + 5, -74], [bend * 0.6 + 6.5, -86], [bend * 0.6 - 6.5, -86]]), '#D9D3B8'),
        stroke(`M${f(bend * 0.6)} -74L${f(bend * 0.6)} -86`, IRON, 1),
        path(poly([[bend * 0.6 - 8, -86], [bend * 0.6, -93], [bend * 0.6 + 8, -86]]), IRON),
        only('glow', [
          circle(bend * 0.6, -80, 22, '$glow', { opacity: 0.2 }),
          circle(bend * 0.6, -80, 11, '$glow', { opacity: 0.3 }),
          path(poly([[bend * 0.6 - 5, -74], [bend * 0.6 + 5, -74], [bend * 0.6 + 6.5, -86], [bend * 0.6 - 6.5, -86]]), '$glow'),
        ]),
        snowOn([[bend * 0.6 - 8, -86], [bend * 0.6, -93], [bend * 0.6 + 8, -86]], 2),
        only('winterLights', [circle(bend * 0.4, -52, 6, '#4F6B47'), circle(bend * 0.4, -52, 3, IRON), path(poly([[bend * 0.4 - 3, -47], [bend * 0.4 + 3, -47], [bend * 0.4, -44]]), '#C8553D')]),
      ];
    },
  },
  {
    id: 'structure.birdhouse',
    title: 'A birdhouse on a pole; sometimes a tenant on the roof.',
    kind: 'structure',
    tags: ['structure', 'small', 'garden', 'orchard', 'meadow'],
    size: { w: 28, h: 64 },
    draw: (_ctx, r) => {
      const body = r.pick(['#C9B98F', '#7E9AA5', '#B86A44', '#9DB08A']);
      return [
        path(taper([[0, 2], [0, -40]], 3.4, 3), '$wood'),
        rect(-9, -56, 18, 16, body),
        rect(2, -56, 7, 16, '#2A2620', { opacity: 0.22 }),
        circle(0, -50, 2.8, '#3A352D'),
        stroke('M0 -45L0 -42', '$woodDark', 1.2),
        ...gable([-10, -55], [0, -64], [10, -55], '$roof', 2),
        ...(r.chance(0.35) ? [ellipse(5, -66, 3.6, 2.4, '#8A6A50'), circle(7.6, -67.6, 1.8, '#8A6A50')] : []),
      ];
    },
  },
  {
    id: 'structure.stoneArch',
    title: 'A ruined stone arch, half fallen, moss on the stones.',
    kind: 'structure',
    tags: ['structure', 'ruins', 'highland'],
    size: { w: 96, h: 100 },
    draw: (_ctx, r) => {
      const arch = 'M-40 -60Q-40 -96 -2 -98L8 -97L5 -91L9 -86Q-24 -84 -24 -60Z';
      return [
        path(poly([[-40, 2], [-40, -60], [-24, -60], [-24, 2]]), '$rock'),
        path(poly([[24, 2], [24, -44], [29, -50], [34, -43], [40, -47], [40, 2]]), '$rock'),
        path(arch, '$rock'),
        path(poly([[-31, 2], [-31, -60], [-24, -60], [-24, 2]]), '$rockDark', { opacity: 0.45 }),
        path(poly([[33, 2], [33, -44], [40, -47], [40, 2]]), '$rockDark', { opacity: 0.45 }),
        path('M-24 -60Q-24 -84 9 -86L8 -88Q-27 -87 -26 -60Z', '$rockDark', { opacity: 0.5 }),
        path(poly([[-40, 2], [-40, -60], [-36, -62], [-36, 2]]), '$rockLight', { opacity: 0.6 }),
        stroke('M-40 -14L-24 -14M-40 -32L-24 -32M-40 -48L-24 -48M24 -14L40 -14M24 -30L40 -30M-32 -79L-26 -74M-16 -93L-14 -86', '$rockDark', 1.2, { opacity: 0.45 }),
        path(poly([[42, 2], [46, -10], [60, -8], [62, 2]]), '$rock'),
        path(poly([[52, 2], [54, -9], [60, -8], [62, 2]]), '$rockDark', { opacity: 0.45 }),
        only('notSnowy', [path(mound(-30, -92, 12, 5, r, 4, 0.2), '$moss', { opacity: 0.8 }), path(mound(31, -46, 8, 4, r, 4, 0.2), '$moss', { opacity: 0.8 }), path(mound(-36, 2, 9, 7, r, 4, 0.2), '$moss', { opacity: 0.7 })]),
        snowOn([[-41, -62], [-36, -82], [-20, -94], [-2, -98.5], [8, -97.5]], 3.4),
        snowOn([[23, -44], [29, -50], [34, -43], [41, -47]], 2.6),
      ];
    },
  },
  {
    id: 'structure.standingStone',
    title: 'A lone standing stone with a faint carved spiral and lichen.',
    kind: 'structure',
    tags: ['structure', 'ruins', 'highland', 'bog', 'coast'],
    size: { w: 36, h: 74 },
    draw: (_ctx, r) => {
      const t = r.range(-4, 4);
      const pts: Pt[] = [[-14, 2], [-16, -30], [-11 + t * 0.5, -62], [-2 + t, -72], [8 + t, -66], [14, -36], [15, 2]];
      return [
        path(smooth(pts, true, 0.6), '$rock'),
        path(smooth([[4, 2], [6 + t * 0.5, -40], [6 + t, -64], [8 + t, -66], [14, -36], [15, 2]], true, 0.6), '$rockDark', { opacity: 0.45 }),
        path(smooth([[-13, -8], [-14, -34], [-9 + t * 0.5, -58], [-6 + t * 0.6, -60], [-9, -34], [-9, -8]], true, 0.6), '$rockLight', { opacity: 0.55 }),
        ...(r.chance(0.6) ? [stroke('M0 -40m-1 0a1.5 1.5 0 1 1 2 1.5a4 4 0 1 1 -5 -4a6.5 6.5 0 1 1 8.5 7', '$rockDark', 1.2, { opacity: 0.5 })] : []),
        circle(-6, -22, 2.2, '#B8B27A', { opacity: 0.7 }), circle(5, -54, 1.6, '#B8B27A', { opacity: 0.7 }), circle(-3, -12, 1.4, '#B8B27A', { opacity: 0.6 }),
        only('notSnowy', [path(mound(-4, 3, 16, 6, r, 5, 0.25), '$moss', { opacity: 0.75 })]),
        only('snowy', [path(mound(-1 + t * 0.6, -63, 10, 7, r, 4, 0.2), '$snow')]),
      ];
    },
  },
  {
    id: 'structure.stoneCircle',
    title: 'A small stone circle, one pair still holding up a lintel.',
    kind: 'structure',
    tags: ['structure', 'ruins', 'highland', 'bog'],
    size: { w: 124, h: 52 },
    draw: (_ctx, r) => {
      const stones = [[-54, 30, 0.8], [-30, 40, 0.9], [-6, 46, 1], [18, 44, 1], [44, 34, 0.85]].map(([x, h, s]) => ({ x: x + r.range(-2, 2), h: h * r.range(0.9, 1.05), w: 8 * s }));
      const lintel = r.chance(0.6);
      return [
        ...stones.flatMap((s) => [
          path(poly([[s.x - s.w, 2], [s.x - s.w * 0.9, -s.h + 3], [s.x - s.w * 0.5, -s.h], [s.x + s.w * 0.7, -s.h + 1], [s.x + s.w, 2]]), '$rock'),
          path(poly([[s.x + s.w * 0.15, 2], [s.x + s.w * 0.2, -s.h + 1], [s.x + s.w * 0.7, -s.h + 1], [s.x + s.w, 2]]), '$rockDark', { opacity: 0.45 }),
          path(poly([[s.x - s.w, 2], [s.x - s.w * 0.9, -s.h + 3], [s.x - s.w * 0.6, -s.h + 2], [s.x - s.w * 0.65, 2]]), '$rockLight', { opacity: 0.5 }),
          only('snowy', [path(mound(s.x, -s.h + 1.5, s.w * 0.85, 3.5, r, 3, 0.1), '$snow')]),
        ]),
        ...(lintel ? [path(poly([[stones[2].x - 11, -stones[2].h - 1], [stones[3].x + 11, -stones[3].h - 1], [stones[3].x + 11, -stones[3].h - 8], [stones[2].x - 11, -stones[2].h - 8]]), '$rock'), path(poly([[stones[2].x - 11, -stones[2].h - 1], [stones[3].x + 11, -stones[3].h - 1], [stones[3].x + 11, -stones[3].h - 3.5], [stones[2].x - 11, -stones[2].h - 3.5]]), '$rockDark', { opacity: 0.45 }), snowOn([[stones[2].x - 11, -stones[2].h - 8], [stones[3].x + 11, -stones[3].h - 8]], 2.4)] : []),
        only('notSnowy', [path(mound(-6, 3, 64, 4, r, 8, 0.3), '$moss', { opacity: 0.55 })]),
      ];
    },
  },
  {
    id: 'structure.shrine',
    title: 'A tiny roadside shrine with a candle and a mushroom left as an offering.',
    kind: 'structure',
    tags: ['structure', 'small', 'glade', 'woods', 'ruins', 'garden'],
    size: { w: 34, h: 58 },
    draw: (_ctx, r) => [
      path(taper([[0, 2], [0, -28]], 5, 4.4), '$woodDark'),
      rect(-11, -46, 22, 18, '$wood'),
      rect(3, -46, 8, 18, '$woodDark', { opacity: 0.4 }),
      rect(-6.5, -43, 13, 13, '#3A352D'),
      rect(-1.2, -37, 2.4, 6, '$cream'),
      only('glow', [circle(0, -38, 9, '$glow', { opacity: 0.2 }), circle(0, -38.6, 1.6, '$glowHot'), rect(-6.5, -43, 13, 13, '$glow', { opacity: 0.35 })]),
      path('M-16 -45Q-8 -48 0 -57Q8 -48 16 -45L12 -44Q6 -47 0 -52Q-6 -47 -12 -44Z', '$roof'),
      path('M0 -57Q8 -48 16 -45L12 -44Q6 -47 0 -52Z', '$roofDark', { opacity: 0.5 }),
      snowOn([[-15, -46], [-8, -49.5], [0, -57], [8, -49.5], [15, -46]], 2),
      ...(r.chance(0.6) ? [rect(5, -32, 1.6, 3, '$stalk'), ellipse(5.8, -32, 3, 1.8, '$mushroom')] : [circle(5, -31, 1.8, '$flowerB')]),
    ],
  },
  {
    id: 'structure.goblinStatue',
    title: 'A mossy stone statue of a goblin with enormous ears. Possibly an ancestor.',
    kind: 'structure',
    tags: ['structure', 'small', 'ruins', 'garden', 'village', 'glade'],
    weight: 0.4,
    size: { w: 46, h: 58 },
    draw: (_ctx, r) => [
      rect(-12, -14, 24, 16, '$rock'),
      rect(-14, -16, 28, 4, '$rockLight'),
      rect(3, -14, 9, 16, '$rockDark', { opacity: 0.45 }),
      path('M-8 -16Q-10 -26 -8 -30L8 -30Q10 -26 8 -16Z', '$rock'),
      path('M-9 -42L-22 -50L-11 -37Z', '$rock'), path('M9 -42L22 -51L11 -37Z', '$rockDark'),
      path(smooth([[-11, -30], [-12, -42], [-6, -50], [6, -50], [12, -42], [11, -30], [0, -27]], true, 0.6), '$rock'),
      path(smooth([[3, -49], [9, -46], [12, -38], [10, -30], [3, -28]], true, 0.6), '$rockDark', { opacity: 0.4 }),
      stroke('M-7 -42L-2 -41M2 -41L7 -42', '$rockDark', 1.4, { opacity: 0.7 }),
      path('M-2 -40Q0 -32 3 -36Q2 -40 -2 -40Z', '$rockLight'),
      stroke('M-4 -32Q0 -31 4 -32', '$rockDark', 1, { opacity: 0.6 }),
      only('notSnowy', [path(mound(-3, -47, 7, 4, r, 4, 0.25), '$moss', { opacity: 0.8 }), path(mound(-14, 2, 7, 5, r, 4, 0.2), '$moss', { opacity: 0.75 })]),
      only('snowy', [path(mound(0, -48, 8, 4, r, 4, 0.15), '$snow'), path('M-20 -50L-12 -45L-14 -44Z', '$snow'), path('M20 -51L12 -45L14 -44Z', '$snow')]),
      only('winterLights', [path('M-8 -20Q0 -14 8 -20L7 -18Q0 -13 -7 -18Z', '#C8553D')]),
    ],
  },
  {
    id: 'structure.rowboat',
    title: 'A little rowboat pulled up on the grass, an oar across it.',
    kind: 'structure',
    tags: ['structure', 'small', 'pond', 'coast'],
    size: { w: 74, h: 26 },
    draw: (_ctx, r) => {
      const hull = r.pick(['#7E9AA5', '#B86A44', '#D9CCA8', '#6E7F95']);
      return [
        path('M-36 -15Q-20 -13 0 -13Q20 -13 34 -19L35 -17Q30 -2 4 1Q-24 1 -36 -15Z', hull),
        path('M8 -13Q22 -14 34 -19L35 -17Q30 -2 4 1Q16 -6 8 -13Z', '#2A2620', { opacity: 0.22 }),
        path('M-33 -14Q0 -11.5 32 -17.5L31 -15.5Q0 -9.5 -32 -12.5Z', '$woodDark'),
        stroke('M-30 -9Q0 -5 30 -11M-22 -3Q2 0 24 -5', '#2A2620', 0.8, { opacity: 0.25 }),
        only('wet', [path('M-20 -13Q0 -12 18 -14L17 -13Q0 -11 -19 -12Z', '$waterLight', { opacity: 0.85 })]),
        stroke('M-26 -24L22 -8', '$wood', 2),
        path('M18 -10L30 -5L29 -2L17 -7Z', '$woodLight'),
        snowOn([[-36, -15], [0, -13.5], [34, -19]], 2.4),
      ];
    },
  },
  {
    id: 'structure.boardwalk',
    title: 'A plank boardwalk on stilts, for crossing the wet bits.',
    kind: 'structure',
    tags: ['structure', 'small', 'bog', 'pond'],
    size: { w: 104, h: 16 },
    draw: (_ctx, r) => {
      const planks = Array.from({ length: 12 }, (_, i) => -48 + i * 8.4 + r.range(-0.6, 0.6));
      return [
        stroke('M-40 2L-40 -8M-12 2L-12 -8M16 2L16 -8M44 2L44 -8', '$woodDark', 2.4),
        path(poly([[-50, -13], [50, -11], [50, -7], [-50, -9]]), '$wood'),
        path(poly([[-50, -9], [50, -7], [50, -5], [-50, -7]]), '$woodDark', { opacity: 0.6 }),
        stroke(planks.map((x) => `M${f(x)} ${f(-12.8 + (x + 50) * 0.02)}L${f(x)} ${f(-8.8 + (x + 50) * 0.02)}`).join(''), '$woodDark', 0.8, { opacity: 0.5 }),
        only('wet', [stroke('M-44 -12L-10 -11.3M6 -11L36 -10.4', '$waterLight', 1, { opacity: 0.7 })]),
        snowOn([[-50, -13], [50, -11]], 1.6),
      ];
    },
  },
  {
    id: 'structure.lighthouse',
    title: 'A squat striped lighthouse on the rocks; its lamp sweeps the dark.',
    kind: 'structure',
    tags: ['structure', 'coast'],
    size: { w: 46, h: 136 },
    draw: (_ctx, r) => {
      const beam = r.chance(0.5) ? 1 : -1;
      return [
        path(poly([[-14, 2], [-9, -104], [9, -104], [14, 2]]), '#EEEADF'),
        path(poly([[-12.6, -28], [-11.4, -52], [11.4, -52], [12.6, -28]]), '#B5523A'),
        path(poly([[-10.8, -70], [-10, -88], [10, -88], [10.8, -70]]), '#B5523A'),
        path(poly([[3, 2], [3, -104], [9, -104], [14, 2]]), '#2A2620', { opacity: 0.18 }),
        path('M-5 2L-5 -10Q0 -15 5 -10L5 2Z', '$woodDark'),
        ...pane(-2, -62, 4, 6, 0),
        rect(-13, -108, 26, 4, IRON),
        rect(-7, -122, 14, 14, '#C9D2CC'),
        stroke('M-7 -122L-7 -108M0 -122L0 -108M7 -122L7 -108', IRON, 1),
        path('M-9 -122Q-8 -132 0 -133Q8 -132 9 -122Z', '#6F3426'),
        stroke('M0 -133L0 -138', IRON, 1.2),
        only('glow', [
          path(poly([[0, -116], [beam * 70, -132], [beam * 70, -100]]), '$glow', { opacity: 0.18 }),
          circle(0, -115, 22, '$glow', { opacity: 0.22 }),
          rect(-6, -121, 12, 12, '$glow'),
        ]),
        snowOn([[-9, -122], [-6, -130], [0, -133.5], [6, -130], [9, -122]], 2.4),
        snowOn([[-13, -108], [13, -108]], 1.6),
        path(mound(-6, 3, 22, 10, r, 5, 0.25), '$rock'),
        path(mound(8, 3, 14, 7, r, 4, 0.2), '$rockDark', { opacity: 0.6 }),
      ];
    },
  },
];
