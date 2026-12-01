import type { PrimitiveNode } from '../../../../animation/procedural/types';
import type { Rand } from '../../rand';
import { blob, circle, ellipse, group, path, rect, smooth, stroke, taper, translateNodes, type Pt } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { KitContext, SkyItem } from '../../types';
import { celestialPick, celestialSpot } from '../celestial';
import { inCopy, sun, ROY, bow, rainbowPlace, sparkle, bolt, BAT } from './shared';

/** Weather in the sky: haze, lightning, contrails, showers. */
export const ITEMS: SkyItem[] = [
  {
    id: 'skyfx.heatHaze',
    title: 'Heat shimmer wobbling over the hot horizon.',
    kind: 'skyfx',
    tags: ['hot', 'front'],
    gate: { lights: ['day'], minF: 87, overcast: false },
    weight: 3,
    size: { w: 400, h: 640 },
    draw: (_ctx, r) => [
      ellipse(200, 370, 320, 64, '#F8DFA8', { opacity: 0.14 }),
      ...Array.from({ length: r.int(10, 14) }, () => {
        const x0 = r.range(-20, 330), len = r.range(60, 150), y = r.range(300, 374), amp = r.range(1.2, 2.4), ph = r.range(0, 6);
        const pts: Pt[] = Array.from({ length: Math.ceil(len / 7) + 1 }, (_, i) => [x0 + i * 7, y + Math.sin(i * 1.4 + ph) * amp] as Pt);
        return stroke(smooth(pts, false), '#FFF4D6', r.range(1.2, 2), { opacity: r.range(0.3, 0.55) });
      }),
    ],
  },
  {
    id: 'skyfx.lightning',
    title: 'Distant silent lightning: a bolt behind the hills and a flash in the clouds.',
    kind: 'skyfx',
    tags: ['lightning', 'front'],
    gate: { conditions: ['thunderstorm'] },
    weight: 3,
    size: { w: 400, h: 640 },
    draw: (_ctx, r) => {
      const x = r.range(28, 120), top = r.range(312, 330);
      const main = bolt(r, x, top, 400, 9);
      const spiderY = r.range(60, 110), spider = bolt(r, r.range(280, 380), spiderY - 20, spiderY + 50, 16);
      return [
        ellipse(x, top + 20, 90, 46, '#FFF3C8', { opacity: 0.14 }),
        ellipse(330, spiderY, 110, 50, '#FFF3C8', { opacity: 0.12 }),
        ...main.map((d) => stroke(d, '#FFF2C0', 7, { opacity: 0.22 })),
        ...main.map((d, i) => stroke(d, '#FFF8DE', i ? 1.3 : 2.2, { opacity: 0.92 })),
        ...spider.map((d) => stroke(d, '#FFF2C0', 5, { opacity: 0.16 })),
        ...spider.map((d) => stroke(d, '#FFF8DE', 1.1, { opacity: 0.55 })),
      ];
    },
  },
  {
    id: 'skyfx.contrails',
    title: 'Contrails chalked across a clear blue day.',
    kind: 'skyfx',
    tags: ['contrail'],
    gate: { lights: ['day'], conditions: ['clear', 'partlyCloudy'] },
    weight: 1.5,
    size: { w: 400, h: 640 },
    draw: (_ctx, r) => Array.from({ length: r.chance(0.35) ? 2 : 1 }, (_, i) => {
      const dir = r.chance(0.5) ? 1 : -1, tip: Pt = [dir > 0 ? r.range(250, 370) : r.range(150, 300), r.range(20, 70) + i * 30];
      const tail: Pt = [dir > 0 ? -40 : 440, tip[1] + r.range(-30, 50)];
      const mid: Pt = [(tip[0] * 2 + tail[0]) / 3, (tip[1] * 2 + tail[1]) / 3];
      return group([
        path(taper([tail, mid], 12, 3), '#FFFFFF', { opacity: 0.16 }),
        path(taper([tail, [(tail[0] + tip[0]) / 2, (tail[1] + tip[1]) / 2], tip], 5, 1.4), '#FFFFFF', { opacity: 0.55 }),
        circle(tip[0] + dir * 2, tip[1], 1.3, '#E9EEF0'),
      ]);
    }),
  },
  {
    id: 'skyfx.sunDogs',
    title: 'Sun dogs: two bright rainbow knots either side of a frosty sun.',
    kind: 'skyfx',
    tags: ['halo'],
    gate: { lights: ['day'], maxF: 37, conditions: ['clear', 'partlyCloudy'] },
    weight: 3,
    size: { w: 400, h: 640 },
    draw: (ctx) => {
      const [sx, sy] = sun(ctx), d = 52;
      const dog = (side: -1 | 1): PrimitiveNode[] => [
        path(taper([[sx + side * d, sy], [sx + side * (d + 22), sy]], 6, 0.5), '#FFFFFF', { opacity: 0.28 }),
        ellipse(sx + side * (d - 2.5), sy, 4, 10, '#F2A77E', { opacity: 0.6 }),
        ellipse(sx + side * (d + 1.5), sy, 3, 8, '#9FC6E0', { opacity: 0.3 }),
        ellipse(sx + side * d, sy, 3.4, 8, '#FFFFFF', { opacity: 0.9 }),
      ];
      return [
        stroke(`M${f(sx - 130)} ${f(sy)}L${f(sx + 130)} ${f(sy)}`, '#FFFFFF', 2, { opacity: 0.12 }),
        stroke(`M${f(sx)} ${f(sy - d)}A${d} ${d} 0 1 1 ${f(sx)} ${f(sy + d)}A${d} ${d} 0 1 1 ${f(sx)} ${f(sy - d)}Z`, '#FFF4E0', 3, { opacity: 0.24 }),
        ...dog(-1), ...dog(1),
      ];
    },
  },
  {
    id: 'skyfx.distantShower',
    title: 'A far-off shower trailing a grey veil of rain over the left hills.',
    kind: 'skyfx',
    tags: ['shower', 'front'],
    gate: { conditions: ['partlyCloudy', 'cloudy'], lights: ['day', 'twilight'] },
    weight: 1.5,
    size: { w: 400, h: 640 },
    draw: (ctx, r) => {
      const cx = r.range(60, 120), base = r.range(330, 338), lean = 6 + ctx.windLevel * 8;
      return [
        path(smooth([[cx - 50, base - 2], [cx + 46, base - 2], [cx + 38 + lean, 400], [cx - 44 + lean, 400]], true, 0.4), '$cloudShade', { opacity: 0.55 }),
        ...Array.from({ length: 7 }, (_, i) => stroke(`M${f(cx - 40 + i * 13)} ${f(base + 2)}L${f(cx - 40 + i * 13 + lean)} ${f(398)}`, '#26323B', 1.6, { opacity: 0.16 })),
        ellipse(cx - 22, base - 12, 38, 15, '$cloudShade'), ellipse(cx + 18, base - 17, 34, 20, '$cloudShade'), ellipse(cx, base - 5, 56, 10, '$cloudShade'),
        ellipse(cx - 24, base - 19, 24, 9, '$cloud', { opacity: 0.85 }), ellipse(cx + 12, base - 27, 20, 9, '$cloud', { opacity: 0.85 }),
        ellipse(cx + 4, base - 2, 50, 6, '#26323B', { opacity: 0.22 }),
      ];
    },
  },
];
