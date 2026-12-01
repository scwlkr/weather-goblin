import { formatNumber as f } from '../kit/svg';
import type { Rand } from '../kit/rand';

/**
 * Seeded terrain. Each layer is a sampled ground line y(x) across the 400-wide
 * portrait landscape, so placement can stand things exactly on it.
 *
 * The main hill keeps the established composition (low left under the copy,
 * rising behind Gub on the right); roughness only perturbs it. The far and ridge
 * layers are where places differ most.
 */
export interface GroundLine {
  xs: number[];
  ys: number[];
}

const X0 = -20, X1 = 420, STEP = 10;

export function groundLine(base: (x: number) => number, random: Rand, amplitude: number, waves = 3): GroundLine {
  const phases = Array.from({ length: waves }, () => random.range(0, Math.PI * 2));
  const freqs = Array.from({ length: waves }, (_, i) => (i + 1) * random.range(0.8, 1.25) * Math.PI * 2 / 440);
  const xs: number[] = [], ys: number[] = [];
  for (let x = X0; x <= X1; x += STEP) {
    let y = base(x);
    for (let i = 0; i < waves; i++) y += Math.sin(x * freqs[i] + phases[i]) * amplitude / (i + 1);
    xs.push(x);
    ys.push(y);
  }
  return { xs, ys };
}

export function yAt(line: GroundLine, x: number): number {
  const u = Math.max(0, Math.min(line.xs.length - 1.0001, (x - X0) / STEP));
  const i = Math.floor(u), t = u - i;
  return line.ys[i] + (line.ys[i + 1] - line.ys[i]) * t;
}

/** Closed path under a ground line, down to `bottom`. */
export function fillPath(line: GroundLine, bottom = 640): string {
  let d = `M${X0} ${f(line.ys[0])}`;
  for (let i = 1; i < line.xs.length; i++) {
    const xm = (line.xs[i - 1] + line.xs[i]) / 2, ym = (line.ys[i - 1] + line.ys[i]) / 2;
    d += `Q${f(line.xs[i - 1])} ${f(line.ys[i - 1])} ${f(xm)} ${f(ym)}`;
  }
  d += `L${X1} ${f(line.ys[line.ys.length - 1])}L${X1} ${bottom}L${X0} ${bottom}Z`;
  return d;
}

/** The established hill: 441 at the left edge, 328 at the right. */
export const hillBase = (x: number) => 441 - 113 * (0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x / 400)))) - 8 * Math.sin(Math.PI * Math.min(1, Math.max(0, x / 400)));
/** The established distant ridge, a little above the hill on the left. */
export const ridgeBase = (x: number) => 404 - x * 0.1;
/** The far horizon line, low under the copy and higher behind Gub. */
export const farBase = (x: number) => 396 - x * 0.13;
/** The darker near band laid over the hill for depth. */
export const nearBase = (x: number) => 486 - x * 0.26;
