// Brows and eyes.
//
// Paired parts take a `flip` flag that mirrors their point lists about the sheet
// axis, so the left side cannot drift from the right.

import { mirrorPoints, smoothPath } from '../geometry.mjs';
import { COLOR, STROKE, line, shape } from '../palette.mjs';

const closed = (points) => smoothPath(points);
const side = (points, flip) => (flip ? mirrorPoints(points) : points);

export const EYE_CENTRE = [443, 362];

export function brow(flip = false) {
  // A shallow arc sitting above the eyeball, tapering thinner at the outer end.
  // Kept clear of the eye top so it never crowds the sclera.
  return shape({
    d: closed(
      side(
        [
          [408, 300],
          [430, 288],
          [454, 284],
          [478, 289],
          [490, 298],
          [484, 314],
          [452, 308],
          [428, 312],
          [414, 320],
        ],
        flip,
      ),
    ),
    fill: COLOR.ink,
    stroke: null,
  });
}

export function eye(flip = false) {
  const [cx, cy] = EYE_CENTRE;
  const shift = (points) => side(points, flip);

  // A broad rounded oval rather than a pointed almond. The nose bridge covers
  // the inner edge of every eye, so the eye has to be large and blunt to keep
  // enough sclera showing to read as an eye at all.
  const almond = closed(
    shift([
      [cx, cy - 46],
      [cx + 34, cy - 38],
      [cx + 54, cy - 16],
      [cx + 54, cy + 16],
      [cx + 34, cy + 38],
      [cx, cy + 46],
      [cx - 34, cy + 38],
      [cx - 54, cy + 16],
      [cx - 54, cy - 16],
      [cx - 34, cy - 38],
    ]),
  );

  // A shallow upper lid. Deep enough to read as heavy and unimpressed, shallow
  // enough to keep most of the eyeball visible.
  const lid = shape({
    d: closed(
      shift([
        [cx - 54, cy],
        [cx - 36, cy - 14],
        [cx + 4, cy - 18],
        [cx + 34, cy - 12],
        [cx + 54, cy],
        [cx + 54, cy - 58],
        [cx + 2, cy - 68],
        [cx - 40, cy - 60],
        [cx - 54, cy - 24],
      ]),
    ),
    fill: COLOR.skin,
    stroke: null,
  });

  const underLid = shape({
    d: closed(
      shift([
        [cx - 46, cy - 10],
        [cx, cy - 16],
        [cx + 46, cy - 10],
        [cx + 34, cy - 1],
        [cx, cy - 6],
        [cx - 34, cy - 1],
      ]),
    ),
    fill: COLOR.skinDark,
    stroke: null,
    opacity: 0.35,
  });

  const lidEdge = smoothPath(
    shift([
      [cx - 54, cy],
      [cx - 36, cy - 14],
      [cx + 4, cy - 18],
      [cx + 34, cy - 12],
      [cx + 54, cy],
    ]),
    { closed: false },
  );

  // Pupil low and slightly OUTWARD. Offset inward it lands underneath the nose
  // bridge and disappears, which is what makes the eyes look blank.
  const [px, py] = flip ? [1024 - (cx - 8), cy + 16] : [cx - 8, cy + 16];

  return [
    shape({ d: almond, fill: COLOR.sclera, stroke: STROKE.detail }),
    lid,
    underLid,
    line({ d: lidEdge, width: STROKE.detail }),
    `<ellipse cx="${px}" cy="${py}" rx="12" ry="14" fill="${COLOR.ink}"/>`,
    line({
      d: smoothPath(
        shift([
          [cx - 30, cy + 50],
          [cx + 4, cy + 55],
          [cx + 34, cy + 46],
        ]),
        { closed: false },
      ),
      width: 9,
      opacity: 0.5,
    }),
  ].join('');
}