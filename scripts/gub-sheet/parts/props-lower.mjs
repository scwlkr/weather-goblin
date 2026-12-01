// Weather props that sit low on the figure or wrap around it: the snowdrift,
// snowfall, scarf and frost.
//
// Split from parts/props.mjs purely for file size; the two files are the same
// kind of thing and are looked up together from props.mjs.

import { smoothPath } from '../geometry.mjs';
import { COLOR, line, shape } from '../palette.mjs';

const closed = (points) => smoothPath(points);
const open = (points) => smoothPath(points, { closed: false });

export function snowdrift() {
  // A mound that peaks in the middle, not a flat slab. The lower body is omitted
  // for the snow state, so the drift has to cover where the legs and tunic were.
  const drift = closed([
    [54, 848],
    [104, 760],
    [196, 716],
    [286, 730],
    [352, 690],
    [446, 706],
    [516, 664],
    [596, 690],
    [668, 656],
    [762, 690],
    [846, 672],
    [922, 716],
    [968, 790],
    [932, 878],
    [700, 916],
    [400, 920],
    [150, 894],
  ]);
  return [
    shape({ d: drift, fill: COLOR.snow }),
    // Crest highlight so the top of the mound catches light.
    line({
      d: open([
        [140, 780],
        [286, 762],
        [430, 744],
        [596, 720],
        [740, 706],
        [880, 726],
      ]),
      width: 14,
      stroke: COLOR.sky,
      opacity: 0.5,
    }),
    line({
      d: open([
        [240, 852],
        [430, 862],
        [640, 856],
        [820, 838],
      ]),
      width: 12,
      stroke: COLOR.sky,
      opacity: 0.35,
    }),
  ].join('');
}

export function snowfall() {
  const flakes = [
    [206, 612, 26],
    [300, 520, 15],
    [788, 566, 18],
    [846, 686, 23],
    [128, 470, 14],
    [700, 452, 13],
    [910, 384, 16],
  ];
  return flakes
    .map(
      ([x, y, r]) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="${COLOR.snow}" stroke="${COLOR.sky}" stroke-width="7"/>`
    )
    .join('');
}

export function scarf() {
  const wrap = closed([
    [420, 596],
    [466, 622],
    [560, 624],
    [606, 600],
    [616, 654],
    [556, 684],
    [466, 680],
    [410, 652],
  ]);
  const tail = closed([
    [576, 664],
    [652, 686],
    [664, 812],
    [612, 840],
    [596, 736],
  ]);
  return [
    shape({ d: wrap, fill: COLOR.sky }),
    shape({ d: tail, fill: COLOR.sky }),
    line({
      d: open([
        [432, 626],
        [478, 650],
        [556, 650],
        [604, 626],
      ]),
      width: 13,
      stroke: COLOR.ice,
      opacity: 0.75,
    }),
  ].join('');
}

export function frost() {
  const puffs = ['M286 448 l-30 0', 'M300 540 l-40 0', 'M740 466 l30 0', 'M724 558 l42 0'];
  return [
    puffs.map((d) => line({ d, width: 17, stroke: COLOR.ice })).join(''),
    // Breath puff, which is what actually sells extreme cold.
    shape({
      d: closed([
        [700, 664],
        [742, 648],
        [782, 664],
        [782, 700],
        [742, 716],
        [700, 700],
      ]),
      fill: COLOR.ice,
      stroke: null,
      opacity: 0.72,
    }),
  ].join('');
}