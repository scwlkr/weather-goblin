import { node } from '../../animation/procedural/primitives';
import type { PrimitiveNode } from '../../animation/procedural/types';
import { formatNumber as f } from './svg';
import type { Rand } from './rand';

/**
 * Author helpers. Everything an art module needs to draw with: closed smooth
 * blobs, open strokes, and role-gated groups. Only the primitive tags the
 * native renderer supports are produced (g, path, ellipse, circle, rect).
 */
export type Pt = readonly [number, number];

export const path = (d: string, fill: string, extra: Record<string, string | number> = {}): PrimitiveNode =>
  node('path', { d, fill, ...extra });
export const stroke = (d: string, color: string, width: number, extra: Record<string, string | number> = {}): PrimitiveNode =>
  node('path', { d, fill: 'none', stroke: color, strokeWidth: width, strokeLinecap: 'round', strokeLinejoin: 'round', ...extra });
export const ellipse = (cx: number, cy: number, rx: number, ry: number, fill: string, extra: Record<string, string | number> = {}): PrimitiveNode =>
  node('ellipse', { cx, cy, rx, ry, fill, ...extra });
export const circle = (cx: number, cy: number, r: number, fill: string, extra: Record<string, string | number> = {}): PrimitiveNode =>
  node('circle', { cx, cy, r, fill, ...extra });
export const rect = (x: number, y: number, width: number, height: number, fill: string, extra: Record<string, string | number> = {}): PrimitiveNode =>
  node('rect', { x, y, width, height, fill, ...extra });
export const group = (children: PrimitiveNode[], props: Record<string, string | number> = {}): PrimitiveNode => node('g', props, children);

/** Wrap nodes so they only draw when the role applies (see tone.ts roleApplies). */
export const only = (role: string, children: PrimitiveNode[]): PrimitiveNode => ({ ...node('g', {}, children), role });

/** Ink-outlined fill, for critters and wardrobe (Gub's style). */
export const inked = (d: string, fill: string, width = 4, extra: Record<string, string | number> = {}): PrimitiveNode =>
  node('path', { d, fill, stroke: '$ink', strokeWidth: width, strokeLinecap: 'round', strokeLinejoin: 'round', ...extra });

/** Catmull-Rom through points, as cubic Béziers. */
export function smooth(points: readonly Pt[], closed = true, tension = 1): string {
  if (points.length < 2) throw new Error('smooth() needs two points');
  const at = (i: number) => (closed ? points[(i + points.length) % points.length] : points[Math.max(0, Math.min(points.length - 1, i))]);
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  const segments = closed ? points.length : points.length - 1;
  for (let i = 0; i < segments; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const k = tension / 6;
    d += `C${f(p1[0] + (p2[0] - p0[0]) * k)} ${f(p1[1] + (p2[1] - p0[1]) * k)} ${f(p2[0] - (p3[0] - p1[0]) * k)} ${f(p2[1] - (p3[1] - p1[1]) * k)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return closed ? d + 'Z' : d;
}

/** A soft organic blob: foliage, bushes, clouds, rocks. */
export function blob(cx: number, cy: number, rx: number, ry: number, random: Rand, lobes = 8, wobble = 0.14): string {
  const points: Pt[] = Array.from({ length: lobes }, (_, i) => {
    const angle = (i / lobes) * Math.PI * 2 + random.range(-0.12, 0.12);
    const r = 1 + random.range(-wobble, wobble);
    return [cx + Math.cos(angle) * rx * r, cy + Math.sin(angle) * ry * r];
  });
  return smooth(points);
}

/** A flat-bottomed blob (bushes, cloud bases, mounds): the bottom edge is straight at `base`. */
export function mound(cx: number, base: number, rx: number, height: number, random: Rand, lobes = 6, wobble = 0.12): string {
  const top: Pt[] = Array.from({ length: lobes + 1 }, (_, i) => {
    const u = i / lobes;
    const angle = Math.PI * (1 - u);
    const r = 1 + (i === 0 || i === lobes ? 0 : random.range(-wobble, wobble));
    return [cx + Math.cos(angle) * rx, base - Math.sin(angle) * height * r];
  });
  return smooth(top, false) + `L${f(cx - rx)} ${f(base)}Z`;
}

/** A tapered stroke shape (trunks, blades, beams) from a centre line. */
export function taper(points: readonly Pt[], startWidth: number, endWidth: number): string {
  const left: Pt[] = [];
  const right: Pt[] = [];
  points.forEach((point, i) => {
    const prev = points[Math.max(0, i - 1)], next = points[Math.min(points.length - 1, i + 1)];
    const dx = next[0] - prev[0], dy = next[1] - prev[1], length = Math.hypot(dx, dy) || 1;
    const w = (startWidth + (endWidth - startWidth) * (i / Math.max(1, points.length - 1))) / 2;
    left.push([point[0] - (dy / length) * w, point[1] + (dx / length) * w]);
    right.push([point[0] + (dy / length) * w, point[1] - (dx / length) * w]);
  });
  return smooth([...left, ...right.reverse()], true, 0.6);
}

export const translateNodes = (x: number, y: number, children: PrimitiveNode[], scale = 1, flip = false): PrimitiveNode =>
  node('g', { transform: `translate(${f(x)} ${f(y)}) scale(${f(flip ? -scale : scale)} ${f(scale)})` }, children);
