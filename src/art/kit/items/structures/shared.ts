import type { PrimitiveNode } from '../../../../animation/procedural/types';
import type { Rand } from '../../rand';
import { circle, ellipse, group, mound, only, path, rect, smooth, stroke, taper, type Pt } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { SceneryItem } from '../../types';

/**
 * Buildings and made things. Drawn around the ground contact (0,0), up is -y,
 * plain daylight colours, no outlines, light from the upper left. Every one
 * holds snow, lights a window or lamp after dark (`glow`), and the ones that
 * hold water get a sheen when `wet`. Sizes are at scale 1; the composer scales
 * them into zones (crestLeft ≤ 110 tall, crestRight ≤ 90, ridge ≤ 70, meadow ≤ 60).
 */
export const poly = (points: Pt[]) => 'M' + points.map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + 'Z';
export const GLASS = '#4B4A40';
export const IRON = '#3F443F';
export const SMOKE = '#E9E6DC';
export const STRAW = '#D2B064';

/** A window: dark glass by day; warm light and a soft halo after dark. */
export function pane(x: number, y: number, w: number, h: number, halo = 1): PrimitiveNode[] {
  const r = Math.max(w, h) * halo;
  return [
    rect(x, y, w, h, GLASS),
    only('glow', [
      ...(halo ? [circle(x + w / 2, y + h / 2, r, '$glow', { opacity: 0.1 }), circle(x + w / 2, y + h / 2, r * 0.72, '$glow', { opacity: 0.14 })] : []),
      rect(x, y, w, h, '$glow'),
      rect(x + w * 0.5, y + h * 0.5, w * 0.5, h * 0.5, '$glowHot', { opacity: 0.55 }),
    ]),
  ];
}

/** Chimney smoke drifting right: two puffs always, a third when it is cold. */
export function smoke(x: number, y: number, r: Rand, s = 1): PrimitiveNode[] {
  const d = r.range(3, 7) * s;
  return [
    circle(x + d * 0.3, y - 5 * s, 3.4 * s, SMOKE, { opacity: 0.6 }),
    circle(x + d, y - 13 * s, 4.8 * s, SMOKE, { opacity: 0.45 }),
    only('frosty', [circle(x + d * 1.9, y - 24 * s, 6.4 * s, SMOKE, { opacity: 0.35 })]),
  ];
}

/** Snow lying along a top edge (points left→right), `depth` thick with soft drips. */
export function snowOn(points: Pt[], depth = 4): PrimitiveNode {
  const top = points.map(([x, y]) => [x, y - 1.2] as Pt);
  const under = [...points].reverse().map(([x, y], i, all) => [x, y + (i === 0 || i === all.length - 1 ? 0.6 : depth * (0.8 + (i % 2) * 0.35))] as Pt);
  return only('snowy', [path(smooth([...top, ...under], true, 0.35), '$snow')]);
}

/** Holiday string lights along a sagging wire from a to b. */
export function stringLights(a: Pt, b: Pt, sag: number, count: number): PrimitiveNode[] {
  const colors = ['#D9534A', '#E8B64A', '#5E9A6E', '#5E86B0'];
  const at = (t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(Math.PI * t) * sag];
  const bulbs = Array.from({ length: count }, (_, i) => at((i + 0.5) / count));
  return [
    stroke(`M${f(a[0])} ${f(a[1])}Q${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2 + sag * 2)} ${f(b[0])} ${f(b[1])}`, IRON, 0.9),
    ...bulbs.map(([x, y], i) => circle(x, y + 1.6, 1.8, colors[i % 4])),
    only('glow', bulbs.map(([x, y], i) => circle(x, y + 1.6, 2.2, colors[i % 4]))),
  ];
}

/** A jack-o'-lantern on the ground at (x, 0); its face lights after dark. */
export function jackLantern(x: number, s = 1): PrimitiveNode {
  return group([
    ellipse(x, -6 * s, 8 * s, 6.4 * s, '#D9822B'),
    path(`M${f(x + 1)} ${f(-12 * s)}Q${f(x + 7 * s)} ${f(-8 * s)} ${f(x + 6 * s)} ${f(-1 * s)}Q${f(x + 8 * s)} ${f(-6 * s)} ${f(x + 1)} ${f(-12 * s)}Z`, '#A85A20', { opacity: 0.6 }),
    rect(x - 0.8 * s, -15 * s, 1.8 * s, 3.6 * s, '#5E6B3A'),
    path(poly([[x - 4.5 * s, -8 * s], [x - 2.5 * s, -10 * s], [x - 1 * s, -8 * s]]) + poly([[x + 1 * s, -8 * s], [x + 2.5 * s, -10 * s], [x + 4.5 * s, -8 * s]]) + poly([[x - 4 * s, -4.5 * s], [x + 4 * s, -4.5 * s], [x + 2 * s, -2 * s], [x - 2 * s, -2 * s]]), '#5A3418'),
    only('glow', [
      circle(x, -6 * s, 10 * s, '$glowHot', { opacity: 0.14 }),
      path(poly([[x - 4.5 * s, -8 * s], [x - 2.5 * s, -10 * s], [x - 1 * s, -8 * s]]) + poly([[x + 1 * s, -8 * s], [x + 2.5 * s, -10 * s], [x + 4.5 * s, -8 * s]]) + poly([[x - 4 * s, -4.5 * s], [x + 4 * s, -4.5 * s], [x + 2 * s, -2 * s], [x - 2 * s, -2 * s]]), '$glowHot'),
    ]),
  ]);
}

/** A peaked roof from eave to eave through the apex, with its own shade and snow. */
export function gable(left: Pt, apex: Pt, right: Pt, fill: string, overhang = 3): PrimitiveNode[] {
  const l: Pt = [left[0] - overhang, left[1] + overhang * 0.4], rr: Pt = [right[0] + overhang, right[1] + overhang * 0.4];
  return [
    path(poly([l, apex, rr, [rr[0], rr[1] + 3], [l[0], l[1] + 3]]), fill),
    path(poly([apex, rr, [rr[0], rr[1] + 3], [apex[0] + 1, rr[1] + 3]]), '$barkDark', { opacity: 0.3 }),
    snowOn([l, [(l[0] + apex[0]) / 2, (l[1] + apex[1]) / 2], apex, [(apex[0] + rr[0]) / 2, (apex[1] + rr[1]) / 2], rr], 3.4),
  ];
}
