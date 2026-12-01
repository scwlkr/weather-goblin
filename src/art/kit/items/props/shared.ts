import type { PrimitiveNode } from '../../../../animation/procedural/types';
import type { Rand } from '../../rand';
import { blob, circle, ellipse, mound, only, path, rect, smooth, stroke, taper, type Pt } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { KitContext, SceneryItem } from '../../types';

/**
 * Props: the small human (and goblin) things left about the landscape, plus
 * the weather and holiday dressing the composer adds by tag (puddle, snowman,
 * leafPile, halloween, winterLights, valentine, newYear). Ground contact (0,0),
 * daylight colours, no outlines. Glowing parts use `glow` so they stay bright.
 */

/** A puddle: wet rim, water, sky glint; rings when it rains, ice when it freezes, snow round the edge. */
export function puddle(cx: number, rx: number, ry: number, r: Rand): PrimitiveNode[] {
  const body = blob(cx, 0, rx, ry, r, 9, 0.12);
  return [
    path(blob(cx + 1, 0.6, rx + 3, ry + 1.6, r, 9, 0.1), '#6E6450', { opacity: 0.35 }),
    path(body, '$water'),
    path(blob(cx + rx * 0.25, ry * 0.25, rx * 0.6, ry * 0.5, r, 6, 0.15), '$waterDark', { opacity: 0.4 }),
    ellipse(cx - rx * 0.35, -ry * 0.25, rx * 0.32, ry * 0.22, '$waterLight', { opacity: 0.8 }),
    only('wet', [
      ellipse(cx - rx * 0.2 + r.range(-2, 2), r.range(-1, 1), rx * 0.22, ry * 0.3, 'none', { stroke: '$waterLight', strokeWidth: 1, opacity: 0.9 }),
      ellipse(cx + rx * 0.35, r.range(-1, 1), rx * 0.14, ry * 0.2, 'none', { stroke: '$waterLight', strokeWidth: 0.9, opacity: 0.8 }),
    ]),
    only('frosty dry', [path(body, '#D6E6E8', { opacity: 0.55 }), stroke(`M${f(cx - rx * 0.4)} ${f(-ry * 0.1)}L${f(cx)} ${f(ry * 0.2)}L${f(cx + rx * 0.3)} ${f(-ry * 0.3)}`, '#F4F8F6', 0.9)]),
    only('snowy', [path(mound(cx - rx * 0.7, ry * 0.6, rx * 0.35, ry * 0.9, r, 4, 0.2), '$snow'), path(mound(cx + rx * 0.75, ry * 0.7, rx * 0.3, ry * 0.8, r, 4, 0.2), '$snow')]),
  ];
}

/** Puddles stay away on clear dry days; the composer adds them whenever it is wet. */
export const puddleWeather = (ctx: KitContext) => !ctx.hot && (ctx.wet || ctx.overcast || ctx.frosty);

/** A snowball: snow with a blue shade bottom-right. */
export const ball = (x: number, y: number, rx: number, ry: number, r: Rand) => [
  path(blob(x, y, rx, ry, r, 8, 0.05), '$snow'),
  path(`M${f(x + rx * 0.95)} ${f(y - ry * 0.1)}Q${f(x + rx * 0.7)} ${f(y + ry * 0.95)} ${f(x - rx * 0.4)} ${f(y + ry * 0.9)}Q${f(x + rx * 0.5)} ${f(y + ry * 0.5)} ${f(x + rx * 0.95)} ${f(y - ry * 0.1)}Z`, '$snowShade', { opacity: 0.8 }),
];
export const twig = (pts: Pt[], w = 1.6) => stroke(smooth(pts, false), '#5E4632', w);
export const leafHeap = (cx: number, rx: number, h: number, r: Rand) => [
  path(mound(cx, 2, rx, h, r, 7, 0.25), '$leafDark'),
  path(mound(cx - 3, 0, rx * 0.8, h * 0.85, r, 6, 0.25), '$leaf'),
  path(mound(cx - rx * 0.35, -h * 0.35, rx * 0.35, h * 0.35, r, 5, 0.3), '$leafLight', { opacity: 0.9 }),
  ...Array.from({ length: 4 }, () => {
    const x = cx + r.range(-rx, rx), y = r.range(-h * 0.7, 1), s = r.range(2.4, 3.6);
    return path(`M${f(x - s)} ${f(y)}Q${f(x)} ${f(y - s * 0.8)} ${f(x + s)} ${f(y)}Q${f(x)} ${f(y + s * 0.5)} ${f(x - s)} ${f(y)}Z`, r.pick(['$leafAlt', '$leafLight', '$leafDark']));
  }),
];
