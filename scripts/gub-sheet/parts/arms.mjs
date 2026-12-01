// Arms, in the poses the states need.
//
// Poses are spine-and-width limbs like every other limb in the sheet, so they
// inherit the tapered outline and consistent stroke weight automatically. A
// hand is part of its arm rather than a separate cut, which keeps the shoulder
// and wrist seam-free.

import { bySide, smoothPath, tapered } from '../geometry.mjs';
import { COLOR, line, shape } from '../palette.mjs';

const closed = (points) => smoothPath(points);
const open = (points) => smoothPath(points, { closed: false });

/**
 * `hang` is the neutral rest pose. `raise` holds the umbrella above the head.
 * `out` is the wind balance pose. Coordinates are for the character's right arm
 * on the screen left; the left arm mirrors them.
 */
const POSES = {
  hang: {
    spine: { start: { x: 434, y: 592 }, c1: { x: 402, y: 636 }, c2: { x: 372, y: 714 }, end: { x: 348, y: 798 } },
    hand: [
      [356, 776], [330, 784], [312, 806], [314, 832], [334, 848],
      [362, 846], [378, 826], [376, 798],
    ],
    fingers: ['M330 806 L326 830', 'M352 806 L354 832', 'M372 808 L378 824'],
    shade: [[406, 632], [384, 688], [368, 746], [358, 792]],
    shoulder: [[438, 596], [424, 632], [420, 668], [432, 660], [444, 630], [452, 600]],
    shoulderOpacity: 0.38,
  },
  raise: {
    spine: { start: { x: 434, y: 592 }, c1: { x: 398, y: 562 }, c2: { x: 372, y: 514 }, end: { x: 384, y: 462 } },
    hand: [
      [392, 440], [368, 436], [352, 454], [354, 480], [374, 494],
      [400, 490], [412, 468], [408, 444],
    ],
    fingers: ['M368 458 L364 480', 'M390 456 L392 482', [410, 458], [414, 476]],
    shade: [[410, 566], [386, 524], [374, 492], [380, 466]],
    shoulder: [[438, 596], [420, 570], [408, 542], [420, 552], [438, 578], [452, 600]],
    shoulderOpacity: 0.34,
  },
  out: {
    spine: { start: { x: 434, y: 592 }, c1: { x: 392, y: 620 }, c2: { x: 346, y: 634 }, end: { x: 306, y: 664 } },
    hand: [
      [288, 662], [262, 656], [244, 672], [248, 696], [270, 708],
      [296, 702], [308, 682], [304, 664],
    ],
    fingers: ['M266 668 L262 692', 'M288 664 L290 690', [306, 666], [312, 686]],
    shade: [[404, 610], [360, 626], [318, 646], [300, 660]],
    shoulder: [[438, 596], [412, 606], [386, 618], [396, 630], [424, 622], [452, 604]],
    shoulderOpacity: 0.34,
  },
};

function flipPoints(points, flip) {
  return flip ? points.map(([x, y]) => [1024 - x, y]) : points;
}

function drawPose(pose, flip) {
  const spine = flip
    ? {
        start: { x: 1024 - pose.spine.start.x, y: pose.spine.start.y },
        c1: { x: 1024 - pose.spine.c1.x, y: pose.spine.c1.y },
        c2: { x: 1024 - pose.spine.c2.x, y: pose.spine.c2.y },
        end: { x: 1024 - pose.spine.end.x, y: pose.spine.end.y },
      }
    : pose.spine;

  const limb = shape({ d: tapered({ ...spine, widthStart: 60, widthEnd: 46 }) });
  const hand = shape({ d: closed(flipPoints(pose.hand, flip)) });

  const fingers = pose.fingers
    .map((detail) => {
      const d = Array.isArray(detail) ? `M${detail[0]} ${detail[1]} L${detail[2]} ${detail[3]}` : detail;
      return line({ d: bySide(d, d, flip), width: 9 });
    })
    .join('');

  const shade = line({
    d: open(flipPoints(pose.shade, flip)),
    width: 13,
    stroke: COLOR.skinDark,
    opacity: 0.4,
  });

  const shoulderShade = shape({
    d: closed(flipPoints(pose.shoulder, flip)),
    fill: COLOR.skinDark,
    stroke: null,
    opacity: pose.shoulderOpacity,
  });

  return [limb, shade, shoulderShade, hand, fingers].join('');
}

export function armParts(body = {}) {
  return {
    'arm-right': drawPose(POSES[body.armRight ?? 'hang'], false),
    'arm-left': drawPose(POSES[body.armLeft ?? 'hang'], true),
  };
}