import type { PrimitiveNode } from '../../../../animation/procedural/types';
import type { Rand } from '../../rand';
import { circle, ellipse, group, mound, only, path, rect, smooth, stroke, taper, type Pt } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { SceneryItem } from '../../types';
import { poly, GLASS, IRON, SMOKE, STRAW, pane, smoke, snowOn, stringLights, jackLantern, gable } from './shared';

/** Homes: huts, cottages and other places to live. */
export const ITEMS: SceneryItem[] = [
  {
    id: 'structure.hut',
    title: 'Goblin hut: a lumpy thatch roof, crooked chimney, a lit window after dark.',
    kind: 'structure',
    tags: ['structure', 'village', 'farm', 'woods'],
    weight: 1.5,
    size: { w: 88, h: 104 },
    draw: (_ctx, r) => {
      const l = r.range(-2.5, 2.5), roof = r.pick(['#A88A55', '#9A7E4E', '$roof', '#7F8A4E']);
      const cap = `M${f(-42 + l)} -36Q${f(-30 + l)} -72 ${f(-2 + l)} -90Q${f(30 + l)} -72 ${f(44 + l)} -36Q${f(l)} -30 ${f(-42 + l)} -36Z`;
      return [
        path(poly([[-30, 2], [-28 + l, -44], [28 + l, -44], [30, 2]]), '#D6C7A1'),
        path(poly([[10, 2], [11 + l, -44], [28 + l, -44], [30, 2]]), '#B19F79', { opacity: 0.65 }),
        path(`M-21 2L-21 -20Q-14 -31 -7 -20L-7 2Z`, '$woodDark'),
        circle(-10, -10, 1, '$woodLight'),
        ...pane(6 + l * 0.5, -32, 12, 11),
        path(poly([[12 + l, -58], [13 + l, -88], [23 + l, -88], [22 + l, -54]]), '$rockDark'),
        rect(11 + l, -91, 14, 4, '$rock'),
        path(cap, roof),
        path(`M${f(-2 + l)} -90Q${f(30 + l)} -72 ${f(44 + l)} -36Q${f(26 + l)} -32 ${f(12 + l)} -32Q${f(16 + l)} -66 ${f(-2 + l)} -90Z`, '$barkDark', { opacity: 0.28 }),
        path(`M${f(-36 + l)} -40Q${f(-27 + l)} -68 ${f(-6 + l)} -84Q${f(-20 + l)} -64 ${f(-24 + l)} -40Z`, '$cream', { opacity: 0.22 }),
        stroke(`M${f(-40 + l)} -37Q${f(l)} -31 ${f(42 + l)} -37`, '$barkDark', 2, { opacity: 0.3 }),
        only('snowy', [path(`M${f(-38 + l)} -44Q${f(-28 + l)} -72 ${f(-2 + l)} -90Q${f(28 + l)} -72 ${f(40 + l)} -44Q${f(30 + l)} -50 ${f(22 + l)} -47Q${f(12 + l)} -56 ${f(2 + l)} -50Q${f(-12 + l)} -58 ${f(-22 + l)} -50Q${f(-30 + l)} -52 ${f(-38 + l)} -44Z`, '$snow'), rect(11 + l, -94, 14, 3.5, '$snow')]),
        ...smoke(18 + l, -94, r),
        only('winterLights', stringLights([-40 + l, -37], [42 + l, -37], 3, 8)),
        only('halloween', [jackLantern(-27, 0.9)]),
      ];
    },
  },
  {
    id: 'structure.cottage',
    title: 'Stone cottage with a slate roof, a green door and a window box.',
    kind: 'structure',
    tags: ['structure', 'village', 'garden', 'farm'],
    weight: 1.5,
    size: { w: 100, h: 88 },
    draw: (_ctx, r) => {
      const door = r.pick(['#5E7A5A', '#6E7F95', '#9A4F32']), roof = r.pick(['#6E7480', '#5E6470', '#7A6A5E']);
      const stones = Array.from({ length: 9 }, () => {
        const x = r.range(-38, 34), y = r.range(-40, -6);
        return `M${f(x)} ${f(y)}l${f(r.range(5, 8))} 0`;
      }).join('');
      return [
        path(poly([[-44, -42], [-44, -68], [-34, -68], [-34, -42]]), '$rockDark'),
        rect(-46, -72, 14, 5, '$rock'),
        only('snowy', [rect(-46, -75, 14, 3.5, '$snow')]),
        ...smoke(-39, -76, r),
        rect(-40, -44, 80, 46, '#C9C2AE'),
        rect(10, -44, 30, 46, '#8F8A7B', { opacity: 0.4 }),
        stroke(stones, '#8F8A7B', 1.6, { opacity: 0.55 }),
        path('M-6 2L-6 -24Q0 -30 6 -24L6 2Z', door),
        circle(3, -11, 0.9, '#E8D9A8'),
        ...pane(-30, -32, 14, 12), ...pane(17, -32, 14, 12),
        rect(-31, -20, 16, 3.4, '$woodDark'),
        circle(-28, -21, 1.6, '$flowerB'), circle(-23, -21.4, 1.6, '$flowerA'), circle(-18, -21, 1.6, '$flowerB'),
        ...gable([-42, -42], [0, -80], [42, -42], roof, 6),
        only('winterLights', stringLights([-48, -40], [48, -40], 3, 9)),
        only('halloween', [jackLantern(-14, 0.8)]),
      ];
    },
  },
  {
    id: 'structure.crookedHouse',
    title: 'A tall crooked goblin house, top floor leaning out over the street.',
    kind: 'structure',
    tags: ['structure', 'village'],
    weight: 1.5,
    size: { w: 64, h: 118 },
    draw: (_ctx, r) => {
      const l = r.range(3, 7) * (r.chance(0.5) ? 1 : -1), roof = r.pick(['$roof', '#6E7480', '#7F8A4E']), wall = r.pick(['#E0D3B0', '#D8C8A8', '#CFC6A8']);
      return [
        path(poly([[-20, 2], [-20, -44], [20, -44], [20, 2]]), wall),
        path(poly([[6, 2], [6, -44], [20, -44], [20, 2]]), '#8F8268', { opacity: 0.45 }),
        path(poly([[-24 + l * 0.6, -44], [-25 + l, -82], [25 + l, -82], [24 + l * 0.6, -44]]), wall),
        path(poly([[8 + l * 0.8, -44], [9 + l, -82], [25 + l, -82], [24 + l * 0.6, -44]]), '#8F8268', { opacity: 0.45 }),
        rect(-25 + l * 0.6, -46, 50, 3.4, '$woodDark'),
        stroke(`M${f(-24 + l * 0.6)} -44L${f(-25 + l)} -82M${f(24 + l * 0.6)} -44L${f(25 + l)} -82M${f(-24 + l * 0.6)} -50L${f(-6 + l * 0.8)} -76M${f(24 + l * 0.6)} -50L${f(8 + l * 0.8)} -76M-20 -2L-20 -44M20 -2L20 -44`, '$woodDark', 1.8, { opacity: 0.8 }),
        path('M-14 2L-14 -22Q-8 -28 -2 -22L-2 2Z', '$woodDark'),
        ...pane(6, -34, 9, 10),
        ...pane(-9 + l * 0.8, -72, 10, 11), ...pane(9 + l * 0.8, -66, 8, 9),
        path(poly([[16 + l, -92], [16 + l * 1.1, -112], [22 + l * 1.2, -114], [24 + l, -92]]), '$rockDark'),
        ...smoke(19 + l * 1.2, -116, r, 0.9),
        ...gable([-27 + l, -82], [l * 1.1, -108], [27 + l, -82], roof, 4),
        only('winterLights', stringLights([-26 + l * 0.6, -45], [26 + l * 0.6, -45], 3, 7)),
      ];
    },
  },
  {
    id: 'structure.cabin',
    title: 'Log cabin with a stone chimney, built by someone who owned one axe.',
    kind: 'structure',
    tags: ['structure', 'woods', 'highland'],
    size: { w: 108, h: 96 },
    draw: (_ctx, r) => {
      const roof = r.pick(['#6F5A48', '$roofDark', '#5F6B55']);
      const logs = [-7, -15, -23, -31, -39].map((y) => `M-38 ${y}L38 ${y}`).join('');
      return [
        path(poly([[34, 2], [34, -78], [46, -78], [46, 2]]), '$rock'),
        path(poly([[40, 2], [40, -78], [46, -78], [46, 2]]), '$rockDark', { opacity: 0.5 }),
        rect(-40, -46, 80, 48, '$wood'),
        rect(8, -46, 32, 48, '$woodDark', { opacity: 0.35 }),
        stroke(logs, '$woodDark', 1.4, { opacity: 0.55 }),
        ...[-3, -11, -19, -27, -35, -43].flatMap((y) => [circle(-40, y, 3.6, '$woodLight'), circle(40, y, 3.6, '$wood')]),
        rect(-8, -28, 14, 30, '$woodDark'),
        ...pane(-30, -32, 13, 11), ...pane(17, -32, 13, 11),
        ...gable([-44, -44], [0, -82], [44, -44], roof, 6),
        rect(33, -84, 14, 5, '$rockDark'),
        only('snowy', [rect(33, -87, 14, 3.5, '$snow')]),
        ...smoke(40, -88, r, 1.2),
        only('winterLights', stringLights([-48, -40], [48, -40], 3, 9)),
      ];
    },
  },
  {
    id: 'structure.barn',
    title: 'A red barn with a white-crossed door and a hayloft lit at night.',
    kind: 'structure',
    tags: ['structure', 'farm'],
    size: { w: 120, h: 96 },
    draw: (_ctx, r) => {
      const red = r.pick(['#9C5238', '#8F4A36', '#A0613E']), roof = r.pick(['#6B5E52', '#5E5A55']);
      const roofPts: Pt[] = [[-54, -42], [-42, -72], [0, -92], [42, -72], [54, -42]];
      return [
        path(poly([[-46, 2], [-46, -46], [-38, -70], [0, -86], [38, -70], [46, -46], [46, 2]]), red),
        path(poly([[16, 2], [16, -80], [38, -70], [46, -46], [46, 2]]), '#5E2E22', { opacity: 0.35 }),
        path(poly([...roofPts, [50, -40], [40, -68], [0, -87], [-40, -68], [-50, -40]]), roof),
        path(poly([[0, -92], [42, -72], [54, -42], [50, -40], [40, -68], [0, -87]]), '$barkDark', { opacity: 0.35 }),
        snowOn(roofPts, 4),
        rect(-17, -36, 34, 38, '#7A3A28'),
        stroke('M-17 -36L17 2M17 -36L-17 2M-17 -36L17 -36L17 2M-17 2L-17 -36', '#EDE5D0', 2.4),
        ...pane(-6, -66, 12, 12, 1.6),
        stroke('M-6 -66L6 -54M6 -66L-6 -54', '#EDE5D0', 1.2),
        ...(r.chance(0.5) ? [path(mound(-36, 2, 9, 8, r, 4, 0.2), STRAW)] : []),
        only('halloween', [jackLantern(26, 1)]),
      ];
    },
  },
  {
    id: 'structure.tent',
    title: 'A little A-frame tent, glowing from a lantern inside after dark.',
    kind: 'structure',
    tags: ['structure', 'small', 'highland', 'woods', 'glade', 'coast', 'dry'],
    size: { w: 76, h: 52 },
    draw: (_ctx, r) => {
      const cloth = r.pick(['#C9B48A', '#B86A44', '#7E8F5E', '#7C95A8']);
      return [
        stroke('M0 -46L-40 2M0 -46L40 2', '$barkDark', 0.8, { opacity: 0.6 }),
        path(poly([[-34, 2], [0, -46], [34, 2]]), cloth),
        path(poly([[0, -46], [34, 2], [4, 2]]), '#2A2620', { opacity: 0.22 }),
        path(poly([[-30, 0], [-3, -41], [-24, 0]]), '#FFFFFF', { opacity: 0.12 }),
        path(poly([[-10, 2], [0, -30], [10, 2]]), '#3F3B33'),
        path(poly([[-10, 2], [0, -30], [-3, 2]]), cloth, { opacity: 0.9 }),
        only('glow', [circle(1, -12, 20, '$glow', { opacity: 0.1 }), circle(1, -10, 13, '$glow', { opacity: 0.14 }), path(poly([[-3, 2], [0, -28], [10, 2]]), '$glow')]),
        stroke('M0 -46L0 -52', '$woodDark', 1.6),
        snowOn([[-20, -26], [0, -46], [20, -26]], 3),
      ];
    },
  },
  {
    id: 'structure.outhouse',
    title: 'An outhouse with a crescent moon in the door. Someone is home at night.',
    kind: 'structure',
    tags: ['structure', 'farm', 'woods'],
    weight: 0.5,
    size: { w: 38, h: 66 },
    draw: (_ctx, r) => {
      const l = r.range(-2, 2), moon = 'M-2 -44Q-7 -40 -2 -35Q-9 -36 -8 -40Q-7 -44 -2 -44Z';
      return [
        path(poly([[-14, 2], [-14 + l, -54], [14 + l, -58], [14, 2]]), '$wood'),
        path(poly([[5, 2], [5 + l, -57], [14 + l, -58], [14, 2]]), '$woodDark', { opacity: 0.45 }),
        stroke(`M-5 2L${f(-5 + l)} -55M5 2L${f(5 + l)} -57`, '$woodDark', 0.8, { opacity: 0.5 }),
        circle(4, -26, 1.1, IRON),
        path(moon, '#2E2B25'),
        only('glow', [circle(-5, -40, 9, '$glow', { opacity: 0.22 }), path(moon, '$glow')]),
        path(poly([[-18 + l, -52], [18 + l, -61], [18 + l, -57], [-18 + l, -48]]), '$woodDark'),
        snowOn([[-18 + l, -52], [18 + l, -61]], 2.6),
      ];
    },
  },
  {
    id: 'structure.adobe',
    title: 'A sun-baked adobe house with roof beams poking out and a cool dark door.',
    kind: 'structure',
    tags: ['structure', 'dry', 'village'],
    size: { w: 84, h: 56 },
    draw: (_ctx, r) => {
      const wall = r.pick(['#C9A67E', '#D2B18A', '#BE9A74']);
      return [
        path('M-34 2L-34 -34Q-34 -42 -27 -42L27 -42Q34 -42 34 -34L34 2Z', wall),
        path('M12 2L12 -42L27 -42Q34 -42 34 -34L34 2Z', '#8E6A4E', { opacity: 0.35 }),
        path('M-31 -38Q-31 -40 -28 -40L-12 -40L-14 -36L-30 -36Z', '#F0E0C0', { opacity: 0.35 }),
        ...[-26, -14, -2, 10, 22].map((x) => rect(x, -40, 3.4, 4, '$woodDark')),
        path('M-22 2L-22 -18Q-16 -25 -10 -18L-10 2Z', '#4E3A2C'),
        ...pane(6, -28, 10, 9),
        ...(r.chance(0.5) ? [path(mound(26, 2, 6, 10, r, 4, 0.1), '#B86A44'), path(mound(26, -7, 3, 2, r, 3, 0.1), '#8E4A2C')] : []),
        snowOn([[-34, -36], [-30, -42], [30, -42], [34, -36]], 3),
        only('winterLights', stringLights([-34, -37], [34, -37], 2, 7)),
      ];
    },
  },
  {
    id: 'structure.stiltHut',
    title: 'A reed hut up on stilts out of the damp, a ladder hanging down.',
    kind: 'structure',
    tags: ['structure', 'bog', 'pond'],
    size: { w: 72, h: 100 },
    draw: (_ctx, r) => {
      const l = r.range(-2, 2);
      return [
        stroke('M-20 2L-19 -30M20 2L19 -30M-4 2L-4 -30', '$woodDark', 3),
        stroke('M-20 -6L19 -24M20 -6L-19 -24', '$woodDark', 1.2, { opacity: 0.6 }),
        rect(-28, -34, 56, 5, '$wood'),
        path(poly([[-22, -32], [-21 + l, -60], [21 + l, -60], [22, -32]]), '#A99A72'),
        path(poly([[6, -32], [7 + l, -60], [21 + l, -60], [22, -32]]), '#7E7050', { opacity: 0.5 }),
        stroke('M-16 -33L-15 -59M-9 -33L-8 -59M-2 -33L-1 -59M5 -33L6 -59M12 -33L13 -59', '#7E7050', 0.8, { opacity: 0.5 }),
        ...pane(-12, -52, 10, 9),
        path(`M${f(-32 + l)} -56L${f(l)} -96L${f(32 + l)} -56Q${f(l)} -52 ${f(-32 + l)} -56Z`, '#B8A066'),
        path(`M${f(l)} -96L${f(32 + l)} -56Q${f(18 + l)} -54 ${f(10 + l)} -54Z`, '#8C7646', { opacity: 0.5 }),
        stroke(`M${f(-30 + l)} -55L${f(-32 + l)} -51M${f(-20 + l)} -54L${f(-21 + l)} -50M${f(20 + l)} -54L${f(21 + l)} -50M${f(30 + l)} -55L${f(32 + l)} -51`, '#8C7646', 1.2),
        snowOn([[-30 + l, -57], [-15 + l, -77], [l, -96], [15 + l, -77], [30 + l, -57]], 3.6),
        stroke('M26 -30L30 2M33 -30L37 2M27 -22L34 -22M28 -14L35 -14M29 -6L36 -6', '$woodLight', 1.3),
        ...smoke(l + 4, -98, r, 0.9),
      ];
    },
  },
];
