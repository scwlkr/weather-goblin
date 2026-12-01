import type { PrimitiveNode } from '../../../../animation/procedural/types';
import type { Rand } from '../../rand';
import { circle, group, only, path, rect, smooth, stroke, type Pt } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { SceneryItem } from '../../types';

/**
 * Horizon silhouettes. Origin is the horizon baseline at the landscape's
 * centre; they span x -260…260 and may hang 140 below the baseline (the ridge
 * covers that). Keep the left third low: the temperature sits over it.
 * Painted in plain colours; the composer fades them into the haze.
 *
 * Phone framing: the copy box ends at landscape x 176 and Gub's arm starts near
 * x 225, so item x ≈ -25…25 is a clear window where a landmark may rise to
 * ~90. Everywhere else stays under ~50 (the composer may mirror a horizon).
 */
export const silhouette = (points: Pt[]) => smooth(points, false, 0.7) + 'L260 160L-260 160Z';
export const poly = (points: Pt[]) => 'M' + points.map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + 'Z';

/** A soft horizon: `left` high at x -260 easing to `right` at 260, gently waved. Heights are up. */
export function horizon(r: Rand, left: number, right: number, wave = 6, step = 40): Pt[] {
  const phase = r.range(0, 6), pts: Pt[] = [];
  for (let x = -260; x <= 260; x += step) pts.push([x, -(left + ((x + 260) / 520) * (right - left)) - Math.sin(x / 55 + phase) * wave]);
  return pts;
}

/** A knoll: a smooth bump of `h` centred on `x`, merged into a base horizon. */
export function withKnoll(base: Pt[], x: number, w: number, h: number): Pt[] {
  return base.map(([px, py]) => [px, py - h * Math.max(0, Math.cos(Math.min(Math.PI / 2, Math.abs(px - x) / w * Math.PI / 2))) ** 2]);
}

/** Open water from a flat horizon line down, with a light rim and a few glints. */
export function sea(r: Rand, line: number): PrimitiveNode[] {
  const glints = Array.from({ length: 8 }, () => {
    const x = r.range(-240, 230), y = line + r.range(4, 24);
    return `M${f(x)} ${f(y)}L${f(x + r.range(6, 18))} ${f(y)}`;
  }).join('');
  return [
    path(poly([[-260, line], [260, line], [260, 160], [-260, 160]]), '$water'),
    path(poly([[-260, line], [260, line], [260, line + 3], [-260, line + 3]]), '$waterLight', { opacity: 0.8 }),
    stroke(glints, '$waterLight', 1.6, { opacity: 0.85 }),
  ];
}

/** Window light that only shows after dark. */
export const lit = (x: number, y: number, w = 2.4, h = 2.6) => only('glow', [rect(x, y, w, h, '$glow')]);
/** Chimney smoke drifting right. */
export const puffs = (x: number, y: number, r: Rand, size = 2.6) => [0, 1, 2].map((i) =>
  circle(x + i * size * 1.3 + r.range(0, 1.5), y - i * size * 2.1, size * (1 + i * 0.35), '#E9E6DC', { opacity: 0.6 - i * 0.15 }));

/** A tiny far house: wall, roof, a window that lights at night, maybe smoke. */
export function cottage(x: number, base: number, w: number, r: Rand, smoke: boolean): PrimitiveNode {
  const h = w * r.range(0.6, 0.85), roof = w * r.range(0.45, 0.65);
  return group([
    rect(x - w / 2, base - h, w, h + 6, '#D8CCAE'),
    rect(x + w * 0.1, base - h, w * 0.4, h + 6, '#B5A888', { opacity: 0.6 }),
    path(poly([[x - w / 2 - 2, base - h + 1], [x, base - h - roof], [x + w / 2 + 2, base - h + 1]]), r.chance(0.6) ? '#9A4F32' : '#6F5A48'),
    only('snowy', [path(poly([[x - w / 2 + 1, base - h - 1], [x, base - h - roof + 1], [x + w / 2 - 1, base - h - 1], [x, base - h - roof * 0.55]]), '$snow')]),
    rect(x - w * 0.3, base - h * 0.6, w * 0.22, h * 0.28, '#5A574C'),
    lit(x - w * 0.3, base - h * 0.6, w * 0.22, h * 0.28),
    ...(smoke ? [rect(x + w * 0.2, base - h - roof * 0.8, w * 0.14, roof * 0.6, '#7E6F5E'), ...puffs(x + w * 0.27, base - h - roof - 3, r, 2.2)] : []),
  ]);
}

/** A tiny windmill: tapered tower, cap, four sails at a seeded angle. */
export function windmill(x: number, base: number, h: number, r: Rand): PrimitiveNode {
  const hub: Pt = [x, base - h], a0 = r.range(0, Math.PI / 2), len = h * 0.62;
  const sails = [0, 1, 2, 3].map((i) => {
    const a = a0 + (i * Math.PI) / 2, ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux;
    return poly([[hub[0] + ux * 3, hub[1] + uy * 3], [hub[0] + ux * len, hub[1] + uy * len], [hub[0] + ux * len + px * len * 0.22, hub[1] + uy * len + py * len * 0.22], [hub[0] + ux * 5 + px * len * 0.18, hub[1] + uy * 5 + py * len * 0.18]]);
  });
  return group([
    path(poly([[x - h * 0.2, base + 4], [x - h * 0.1, base - h], [x + h * 0.1, base - h], [x + h * 0.2, base + 4]]), '#E1D6BA'),
    path(poly([[x, base + 4], [x + h * 0.02, base - h], [x + h * 0.1, base - h], [x + h * 0.2, base + 4]]), '#B9AC8C', { opacity: 0.6 }),
    path(`M${f(x - h * 0.13)} ${f(base - h + 1)}Q${f(x)} ${f(base - h * 1.2)} ${f(x + h * 0.13)} ${f(base - h + 1)}Z`, '#8C5A3E'),
    lit(x - 1.2, base - h * 0.55, 2.4, 3),
    path(sails.join(''), '#F1EBDA', { opacity: 0.92 }),
    circle(hub[0], hub[1], 1.6, '#6B4A30'),
  ]);
}
