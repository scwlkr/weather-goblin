import type { PrimitiveNode } from '../../../../animation/procedural/types';
import type { Rand } from '../../rand';
import { blob, circle, ellipse, group, path, rect, smooth, stroke, taper, translateNodes, type Pt } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { KitContext, SkyItem } from '../../types';
import { celestialPick, celestialSpot } from '../celestial';

/**
 * Full-frame sky effects in portrait landscape units (400 × 640). One at most
 * per scene, behind the clouds unless tagged `front`. Not relit, so colours are
 * chosen for the light they appear in. Keep the copy box (x < 260, y 100–330)
 * quiet: faint washes may cross it, bright marks may not.
 */
export const inCopy = (x: number, y: number) => x < 268 && y > 92 && y < 336;
export const sun = (ctx: KitContext) => celestialSpot(ctx, celestialPick(ctx));

export const ROY = ['#D9796A', '#E7A35E', '#E9D27A', '#93BE7E', '#79A6C4', '#8A86C2', '#A88BBE'];

export function bow(cx: number, cy: number, radius: number, colors: readonly string[], width: number): PrimitiveNode[] {
  return colors.map((color, i) => {
    const rr = radius - i * width;
    return stroke(`M${f(cx - rr)} ${f(cy)}A${f(rr)} ${f(rr)} 0 0 1 ${f(cx + rr)} ${f(cy)}`, color, width * 1.15, { strokeLinecap: 'butt' });
  });
}

export function rainbowPlace(r: Rand): { cx: number; cy: number; radius: number } {
  return r.chance(0.65) ? { cx: r.range(380, 440), cy: 470, radius: r.range(300, 340) } : { cx: r.range(230, 290), cy: 450, radius: r.range(220, 250) };
}

export const sparkle = (x: number, y: number, s: number, fill: string, opacity: number): PrimitiveNode =>
  path(`M${f(x)} ${f(y - s)}L${f(x + s * 0.2)} ${f(y - s * 0.2)}L${f(x + s)} ${f(y)}L${f(x + s * 0.2)} ${f(y + s * 0.2)}L${f(x)} ${f(y + s)}L${f(x - s * 0.2)} ${f(y + s * 0.2)}L${f(x - s)} ${f(y)}L${f(x - s * 0.2)} ${f(y - s * 0.2)}Z`, fill, { opacity });

/** A jagged bolt from top to bottom, with a branch or two. */
export function bolt(r: Rand, x: number, y0: number, y1: number, jag: number): string[] {
  const pts: Pt[] = [[x, y0]];
  const steps = r.int(6, 8);
  for (let i = 1; i <= steps; i++) pts.push([x + r.range(-jag, jag) + (i / steps) * r.range(-6, 6), y0 + ((y1 - y0) * i) / steps]);
  const line = (list: readonly Pt[]) => list.map((p, i) => `${i ? 'L' : 'M'}${f(p[0])} ${f(p[1])}`).join('');
  const branches = Array.from({ length: r.int(1, 2) }, () => {
    const from = pts[r.int(1, steps - 2)], dir = r.chance(0.5) ? 1 : -1;
    return line([from, [from[0] + dir * r.range(8, 16), from[1] + r.range(8, 14)], [from[0] + dir * r.range(14, 26), from[1] + r.range(20, 30)]]);
  });
  return [line(pts), ...branches];
}

export const BAT = 'M0 0C-3-4-8-6-15-4C-13-1-12 1-10 2C-8 0-6 1-5 3C-3 1-1 2 0 3C1 2 3 1 5 3C6 1 8 0 10 2C12 1 13-1 15-4C8-6 3-4 0 0ZM-2-1L-2.5-4L-0.6-1.6ZM2-1L2.5-4L0.6-1.6Z';
