import { blob, circle, ellipse, mound, only, path, smooth, stroke, taper, type Pt } from '../shapes';
import { formatNumber as f } from '../svg';
import type { SceneryItem } from '../types';

/**
 * Rocks. Ground contact (0,0), daylight colours, light from the upper left.
 * Moss hides under snow; wet rocks get a sheen.
 */
export const ROCK_ITEMS: SceneryItem[] = [
  {
    id: 'rock.boulder',
    title: 'A sat-on boulder with a mossy cap.',
    kind: 'rock',
    tags: ['rock', 'meadow', 'highland', 'forest', 'woods', 'glade', 'coast', 'ruins', 'small', 'pond'],
    size: { w: 56, h: 34 },
    draw: (_ctx, r) => [
      path(mound(0, 3, 28, 34, r, 6, 0.1), '$rock'),
      path(mound(9, 3, 17, 26, r, 5, 0.1), '$rockDark', { opacity: 0.5 }),
      path(mound(-10, -10, 9, 12, r, 4, 0.15), '$rockLight', { opacity: 0.7 }),
      only('notSnowy', [path(mound(-4, -24, 16, 8, r, 5, 0.25), '$moss', { opacity: 0.75 })]),
      only('snowy', [path(mound(-2, -22, 22, 10, r, 5, 0.2), '$snow')]),
    ],
  },
  {
    id: 'rock.cairn',
    title: 'A cairn of stacked stones. Someone was here; possibly Gub.',
    kind: 'rock',
    tags: ['rock', 'highland', 'coast', 'ruins', 'bog', 'small'],
    size: { w: 34, h: 48 },
    draw: (_ctx, r) => {
      const n = r.int(4, 5);
      let y = 3;
      const stones = Array.from({ length: n }, (_, i) => {
        const rx = 16 - i * (10 / n) + r.range(-1.5, 1.5), ry = 5.5 - i * 0.4 + r.range(-0.5, 0.8), x = r.range(-2.5, 2.5);
        const cy = y - ry;
        y -= ry * 1.75;
        return { x, cy, rx, ry };
      });
      return [
        ...stones.flatMap((s) => [
          path(blob(s.x, s.cy, s.rx, s.ry, r, 7, 0.08), '$rock'),
          path(`M${f(s.x - s.rx * 0.2)} ${f(s.cy + s.ry * 0.9)}Q${f(s.x + s.rx * 0.9)} ${f(s.cy + s.ry * 0.7)} ${f(s.x + s.rx)} ${f(s.cy)}Q${f(s.x + s.rx * 0.6)} ${f(s.cy + s.ry * 0.3)} ${f(s.x - s.rx * 0.2)} ${f(s.cy + s.ry * 0.9)}Z`, '$rockDark', { opacity: 0.55 }),
          ellipse(s.x - s.rx * 0.35, s.cy - s.ry * 0.4, s.rx * 0.35, s.ry * 0.3, '$rockLight', { opacity: 0.7 }),
        ]),
        only('snowy', stones.filter((_, i) => i % 2 === 1 || i === n - 1).map((s) => path(mound(s.x - 1, s.cy - s.ry * 0.5, s.rx * 0.7, s.ry * 0.7, r, 4, 0.15), '$snow'))),
      ];
    },
  },
  {
    id: 'rock.slab',
    title: 'A flat tilted slab spotted with yellow lichen.',
    kind: 'rock',
    tags: ['rock', 'meadow', 'coast', 'highland', 'dry', 'ruins', 'small', 'pond', 'garden'],
    size: { w: 72, h: 22 },
    draw: (_ctx, r) => {
      const tilt = r.range(-6, 4);
      const top: Pt[] = [[-34, 2], [-33, -8 - tilt * 0.5], [-14, -14 - tilt * 0.4], [12, -16 + tilt * 0.4], [32, -10 + tilt * 0.5], [35, 2]];
      return [
        path(smooth(top, true, 0.4), '$rock'),
        path(smooth([[-33, -6 - tilt * 0.5], [-14, -11 - tilt * 0.4], [12, -13 + tilt * 0.4], [32, -8 + tilt * 0.5], [34, 2], [-34, 2]], true, 0.4), '$rockDark', { opacity: 0.4 }),
        path(smooth([[-30, -8 - tilt * 0.5], [-14, -13 - tilt * 0.4], [6, -14], [-12, -10]], true, 0.5), '$rockLight', { opacity: 0.75 }),
        only('notSnowy', [circle(-10, -11, 2.4, '#C9B85A', { opacity: 0.8 }), circle(14, -12, 1.8, '#C9B85A', { opacity: 0.8 }), circle(-4, -6, 1.4, '#D8C979', { opacity: 0.7 })]),
        only('wet', [path(smooth([[-24, -10], [-6, -13], [8, -13.5]], false), 'none', { stroke: '#E6EEEC', strokeWidth: 1.4, strokeLinecap: 'round', opacity: 0.6 })]),
        only('snowy', [path(smooth([[-33, -7 - tilt * 0.5], [-14, -18 - tilt * 0.4], [12, -20 + tilt * 0.4], [32, -9 + tilt * 0.5], [12, -14], [-14, -12]], true, 0.4), '$snow')]),
      ];
    },
  },
  {
    id: 'rock.pebbles',
    title: 'A little scatter of pebbles. They shine when it rains.',
    kind: 'rock',
    tags: ['rock', 'small', 'coast', 'pond', 'meadow', 'dry', 'farm', 'village', 'garden'],
    size: { w: 46, h: 12 },
    draw: (_ctx, r) => {
      const stones = Array.from({ length: r.int(5, 7) }, (_, i) => ({ x: -20 + i * 7 + r.range(-2, 2), rx: r.range(3, 6.5), ry: r.range(2.2, 4.5), c: r.pick(['$rock', '$rockLight', '#A89C88', '$rockDark']) }));
      return [
        ...stones.map((s) => path(mound(s.x, 2, s.rx, s.ry * 2, r, 4, 0.1), s.c)),
        ...stones.filter((_, i) => i % 2 === 0).map((s) => ellipse(s.x - s.rx * 0.3, 1 - s.ry * 1.2, s.rx * 0.35, s.ry * 0.3, '#FFFFFF', { opacity: 0.25 })),
        only('wet', stones.map((s) => ellipse(s.x - s.rx * 0.2, 1 - s.ry * 1.4, s.rx * 0.45, 0.8, '#EAF2F0', { opacity: 0.7 }))),
        only('snowy', [path(mound(-4, 2, 22, 6, r, 5, 0.3), '$snow')]),
      ];
    },
  },
  {
    id: 'rock.mossy',
    title: 'A moss-swallowed rock with a ring of tiny mushrooms.',
    kind: 'rock',
    tags: ['rock', 'forest', 'woods', 'bog', 'glade', 'small', 'pond', 'ruins'],
    size: { w: 54, h: 32 },
    draw: (_ctx, r) => {
      const shrooms = [[-20, 3], [-15, 4], [18, 4]].map(([x, y]) => ({ x: x + r.range(-2, 2), y, s: r.range(0.8, 1.2) }));
      return [
        path(mound(0, 3, 26, 30, r, 6, 0.12), '$rock'),
        path(mound(9, 3, 16, 22, r, 5, 0.1), '$rockDark', { opacity: 0.5 }),
        only('notSnowy', [
          path(mound(-3, -8, 24, 22, r, 7, 0.25), '$moss'),
          path(mound(-9, -18, 11, 9, r, 5, 0.25), '$mossLight', { opacity: 0.8 }),
          path(blob(13, -6, 6, 3, r, 5, 0.3), '$moss', { opacity: 0.8 }),
        ]),
        only('snowy', [path(mound(-2, -12, 25, 18, r, 6, 0.2), '$snow')]),
        ...shrooms.flatMap((m) => [
          path(taper([[m.x, m.y], [m.x, m.y - 5 * m.s]], 1.8 * m.s, 1.4 * m.s), '$stalk'),
          path(`M${f(m.x - 3.6 * m.s)} ${f(m.y - 4.5 * m.s)}Q${f(m.x)} ${f(m.y - 10 * m.s)} ${f(m.x + 3.6 * m.s)} ${f(m.y - 4.5 * m.s)}Z`, '$mushroom'),
        ]),
      ];
    },
  },
  {
    id: 'rock.crystal',
    title: 'A rock that has grown crystals. Nobody asks why. They glow at night.',
    kind: 'rock',
    tags: ['rock', 'weird', 'glade', 'highland', 'ruins', 'small'],
    weight: 0.25,
    size: { w: 50, h: 46 },
    draw: (_ctx, r) => {
      const hue = r.pick([['#9FD3D0', '#5E9A9E', '#DDF3EF'], ['#C7A9DE', '#8466A6', '#EBDDF5']]);
      const shard = (x: number, h: number, w: number, lean: number) => {
        const tip: Pt = [x + lean, -h];
        return [
          path(`M${f(x - w)} -4L${f(tip[0] - w * 0.4)} ${f(tip[1] + w)}L${f(tip[0])} ${f(tip[1])}L${f(tip[0] + w * 0.4)} ${f(tip[1] + w)}L${f(x + w)} -4Z`, hue[0]),
          path(`M${f(x)} -4L${f(tip[0])} ${f(tip[1])}L${f(tip[0] + w * 0.4)} ${f(tip[1] + w)}L${f(x + w)} -4Z`, hue[1], { opacity: 0.55 }),
          path(`M${f(x - w * 0.6)} -6L${f(tip[0] - w * 0.3)} ${f(tip[1] + w * 1.2)}L${f(tip[0] - w * 0.05)} ${f(tip[1] + w * 0.6)}L${f(x - w * 0.2)} -6Z`, hue[2], { opacity: 0.8 }),
        ];
      };
      return [
        only('glow', [ellipse(2, 1, 26, 5, hue[0], { opacity: 0.3 })]),
        ...shard(4, 44, 6, r.range(-3, 3)), ...shard(-10, 30, 5, -6), ...shard(15, 26, 4.5, 6),
        path(mound(0, 3, 25, 14, r, 6, 0.12), '$rock'),
        path(mound(10, 3, 14, 10, r, 5, 0.1), '$rockDark', { opacity: 0.5 }),
        path(mound(-10, -4, 8, 5, r, 4, 0.15), '$rockLight', { opacity: 0.7 }),
        only('snowy', [path(mound(-4, -9, 18, 6, r, 5, 0.2), '$snow')]),
      ];
    },
  },
  {
    id: 'rock.face',
    title: 'A boulder that looks a lot like a face. It is just a rock. Probably.',
    kind: 'rock',
    tags: ['rock', 'meadow', 'highland', 'forest', 'ruins', 'small'],
    weight: 0.2,
    size: { w: 58, h: 44 },
    draw: (_ctx, r) => [
      path(mound(0, 3, 29, 44, r, 7, 0.06), '$rock'),
      path(mound(11, 3, 17, 34, r, 5, 0.08), '$rockDark', { opacity: 0.45 }),
      path(blob(-12, -28, 8, 6, r, 5, 0.15), '$rockLight', { opacity: 0.6 }),
      ellipse(-8, -24, 3.4, 2.4, '$rockDark'), ellipse(8, -24, 3.4, 2.4, '$rockDark'),
      path(smooth([[-2, -24], [-4, -14], [0, -11], [4, -13], [2, -24]], true, 0.7), '$rockLight', { opacity: 0.9 }),
      path(smooth([[1, -13], [4, -14], [3, -20]], true, 0.8), '$rockDark', { opacity: 0.5 }),
      stroke(smooth([[-9, -6], [0, -4.5], [9, -7]], false), '$rockDark', 1.8),
      only('notSnowy', [path(blob(-9, -30, 5, 1.6, r, 5, 0.2), '$moss'), path(blob(9, -30.5, 5, 1.6, r, 5, 0.2), '$moss')]),
      only('snowy', [path(mound(-2, -37, 22, 9, r, 5, 0.2), '$snow')]),
    ],
  },
  {
    id: 'rock.standing',
    title: 'An old standing stone, leaning and lichened, older than the weather.',
    kind: 'rock',
    tags: ['rock', 'ruins', 'highland', 'coast', 'bog'],
    weight: 0.6,
    size: { w: 28, h: 60 },
    draw: (_ctx, r) => {
      const lean = r.range(-6, 6);
      const body: Pt[] = [[-12, 3], [-13 + lean * 0.4, -30], [-9 + lean, -55], [-2 + lean, -60], [8 + lean, -54], [12 + lean * 0.4, -26], [12, 3]];
      return [
        path(smooth(body, true, 0.6), '$rock'),
        path(smooth([[3, 3], [4 + lean * 0.5, -30], [2 + lean, -58], [8 + lean, -54], [12 + lean * 0.4, -26], [12, 3]], true, 0.6), '$rockDark', { opacity: 0.5 }),
        path(smooth([[-9, -8], [-10 + lean * 0.5, -32], [-6 + lean, -52], [-4 + lean * 0.6, -34]], true, 0.6), '$rockLight', { opacity: 0.6 }),
        only('notSnowy', [circle(-5 + lean * 0.3, -20, 2.2, '#C9B85A', { opacity: 0.7 }), circle(-2 + lean * 0.6, -40, 1.6, '#C9B85A', { opacity: 0.7 }), path(mound(-2, 3, 14, 5, r, 4, 0.3), '$moss', { opacity: 0.8 })]),
        only('snowy', [path(mound(-1 + lean, -55, 9, 6, r, 4, 0.2), '$snow'), path(mound(0, 3, 15, 5, r, 4, 0.2), '$snow')]),
      ];
    },
  },
  {
    id: 'rock.split',
    title: 'A boulder split clean in two, with a flower in the crack.',
    kind: 'rock',
    tags: ['rock', 'meadow', 'woods', 'glade', 'coast', 'highland', 'small'],
    weight: 0.7,
    size: { w: 60, h: 34 },
    draw: (_ctx, r) => [
      path(mound(-12, 3, 18, 32, r, 5, 0.1), '$rock'),
      path(mound(13, 3, 16, 28, r, 5, 0.1), '$rock'),
      path(mound(18, 3, 11, 22, r, 4, 0.1), '$rockDark', { opacity: 0.5 }),
      path(mound(-3, 3, 6, 26, r, 3, 0.05), '$rockDark', { opacity: 0.55 }),
      path(mound(-18, -10, 7, 10, r, 4, 0.15), '$rockLight', { opacity: 0.7 }),
      only('notSnowy', [stroke('M-1 2Q-1 -18 1 -32', '$grass', 1.6), circle(1, -33, 2.8, '$flowerA'), circle(1, -33, 1.1, '#8E5A2A')]),
      only('snowy', [path(mound(-13, -22, 14, 8, r, 4, 0.2), '$snow'), path(mound(12, -19, 12, 7, r, 4, 0.2), '$snow')]),
    ],
  },
];
