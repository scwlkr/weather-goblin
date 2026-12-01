// Body-side parts of the Gub sheet.
//
// Limbs are authored as a spine plus two widths and turned into tapered, outlined
// shapes by the geometry helpers. Traced-by-hand limbs are what make a character
// sheet look provisional; generated ones stay consistent no matter how many
// states get derived from them later.
//
// Proportions follow the shipped artwork so the sheet stays a drop-in
// replacement: tunic roughly 400-636 wide, limbs around 50-60 thick, feet
// landing just above y=990.

import { bySide, smoothPath, symmetricPath, tapered } from '../geometry.mjs';
import { COLOR, STROKE, line, shape } from '../palette.mjs';

const closed = (points) => smoothPath(points);
const open = (points) => smoothPath(points, { closed: false });

function torso() {
  const body = symmetricPath([
    [512, 556],
    [466, 566],
    [432, 592],
    [418, 630],
    [412, 672],
    [418, 714],
    [438, 752],
    [468, 782],
    [512, 792],
  ]);

  const shade = shape({
    d: closed([
      [604, 600],
      [612, 652],
      [606, 708],
      [590, 750],
      [564, 776],
      [538, 790],
      [556, 752],
      [566, 698],
      [566, 638],
      [578, 600],
    ]),
    fill: COLOR.skinDark,
    stroke: null,
    opacity: 0.4,
  });

  return [shape({ d: body }), shade].join('');
}

function tunic() {
  const garment = closed([
    [442, 574],
    [420, 616],
    [406, 674],
    [402, 730],
    [406, 778],
    [398, 816],
    [440, 800],
    [478, 828],
    [516, 802],
    [554, 830],
    [592, 800],
    [636, 818],
    [622, 772],
    [624, 728],
    [618, 670],
    [604, 612],
    [582, 574],
    [546, 558],
    [512, 564],
    [478, 558],
  ]);

  // Shading stays low-contrast on purpose. At full strength these read as stains
  // on the garment rather than as folds.
  const foldShade = shape({
    d: closed([
      [586, 588],
      [600, 640],
      [604, 700],
      [598, 762],
      [584, 812],
      [608, 806],
      [626, 758],
      [632, 692],
      [624, 626],
    ]),
    fill: COLOR.tunicDark,
    stroke: null,
    opacity: 0.26,
  });

  const leftFold = line({
    d: open([
      [452, 640],
      [438, 700],
      [440, 760],
    ]),
    width: 15,
    stroke: COLOR.tunicDark,
    opacity: 0.34,
  });

  const bellyFold = line({
    d: open([
      [492, 690],
      [510, 726],
      [512, 772],
    ]),
    width: 14,
    stroke: COLOR.tunicDark,
    opacity: 0.3,
  });

  const neckline = line({
    d: open([
      [462, 578],
      [488, 592],
      [538, 592],
      [564, 578],
    ]),
    width: 11,
    stroke: COLOR.tunicDark,
    opacity: 0.55,
  });

  const stitches = [
    'M406 806 L414 816',
    'M438 794 L444 806',
    'M470 812 L474 824',
    'M506 794 L510 806',
    'M542 812 L546 824',
    'M580 792 L586 804',
    'M614 802 L620 814',
  ]
    .map((d) => line({ d, width: 8, stroke: COLOR.tunicDark, opacity: 0.75 }))
    .join('');

  return [
    shape({ d: garment, fill: COLOR.tunic }),
    foldShade,
    leftFold,
    bellyFold,
    neckline,
    stitches,
  ].join('');
}

function leg(flip = false) {
  const spine = flip
    ? {
        start: { x: 556, y: 780 },
        c1: { x: 588, y: 826 },
        c2: { x: 604, y: 876 },
        end: { x: 608, y: 922 },
      }
    : {
        start: { x: 466, y: 780 },
        c1: { x: 434, y: 826 },
        c2: { x: 418, y: 876 },
        end: { x: 414, y: 922 },
      };

  const limb = shape({ d: tapered({ ...spine, widthStart: 58, widthEnd: 48 }) });

  const knee = shape({
    d: closed(
      flip
        ? [
            [580, 840],
            [600, 854],
            [602, 874],
            [580, 868],
          ]
        : [
            [446, 840],
            [426, 854],
            [424, 874],
            [446, 868],
          ],
    ),
    fill: COLOR.skinDark,
    stroke: null,
    opacity: 0.26,
  });

  const shade = line({
    d: open(
      flip
        ? [
            [590, 798],
            [602, 844],
            [608, 884],
            [608, 918],
          ]
        : [
            [436, 798],
            [424, 844],
            [416, 884],
            [414, 918],
          ],
    ),
    width: 12,
    stroke: COLOR.skinDark,
    opacity: 0.38,
  });

  return [limb, knee, shade].join('');
}

function foot(flip = false) {
  const points = flip
    ? [
        [604, 906],
        [638, 906],
        [678, 918],
        [700, 940],
        [698, 962],
        [676, 976],
        [640, 978],
        [610, 968],
        [594, 946],
        [592, 920],
      ]
    : [
        [420, 906],
        [386, 906],
        [346, 918],
        [324, 940],
        [326, 962],
        [348, 976],
        [384, 978],
        [414, 968],
        [430, 946],
        [432, 920],
      ];

  const outline = shape({ d: closed(points) });

  const toes = ['M348 956 L342 974', 'M372 954 L368 976', 'M396 948 L400 970']
    .map((d) => line({ d: bySide(d, d, flip), width: 9 }))
    .join('');

  const shade = shape({
    d: closed(
      flip
        ? [
            [688, 948],
            [696, 966],
            [680, 978],
            [650, 980],
            [622, 972],
            [640, 968],
            [666, 964],
          ]
        : [
            [336, 948],
            [328, 966],
            [344, 978],
            [374, 980],
            [402, 972],
            [384, 968],
            [358, 964],
          ],
    ),
    fill: COLOR.skinDark,
    stroke: null,
    opacity: 0.26,
  });

  return [outline, shade, toes].join('');
}

function groundShadow() {
  return `<ellipse cx="512" cy="986" rx="156" ry="22" fill="${COLOR.ink}" opacity="0.16"/>`;
}

export function bodyParts() {
  return {
    'leg-right': leg(true),
    'foot-right': foot(true),
    'leg-left': leg(false),
    'foot-left': foot(false),
    torso: torso(),
    tunic: tunic(),
    'fx-shadow': groundShadow(),
  };
}