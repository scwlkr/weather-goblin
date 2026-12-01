import type { PrimitiveNode } from '../../../animation/procedural/types';
import type { Rand } from '../rand';
import { blob, circle, mound, only, path, smooth, stroke, taper, type Pt } from '../shapes';
import { formatNumber as f } from '../svg';
import type { SceneryItem } from '../types';

/**
 * Bushes: low, lumpy, everywhere. Ground contact (0,0), daylight colours,
 * `$bush*` tokens for living green so the season recolours them. Every bush
 * snow-caps.
 */

/** A dome with a spiky edge (holly, gorse), flat at `base`. */
function spiky(cx: number, base: number, rx: number, h: number, n: number, r: Rand, depth = 0.14): string {
  let d = `M${f(cx - rx)} ${f(base)}`;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * (1 - i / n), k = i % 2 ? 1 - depth : 1 + r.range(-0.04, 0.06);
    d += `L${f(cx + Math.cos(a) * rx * k)} ${f(base - Math.sin(a) * h * k)}`;
  }
  return d + 'Z';
}

/** A serrated frond along a curve a→b→c: crisp alternating teeth read as fern pinnae. */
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

const snowCap = (cx: number, base: number, rx: number, h: number, r: Rand) => only('snowy', [path(mound(cx, base, rx, h, r, 5, 0.2), '$snow')]);
const scatter = (cx: number, cy: number, rx: number, ry: number, n: number, r: Rand, size: number, fills: string[]): PrimitiveNode[] =>
  Array.from({ length: n }, () => {
    const a = r.range(Math.PI, Math.PI * 2), d = Math.sqrt(r.next());
    return circle(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, size * r.range(0.8, 1.2), r.pick(fills));
  });

