import type { PrimitiveNode } from '../../../../animation/procedural/types';
import type { Rand } from '../../rand';
import { circle, group, only, path, rect, smooth, stroke, type Pt } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { SceneryItem } from '../../types';
import { silhouette, poly, horizon, withKnoll, sea, lit, puffs, cottage, windmill } from './shared';

/** Rare, odd horizons. */
export const ITEMS: SceneryItem[] = [
  {
    id: 'far.mushroomWood',
    title: 'A forest of giant mushrooms on the horizon; their spots glow after dark.',
    kind: 'far',
    tags: ['weird', 'glade'],
    weight: 0.5,
    size: { w: 520, h: 96 },
    draw: (_ctx, r) => {
      const shroom = (x: number, h: number, w: number, cap: string) => {
        const top = -h, lean = r.range(-4, 4);
        const spots = [-0.4, 0, 0.35].map((u) => circle(x + lean + u * w, top + 4 + Math.abs(u) * 3, w * 0.09, '#F2E6D2'));
        return group([
          path(poly([[x - w * 0.09, 10], [x + lean - w * 0.07, top + 4], [x + lean + w * 0.07, top + 4], [x + w * 0.09, 10]]), '#E1D5BB'),
          path(`M${f(x + lean - w / 2)} ${f(top + 6)}Q${f(x + lean - w / 2)} ${f(top - w * 0.42)} ${f(x + lean)} ${f(top - w * 0.42)}Q${f(x + lean + w / 2)} ${f(top - w * 0.42)} ${f(x + lean + w / 2)} ${f(top + 6)}Z`, cap),
          path(`M${f(x + lean + w * 0.1)} ${f(top - w * 0.41)}Q${f(x + lean + w / 2)} ${f(top - w * 0.4)} ${f(x + lean + w / 2)} ${f(top + 6)}L${f(x + lean + w * 0.2)} ${f(top + 6)}Z`, '#8E6458', { opacity: 0.35 }),
          ...spots,
          only('glow', spots.map((spot) => ({ ...spot, props: { ...spot.props, fill: '$glow' } }))),
          only('snowy', [path(`M${f(x + lean - w * 0.45)} ${f(top - 2)}Q${f(x + lean - w * 0.4)} ${f(top - w * 0.42)} ${f(x + lean)} ${f(top - w * 0.42)}Q${f(x + lean + w * 0.4)} ${f(top - w * 0.42)} ${f(x + lean + w * 0.45)} ${f(top - 2)}Q${f(x + lean)} ${f(top - w * 0.22)} ${f(x + lean - w * 0.45)} ${f(top - 2)}Z`, '$snow')]),
        ]);
      };
      return [
        path(silhouette(horizon(r, 14, 22, 5)), '#8EA184'),
        shroom(r.range(-210, -170), 26, 34, '#C79A84'),
        shroom(r.range(-120, -90), 20, 28, '#B99A7F'),
        shroom(r.range(110, 140), 30, 40, '#B99A7F'),
        shroom(r.range(180, 220), 22, 30, '#C79A84'),
        shroom(r.range(-6, 6), r.range(60, 72), 54, '#C27E66'),
        path(silhouette(horizon(r, 4, 10, 4)), '#97A98A'),
      ];
    },
  },
  {
    id: 'far.floatingIslands',
    title: 'Little islands floating over the hills, one with a waterfall dribbling off it.',
    kind: 'far',
    tags: ['weird'],
    weight: 0.25,
    size: { w: 520, h: 120 },
    draw: (_ctx, r) => {
      const island = (x: number, y: number, w: number, tree: boolean, fall: boolean) => {
        const h = w * 0.68;
        return group([
          ...(fall ? [stroke(`M${f(x + w * 0.5)} ${f(y + 1)}Q${f(x + w * 0.62)} ${f(y + 8)} ${f(x + w * 0.6)} ${f(y + h * 1.4)}`, '$waterLight', 2, { opacity: 0.7 })] : []),
          path(`M${f(x - w)} ${f(y)}Q${f(x - w * 0.6)} ${f(y + h * 0.5)} ${f(x - w * 0.05)} ${f(y + h)}Q${f(x + w * 0.4)} ${f(y + h * 0.4)} ${f(x + w)} ${f(y)}Z`, '#A59E8C'),
          path(`M${f(x + w * 0.1)} ${f(y + 1)}Q${f(x + w * 0.4)} ${f(y + h * 0.4)} ${f(x - w * 0.05)} ${f(y + h)}Q${f(x + w * 0.5)} ${f(y + h * 0.35)} ${f(x + w)} ${f(y)}Z`, '#827D70', { opacity: 0.55 }),
          path(`M${f(x - w - 1)} ${f(y + 1)}Q${f(x - w * 0.6)} ${f(y - w * 0.4)} ${f(x)} ${f(y - w * 0.36)}Q${f(x + w * 0.7)} ${f(y - w * 0.4)} ${f(x + w + 1)} ${f(y + 1)}Q${f(x)} ${f(y + 4)} ${f(x - w - 1)} ${f(y + 1)}Z`, '#8FA778'),
          path(`M${f(x + w * 0.1)} ${f(y - w * 0.3)}Q${f(x + w * 0.7)} ${f(y - w * 0.38)} ${f(x + w + 1)} ${f(y + 1)}L${f(x + w * 0.2)} ${f(y + 2)}Z`, '#6F8A62', { opacity: 0.45 }),
          only('snowy', [path(`M${f(x - w)} ${f(y)}Q${f(x - w * 0.6)} ${f(y - w * 0.4)} ${f(x)} ${f(y - w * 0.36)}Q${f(x + w * 0.7)} ${f(y - w * 0.4)} ${f(x + w)} ${f(y)}Q${f(x)} ${f(y - w * 0.2)} ${f(x - w)} ${f(y)}Z`, '$snow')]),
          ...(tree ? [rect(x - w * 0.3, y - w * 0.75, 1.8, w * 0.5, '#6B5038'), circle(x - w * 0.3 + 0.9, y - w * 0.85, w * 0.26, '#6E8E5A'), circle(x - w * 0.36, y - w * 0.93, w * 0.12, '#8FA778')] : []),
                  ]);
      };
      return [
        path(silhouette(horizon(r, 10, 22, 6)), '#97A98A'),
        island(r.range(-8, 6), r.range(-84, -76), 28, true, true),
        island(r.range(-175, -150), r.range(-46, -40), 12, false, false),
        island(r.range(140, 175), r.range(-66, -56), 16, true, r.chance(0.5)),
        path(silhouette(horizon(r, 4, 8, 3)), '#9DAF90'),
      ];
    },
  },
  {
    id: 'far.volcano',
    title: 'A smoking volcano minding its own business; the crater glows after dark.',
    kind: 'far',
    tags: ['weird', 'mountains'],
    weight: 0.25,
    size: { w: 520, h: 110 },
    draw: (_ctx, r) => {
      const x = r.range(-6, 8), h = r.range(72, 82), c = 9;
      const smoke = Array.from({ length: 5 }, (_, i) => circle(x + 3 + i * 7 + r.range(-2, 2), -h - 8 - i * 7, 5 + i * 2.2, '#A9A69E', { opacity: 0.5 - i * 0.06 }));
      return [
        path(silhouette(horizon(r, 10, 18, 5)), '#97A98A'),
        path(`M${f(x - 90)} 10Q${f(x - 30)} ${f(-h * 0.5)} ${f(x - c)} ${f(-h)}L${f(x + c)} ${f(-h)}Q${f(x + 30)} ${f(-h * 0.5)} ${f(x + 95)} 10Z`, '#8E8A88'),
        path(`M${f(x + c)} ${f(-h)}Q${f(x + 30)} ${f(-h * 0.5)} ${f(x + 95)} 10L${f(x + 20)} 10Q${f(x + 12)} ${f(-h * 0.5)} ${f(x + 3)} ${f(-h + 2)}Z`, '#6E6A6A', { opacity: 0.5 }),
        path(poly([[x - c, -h], [x + c, -h], [x + c - 2, -h + 3], [x - c + 2, -h + 3]]), '#5E5A58'),
        only('snowy', [path(`M${f(x - 22)} ${f(-h * 0.72)}Q${f(x - 12)} ${f(-h * 0.92)} ${f(x - c)} ${f(-h)}L${f(x + c)} ${f(-h)}Q${f(x + 14)} ${f(-h * 0.9)} ${f(x + 22)} ${f(-h * 0.74)}Q${f(x)} ${f(-h * 0.8)} ${f(x - 22)} ${f(-h * 0.72)}Z`, '$snow')]),
        ...smoke,
        only('glow', [
          circle(x, -h - 2, 14, '$glowHot', { opacity: 0.3 }),
          path(poly([[x - c + 1, -h], [x + c - 1, -h], [x + c - 3, -h + 3], [x - c + 3, -h + 3]]), '$glowHot'),
          stroke(`M${f(x + 2)} ${f(-h + 3)}Q${f(x + 8)} ${f(-h * 0.7)} ${f(x + 6)} ${f(-h * 0.45)}`, '$glowHot', 1.4, { opacity: 0.8 }),
        ]),
        path(silhouette(horizon(r, 4, 8, 3)), '#9DAF90'),
      ];
    },
  },
  {
    id: 'far.sleepingGiant',
    title: 'That long hill is a giant asleep on his back. Nobody mentions it.',
    kind: 'far',
    tags: ['weird', 'hills'],
    weight: 0.2,
    size: { w: 520, h: 70 },
    draw: (_ctx, r) => {
      const s = r.range(0.95, 1.05);
      // Head on a pillow of hill at left, face up in the clear window, belly behind Gub, toes up at the right.
      const profile: Pt[] = [[-260, 10], [-190, 14], [-140, 20], [-94, 30], [-76, 42], [-60, 50], [-44, 54], [-32, 52], [-27, 48], [-20, 51], [-11, 62], [-3, 74], [1, 75], [3, 66], [5, 61], [9, 62], [12, 57], [15, 60], [19, 57], [24, 54], [29, 47], [35, 37], [44, 30], [58, 33], [64, 42], [100, 46], [130, 55], [162, 50], [182, 37], [204, 32], [222, 35], [229, 54], [235, 59], [242, 47], [252, 30], [260, 24]];
      const lid = `M-34 ${f(-45 * s)}Q-28 ${f(-41 * s)} -22 ${f(-45 * s)}`;
      return [
        path(smooth(profile.map(([x, y]) => [x, -y * s] as Pt), false, 0.45) + 'L260 160L-260 160Z', '#93A788'),
        path(smooth([[-42, -50 * s], [-22, -48 * s], [-6, -68 * s], [3, -64 * s], [14, -55 * s], [28, -44 * s], [28, 0], [-42, 0]], false, 0.5) + 'Z', '#86997D', { opacity: 0.35 }),
        stroke(lid, '#667B60', 1.8),
        stroke(`M-32 ${f(-43.6 * s)}L-33.5 ${f(-40.5 * s)}M-28 ${f(-42.2 * s)}L-28.4 ${f(-39 * s)}M-24 ${f(-43 * s)}L-23.6 ${f(-40 * s)}`, '#667B60', 1),
        ...(r.chance(0.6) ? [rect(129.4, -63 * s, 1.4, 8, '#6B5038'), circle(130, -65 * s, 4.4, '#6E8E5A')] : []),
        path(silhouette([[-260, -4], [-100, -8], [0, -6], [120, -12], [260, -8]]), '#8FA486'),
      ];
    },
  },
];
