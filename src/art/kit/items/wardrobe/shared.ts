import { rand } from '../../rand';
import { circle, ellipse, group, inked, only, path, stroke } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { KitContext, WardrobeItem } from '../../types';

/**
 * Gub's wardrobe, in Gub's own style: 1024 sheet space, ink #20231D outlines at
 * silhouette 18 / detail 13, flat fill plus one shade shape (light from the
 * upper left, shade on the right).
 *
 * Head landmarks: crown top ≈ y 200 (hair to 165), brows y 290–315, eyes
 * (443,362) and (581,362), nose 516,424 (tip ≈ 515), mouth y 558, chin ≈ 615,
 * ears out to x 90 / 935 at y 190–300. Hats keep their front edge at or above
 * y 290 between x 400 and 630 so the brows stay free.
 *
 * Face items are inserted under the nose (glasses). Tag `overNose` to draw over
 * the nose (a clown nose), `forehead` to draw over the hat (goggles pushed up).
 *
 * Hand items are drawn around the fist centre (0,0) of the hanging arm, +x
 * outward; the renderer mirrors for the other hand. The fist (≈ 40 radius) and
 * forearm (running up and inward, about (-0.37,-0.93)) are drawn over the item,
 * so lean things ~20° outward and a handle through the origin reads as gripped.
 *
 * Torso items ride the tunic and sit in front of a resting arm, behind the
 * head: neckline y ≈ 605 (the chin covers above), tunic x 405–625, hem ≈ 820.
 */
export const INK = '$ink';
export const S = 18, D = 13;
export type Dye = readonly [string, string];
export const dye = (ctx: { slow: string }, id: string, colors: readonly Dye[]) => rand(ctx.slow, 'dye', id).pick(colors);
export const shade = (d: string, color: string, opacity = 0.55) => path(d, color, { opacity });
export const glint = (d: string, opacity = 0.7) => path(d, '#FFFFFF', { opacity });
/** An ink-edged band: a strap, a stick, a string. */
export const band = (d: string, color: string, width: number) => [stroke(d, INK, width + 16), stroke(d, color, width)];
export const P = (x: number, y: number) => `${f(x)} ${f(y)}`;

/** Round-petalled flower outline around (cx, cy). */
export function petals(cx: number, cy: number, r: number, n = 5, rot = -Math.PI / 2): string {
  const at = (a: number, rr: number) => P(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  const step = (Math.PI * 2) / n;
  let d = `M${at(rot, r * 0.35)}`;
  for (let i = 0; i < n; i++) {
    const a0 = rot + i * step, a1 = a0 + step;
    d += `C${at(a0 + step * 0.02, r * 1.3)} ${at(a1 - step * 0.02, r * 1.3)} ${at(a1, r * 0.35)}`;
  }
  return d + 'Z';
}
export function star(cx: number, cy: number, outer: number, inner: number, n = 5, rot = -Math.PI / 2): string {
  const points = Array.from({ length: n * 2 }, (_, i) => {
    const a = rot + (i * Math.PI) / n, r = i % 2 ? inner : outer;
    return P(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  });
  return `M${points.join('L')}Z`;
}
export function heart(cx: number, cy: number, s: number): string {
  const x = (u: number) => f(cx + u * s), y = (v: number) => f(cy + v * s);
  return `M${x(0)} ${y(0.9)}C${x(-0.25)} ${y(0.7)} ${x(-1.1)} ${y(0.2)} ${x(-1)} ${y(-0.35)}C${x(-0.95)} ${y(-0.95)} ${x(-0.15)} ${y(-1)} ${x(0)} ${y(-0.45)}`
    + `C${x(0.15)} ${y(-1)} ${x(0.95)} ${y(-0.95)} ${x(1)} ${y(-0.35)}C${x(1.1)} ${y(0.2)} ${x(0.25)} ${y(0.7)} ${x(0)} ${y(0.9)}Z`;
}
/** Ellipse as a path (for even-odd frames and lenses). */
export const oval = (cx: number, cy: number, rx: number, ry: number) =>
  `M${P(cx - rx, cy)}C${P(cx - rx, cy - ry * 0.55)} ${P(cx - rx * 0.55, cy - ry)} ${P(cx, cy - ry)}C${P(cx + rx * 0.55, cy - ry)} ${P(cx + rx, cy - ry * 0.55)} ${P(cx + rx, cy)}`
  + `C${P(cx + rx, cy + ry * 0.55)} ${P(cx + rx * 0.55, cy + ry)} ${P(cx, cy + ry)}C${P(cx - rx * 0.55, cy + ry)} ${P(cx - rx, cy + ry * 0.55)} ${P(cx - rx, cy)}Z`;

// ---------------------------------------------------------------- hats

/** A cone party hat, perched off-centre and too small. */
export const partyHat = (fill: string, shadeColor: string, spot: string, pom: string) => [
  inked('M496 214L584 50L620 204C580 218 536 222 496 214Z', fill, S),
  shade('M584 50L620 204C604 210 588 212 574 214Z', shadeColor),
  circle(544, 150, 11, spot), circle(566, 186, 10, spot), circle(580, 110, 9, spot), circle(526, 196, 8, spot),
  ...[[-40, -20], [-30, 22], [6, -38], [34, -14], [26, 26]].map(([dx, dy]) => stroke(`M584 50L${584 + dx} ${50 + dy}`, INK, D)),
  circle(584, 48, 24, pom, { stroke: INK, strokeWidth: D }),
];