export const BUSH_ITEMS: SceneryItem[] = [
  {
    id: 'bush.round',
    title: 'A plump lumpy bush. Every place has one.',
    kind: 'bush',
    tags: ['bush', 'meadow', 'garden', 'forest', 'woods', 'village', 'farm', 'small'],
    size: { w: 70, h: 40 },
    draw: (_ctx, r) => [
      path(mound(0, 3, 35, 38, r, 7, 0.16), '$bushDark'),
      path(mound(-4, -2, 28, 32, r, 6, 0.16), '$bush'),
      path(mound(-12, -14, 12, 14, r, 5, 0.2), '$bushLight', { opacity: 0.8 }),
      only('snowy', [path(mound(-3, -24, 24, 12, r, 5, 0.2), '$snow')]),
    ],
  },
  {
    id: 'bush.berry',
    title: 'A bramble: white flowers in spring, red then black berries later.',
    kind: 'bush',
    tags: ['bush', 'fruit', 'forest', 'woods', 'farm', 'meadow', 'glade', 'small', 'orchard'],
    size: { w: 64, h: 38 },
    draw: (_ctx, r) => [
      path(mound(0, 3, 32, 36, r, 8, 0.2), '$bushDark'),
      path(mound(-5, -1, 25, 29, r, 7, 0.2), '$bush'),
      path(mound(-13, -12, 10, 11, r, 5, 0.2), '$bushLight', { opacity: 0.8 }),
      only('spring', scatter(-2, -4, 24, 26, 7, r, 2.4, ['#F4F0E0', '#F1D9DE'])),
      only('summer', scatter(-2, -4, 24, 26, 9, r, 2.4, ['#C2392F', '#D9643A', '#9E2A2A'])),
      only('autumn', scatter(-2, -4, 24, 26, 10, r, 2.6, ['#2E2338', '#4A2E4E', '#2E2338'])),
      snowCap(-3, -22, 24, 11, r),
    ],
  },
  {
    id: 'bush.hedge',
    title: 'A neatly clipped hedge, slightly less neat than its owner thinks.',
    kind: 'bush',
    tags: ['bush', 'garden', 'village', 'farm', 'small'],
    size: { w: 96, h: 36 },
    draw: (_ctx, r) => {
      const w = r.range(34, 46), h = r.range(30, 36);
      const top = Array.from({ length: 6 }, (_, i): Pt => [-w + (i / 5) * w * 2, -h + r.range(-2, 2)]);
      const body = smooth([[-w, 3], [-w - 1, -h * 0.6], [-w + 3, -h + 1], ...top.slice(1, -1), [w - 3, -h + 1], [w + 1, -h * 0.6], [w, 3]], true, 0.5);
      return [
        path(body, '$bushDark'),
        path(smooth([[-w + 2, 0], [-w + 1, -h * 0.6], [-w + 5, -h + 3], ...top.slice(1, -1).map(([x, y]): Pt => [x - 2, y + 3]), [w * 0.4, -h + 4], [w * 0.3, 0]], true, 0.5), '$bush'),
        path(`M${f(-w + 4)} ${f(-h + 4)}Q0 ${f(-h - 1)} ${f(w - 6)} ${f(-h + 3)}L${f(w - 8)} ${f(-h + 8)}Q0 ${f(-h + 4)} ${f(-w + 5)} ${f(-h + 9)}Z`, '$bushLight', { opacity: 0.7 }),
        only('snowy', [path(`M${f(-w - 1)} ${f(-h + 4)}Q${f(-w)} ${f(-h - 6)} 0 ${f(-h - 7)}Q${f(w)} ${f(-h - 6)} ${f(w + 1)} ${f(-h + 4)}Q0 ${f(-h)} ${f(-w - 1)} ${f(-h + 4)}Z`, '$snow')]),
      ];
    },
  },
  {
    id: 'bush.rose',
    title: 'A rose bush in bloom; hips in autumn, thorny canes in winter.',
    kind: 'bush',
    tags: ['bush', 'flower', 'garden', 'village', 'small'],
    size: { w: 56, h: 44 },
    draw: (_ctx, r) => {
      const bloom = r.pick([['#C23B4A', '#8E2433'], ['#E58FA6', '#B95A75'], ['#F2D2A0', '#C99A5A']]);
      const roses = Array.from({ length: 6 }, () => [r.range(-20, 18), r.range(-38, -10)] as Pt);
      return [
        only('leafy', [
          path(mound(0, 3, 28, 42, r, 7, 0.2), '$bushDark'),
          path(mound(-4, -1, 22, 35, r, 6, 0.2), '$bush'),
          path(mound(-11, -16, 8, 12, r, 4, 0.2), '$bushLight', { opacity: 0.8 }),
          only('spring', roses.slice(0, 3).flatMap(([x, y]) => [circle(x, y, 3.8, bloom[0]), circle(x + 0.8, y + 0.6, 1.6, bloom[1])])),
          only('summer', roses.flatMap(([x, y]) => [circle(x, y, 4, bloom[0]), circle(x + 0.8, y + 0.6, 1.7, bloom[1])])),
          only('autumn', roses.map(([x, y]) => circle(x, y, 2.4, '#D0482A'))),
          snowCap(-3, -32, 20, 10, r),
        ]),
        only('bare', [
          ...[-0.9, -0.4, 0.1, 0.6, 1].map((u) => stroke(smooth([[u * 6, 2], [u * 14, -22], [u * 24 + r.range(-3, 3), -38]], false), '#6B4A3E', 2)),
          ...roses.slice(0, 3).map(([x, y]) => circle(x * 0.9, y, 2.2, '#B83A26')),
          only('snowy', [stroke(smooth([[-12, -26], [-20, -36]], false), '$snow', 2), stroke(smooth([[8, -28], [14, -36]], false), '$snow', 2), path(mound(0, 3, 22, 6, r, 4, 0.2), '$snow')]),
        ]),
      ];
    },
  },
  {
    id: 'bush.fern',
    title: 'A fern clump: arching fronds, bracken-brown in autumn.',
    kind: 'bush',
    tags: ['bush', 'fern', 'forest', 'woods', 'glade', 'bog', 'small', 'ruins'],
    size: { w: 70, h: 40 },
    draw: (_ctx, r) => {
      const fronds = [-1, 1, -0.6, 0.6, -0.2, 0.25].map((u, i) => {
        const tip: Pt = [u * 36 + r.range(-3, 3), -10 - (1 - Math.abs(u)) * 24 + r.range(-3, 3)];
        const d = frond([u * 3, 2], [u * 12, -34 - (1 - Math.abs(u)) * 8], tip, 13, 8);
        return path(d, i < 2 ? '$leafDark' : u < 0 ? '$leafLight' : '$leaf');
      });
      return [
        only('leafy', [...fronds, snowCap(-2, -26, 18, 9, r)]),
        only('bare', [
          ...[-1, -0.4, 0.4, 1].map((u) => path(frond([u * 2, 2], [u * 14, -14], [u * 30, -2], 10, 4), '#8E6A45')),
          snowCap(0, 0, 26, 9, r),
        ]),
      ];
    },
  },
  {
    id: 'bush.holly',
    title: 'Spiky holly: dark and glossy, with red berries for winter.',
    kind: 'bush',
    tags: ['bush', 'evergreen', 'forest', 'woods', 'garden', 'village', 'small'],
    size: { w: 60, h: 46 },
    draw: (_ctx, r) => {
      const berries = (n: number) => scatter(-2, -8, 22, 30, n, r, 2.3, ['#C8282E', '#E0453A']);
      return [
        path(spiky(0, 3, 30, 44, 22, r, 0.12), '#2F4A36'),
        path(spiky(-4, 0, 23, 36, 18, r, 0.14), '#3E6045'),
        path(spiky(-11, -14, 9, 14, 8, r, 0.2), '#6D8F6A', { opacity: 0.8 }),
        only('autumn', berries(6)), only('winter', berries(10)),
        snowCap(-3, -30, 20, 10, r),
      ];
    },
  },
  {
    id: 'bush.heather',
    title: 'A low cushion of heather, purple in late summer, rust-brown after.',
    kind: 'bush',
    tags: ['bush', 'flower', 'highland', 'bog', 'coast', 'small'],
    size: { w: 72, h: 24 },
    draw: (_ctx, r) => {
      const base = mound(0, 3, 36, 22, r, 9, 0.22), top = mound(-4, 0, 29, 18, r, 8, 0.25), light = mound(-14, -6, 11, 8, r, 5, 0.25);
      const tint = (a: string, b: string, c: string) => [path(base, a), path(top, b), path(light, c, { opacity: 0.8 })];
      return [
        only('spring', tint('#4F5A44', '#6E6A58', '#8E8A6E')),
        only('summer', [...tint('#5E4A66', '#8E5E8E', '#B983B4'), ...scatter(-3, -2, 26, 16, 6, r, 1.8, ['#D3A1CF'])]),
        only('autumn', tint('#5A3F3E', '#7E5050', '#A0706A')),
        only('winter', tint('#4A4545', '#665A5A', '#857878')),
        snowCap(-2, -12, 26, 8, r),
      ];
    },
  },
  {
    id: 'bush.gorse',
    title: 'Gorse: a prickly lump that flowers yellow on windy hills.',
    kind: 'bush',
    tags: ['bush', 'highland', 'coast', 'dry', 'small'],
    size: { w: 62, h: 36 },
    draw: (_ctx, r) => [
      path(spiky(0, 3, 31, 34, 26, r, 0.16), '#3F5236'),
      path(spiky(-4, 0, 24, 28, 20, r, 0.18), '#58703F'),
      path(spiky(-12, -10, 9, 10, 8, r, 0.2), '#7C9058', { opacity: 0.8 }),
      only('spring', scatter(-2, -4, 24, 24, 12, r, 2.2, ['#F2C94A', '#E8B23A'])),
      only('summer', scatter(-2, -4, 24, 24, 7, r, 2.2, ['#F2C94A', '#E8B23A'])),
      snowCap(-3, -22, 22, 9, r),
    ],
  },
  {
    id: 'bush.cattails',
    title: 'A clump of reeds and cattails at the wet edge of things.',
    kind: 'bush',
    tags: ['bush', 'reed', 'pond', 'bog', 'coast'],
    size: { w: 46, h: 62 },
    draw: (_ctx, r) => {
      const blades = Array.from({ length: 7 }, (_, i) => {
        const u = i / 6 - 0.5, h = r.range(34, 52) * (1 - Math.abs(u) * 0.5);
        return { d: taper([[u * 10, 3], [u * 18, -h * 0.6], [u * 30 + r.range(-4, 4), -h]], 5, 0.8), i };
      });
      const heads: Pt[] = ([[-4, -58], [5, -52], [-12, -46]] as Pt[]).slice(0, r.int(2, 3));
      const green = (dark: string, mid: string) => blades.map((b) => path(b.d, b.i % 2 ? dark : mid));
      return [
        only('leafy', green('$leafDark', '$grass')),
        only('bare', green('#8A7A52', '#B8A26A')),
        ...heads.flatMap(([x, y]) => [stroke(`M${f(x * 0.3)} 3Q${f(x * 0.6)} ${f(y * 0.5)} ${f(x)} ${f(y + 8)}`, '#7E7A4E', 1.6), path(`M${f(x - 2.4)} ${f(y + 8)}Q${f(x - 3)} ${f(y)} ${f(x)} ${f(y - 1)}Q${f(x + 3)} ${f(y)} ${f(x + 2.4)} ${f(y + 8)}Z`, '#6B4A30')]),
        only('snowy', heads.map(([x, y]) => path(blob(x - 0.5, y, 2.8, 1.6, r, 4, 0.1), '$snow'))),
      ];
    },
  },
  {
    id: 'bush.scrub',
    title: 'Dusty grey scrub that gets by on nothing at all.',
    kind: 'bush',
    tags: ['bush', 'dry', 'coast', 'ruins', 'small'],
    size: { w: 54, h: 26 },
    draw: (_ctx, r) => {
      const puffs = ([[-15, -9], [-7, -16], [3, -19], [12, -14], [18, -7], [-2, -9]] as Pt[]).map(([x, y]): Pt => [x + r.range(-1.5, 1.5), y + r.range(-1.5, 1.5)]);
      return [
        ...[-0.9, -0.4, 0.1, 0.6, 1].map((u) => stroke(smooth([[u * 4, 2], [u * 12, -6], [u * 20, -10 + r.range(-2, 2)]], false), '#7A6A54', 1.4)),
        ...puffs.map(([x, y], i) => path(blob(x, y, r.range(6, 7.5), r.range(5, 6.4), r, 7, 0.2), i === 5 ? '#6E745A' : i % 2 ? '#9A9E7C' : '#858A6A')),
        path(blob(puffs[1][0] - 2, puffs[1][1] - 2.4, 3.6, 2.4, r, 5, 0.2), '#B6B796', { opacity: 0.85 }),
        path(blob(puffs[2][0] - 2, puffs[2][1] - 2.4, 3.2, 2.2, r, 5, 0.2), '#B6B796', { opacity: 0.75 }),
        only('snowy', puffs.slice(1, 4).map(([x, y]) => path(mound(x - 1, y - 2, 5.6, 3.6, r, 4, 0.2), '$snow'))),
      ];
    },
  },
  {
    id: 'bush.cactus',
    title: 'A cactus with two arms up, as if being robbed. Flowers pink in spring.',
    kind: 'bush',
    tags: ['bush', 'dry', 'small'],
    size: { w: 44, h: 58 },
    draw: (_ctx, r) => {
      const h = r.range(48, 56), la = r.range(-40, -32), ra = r.range(-30, -24);
      return [
        stroke(`M-6 -18L-15 -18Q-18 -18 -18 -22L-18 ${f(la)}`, '#6E8C5A', 9),
        stroke(`M6 -14L14 -14Q17 -14 17 -18L17 ${f(ra)}`, '#56724A', 8),
        path(`M-7 3L-7 ${f(-h + 7)}Q-7 ${f(-h)} 0 ${f(-h)}Q7 ${f(-h)} 7 ${f(-h + 7)}L7 3Z`, '#6E8C5A'),
        path(`M2 3L2 ${f(-h + 2)}Q7 ${f(-h + 1)} 7 ${f(-h + 7)}L7 3Z`, '#56724A', { opacity: 0.8 }),
        stroke(`M-3 0L-3 ${f(-h + 6)}M-18 -22L-18 ${f(la + 2)}`, '#8EAA72', 1.1),
        only('spring', [circle(-1, -h - 1, 3, '#E58FA6'), circle(-18, la - 2, 2.4, '#E58FA6')]),
        only('summer', [circle(-1, -h - 1, 2.6, '#F2C14E')]),
        only('snowy', [path(mound(-1, -h + 5, 7.6, 5, r, 3, 0.1), '$snow'), path(mound(-18, la + 3, 5, 3, r, 3, 0.1), '$snow'), path(mound(17, ra + 3, 4.6, 3, r, 3, 0.1), '$snow')]),
      ];
    },
  },
];
