import type { PrimitiveNode } from '../../../animation/procedural/types';
import type { Rand } from '../rand';
import { circle, ellipse, group, mound, only, path, smooth, stroke, taper, type Pt } from '../shapes';
import { formatNumber as f } from '../svg';
import type { KitContext, SkyItem } from '../types';

/**
 * Cloud shapes, drawn with the scene's `$cloud`/`$cloudShade` (already lit for
 * time and weather; sky items are not relit). Origin is the top left of the
 * cloud's box; the base sits near `size.h`. Roughly 200 wide at scale 1.
 *
 * Tags pick the deck tier in sky.ts: `heap` cumulus, `wisp` high streaks,
 * `patch` mackerel, `lens` lenticular, `tower` cumulonimbus, `rain` virga
 * clouds, `layer` stratus bands, `deck` wide overcast heaps, `shaped` gags.
 * Darkening uses a fixed dark at partial opacity, so it reads at any hour.
 */
const ESTABLISHED = 'M0 65C8 44 22 35 39 39C34 5 73-14 99 9C112 20 114 34 112 43C136 36 155 52 156 67C175 64 189 71 199 82C147 95 63 91 0 82Z';
const ESTABLISHED_SHADE = 'M5 79C23 51 41 60 46 59C43 17 85-5 101 28C92 5 65 10 61 33C57 45 61 64 53 68C31 62 16 70 5 79Z';
const STORM = '#26323B';

interface Lobe { x: number; y: number; r: number }

/** Lobes standing on `base` across [x0, x0 + w]; `peak` is where the tallest lobe sits (0–1). */
function lobes(r: Rand, x0: number, w: number, base: number, n: number, peak: number, flat = 0.32): Lobe[] {
  const raw = Array.from({ length: n }, (_, i) => {
    const u = n === 1 ? 0.5 : i / (n - 1);
    return (0.42 + 0.58 * Math.exp(-((u - peak) ** 2) / flat)) * r.range(0.8, 1.2);
  });
  const xs = [0];
  for (let i = 1; i < n; i++) xs.push(xs[i - 1] + (raw[i - 1] + raw[i]) * r.range(0.52, 0.66));
  const dips = raw.map(() => r.range(0.3, 0.55));
  const left = xs[0] - raw[0] * Math.sqrt(1 - dips[0] ** 2);
  const right = xs[n - 1] + raw[n - 1] * Math.sqrt(1 - dips[n - 1] ** 2);
  const k = w / (right - left);
  return raw.map((rad, i) => ({ x: x0 + (xs[i] - left) * k, r: rad * k, y: base - rad * k * dips[i] }));
}

function upper(a: Lobe, b: Lobe): Pt | null {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
  if (d >= a.r + b.r || d <= Math.abs(a.r - b.r) || d === 0) return null;
  const along = (a.r * a.r - b.r * b.r + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a.r * a.r - along * along));
  const px = a.x + (along * dx) / d, py = a.y + (along * dy) / d;
  const p1: Pt = [px - (h * dy) / d, py + (h * dx) / d], p2: Pt = [px + (h * dy) / d, py - (h * dx) / d];
  return p1[1] < p2[1] ? p1 : p2;
}

const foot = (lobe: Lobe, base: number, side: -1 | 1): Pt => [lobe.x + side * Math.sqrt(Math.max(0, lobe.r ** 2 - (base - lobe.y) ** 2)), base];

/** The silhouette of overlapping lobes, flat along `base`: one path, true arcs. */
function heap(ls: readonly Lobe[], base: number, sag = 3): string {
  const start = foot(ls[0], base, -1);
  let cur = start;
  let d = `M${f(start[0])} ${f(start[1])}`;
  ls.forEach((lobe, i) => {
    const next = i < ls.length - 1 ? upper(lobe, ls[i + 1]) ?? [(lobe.x + ls[i + 1].x) / 2, Math.min(lobe.y, ls[i + 1].y)] as Pt : foot(lobe, base, 1);
    let sweep = Math.atan2(next[1] - lobe.y, next[0] - lobe.x) - Math.atan2(cur[1] - lobe.y, cur[0] - lobe.x);
    while (sweep < 0) sweep += Math.PI * 2;
    d += `A${f(lobe.r)} ${f(lobe.r)} 0 ${sweep > Math.PI ? 1 : 0} 1 ${f(next[0])} ${f(next[1])}`;
    cur = next;
  });
  return d + `Q${f((start[0] + cur[0]) / 2)} ${f(base + sag)} ${f(start[0])} ${f(start[1])}Z`;
}

