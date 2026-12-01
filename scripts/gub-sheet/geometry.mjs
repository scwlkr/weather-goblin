// Small bezier utilities so limbs can be authored as a spine plus two widths
// instead of hand-tracing both silhouettes. A tapered, correctly outlined limb
// falls out of the offset; tracing it by hand does not.

function cubicAt(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return {
    x: a * p0.x + b * p1.x + c * p2.x + d * p3.x,
    y: a * p0.y + b * p1.y + c * p2.y + d * p3.y,
  };
}

function unitTangent(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const x = 3 * u * u * (p1.x - p0.x) + 6 * u * t * (p2.x - p1.x) + 3 * t * t * (p3.x - p2.x);
  const y = 3 * u * u * (p1.y - p0.y) + 6 * u * t * (p2.y - p1.y) + 3 * t * t * (p3.y - p2.y);
  const length = Math.hypot(x, y) || 1;
  return { x: x / length, y: y / length };
}

function point(p) {
  return `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
}

// Smoothstep keeps the widest part of a limb near the joint and the narrowest at
// the tip. A linear ramp looks like a cone; this reads as a muscle.
function ease(t) {
  return t * t * (3 - 2 * t);
}

/**
 * Build a closed outline around a cubic spine.
 *
 * @param {{start:{x:number,y:number}, c1:{x:number,y:number}, c2:{x:number,y:number},
 *          end:{x:number,y:number}, widthStart:number, widthEnd:number}} spine
 * @param {{samples?:number}} [options]
 * @returns {string} SVG path data for a closed, round-capped tapered shape.
 */
export function tapered(spine, options = {}) {
  const { start, c1, c2, end, widthStart, widthEnd } = spine;
  const samples = options.samples ?? 26;
  const left = [];
  const right = [];

  for (let index = 0; index <= samples; index += 1) {
    const t = index / samples;
    const half = (widthStart + (widthEnd - widthStart) * ease(t)) / 2;
    const centre = cubicAt(start, c1, c2, end, t);
    const tangent = unitTangent(start, c1, c2, end, t);
    const normal = { x: -tangent.y, y: tangent.x };
    left.push({ x: centre.x + normal.x * half, y: centre.y + normal.y * half });
    right.push({ x: centre.x - normal.x * half, y: centre.y - normal.y * half });
  }

  const segments = [`M ${point(left[0])}`];
  for (const entry of left.slice(1)) {
    segments.push(`L ${point(entry)}`);
  }
  // The spine tip acts as the control point, which rounds the cap for free.
  segments.push(`Q ${point(end)} ${point(right[right.length - 1])}`);
  for (let index = right.length - 2; index >= 0; index -= 1) {
    segments.push(`L ${point(right[index])}`);
  }
  segments.push(`Q ${point(start)} ${point(left[0])}`);
  segments.push('Z');

  return segments.join(' ');
}

/**
 * Polyline spine made of consecutive cubic segments, for shapes a single cubic
 * cannot describe (a bent ear rim, a hair lock).
 */
export function spine(segments, width, options = {}) {
  const samples = options.samples ?? 14;
  const left = [];
  const right = [];
  const points = [];

  let current = segments[0];
  points.push(current);
  for (const segment of segments.slice(1)) {
    current = { c1: segment.c1, c2: segment.c2, end: segment.end };
    points.push(current);
  }

  for (let index = 0; index < points.length; index += 1) {
    const node = points[index];
    const start = index === 0 ? segments[0].start : points[index - 1].end;
    for (let step = 0; step <= samples; step += 1) {
      const t = step / samples;
      const centre = cubicAt(start, node.c1, node.c2, node.end, t);
      const tangent = unitTangent(start, node.c1, node.c2, node.end, t);
      const normal = { x: -tangent.y, y: tangent.x };
      const half = width / 2;
      left.push({ x: centre.x + normal.x * half, y: centre.y + normal.y * half });
      right.push({ x: centre.x - normal.x * half, y: centre.y - normal.y * half });
    }
  }

  const segmentsOut = [`M ${point(left[0])}`];
  for (const entry of left.slice(1)) {
    segmentsOut.push(`L ${point(entry)}`);
  }
  segmentsOut.push(`Q ${point(points[points.length - 1].end)} ${point(right[right.length - 1])}`);
  for (let index = right.length - 2; index >= 0; index -= 1) {
    segmentsOut.push(`L ${point(right[index])}`);
  }
  segmentsOut.push(`Q ${point(segments[0].start)} ${point(left[0])}`);
  segmentsOut.push('Z');

  return segmentsOut.join(' ');
}

/** Open path through a list of [x, y] points with optional smoothing. */
export function openPath(points, close = false) {
  const body = points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'} ${x} ${y}`);
  return close ? `${body.join(' ')} Z` : body.join(' ');
}

