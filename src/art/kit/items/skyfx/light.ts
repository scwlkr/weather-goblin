import type { PrimitiveNode } from '../../../../animation/procedural/types';
import type { Rand } from '../../rand';
import { blob, circle, ellipse, group, path, rect, smooth, stroke, taper, translateNodes, type Pt } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { KitContext, SkyItem } from '../../types';
import { celestialPick, celestialSpot } from '../celestial';
import { inCopy, sun, ROY, bow, rainbowPlace, sparkle, bolt, BAT } from './shared';

/** Light in the sky: rainbows, aurora, beams, stars. */
export const ITEMS: SkyItem[] = [
  {
    id: 'skyfx.rainbow',
    title: 'A faint rainbow sweeping up from behind the hills after (or during) rain.',
    kind: 'skyfx',
    tags: ['rainbow'],
    gate: { conditions: ['partlyCloudy', 'rain'], lights: ['day'] },
    weight: 2,
    size: { w: 400, h: 640 },
    draw: (_ctx, r) => {
      const { cx, cy, radius } = rainbowPlace(r);
      return [
        stroke(`M${f(cx - radius + 50)} ${cy}A${f(radius - 50)} ${f(radius - 50)} 0 0 1 ${f(cx + radius - 50)} ${cy}`, '#FFFFFF', 30, { opacity: 0.07 }),
        group(bow(cx, cy, radius, ROY, 5), { opacity: 0.34 }),
      ];
    },
  },
  {
    id: 'skyfx.doubleRainbow',
    title: 'A double rainbow, the outer one fainter with its colours flipped.',
    kind: 'skyfx',
    tags: ['rainbow'],
    gate: { conditions: ['partlyCloudy', 'rain'], lights: ['day'] },
    weight: 0.4,
    size: { w: 400, h: 640 },
    draw: (_ctx, r) => {
      const { cx, cy, radius } = rainbowPlace(r);
      return [
        stroke(`M${f(cx - radius - 24)} ${cy}A${f(radius + 24)} ${f(radius + 24)} 0 0 1 ${f(cx + radius + 24)} ${cy}`, '#3A4A55', 26, { opacity: 0.05 }),
        group(bow(cx, cy, radius * 1.18 + 40, [...ROY].reverse(), 5.5), { opacity: 0.18 }),
        group(bow(cx, cy, radius, ROY, 5), { opacity: 0.36 }),
      ];
    },
  },
  {
    id: 'skyfx.aurora',
    title: 'Green aurora curtains rippling over a frosty clear night.',
    kind: 'skyfx',
    tags: ['aurora'],
    gate: { lights: ['night'], maxF: 37, conditions: ['clear', 'partlyCloudy'] },
    weight: 3,
    size: { w: 400, h: 640 },
    draw: (_ctx, r) => {
      const nodes: PrimitiveNode[] = [];
      const curtain = (low: (x: number) => number, reach: number, strength: number, phase: number) => {
        const edge: Pt[] = [], tops: Pt[] = [], mids: Pt[] = [], crowns: Pt[] = [];
        for (let x = -30; x <= 430; x += 20) {
          const y = low(x) + Math.sin(x / 38 + phase) * 9;
          const len = reach * (0.45 + 0.55 * Math.sin(x / 31 + phase * 2) ** 2);
          edge.push([x, y]); mids.push([x + 3, y - len * 0.45]); tops.push([x + 6, y - len]); crowns.push([x + 8, y - len - 22]);
        }
        const band = (upper: Pt[], lower: Pt[]) => smooth([...lower, ...[...upper].reverse()], true, 0.8);
        nodes.push(path(band(crowns, tops), '#B58AD6', { opacity: strength * 0.35 }));
        nodes.push(path(band(tops, edge), '#6FD8A8', { opacity: strength * 0.55 }));
        nodes.push(path(band(mids, edge), '#8FEABD', { opacity: strength * 0.3 }));
        edge.forEach(([x, y], i) => {
          if (i % 3 === 1) nodes.push(stroke(`M${f(tops[i][0])} ${f(tops[i][1] + 6)}L${f(x)} ${f(y)}`, '#B8F6D4', r.range(1.2, 2.2), { opacity: strength * r.range(0.25, 0.55) }));
        });
        nodes.push(stroke(smooth(edge, false), '#C8FADF', 2.5, { opacity: strength * 1.1 }));
      };
      const phase = r.range(0, 6);
      curtain((x) => 70 + Math.max(0, x - 190) * 0.55, r.range(60, 90), 0.3, phase);
      curtain((x) => 40 + Math.max(0, x - 240) * 0.3, r.range(30, 46), 0.2, phase + 2);
      return nodes;
    },
  },
  {
    id: 'skyfx.sunbeams',
    title: 'Crepuscular sunbeams fanning down from behind the clouds.',
    kind: 'skyfx',
    tags: ['beams'],
    gate: { conditions: ['partlyCloudy', 'cloudy'], lights: ['day'] },
    weight: 2,
    size: { w: 400, h: 640 },
    draw: (ctx, r) => {
      const [sx, sy] = sun(ctx);
      return Array.from({ length: r.int(5, 7) }, (_, i) => {
        const a = (100 + i * r.range(14, 19) + r.range(-4, 4)) * (Math.PI / 180), half = r.range(0.022, 0.05), len = 560;
        const p = (da: number): string => `${f(sx + Math.cos(a + da) * len)} ${f(sy + Math.sin(a + da) * len)}`;
        return path(`M${f(sx)} ${f(sy)}L${p(-half)}L${p(half)}Z`, '#FFF6DC', { opacity: r.range(0.08, 0.15) });
      });
    },
  },
  {
    id: 'skyfx.shootingStars',
    title: 'A shooting star or three streaking over a clear night.',
    kind: 'skyfx',
    tags: ['stars'],
    gate: { lights: ['night'], conditions: ['clear', 'partlyCloudy'] },
    weight: 2,
    size: { w: 400, h: 640 },
    draw: (_ctx, r) => {
      const dir = r.chance(0.6) ? -1 : 1, count = r.int(1, 3);
      return Array.from({ length: count }, (_, i) => {
      const hx = 70 + ((i + r.range(0.1, 0.9)) / count) * 310, hy = r.range(18, hx < 268 ? 80 : 150);
      const a = r.range(0.32, 0.6), len = r.range(50, 110);
      const tail: Pt = [hx - dir * Math.cos(a) * len, hy - Math.sin(a) * len];
      return group([
        path(taper([tail, [hx, hy]], 0.4, 6), '#FFF8E2', { opacity: 0.16 }),
        path(taper([tail, [(tail[0] + hx) / 2, (tail[1] + hy) / 2], [hx, hy]], 0.2, 2.4), '#FFF8E2', { opacity: 0.8 }),
        circle(hx, hy, 1.9, '#FFFFFF'),
      ]);
      });
    },
  },
  {
    id: 'skyfx.milkyWay',
    title: 'The Milky Way, dust lane and all, on a moonless clear night.',
    kind: 'skyfx',
    tags: ['stars'],
    gate: { lights: ['night'], conditions: ['clear'], when: (ctx) => ctx.moon < 0.15 || ctx.moon > 0.85 },
    weight: 4,
    size: { w: 400, h: 640 },
    draw: (_ctx, r) => {
      const a: Pt = [r.range(120, 220), -30], b: Pt = [440, r.range(250, 330)];
      const at = (t: number, off: number): Pt => {
        const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
        return [a[0] + dx * t - (dy / len) * off, a[1] + dy * t + (dx / len) * off];
      };
      const widths = Array.from({ length: 7 }, () => r.range(0.7, 1.3));
      const band = (scale: number, shift: number, t0 = 0, t1 = 1): string => {
        const n = 7, left: Pt[] = [], right: Pt[] = [];
        for (let i = 0; i < n; i++) {
          const t = t0 + ((t1 - t0) * i) / (n - 1), w = 42 * widths[i] * scale * Math.sin(Math.PI * (0.15 + 0.7 * ((t - t0) / (t1 - t0) || 0))) ;
          left.push(at(t, shift - w));
          right.push(at(t, shift + w));
        }
        return smooth([...left, ...right.reverse()], true, 0.9);
      };
      // Clumpy star clouds along the path rather than smooth bands, which read as a searchlight.
      const clumps = Array.from({ length: 11 }, (_, i) => {
        const t = (i + r.range(0.1, 0.9)) / 11, [x, y] = at(t, r.range(-14, 14));
        const rx = r.range(14, 30) * Math.sin(Math.PI * (0.2 + 0.6 * t)), ry = rx * r.range(0.45, 0.75);
        return path(blob(x, y, rx, ry, r, 7, 0.3), i % 3 ? '#E3E8F2' : '#F4EEDC', { opacity: r.range(0.035, 0.07) });
      });
      const dust = Array.from({ length: 64 }, () => {
        const [x, y] = at(r.next(), (r.next() + r.next() + r.next() - 1.5) * 30);
        return circle(x, y, r.range(0.35, 0.95), '#FFFFFF', { opacity: r.range(0.25, 0.75) });
      });
      return [
        ...clumps,
        path(band(0.16, 8, 0.3, 0.75), '#0E1A24', { opacity: 0.08 }),
        ...dust,
      ];
    },
  },
  {
    id: 'skyfx.sunsetBands',
    title: 'Bands of peach, rose and lilac lying low on the horizon.',
    kind: 'skyfx',
    tags: ['twilight'],
    gate: { lights: ['twilight'], conditions: ['clear', 'partlyCloudy'] },
    weight: 3,
    size: { w: 400, h: 640 },
    draw: (ctx, r) => {
      const dawn = ctx.time === 'dawn';
      const colors = dawn ? ['#FBE0A8', '#F6C68A', '#F2A98A', '#E9B7B0'] : ['#F6C58C', '#F0A170', '#E58A7E', '#C68AAE'];
      return [
        ellipse(70, 400, 280, 110, dawn ? '#FBD9A0' : '#F5B07C', { opacity: 0.2 }),
        ...colors.map((color, i) => {
          const y = 388 - i * r.range(26, 36), h = r.range(9, 16), x0 = r.range(-60, 40), x1 = r.range(300, 460);
          return path(smooth([[x0, y], [(x0 + x1) * 0.4, y - h], [x1, y - h * 0.3], [(x0 + x1) * 0.6, y + h * 0.5]], true, 0.9), color, { opacity: 0.32 - i * 0.04 });
        }),
      ];
    },
  },
  {
    id: 'skyfx.noctilucent',
    title: 'Electric-blue noctilucent ripples glowing low after a summer sunset.',
    kind: 'skyfx',
    tags: ['twilight', 'front'],
    gate: { lights: ['twilight'], seasons: ['summer'], conditions: ['clear', 'partlyCloudy'] },
    weight: 1.5,
    size: { w: 400, h: 640 },
    draw: (_ctx, r) => Array.from({ length: r.int(7, 10) }, (_, i) => {
      const y = 296 + i * r.range(6, 8), x0 = r.range(-30, 60), len = r.range(120, 230), ph = r.range(0, 6);
      const pts: Pt[] = Array.from({ length: Math.ceil(len / 12) + 1 }, (_, k) => [x0 + k * 12, y + Math.sin(k * 1.1 + ph) * 2.4 - k * 0.6] as Pt);
      return stroke(smooth(pts, false), '#9FD4EA', r.range(1.4, 3), { opacity: r.range(0.3, 0.55) });
    }),
  },
];