/** A shade line along the left edge of each lobe where it sits in front of its neighbour. */
function creases(ls: readonly Lobe[], base: number, fill: string, opacity: number): PrimitiveNode[] {
  const out: PrimitiveNode[] = [];
  for (let i = 1; i < ls.length; i++) {
    const lobe = ls[i], hit = upper(ls[i - 1], lobe);
    if (!hit || lobe.r < ls[i - 1].r * 0.55) continue;
    const from = Math.atan2(hit[1] - lobe.y, hit[0] - lobe.x) - 0.08, to = Math.PI * 0.92;
    if (from <= to) continue;
    const t = lobe.r * 0.14;
    const outer: Pt[] = [], inner: Pt[] = [];
    for (let s = 0; s <= 5; s++) {
      const a = from + ((to - from) * s) / 5;
      const y = Math.min(base - 3, lobe.y + Math.sin(a) * lobe.r);
      outer.push([lobe.x + Math.cos(a) * lobe.r, y]);
      if (s > 0 && s < 5) inner.push([lobe.x + t + Math.cos(a) * lobe.r * 0.97, Math.min(base - 3, lobe.y + t * 0.3 + Math.sin(a) * lobe.r * 0.97)]);
    }
    out.push(path(smooth([...outer, ...inner.reverse()], true, 0.7), fill, { opacity }));
  }
  return out;
}

const scaled = (ls: readonly Lobe[], k: number, dx: number, dy: number): Lobe[] => ls.map((l) => ({ x: l.x + l.r * dx, y: l.y + l.r * dy, r: l.r * k }));

/** A lit cumulus: body, a shaded underside, creases, and turrets on the tallest lobe. */
function cumulus(r: Rand, x0: number, w: number, base: number, n: number, peak: number, opts: { dark?: number; turrets?: number; flat?: number; storm?: number } = {}): PrimitiveNode[] {
  const ls = lobes(r, x0, w, base, n, peak, opts.flat);
  const top = ls.reduce((a, b) => (b.y - b.r < a.y - a.r ? b : a));
  const turrets: Lobe[] = Array.from({ length: opts.turrets ?? 0 }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    return { x: top.x + side * top.r * r.range(0.15, 0.4), y: top.y - top.r * r.range(0.62, 0.8), r: top.r * r.range(0.36, 0.5) };
  });
  const body = opts.storm ? '$cloudShade' : '$cloud';
  const nodes: PrimitiveNode[] = [path(heap(ls, base), body), ...turrets.map((t) => circle(t.x, t.y, t.r, body))];
  // A storm cloud is lit only on its upper-left rims; a fair one is shaded only underneath.
  const rim = opts.storm;
  if (rim) nodes.push(path(heap(scaled(ls, 0.68, -0.18, -0.22), base), '$cloud', { opacity: rim }), ...turrets.map((t) => circle(t.x - t.r * 0.18, t.y - t.r * 0.2, t.r * 0.7, '$cloud', { opacity: rim })));
  else nodes.push(path(heap(scaled(ls, 0.8, 0.08, 0.5), base), '$cloudShade', { opacity: 0.55 }));
  if (opts.dark) nodes.push(path(heap(scaled(ls, 0.78, 0.1, 0.62), base), STORM, { opacity: opts.dark }));
  nodes.push(...creases(ls, base, '$cloudShade', 0.42));
  turrets.forEach((t) => nodes.push(path(smooth([[t.x - t.r * 0.98, t.y + t.r * 0.1], [t.x - t.r * 0.6, t.y + t.r * 0.8], [t.x, t.y + t.r], [t.x - t.r * 0.45, t.y + t.r * 0.62]], true, 0.8), '$cloudShade', { opacity: 0.4 })));
  nodes.push(only('day', [path(heap(scaled(ls.filter((l) => l.r > top.r * 0.7), 0.5, -0.24, -0.3), base), '#FFFFFF', { opacity: 0.16 })]));
  return nodes;
}

/** Darkness of a rain cloud's belly by condition. */
const belly = (ctx: KitContext) => (ctx.condition === 'thunderstorm' ? 0.5 : ctx.condition === 'heavyRain' ? 0.42 : ctx.condition === 'rain' ? 0.24 : 0.16);

