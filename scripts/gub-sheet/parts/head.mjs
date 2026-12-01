// The skull, ears, nose, warts and hair.
//
// Every shape is authored as a landmark point list and smoothed, which keeps the
// skull correct and makes the character's symmetry a property of the data rather
// than of my arithmetic. Paired parts take a `flip` flag that mirrors their point
// lists about the sheet axis, so one side cannot drift from the other.
//
// Brows, eyes and mouth live in their own modules: each state needs its own
// expression, and folding that in here is what pushed this file over a readable
// size.

import { mirrorPoints, smoothPath, symmetricPath } from '../geometry.mjs';
import { brow, eye } from './eyes.mjs';
import { COLOR, STROKE, blob, line, shape } from '../palette.mjs';

const closed = (points) => smoothPath(points);
const open = (points) => smoothPath(points, { closed: false });
const side = (points, flip) => (flip ? mirrorPoints(points) : points);

function skull() {
  // A broad, slightly flattened crown with the widest point held across a long
  // band at the cheekbones. Letting the crown taper while the jaw also tapers
  // gives a peanut silhouette; keeping the widest band tall makes it read as a
  // skull rather than a light bulb.
  const outline = symmetricPath([
    [512, 200],
    [464, 202],
    [414, 218],
    [368, 252],
    [340, 306],
    [328, 376],
    [326, 438],
    [338, 494],
    [364, 542],
    [408, 588],
    [458, 614],
    [512, 620],
  ]);

  // Brow ridge shadow, kept above the eyes and light. Run any heavier and it
  // merges with the brows into one dark mask across the face.
  const browShadow = shape({
    d: closed([
      [352, 360],
      [366, 302],
      [424, 258],
      [512, 254],
      [600, 258],
      [660, 300],
      [676, 362],
      [636, 338],
      [576, 326],
      [512, 324],
      [450, 326],
      [390, 340],
    ]),
    fill: COLOR.skinDark,
    stroke: null,
    opacity: 0.24,
  });

  const cheekShade = shape({
    d: closed([
      [672, 442],
      [664, 502],
      [634, 552],
      [588, 592],
      [558, 612],
      [538, 618],
      [562, 582],
      [580, 532],
      [590, 478],
      [636, 458],
    ]),
    fill: COLOR.skinDark,
    stroke: null,
    opacity: 0.22,
  });

  const foreheadLight = shape({
    d: closed([
      [386, 340],
      [396, 288],
      [428, 254],
      [470, 240],
      [444, 274],
      [432, 314],
      [438, 350],
      [412, 352],
    ]),
    fill: COLOR.skinLight,
    stroke: null,
    opacity: 0.22,
  });

  const jawLine = line({
    d: open([
      [458, 588],
      [490, 604],
      [538, 604],
      [570, 586],
    ]),
    width: 9,
    opacity: 0.4,
  });

  return [shape({ d: outline }), browShadow, cheekShade, foreheadLight, jawLine].join('');
}

function ear(flip = false) {
  const outline = closed(
    side(
      [
        [354, 330],
        [304, 254],
        [238, 212],
        [164, 196],
        [110, 200],
        [92, 226],
        [100, 258],
        [136, 288],
        [178, 300],
        [222, 292],
        [268, 300],
        [312, 328],
        [346, 372],
      ],
      flip,
    ),
  );

  const fold = shape({
    d: closed(
      side(
        [
          [336, 342],
          [292, 288],
          [230, 250],
          [166, 234],
          [126, 240],
          [116, 262],
          [134, 282],
          [172, 290],
          [214, 282],
          [260, 292],
          [310, 324],
        ],
        flip,
      ),
    ),
    fill: COLOR.skinDark,
    stroke: null,
    opacity: 0.45,
  });

  return [
    shape({ d: outline }),
    fold,
    line({
      d: open(side([[334, 344], [288, 292], [224, 256], [160, 240]], flip)),
      width: 9,
    }),
    line({
      d: open(side([[342, 320], [292, 248], [218, 216], [152, 200]], flip)),
      width: 10,
      stroke: COLOR.skinLight,
      opacity: 0.4,
    }),
  ].join('');
}

function nose() {
  // Narrow at the bridge and only widening below the eye line. A snout that is
  // already broad where the eyes sit swallows them; this keeps the eyes clear
  // and still reads as a big nose because it flares at the nostrils.
  const bulb = symmetricPath([
    [512, 338],
    [480, 346],
    [460, 366],
    [452, 396],
    [450, 428],
    [456, 462],
    [472, 492],
    [496, 510],
    [512, 514],
  ]);

  const shade = shape({
    d: closed([
      [518, 346],
      [552, 358],
      [572, 388],
      [580, 422],
      [574, 456],
      [556, 486],
      [530, 508],
      [524, 500],
      [540, 470],
      [546, 426],
      [540, 384],
      [518, 356],
    ]),
    fill: COLOR.skinDark,
    stroke: null,
    opacity: 0.3,
  });

  const glint = shape({
    d: closed([
      [482, 372],
      [502, 362],
      [512, 378],
      [502, 398],
      [482, 402],
      [472, 388],
    ]),
    fill: '#F2F0E6',
    stroke: null,
    opacity: 0.26,
  });

  return [
    shape({ d: bulb, fill: COLOR.skinLight }),
    shade,
    glint,
    // Short outward-leaning creases. Curved ones join up into a moustache.
    line({ d: 'M470 500 L484 490', width: 8 }),
    line({ d: 'M554 500 L540 490', width: 8 }),
  ].join('');
}

function freckles() {
  // Few and small. A dense cluster on one cheek reads as a rash, not as warts.
  const spots = [
    [390, 440, 8],
    [410, 474, 6],
    [424, 502, 4],
    [494, 428, 4],
  ];
  const draw = ([x, y, r]) => blob(x, y, r, COLOR.skinDark, 0.8);
  const mirrored = mirrorPoints(spots).map(([x, y], index) => draw([x, y, spots[index][2]]));
  return [...spots.map(draw), ...mirrored].join('');
}

function hair() {
  // A few strands leaning the same way reads as unkempt; strands radiating in
  // every direction read as a crown of spikes.
  const locks = [
    [[428, 226], [416, 206], [408, 190]],
    [[466, 214], [460, 194], [456, 178]],
    [[506, 208], [504, 184], [500, 166]],
    [[548, 214], [554, 192], [560, 174]],
    [[588, 228], [600, 208], [610, 194]],
    [[452, 218], [442, 200], [436, 186]],
  ];
  return locks.map((lock) => line({ d: open(lock), width: STROKE.hair })).join('');
}

export function headParts() {
  return {
    'ear-right': ear(false),
    'ear-left': ear(true),
    head: skull(),
    'brow-right': brow(false),
    'brow-left': brow(true),
    'eye-right': eye(false),
    'eye-left': eye(true),
    nose: nose(),
    freckles: freckles(),
    hair: hair(),
  };
}