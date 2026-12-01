import type { PrimitiveNode } from '../../../../animation/procedural/types';
import type { Rand } from '../../rand';
import { blob, circle, ellipse, group, mound, only, path, rect, smooth, stroke, taper, type Pt } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { KitContext, SceneryItem } from '../../types';

/**
 * Trees. Drawn around the ground contact (0,0), up is -y, daylight colours.
 * Leafy canopies use `$leaf*` tokens so the season recolours them, and sit in
 * `leafy` groups so winter can show the bare `bare` branches instead.
 * Every deciduous tree snow-caps its crown and its bare limbs.
 */
export interface Pal { dark: string; mid: string; light: string }
export const LEAF: Pal = { dark: '$leafDark', mid: '$leaf', light: '$leafLight' };
export const BUSHY: Pal = { dark: '$bushDark', mid: '$bush', light: '$bushLight' };

/** A crown's geometry, computed once so it can be painted in several palettes. */
export interface Crown { mass: string; core: string; lobes: string[]; lights: string[]; shade: string; cap: string }
export function crown(cx: number, cy: number, rx: number, ry: number, r: Rand, n = 6, wobble = 0.12): Crown {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + r.range(-0.3, 0.3);
    return { x: cx + Math.cos(a) * rx * 0.58, y: cy + Math.sin(a) * ry * 0.55, rx: rx * r.range(0.4, 0.52), ry: ry * r.range(0.42, 0.55) };
  });
  const lit = pts.filter((p) => p.x < cx + 2 && p.y < cy).slice(0, 2);
  return {
    mass: blob(cx + rx * 0.08, cy, rx, ry, r, Math.max(8, n + 3), 0.1),
    core: blob(cx - rx * 0.1, cy - ry * 0.2, rx * 0.66, ry * 0.68, r, 8, 0.1),
    lobes: pts.map((p) => blob(p.x - rx * 0.06, p.y - ry * 0.08, p.rx, p.ry, r, 7, wobble)),
    lights: [blob(cx - rx * 0.36, cy - ry * 0.42, rx * 0.3, ry * 0.26, r, 6, 0.15), ...lit.map((p) => blob(p.x - rx * 0.12, p.y - ry * 0.16, p.rx * 0.5, p.ry * 0.45, r, 6, 0.15))],
    shade: blob(cx + rx * 0.32, cy + ry * 0.48, rx * 0.5, ry * 0.26, r, 6, 0.15),
    cap: mound(cx - rx * 0.14, cy - ry * 0.7, rx * 0.66, ry * 0.32, r, 6, 0.2),
  };
}
export const paint = (c: Crown, p: Pal, extra: PrimitiveNode[] = []): PrimitiveNode[] => [
  path(c.mass, p.dark), path(c.core, p.mid), ...c.lobes.map((d) => path(d, p.mid)),
  ...c.lights.map((d) => path(d, p.light, { opacity: 0.8 })), path(c.shade, p.dark, { opacity: 0.5 }),
  ...extra, only('snowy', [path(c.cap, '$snow')]),
];

/** Bare winter limbs fanning from (x, y), each carrying a line of snow when snowy. */
export function bareLimbs(x: number, y: number, w: number, h: number, r: Rand, color = '$bark', width = 4, n = 5): PrimitiveNode {
  const limbs: PrimitiveNode[] = [], snow: PrimitiveNode[] = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1) - 0.5;
    const tip: Pt = [x + u * w + r.range(-3, 3), y - h * (1 - Math.abs(u) * 0.55) + r.range(-4, 4)];
    const root: Pt = [x + u * 3, y + 6 - Math.abs(Math.abs(u) - 0.5) * h * 0.4 + r.range(0, 4)];
    const mid: Pt = [x + u * w * 0.4 + r.range(-2, 2), root[1] - (tip[1] < root[1] ? (root[1] - tip[1]) * 0.45 : 0)];
    limbs.push(path(taper([root, mid, tip], width, width * 0.3), color));
    const half: Pt = [(mid[0] + tip[0]) / 2, (mid[1] + tip[1]) / 2];
    if (Math.abs(u) > 0.2) limbs.push(stroke(smooth([half, [half[0] + Math.sign(u) * w * 0.14, half[1] - h * 0.2]], false), color, width * 0.4));
    if (i % 2 === 0) snow.push(stroke(smooth([[half[0], half[1] - width * 0.4], [tip[0], tip[1] - width * 0.3]], false), '$snow', width * 0.55));
  }
  return only('bare', [...limbs, only('snowy', snow)]);
}

/** Points scattered inside an ellipse (fruit, blossom). */
export const dots = (cx: number, cy: number, rx: number, ry: number, n: number, r: Rand, size: number, fills: string[]) =>
  Array.from({ length: n }, () => {
    const a = r.range(0, Math.PI * 2), d = Math.sqrt(r.next());
    return circle(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, size * r.range(0.8, 1.15), r.pick(fills));
  });

export const hotDry = (ctx: KitContext) => ctx.hot || (ctx.tempF >= 77 && !ctx.wet && !ctx.snowy && ctx.season === 'summer');