/** Falling streaks under a cloud base: soft, fading, leaning with the wind. */
function virga(r: Rand, x0: number, x1: number, base: number, lean: number, count: number, fill: string, opacity: number): PrimitiveNode[] {
  return Array.from({ length: count }, (_, i) => {
    const x = x0 + ((i + r.range(0.1, 0.9)) / count) * (x1 - x0), len = r.range(26, 62), w = r.range(5, 9);
    const line = (k: number) => `M${f(x)} ${f(base - 4)}Q${f(x + lean * 0.2 * k)} ${f(base + len * 0.6 * k)} ${f(x + lean * k)} ${f(base + len * k)}`;
    return group([0.45, 0.75, 1].map((k) => stroke(line(k), fill, w * (1.2 - k * 0.5), { opacity: 0.38 })), { opacity: opacity * r.range(0.75, 1) });
  });
}

export const CLOUD_ITEMS: SkyItem[] = [
  {
    id: 'cloud.bank',
    title: 'The established cream cloud bank.',
    kind: 'cloud',
    tags: ['cloud', 'heap'],
    weight: 2,
    size: { w: 200, h: 92 },
    draw: () => [path(ESTABLISHED, '$cloud'), path(ESTABLISHED_SHADE, '$cloudShade', { opacity: 0.25 })],
  },
  {
    id: 'cloud.puffs',
    title: 'A lobed cumulus heap with a shaded belly, never the same twice.',
    kind: 'cloud',
    tags: ['cloud', 'heap'],
    weight: 4,
    size: { w: 200, h: 100 },
    draw: (_ctx, r) => cumulus(r, 0, 200, 96, r.int(3, 6), r.range(0.3, 0.65), { turrets: r.int(0, 2) }),
  },
  {
    id: 'cloud.deck',
    title: 'A wide low-domed heap that tiles into an overcast deck.',
    kind: 'cloud',
    tags: ['cloud', 'deck'],
    gate: { notConditions: ['clear'] },
    weight: 3,
    size: { w: 260, h: 70 },
    draw: (ctx, r) => cumulus(r, 0, 260, 66, r.int(6, 9), r.range(0.35, 0.65), { flat: 0.6, dark: ctx.wet ? belly(ctx) * 0.7 : 0, storm: belly(ctx) > 0.4 && ctx.wet ? 0.45 : undefined }),
  },
  {
    id: 'cloud.streak',
    title: 'A long thin streak of high cloud.',
    kind: 'cloud',
    tags: ['cloud', 'wisp'],
    gate: { notConditions: ['heavyRain', 'thunderstorm', 'fog'] },
    weight: 1,
    size: { w: 200, h: 30 },
    draw: (_ctx, r) => [path(mound(100, 26, 110, r.range(9, 15), r, 9, 0.35), '$cloud', { opacity: 0.8 })],
  },
  {
    id: 'cloud.cirrus',
    title: "Mare's tails: wispy hooked cirrus combed by the high wind.",
    kind: 'cloud',
    tags: ['cloud', 'wisp'],
    gate: { notConditions: ['heavyRain', 'thunderstorm', 'fog', 'snow'] },
    weight: 2,
    size: { w: 220, h: 60 },
    draw: (_ctx, r) => {
      const strands = r.int(3, 5);
      return [path(smooth([[10, 46], [80, 34], [170, 22], [210, 28], [150, 40], [60, 52]], true, 0.8), '$cloud', { opacity: 0.22 }),
        ...Array.from({ length: strands }, (_, i) => {
          const y = 14 + i * r.range(8, 12), x = r.range(0, 40), len = r.range(120, 190), hook = r.range(10, 18);
          return path(taper([[x, y + 10], [x + len * 0.35, y + 4], [x + len * 0.75, y - 2], [x + len, y - hook * 0.4], [x + len + hook * 0.4, y - hook]], r.range(1.5, 3), r.range(5, 8)), '$cloud', { opacity: r.range(0.55, 0.8) });
        })];
    },
  },
  {
    id: 'cloud.mackerel',
    title: 'A mackerel sky: rows of little altocumulus scales.',
    kind: 'cloud',
    tags: ['cloud', 'patch'],
    gate: { conditions: ['clear', 'partlyCloudy', 'cloudy'] },
    weight: 1.5,
    size: { w: 200, h: 64 },
    draw: (_ctx, r) => {
      const nodes: PrimitiveNode[] = [];
      const rows = r.int(3, 4);
      for (let row = 0; row < rows; row++) {
        const n = r.int(5, 7), v = row / (rows - 1);
        for (let i = 0; i < n; i++) {
          const u = (i + 0.5) / n, edge = 1 - Math.abs(u - 0.5) * 2 * Math.abs(v - 0.5) - Math.abs(u - 0.5) * 0.6;
          const x = 14 + u * 172 + row * 9 + r.range(-3, 3), y = 12 + row * 15 + u * 6 + r.range(-2, 2);
          nodes.push(ellipse(x, y, (7 + 6 * edge) * r.range(0.85, 1.1), (4 + 2.6 * edge) * r.range(0.85, 1.1), '$cloud', { opacity: 0.45 + 0.45 * edge }));
        }
      }
      return nodes;
    },
  },
  {
    id: 'cloud.lenticular',
    title: 'A stack of lenticular discs, smooth as a parked saucer.',
    kind: 'cloud',
    tags: ['cloud', 'lens'],
    gate: { conditions: ['clear', 'partlyCloudy'] },
    weight: 0.35,
    size: { w: 200, h: 70 },
    draw: (_ctx, r) => {
      const layers = r.int(2, 3), nodes: PrimitiveNode[] = [];
      for (let i = 0; i < layers; i++) {
        const w = 190 - i * r.range(36, 50), cx = 100 + r.range(-8, 8), y = 58 - i * 15, h = 12 - i;
        nodes.push(path(smooth([[cx - w / 2, y], [cx - w * 0.25, y - h * 0.9], [cx + w * 0.1, y - h * 1.1], [cx + w / 2, y], [cx + w * 0.15, y + h * 0.45], [cx - w * 0.3, y + h * 0.35]], true, 0.9), '$cloud'));
        nodes.push(path(smooth([[cx - w * 0.42, y + 1], [cx + w * 0.45, y + 1], [cx + w * 0.1, y + h * 0.4]], true, 0.9), '$cloudShade', { opacity: 0.5 }));
      }
      return nodes;
    },
  },
  {
    id: 'cloud.stratus',
    title: 'A long low stratus band lying across the hills.',
    kind: 'cloud',
    tags: ['cloud', 'layer'],
    gate: { notConditions: ['clear', 'partlyCloudy'] },
    weight: 2,
    size: { w: 320, h: 44 },
    draw: (_ctx, r) => {
      const top: Pt[] = Array.from({ length: 7 }, (_, i) => [20 + i * 46 + r.range(-6, 6), 18 - Math.sin((i / 6) * Math.PI) * r.range(4, 14)] as Pt);
      const bottom: Pt[] = Array.from({ length: 5 }, (_, i) => [290 - i * 66 + r.range(-6, 6), 38 + r.range(-3, 3)] as Pt);
      return [
        path(smooth([[-6, 34], ...top, [326, 32], ...bottom], true, 0.8), '$cloud', { opacity: 0.92 }),
        path(smooth([[20, 37], [160, 30], [300, 35], [160, 41]], true, 0.9), '$cloudShade', { opacity: 0.45 }),
      ];
    },
  },
  {
    id: 'cloud.virga',
    title: 'A heavy-bellied rain cloud trailing grey streaks of virga.',
    kind: 'cloud',
    tags: ['cloud', 'rain'],
    gate: { wet: true },
    weight: 3,
    size: { w: 220, h: 130 },
    draw: (ctx, r) => [
      ...virga(r, 24, 196, 78, 6 + ctx.windLevel * 9, r.int(7, 11), '$cloudShade', 0.9),
      ...cumulus(r, 0, 220, 78, r.int(5, 7), r.range(0.35, 0.6), { flat: 0.45, dark: belly(ctx), storm: belly(ctx) > 0.4 ? 0.45 : undefined }),
    ],
  },
  {
    id: 'cloud.anvil',
    title: 'A towering cumulonimbus with a flat anvil smeared downwind.',
    kind: 'cloud',
    tags: ['cloud', 'tower'],
    gate: { conditions: ['thunderstorm', 'heavyRain'] },
    weight: 2,
    size: { w: 240, h: 270 },
    draw: (ctx, r) => {
      const pts = (list: readonly Pt[], j = 3): Pt[] => list.map(([px, py]) => [px, py + r.range(-j, j)] as Pt);
      const column: Pt[] = [[76, 210], [72, 140], [64, 80], [90, 50], [150, 46], [176, 74], [168, 140], [172, 210]];
      const dark = Math.max(0.3, belly(ctx));
      return [
        path(smooth(pts([[190, 30], [236, 22], [262, 26], [240, 38], [200, 54]]), true, 0.8), '$cloudShade'),
        ...cumulus(r, 24, 214, 60, 7, r.range(0.25, 0.45), { flat: 0.9, dark: 0.2, storm: 0.55 }),
        path(smooth(pts(column, 4), true, 0.8), '$cloudShade'),
        path(smooth(pts([[150, 60], [174, 90], [166, 150], [170, 210], [124, 210], [140, 140]]), true, 0.8), STORM, { opacity: dark * 0.5 }),
        ...cumulus(r, 50, 150, 168, 4, 0.45, { turrets: 2, dark: dark * 0.3, storm: 0.55 }),
        ...cumulus(r, 18, 204, 220, 5, 0.5, { dark: dark * 0.6, storm: 0.3 }),
        ...cumulus(r, 0, 240, 266, r.int(5, 6), 0.5, { dark, storm: 0.2 }),
      ];
    },
  },
  {
    id: 'cloud.duck',
    title: 'A cloud that is, unmistakably, a duck.',
    kind: 'cloud',
    tags: ['cloud', 'shaped'],
    gate: { conditions: ['clear', 'partlyCloudy'] },
    weight: 0.14,
    size: { w: 200, h: 100 },
    draw: () => [
      path('M14 40L34 68L22 74Z', '$cloud'),
      ellipse(90, 72, 74, 26, '$cloud'), circle(136, 62, 28, '$cloud'), circle(160, 32, 22, '$cloud'), circle(80, 56, 26, '$cloud'),
      path('M176 28C190 26 200 32 198 38C192 42 182 42 174 40Z', '$cloud'),
      ellipse(96, 88, 64, 9, '$cloudShade', { opacity: 0.5 }),
      path('M58 62C72 74 96 76 110 64C100 70 76 72 58 62Z', '$cloudShade', { opacity: 0.45 }),
      circle(166, 28, 2.6, '$sky'),
    ],
  },
  {
    id: 'cloud.fish',
    title: 'A cloud fish swimming upstream, blowing cloud bubbles.',
    kind: 'cloud',
    tags: ['cloud', 'shaped'],
    gate: { conditions: ['clear', 'partlyCloudy'] },
    weight: 0.14,
    size: { w: 210, h: 100 },
    draw: () => [
      path('M44 58L4 26L16 58L4 90Z', '$cloud'),
      path('M80 34C96 10 124 10 138 30Z', '$cloud'),
      ellipse(104, 58, 70, 32, '$cloud'),
      path('M60 80C90 92 140 90 166 72C140 84 92 86 60 80Z', '$cloudShade', { opacity: 0.5 }),
      path('M98 70C108 64 112 76 104 82Z', '$cloudShade', { opacity: 0.45 }),
      circle(150, 50, 3, '$sky'),
      circle(188, 34, 7, '$cloud'), circle(202, 16, 4.5, '$cloud'),
    ],
  },
  {
    id: 'cloud.gubHead',
    title: "A cloud with Gub's ears and nose. He has not noticed.",
    kind: 'cloud',
    tags: ['cloud', 'shaped'],
    gate: { conditions: ['clear', 'partlyCloudy'] },
    weight: 0.12,
    size: { w: 200, h: 100 },
    draw: () => [
      path('M66 40C44 18 14 10 0 16C6 40 32 64 70 66Z', '$cloud'),
      path('M134 40C156 18 186 10 200 16C194 40 168 64 130 66Z', '$cloud'),
      path('M80 26L84 8L92 22L100 2L106 22L116 10L118 28Z', '$cloud'),
      ellipse(100, 54, 42, 36, '$cloud'),
      path('M86 62C84 82 90 100 100 100C110 100 116 82 114 62Z', '$cloud'),
      path('M88 84C94 98 108 98 113 84C108 92 94 92 88 84Z', '$cloudShade', { opacity: 0.55 }),
      ellipse(84, 52, 4, 3, '$cloudShade', { opacity: 0.6 }), ellipse(116, 52, 4, 3, '$cloudShade', { opacity: 0.6 }),
      path('M10 22C28 30 46 44 64 58C44 50 26 38 10 22Z', '$cloudShade', { opacity: 0.4 }),
      path('M190 22C172 30 154 44 136 58C156 50 174 38 190 22Z', '$cloudShade', { opacity: 0.4 }),
    ],
  },
];