/**
 * Catmull-Rom through a point list, emitted as cubic beziers.
 *
 * Organic shapes (a skull, an ear, a hem) are far easier to keep correct as a
 * short list of landmark points than as a hand-written cubic soup, and the
 * symmetry of the character falls out of mirroring that list.
 */
export function smoothPath(points, options = {}) {
  const closed = options.closed ?? true;
  const tension = options.tension ?? 1;
  const at = (index) => {
    if (closed) {
      const count = points.length;
      return points[(index + count) % count];
    }
    return points[Math.min(Math.max(index, 0), points.length - 1)];
  };

  const segments = [`M ${point({ x: points[0][0], y: points[0][1] })}`];
  const last = closed ? points.length : points.length - 1;
  for (let index = 0; index < last; index += 1) {
    const previous = at(index - 1);
    const current = at(index);
    const next = at(index + 1);
    const after = at(index + 2);
    const c1 = {
      x: current[0] + ((next[0] - previous[0]) * tension) / 6,
      y: current[1] + ((next[1] - previous[1]) * tension) / 6,
    };
    const c2 = {
      x: next[0] - ((after[0] - current[0]) * tension) / 6,
      y: next[1] - ((after[1] - current[1]) * tension) / 6,
    };
    segments.push(`C ${point(c1)} ${point(c2)} ${point({ x: next[0], y: next[1] })}`);
  }
  if (closed) {
    segments.push('Z');
  }
  return segments.join(' ');
}

/**
 * Build a symmetric closed shape from the character's screen-left half.
 * `half` runs from the top-centre point round to the bottom-centre point.
 */
export function symmetricPath(half, options = {}) {
  const axis = options.axis ?? 512;
  const mirrored = half
    .slice(1, half.length - 1)
    .reverse()
    .map(([x, y]) => [axis * 2 - x, y]);
  return smoothPath([...half, ...mirrored], options);
}

/** Symmetric cubic control-point helper: mirror a point about a vertical axis. */
export function mirrorX(x, axis = 512) {
  return axis * 2 - x;
}

/** Mirror a whole point list about a vertical axis. */
export function mirrorPoints(points, axis = 512) {
  return points.map(([x, y]) => [mirrorX(x, axis), y]);
}

/**
 * Mirror the geometry inside a flat path string such as "M352 962 L344 982".
 *
 * Only the numeric coordinate pairs are touched, so commands and radii survive.
 * This exists because small limb details (toe creases, finger cuts) read better
 * written directly than as point lists fed through a spline.
 */
export function mirrorPathData(d, axis = 512) {
  const numbers = d.match(/-?\d+(\.\d+)?/g);
  if (!numbers || numbers.length % 2 !== 0) {
    throw new Error(`Path data has an odd number of coordinates, cannot mirror: ${d}`);
  }
  let index = 0;
  return d.replace(/-?\d+(\.\d+)?/g, () => {
    const x = numbers[index];
    const y = numbers[index + 1];
    index += 2;
    return `${mirrorX(Number(x), axis)} ${y}`;
  });
}

/** Choose between two forms by side, mirroring the second. */
export function bySide(original, flipped, isFlipped) {
  return isFlipped ? mirrorPathData(flipped) : original;
}