// Weather props and effects.
//
// Each is one self-contained layer the state registry inserts into the z-order.
// They are deliberately kept out of the body: Gub is never redrawn per state,
// only dressed differently. That is what keeps the eight states interchangeable.

import { smoothPath, symmetricPath } from '../geometry.mjs';
import { frost, scarf, snowdrift, snowfall } from './props-lower.mjs';
import { COLOR, line, shape } from '../palette.mjs';

const closed = (points) => smoothPath(points);
const open = (points) => smoothPath(points, { closed: false });

function rainStreaks() {
  // Distributed across the whole frame. Clumped at the edges they read as
  // decoration rather than as weather.
  const drops = [
    'M118 96 l-18 54', 'M246 62 l-18 54', 'M372 104 l-18 54',
    'M598 70 l-18 54', 'M742 112 l-18 54', 'M908 84 l-18 54',
    'M172 236 l-18 54', 'M312 196 l-18 54', 'M700 214 l-18 54',
    'M858 262 l-18 54', 'M120 396 l-18 54', 'M286 366 l-18 54',
    'M742 384 l-18 54', 'M906 420 l-18 54', 'M186 548 l-18 54',
    'M318 512 l-18 54', 'M706 546 l-18 54', 'M884 588 l-18 54',
  ];
  return drops.map((d) => line({ d, width: 15, stroke: COLOR.rain })).join('');
}

function umbrella() {
  // Canopy has to clear the head crown (y=200) and the ear tips, or it reads as
  // a beret. Shaft runs down to the raised right hand at 384,466.
  const canopy = smoothPath([
    [214, 214],
    [268, 118],
    [420, 52],
    [592, 58],
    [716, 122],
    [762, 214],
    [672, 188],
    [578, 210],
    [482, 186],
    [388, 210],
    [296, 186],
  ]);
  return [
    shape({ d: canopy, fill: COLOR.skinDark }),
    // Ribs, so it reads as a leaf umbrella rather than a dark dome.
    line({
      d: open([
        [214, 214],
        [350, 168],
        [488, 158],
        [630, 166],
        [762, 214],
      ]),
      width: 12,
    }),
    line({ d: 'M352 168 C400 128 448 108 492 104', width: 10, opacity: 0.5 }),
    line({ d: 'M488 158 C492 126 494 108 492 104', width: 10, opacity: 0.5 }),
    line({ d: 'M630 166 C586 130 540 110 492 104', width: 10, opacity: 0.5 }),
    // Tip, shaft, hooked handle.
    line({ d: 'M492 104 L492 62', width: 14 }),
    line({ d: 'M398 196 C410 300 398 396 386 466', width: 18 }),
    line({ d: 'M386 466 C376 506 342 510 334 476', width: 18 }),
  ].join('');
}

function lightning() {
  const bolt = symmetricPath([
    [560, 76],
    [600, 150],
    [566, 196],
    [612, 214],
    [578, 300],
    [520, 210],
    [556, 178],
    [512, 158],
  ]);
  return shape({ d: bolt, fill: COLOR.sun, stroke: 12 });
}

function bucket() {
  // Big enough to actually cover the head (x 326..698, crown y=200) and to come
  // down past the brow. Perched on top it reads as a thimble.
  const pail = smoothPath([
    [318, 372],
    [344, 130],
    [430, 86],
    [604, 96],
    [700, 138],
    [694, 372],
  ]);
  return [
    shape({ d: pail, fill: COLOR.metal }),
    line({
      d: open([
        [326, 318],
        [420, 344],
        [560, 350],
        [690, 322],
      ]),
      width: 24,
      stroke: COLOR.metalLight,
    }),
    line({
      d: open([
        [370, 176],
        [460, 190],
        [560, 200],
        [660, 200],
      ]),
      width: 16,
      stroke: COLOR.metalLight,
      opacity: 0.75,
    }),
    // Rim lip at the bottom edge of the pail.
    line({ d: 'M320 372 C450 392 590 388 694 370', width: 18 }),
    line({ d: 'M348 196 C276 184 252 276 306 306', width: 15 }),
    line({ d: 'M678 210 C748 198 772 288 716 318', width: 15 }),
  ].join('');
}

