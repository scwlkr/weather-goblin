import type { PrimitiveNode } from '../../../../animation/procedural/types';
import type { Rand } from '../../rand';
import { circle, group, only, path, rect, smooth, stroke, type Pt } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { SceneryItem } from '../../types';
import { silhouette, poly, horizon, withKnoll, sea, lit, puffs, cottage, windmill } from './shared';

/** Far landmarks: lighthouse, castle, villages. */
export const ITEMS: SceneryItem[] = [
  {
    id: 'far.lighthouse',
    title: 'A headland lighthouse over the sea; its lamp throws a beam after dark.',
    kind: 'far',
    tags: ['sea', 'coast'],
    size: { w: 520, h: 96 },
    draw: (_ctx, r) => {
      const line = -14, x = r.range(-8, 8), top = -30, h = 52;
      const land = [[-260, line + 2], [-170, line - 6], [-90, line - 12], [-40, -24], [-12, top], [18, top - 1], [34, -18], [48, line], [70, line + 4]] as Pt[];
      const beam = r.chance(0.5) ? 1 : -1;
      return [
        ...sea(r, line),
        path(smooth(land, false, 0.6) + 'L70 160L-260 160Z', '#8E9C86'),
        path(poly([[18, top - 1], [34, -18], [48, line], [70, line + 4], [70, 20], [20, 20]]), '#6F7E70', { opacity: 0.5 }),
        path(poly([[x - 6, top + 1], [x - 4, top - h], [x + 4, top - h], [x + 6, top + 1]]), '#EEEADF'),
        path(poly([[x - 5.4, top - h * 0.3], [x - 4.8, top - h * 0.5], [x + 4.8, top - h * 0.5], [x + 5.4, top - h * 0.3]]), '#B5523A'),
        path(poly([[x - 4.6, top - h * 0.7], [x - 4.2, top - h * 0.86], [x + 4.2, top - h * 0.86], [x + 4.6, top - h * 0.7]]), '#B5523A'),
        rect(x - 3.4, top - h - 7, 6.8, 7, '#5A574C'),
        path(poly([[x - 5, top - h - 7], [x, top - h - 13], [x + 5, top - h - 7]]), '#6F3426'),
        only('glow', [
          path(poly([[x, top - h - 4], [x + beam * 90, top - h - 16], [x + beam * 90, top - h + 8]]), '$glow', { opacity: 0.22 }),
          circle(x, top - h - 3.5, 9, '$glow', { opacity: 0.3 }),
          rect(x - 3.4, top - h - 7, 6.8, 7, '$glow'),
        ]),
      ];
    },
  },
  {
    id: 'far.castle',
    title: 'A distant castle on a knoll, pennants up, windows lit after dark.',
    kind: 'far',
    tags: ['castle', 'hills', 'village'],
    size: { w: 520, h: 100 },
    draw: (_ctx, r) => {
      const x = r.range(-10, 10), g = -36;
      const ground = withKnoll(horizon(r, 12, 24, 5, 20), x, 70, 26);
      const tower = (tx: number, w: number, h: number) => [
        rect(tx - w / 2, g - h, w, h + 4, '#B2AC9A'),
        rect(tx + w * 0.1, g - h, w * 0.4, h + 4, '#8F8A7B', { opacity: 0.55 }),
        path(poly([[tx - w / 2 - 1.5, g - h], [tx, g - h - w * 1.1], [tx + w / 2 + 1.5, g - h]]), '#6F5A6A'),
        only('snowy', [path(poly([[tx - w / 2, g - h - 1], [tx, g - h - w * 1.1], [tx + w / 2, g - h - 1], [tx, g - h - w * 0.5]]), '$snow')]),
        rect(tx - 1, g - h * 0.65, 2, 3, '#4E4B44'), lit(tx - 1, g - h * 0.65, 2, 3),
      ];
      const crenels = Array.from({ length: 5 }, (_, i) => rect(x - 19 + i * 8.5, g - 30, 4.5, 4, '#B2AC9A'));
      return [
        path(silhouette(ground), '#97A98A'),
        rect(x - 20, g - 26, 40, 30, '#B2AC9A'),
        rect(x + 4, g - 26, 16, 30, '#8F8A7B', { opacity: 0.5 }),
        ...crenels,
        ...tower(x - 22, 9, 40), ...tower(x + 22, 9, 34), ...tower(x + 2, 11, 52),
        stroke(`M${f(x + 2)} ${g - 52 - 12}L${f(x + 2)} ${g - 52 - 22}`, '#5A574C', 1),
        path(poly([[x + 2.4, g - 74], [x + 10, g - 71.5], [x + 2.4, g - 69]]), '#B5523A'),
        path(`M${f(x - 4)} ${g + 4}L${f(x - 4)} ${g - 6}Q${f(x)} ${g - 11} ${f(x + 4)} ${g - 6}L${f(x + 4)} ${g + 4}Z`, '#5A574C'),
        lit(x - 13, g - 18), lit(x + 10, g - 18), lit(x - 2, g - 34),
        path(silhouette(horizon(r, 6, 14, 4)), '#9DAF90'),
      ];
    },
  },
  {
    id: 'far.ruinedTower',
    title: 'One broken tower on a bare hill, older than anyone remembers.',
    kind: 'far',
    tags: ['castle', 'ruins', 'hills'],
    size: { w: 520, h: 90 },
    draw: (_ctx, r) => {
      const x = r.range(-12, 12), g = -30;
      const ground = withKnoll(horizon(r, 10, 22, 6, 20), x, 80, 22);
      const top = [[x - 11, g - 58], [x - 6, g - 64], [x - 2, g - 56], [x + 3, g - 62], [x + 7, g - 48], [x + 11, g - 44]] as Pt[];
      return [
        path(silhouette(ground), '#9AA88A'),
        path(poly([[x - 12, g + 4], ...top, [x + 12, g + 4]]), '#ABA594'),
        path(poly([[x + 2, g - 58], [x + 3, g - 62], [x + 7, g - 48], [x + 11, g - 44], [x + 12, g + 4], [x + 3, g + 4]]), '#878272', { opacity: 0.55 }),
        rect(x - 4, g - 40, 3, 6, '#5E5B52'), rect(x - 1, g - 18, 3, 6, '#5E5B52'),
        path(poly([[x + 14, g + 3], [x + 18, g - 10], [x + 22, g - 6], [x + 24, g + 3]]), '#ABA594'),
        only('snowy', [path(poly([[x - 11, g - 58], [x - 6, g - 64], [x - 2, g - 56], [x - 4, g - 54], [x - 10, g - 55]]), '$snow')]),
      ];
    },
  },
  {
    id: 'far.windmills',
    title: 'Farm hills with a row of windmills turning slowly in the haze.',
    kind: 'far',
    tags: ['farm', 'hills'],
    size: { w: 520, h: 80 },
    draw: (_ctx, r) => {
      const ground = withKnoll(horizon(r, 12, 26, 6, 20), 0, 90, 14);
      const mills = [windmill(r.range(-10, 6), -26, 44, r.fork('a')), windmill(r.range(-130, -100), -18, 24, r.fork('b')), windmill(r.range(110, 150), -26, 32, r.fork('c'))];
      return [path(silhouette(ground), '#9DAD84'), ...mills];
    },
  },
  {
    id: 'far.village',
    title: 'A huddle of goblin cottages on the far hill, chimneys smoking, windows lit at night.',
    kind: 'far',
    tags: ['village'],
    size: { w: 520, h: 90 },
    draw: (_ctx, r) => {
      const ground = withKnoll(horizon(r, 12, 26, 5, 20), 0, 110, 18);
      const spots: [number, number, number][] = [[-34, -26, 12], [-18, -31, 14], [2, -34, 13], [20, -32, 12], [36, -27, 11], [-60, -20, 10], [62, -24, 10]];
      const tower: PrimitiveNode = group([
        path(poly([[-6, -30], [-5, -70], [5, -72], [6, -30]]), '#C9BFA4'),
        path(poly([[1, -71], [5, -72], [6, -30], [1, -30]]), '#A79E86', { opacity: 0.6 }),
        path(poly([[-8, -69], [1, -88], [8, -71]]), '#9A4F32'),
        rect(-2, -60, 3, 4, '#5A574C'), lit(-2, -60, 3, 4),
      ]);
      return [
        path(silhouette(ground), '#97A98A'),
        tower,
        ...spots.map(([x, base, w], i) => cottage(x + r.range(-2, 2), base, w, r.fork(i), r.chance(0.5))),
        path(silhouette(horizon(r, 6, 12, 3)), '#9DAF90'),
      ];
    },
  },
  {
    id: 'far.viaduct',
    title: 'An old stone viaduct striding across a far valley.',
    kind: 'far',
    tags: ['village', 'hills', 'ruins'],
    size: { w: 520, h: 70 },
    draw: (_ctx, r) => {
      const deck = -34, x0 = -230, x1 = r.range(60, 130), span = (x1 - x0) / 9;
      const arches = Array.from({ length: 9 }, (_, i) => {
        const a = x0 + i * span + 3, b = a + span - 6;
        return `M${f(a)} 10L${f(a)} ${deck + 12}Q${f((a + b) / 2)} ${deck + 2} ${f(b)} ${deck + 12}L${f(b)} 10Z`;
      }).join('');
      return [
        path(silhouette(horizon(r, 30, 50, 6)), '#9BAA90'),
        path(poly([[x0 - 4, deck - 4], [x1 + 4, deck - 4], [x1 + 4, 10], [x0 - 4, 10]]), '#B6AE98'),
        path(poly([[x0 - 4, deck - 4], [x1 + 4, deck - 4], [x1 + 4, deck - 1], [x0 - 4, deck - 1]]), '#CFC8B2'),
        path(arches, '#8E9C88'),
        only('snowy', [path(poly([[x0 - 4, deck - 6], [x1 + 4, deck - 6], [x1 + 4, deck - 3], [x0 - 4, deck - 3]]), '$snow')]),
        path(silhouette(horizon(r, 2, 18, 5)), '#97A98A'),
      ];
    },
  },
  {
    id: 'far.observatory',
    title: 'A white observatory dome on a lonely hill; its slit glows at night.',
    kind: 'far',
    tags: ['hills', 'village'],
    weight: 0.5,
    size: { w: 520, h: 80 },
    draw: (_ctx, r) => {
      const x = r.range(-8, 8), g = -40;
      return [
        path(silhouette(withKnoll(horizon(r, 12, 24, 5, 20), x, 70, 30)), '#97A98A'),
        rect(x - 13, g - 8, 26, 12, '#E2DDCD'),
        path(`M${f(x - 15)} ${g - 7}Q${f(x - 15)} ${g - 30} ${f(x)} ${g - 30}Q${f(x + 15)} ${g - 30} ${f(x + 15)} ${g - 7}Z`, '#EEEBE1'),
        path(`M${f(x + 3)} ${g - 29}Q${f(x + 15)} ${g - 27} ${f(x + 15)} ${g - 7}L${f(x + 6)} ${g - 7}Z`, '#C9C5B8', { opacity: 0.6 }),
        path(poly([[x - 3, g - 29], [x + 2, g - 30], [x + 2, g - 8], [x - 3, g - 8]]), '#5A574C'),
        stroke(`M${f(x)} ${g - 22}L${f(x + 12)} ${g - 36}`, '#6B6A62', 2.4),
        only('glow', [path(poly([[x - 3, g - 29], [x + 2, g - 30], [x + 2, g - 8], [x - 3, g - 8]]), '$glow')]),
        only('snowy', [path(`M${f(x - 13)} ${g - 16}Q${f(x - 12)} ${g - 30} ${f(x)} ${g - 30}Q${f(x + 6)} ${g - 30} ${f(x + 9)} ${g - 27}Q${f(x)} ${g - 25} ${f(x - 13)} ${g - 16}Z`, '$snow')]),
      ];
    },
  },
];
