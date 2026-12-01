// Mouth expressions, one per state that needs its own.
//
// The lip line and tusks are shared construction; only the shape between them
// changes. Keeping this out of head.mjs is what stops that file growing past a
// readable size, and it makes "which states have which mouth" obvious.

import { mirrorPoints, smoothPath } from '../geometry.mjs';
import { COLOR, STROKE, line, shape } from '../palette.mjs';

const closed = (points) => smoothPath(points);
const open = (points) => smoothPath(points, { closed: false });

/** Shared lower-lip shading, so the states read as the same creature. */
function lowerLip() {
  return shape({
    d: closed([
      [470, 598],
      [494, 610],
      [516, 614],
      [542, 610],
      [566, 596],
      [554, 618],
      [516, 624],
      [482, 618],
    ]),
    fill: COLOR.skinDark,
    stroke: null,
    opacity: 0.2,
  });
}

function tusks() {
  const points = [
    [470, 570],
    [468, 548],
    [473, 530],
    [482, 522],
    [489, 542],
    [487, 560],
    [480, 570],
  ];
  const tusk = (shape_) => shape({ d: closed(shape_), fill: COLOR.tooth, stroke: STROKE.detail - 5 });
  return tusk(points) + tusk(mirrorPoints(points));
}

const MOUTHS = {
  // Rest: a shallow unimpressed curve with both tusks up.
  default: () =>
    [
      line({
        d: open([
          [446, 556],
          [478, 576],
          [516, 582],
          [554, 576],
          [590, 554],
        ]),
        width: 14,
      }),
      tusks(),
      lowerLip(),
    ].join(''),

  // Overheating: mouth hanging open, tongue out.
  pant: () => {
    const cavity = shape({
      d: closed([
        [470, 566],
        [494, 596],
        [516, 606],
        [540, 596],
        [564, 566],
        [540, 548],
        [516, 542],
        [494, 548],
      ]),
      fill: COLOR.ink,
      stroke: STROKE.silhouette,
    });
    const tongue = shape({
      d: closed([
        [492, 596],
        [502, 620],
        [516, 626],
        [532, 620],
        [542, 596],
        [516, 604],
      ]),
      fill: COLOR.tongue,
      stroke: null,
    });
    return cavity + tongue + lowerLip();
  },

  // Freezing: a jagged chatter line.
  chatter: () => {
    const zig = open([
      [450, 572],
      [464, 556],
      [478, 572],
      [492, 556],
      [516, 568],
      [540, 556],
      [554, 572],
      [568, 556],
      [582, 572],
    ]);
    return line({ d: zig, width: 13 }) + lowerLip();
  },

  // Fog: a small uncertain oval, mouth barely open.
  small: () => {
    const oval = shape({
      d: closed([
        [492, 556],
        [516, 548],
        [540, 556],
        [544, 576],
        [516, 588],
        [488, 576],
      ]),
      fill: COLOR.ink,
      stroke: STROKE.detail,
    });
    return oval + lowerLip();
  },
};

export function mouthParts(head = {}) {
  return { mouth: MOUTHS[head.mouth ?? 'default']() };
}