function sunDisc() {
  const rays = [
    'M812 67 v-48', 'M812 357 v-48', 'M691 188 h-48', 'M981 188 h-48',
    'M726 102 l-34 -34', 'M932 308 l-34 -34', 'M898 102 l34 -34', 'M692 308 l34 -34',
  ];
  return [
    `<circle cx="812" cy="188" r="82" fill="${COLOR.sun}" opacity="0.92"/>`,
    rays.map((d) => line({ d, width: 18, stroke: COLOR.sun })).join(''),
  ].join('');
}

function sweat() {
  const drop = (x, y, s) =>
    shape({
      d: closed([
        [x, y],
        [x + 16 * s, y + 26 * s],
        [x + 14 * s, y + 44 * s],
        [x, y + 52 * s],
        [x - 14 * s, y + 44 * s],
        [x - 16 * s, y + 26 * s],
      ]),
      fill: COLOR.rain,
      stroke: null,
    });
  return [drop(360, 452, 1.15), drop(676, 436, 0.8), drop(668, 512, 0.62)].join('');
}

function windLines() {
  const streaks = [
    'M60 268 C170 226 244 242 322 266',
    'M46 404 C166 366 250 380 330 404',
    'M70 552 C180 520 256 532 336 556',
    'M690 306 C790 282 866 292 950 320',
    'M706 486 C804 458 878 472 964 502',
    'M676 660 C770 634 840 646 922 674',
  ];
  const gusts = ['M132 210 l46 -16', 'M212 470 l48 -10', 'M796 232 l40 -20', 'M846 592 l46 -11'];
  return [
    streaks.map((d) => line({ d, width: 16, stroke: COLOR.sky })).join(''),
    gusts.map((d) => line({ d, width: 14, stroke: COLOR.skinDark })).join(''),
  ].join('');
}

function leaves() {
  // Clear of the ear span (x 92..932, y 196..372). Anything inside that band
  // looks like it is stuck to Gub's ear.
  const leaf = (x, y, r, tilt) => {
    const points = [
      [x - r, y],
      [x - r * 0.35 + tilt, y - r * 0.6],
      [x + r, y - r * 0.15],
      [x - r * 0.2 + tilt, y + r * 0.6],
    ];
    return [
      shape({ d: closed(points), fill: COLOR.leaf, stroke: 8 }),
      line({ d: `M${x - r * 0.7} ${y + r * 0.05} L${x + r * 0.8} ${y - r * 0.1}`, width: 6, opacity: 0.5 }),
    ].join('');
  };
  return [
    leaf(140, 468, 34, 4),
    leaf(898, 430, 30, -5),
    leaf(884, 616, 36, 3),
    leaf(132, 646, 28, -4),
    leaf(806, 706, 24, 5),
    leaf(212, 862, 26, -3),
  ].join('');
}

function fogBanks() {
  const banks = [
    ['M80 392 C236 351 345 382 467 400 C611 422 744 368 944 396', 56, COLOR.sky, 0.72],
    ['M45 557 C208 513 362 553 487 566 C641 582 779 528 973 558', 68, COLOR.ice, 0.8],
    ['M103 731 C278 692 405 726 535 738 C676 752 807 712 937 731', 54, COLOR.sky, 0.64],
  ];
  return banks
    .map(([d, width, colour, opacity]) =>
      line({ d, width, stroke: colour, opacity }),
    )
    .join('');
}

const PROPS = {
  'prop-umbrella': umbrella,
  'prop-bucket': bucket,
  'prop-scarf': scarf,
  'prop-sun': sunDisc,
  'fx-rain': rainStreaks,
  'fx-lightning': lightning,
  'fx-snowdrift': snowdrift,
  'fx-snowfall': snowfall,
  'fx-sweat': sweat,
  'fx-frost': frost,
  'fx-windlines': windLines,
  'fx-leaves': leaves,
  'fx-fog': fogBanks,
};

/** Markup for a prop id, or an empty string when it is not a prop. */
export function propMarkup(id) {
  const prop = PROPS[id];
  return prop ? prop() : '';
}

export function propIds() {
  return Object.keys(PROPS);
}