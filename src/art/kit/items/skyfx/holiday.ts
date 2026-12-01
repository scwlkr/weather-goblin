import type { PrimitiveNode } from '../../../../animation/procedural/types';
import type { Rand } from '../../rand';
import { blob, circle, ellipse, group, path, rect, smooth, stroke, taper, translateNodes, type Pt } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { KitContext, SkyItem } from '../../types';
import { celestialPick, celestialSpot } from '../celestial';
import { inCopy, sun, ROY, bow, rainbowPlace, sparkle, bolt, BAT } from './shared';

/** Holiday skies. */
export const ITEMS: SkyItem[] = [
  {
    id: 'skyfx.fireworks',
    title: 'New Year fireworks frozen mid-burst across the night sky.',
    kind: 'skyfx',
    tags: ['newYear', 'front'],
    gate: { holidays: ['newYear'], lights: ['night', 'twilight'] },
    weight: 6,
    size: { w: 400, h: 640 },
    draw: (_ctx, r) => {
      const colors = ['#F2C14E', '#E8A0B4', '#9FD3E6', '#C9F29B', '#FFFFFF'];
      const spots: Pt[] = [[r.range(30, 110), r.range(30, 70)], [r.range(150, 240), r.range(26, 62)], [r.range(290, 380), r.range(40, 90)], [r.range(320, 390), r.range(130, 170)]];
      return spots.slice(0, r.int(3, 4)).map(([x, y]) => {
        const color = r.pick(colors), radius = r.range(18, 32), rays = r.int(10, 13), spin = r.range(0, 1);
        return group([
          circle(x, y, radius * 0.9, color, { opacity: 0.1 }),
          ...Array.from({ length: rays }, (_, i) => {
            const a = ((i + spin) / rays) * Math.PI * 2, droop = (radius * 0.12) * (1 + Math.sin(a));
            return stroke(`M${f(x + Math.cos(a) * radius * 0.25)} ${f(y + Math.sin(a) * radius * 0.25)}L${f(x + Math.cos(a) * radius)} ${f(y + Math.sin(a) * radius + droop)}`, color, 1.6, { opacity: 0.85 });
          }),
          stroke(`M${f(x + 3)} ${f(y + radius + 40)}Q${f(x - 4)} ${f(y + radius + 10)} ${f(x)} ${f(y + 4)}`, color, 1, { opacity: 0.25 }),
        ]);
      });
    },
  },
  {
    id: 'skyfx.spookySky',
    title: 'A sickly green Halloween sky with bats flapping across the moon.',
    kind: 'skyfx',
    tags: ['halloween'],
    gate: { holidays: ['halloween'], lights: ['night', 'twilight'] },
    weight: 6,
    size: { w: 400, h: 640 },
    draw: (ctx, r) => {
      const [mx, my] = sun(ctx);
      return [
        rect(0, 0, 400, 430, '#7DBA6A', { opacity: 0.08 }),
        ...Array.from({ length: r.int(5, 7) }, (_, i) => {
          const t = i - 2.5 + r.range(-0.4, 0.4), s = r.range(0.7, 1.5);
          return translateNodes(mx + t * 22 + r.range(-6, 6), my - t * 11 + r.range(-10, 10), [path(BAT, '#1B1820')], s, r.chance(0.5));
        }),
      ];
    },
  },
  {
    id: 'skyfx.winterSparkle',
    title: 'Winter Lights glints: little coloured sparkles hanging in the cold air.',
    kind: 'skyfx',
    tags: ['winterLights', 'front'],
    gate: { holidays: ['winterLights'] },
    weight: 6,
    size: { w: 400, h: 640 },
    draw: (_ctx, r) => {
      const colors = ['#FFFFFF', '#FFFFFF', '#FFD98A', '#F2A0A0', '#A0D8F2', '#C9F29B'];
      const nodes: PrimitiveNode[] = [];
      for (let i = 0; i < 40 && nodes.length < 26; i++) {
        const x = r.range(6, 394), y = r.range(8, 360);
        if (inCopy(x, y)) continue;
        nodes.push(sparkle(x, y, r.range(2.5, 6), r.pick(colors), r.range(0.5, 0.9)));
      }
      return nodes;
    },
  },
];
