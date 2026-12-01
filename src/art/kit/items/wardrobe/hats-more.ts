import { rand } from '../../rand';
import { circle, ellipse, group, inked, only, path, stroke } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { KitContext, WardrobeItem } from '../../types';
import { D, Dye, INK, P, S, band, dye, glint, heart, oval, partyHat, petals, shade, star } from './shared';

/** Hats, continued: novelty, gag and holiday hats. */
export const HATS_MORE: WardrobeItem[] = [
  {
    id: 'hat.leaf',
    title: 'A single big leaf, laid on his head like a hat. It is a hat now.',
    kind: 'wardrobe', slot: 'hat', anchor: 'head',
    tags: ['hat', 'autumn'],
    gate: { seasons: ['autumn'] },
    weight: 2.5,
    draw: (ctx) => {
      const [fill, dark] = dye(ctx, 'leaf', [['#C47A35', '#8E4A2C'], ['#B04F2E', '#7E3420'], ['#E2A94A', '#B07A2E']]);
      return [
        inked('M366 246C380 168 470 118 600 128C632 130 654 138 668 150C650 216 568 260 470 262C424 262 390 256 366 246Z', fill, S),
        shade('M668 150C650 216 568 260 470 262C560 236 626 196 668 150Z', dark, 0.6),
        stroke('M380 242C470 230 580 190 664 152', dark, 10),
        ...[[440, 228, 420, 176], [500, 216, 486, 156], [560, 196, 556, 140], [470, 224, 500, 252], [540, 206, 572, 240]].map(([x1, y1, x2, y2]) => stroke(`M${x1} ${y1}Q${(x1 + x2) / 2 + 6} ${(y1 + y2) / 2} ${x2} ${y2}`, dark, 7)),
        ...band('M664 152C680 134 690 116 704 104', '#6B5038', 8),
      ];
    },
  },
  {
    id: 'hat.topHat',
    title: 'A tall top hat with the price tag still on. Very distinguished.',
    kind: 'wardrobe', slot: 'hat', anchor: 'head',
    tags: ['hat', 'silly', 'tall'],
    gate: { wet: false },
    weight: 0.6,
    draw: (ctx) => {
      const [fill, dark] = dye(ctx, 'topHat', [['#3A3B3F', '#232427'], ['#5B3F5E', '#3E2A40'], ['#5E4636', '#3F2E23']]);
      return [
        inked('M366 264C366 244 430 236 515 236C600 236 664 244 664 264C664 284 600 290 515 290C430 290 366 284 366 264Z', fill, S),
        inked('M432 254L424 54C470 44 560 44 610 56L598 254C560 264 470 264 432 254Z', fill, S),
        shade('M572 52C590 54 602 56 610 58L598 254C588 256 576 258 562 260Z', dark, 0.7),
        path('M440 78C450 70 470 66 488 66L482 230C470 230 458 228 446 226Z', '#FFFFFF', { opacity: 0.12 }),
        inked('M430 206C480 216 552 216 600 206L598 248C552 258 480 258 432 248Z', '#9A4F32', D),
        stroke('M598 222C626 228 640 244 646 262', INK, 6),
        inked('M630 258L668 262L664 304L626 300Z', '#F1EFE3', 10),
        circle(642, 268, 5, INK),
      ];
    },
  },
  {
    id: 'hat.witch',
    title: 'A crooked witch hat. Gub cannot do magic but he can stand there.',
    kind: 'wardrobe', slot: 'hat', anchor: 'head',
    tags: ['hat', 'holiday', 'tall'],
    gate: { holidays: ['halloween'], wet: false },
    weight: 7,
    draw: () => [
      inked('M296 266C296 238 402 226 515 226C628 226 734 238 734 266C734 286 628 292 515 292C402 292 296 286 296 266Z', '#3B3346', S),
      inked('M410 256C430 184 452 124 470 76C480 48 472 24 438 8C482 8 516 30 526 66C546 128 592 196 622 256Z', '#3B3346', S),
      shade('M526 66C546 128 592 196 620 254L566 256C556 196 540 128 526 66Z', '#241F2C', 0.7),
      inked('M418 228C476 240 562 240 616 228L622 256C562 268 476 268 410 256Z', '#7A5AA8', D),
      inked('M494 230H534V262H494Z', '#E2B44A', 10),
      inked('M296 266C300 284 402 294 515 294C628 294 730 284 734 266C700 276 620 280 515 280C410 280 330 276 296 266Z', '#3B3346', S),
      shade('M610 236C680 240 730 250 734 266C730 278 690 286 610 290Z', '#241F2C', 0.6),
    ],
  },
  {
    id: 'hat.stockingCap',
    title: 'A long stocking cap with a bell on the end. Jingles when he nods.',
    kind: 'wardrobe', slot: 'hat', anchor: 'head',
    tags: ['hat', 'holiday', 'cold'],
    gate: { holidays: ['winterLights'] },
    weight: 7,
    draw: (ctx) => {
      const [fill, dark] = dye(ctx, 'stocking', [['#B8473A', '#8A2F28'], ['#4E7A4A', '#355A34']]);
      return [
        inked('M366 258C372 168 440 108 540 102C624 98 698 140 744 214C760 240 770 270 766 304C748 300 732 288 722 268C702 230 676 212 652 216C660 228 664 242 662 258Z', fill, S),
        shade('M640 112C690 132 726 168 744 214C756 240 764 268 764 296C750 290 736 278 726 262C708 218 680 196 652 196C656 170 650 136 640 112Z', dark, 0.6),
        path('M420 214C420 166 458 132 510 122C470 150 448 180 444 220Z', '#FFFFFF', { opacity: 0.18 }),
        circle(768, 324, 26, '#E2B44A', { stroke: INK, strokeWidth: D }),
        stroke('M754 330H782', INK, 7),
        path('M752 316C754 308 762 302 770 302C764 308 760 312 758 320Z', '#FFFFFF', { opacity: 0.7 }),
        inked('M342 292C336 266 350 244 376 240C390 224 418 222 432 234C448 218 478 220 490 232C504 216 532 216 546 232C558 218 590 220 602 234C616 222 642 224 654 240C680 244 694 266 688 292C640 300 580 292 515 292C450 292 390 300 342 292Z', '#F1EFE3', S),
        shade('M612 244C640 236 664 246 674 266C680 278 680 288 678 292C650 294 626 292 602 292C618 278 620 258 612 244Z', '#C8D5D5', 0.8),
      ];
    },
  },
  {
    id: 'hat.stickCrown',
    title: 'A crown of sticks tied with string. King of this hill, by default.',
    kind: 'wardrobe', slot: 'hat', anchor: 'head',
    tags: ['hat', 'silly'],
    weight: 0.6,
    draw: () => {
      // Each stick: base, kink, tip, and an optional little fork off the kink.
      const sticks: [number, number, number, number, number, number, number?, number?][] = [
        [384, 262, 362, 196, 330, 150, 296, 168],
        [438, 244, 430, 168, 446, 112],
        [496, 236, 486, 160, 470, 78, 506, 100],
        [552, 236, 560, 172, 548, 104],
        [604, 244, 626, 176, 640, 120, 676, 132],
        [652, 262, 680, 214, 708, 186],
      ];
      return [
        ...sticks.flatMap(([x0, y0, x1, y1, x2, y2, fx, fy], i) => [
          ...(fx === undefined || fy === undefined ? [] : band(`M${x1} ${y1}L${fx} ${fy}`, '#8A6B4C', 7)),
          ...band(`M${x0} ${y0 + 24}L${x1} ${y1}L${x2} ${y2}`, i % 2 ? '#8A6B4C' : '#9C7248', 13),
        ]),
        ...band('M362 280C398 252 456 240 515 240C574 240 632 252 668 280', '#C9B98A', 15),
        ...band('M498 244L486 274M532 244L544 274', '#C9B98A', 6),
      ];
    },
  },
  {
    id: 'hat.mushroom',
    title: 'A big red mushroom cap worn as a hat. Do not eat the hat.',
    kind: 'wardrobe', slot: 'hat', anchor: 'head',
    tags: ['hat', 'autumn', 'silly'],
    gate: { when: (c) => c.season === 'autumn' || c.condition === 'fog' || c.wet },
    weight: 0.8,
    draw: () => [
      inked('M340 274C352 282 430 290 515 290C600 290 678 282 690 274C690 288 610 300 515 300C420 300 340 288 340 274Z', '#EFE2C4', D),
      inked('M326 270C314 166 418 100 515 100C612 100 716 166 704 270C650 286 580 290 515 290C450 290 380 286 326 270Z', '#C2553C', S),
      shade('M600 112C668 138 708 196 702 266C674 274 644 280 612 284C640 220 634 158 600 112Z', '#8E3A28', 0.55),
      path('M384 200C392 156 430 126 474 116C440 140 418 170 410 206Z', '#E58E6A', { opacity: 0.7 }),
      ellipse(450, 170, 26, 18, '#F4F0E0'), ellipse(540, 136, 20, 14, '#F4F0E0'), ellipse(604, 196, 24, 16, '#F4F0E0'),
      ellipse(390, 238, 16, 11, '#F4F0E0'), ellipse(500, 228, 18, 12, '#F4F0E0'), ellipse(662, 244, 14, 10, '#F4F0E0'),
    ],
  },
  {
    id: 'hat.snail',
    title: 'A snail is sitting on his head. Gub has not noticed. Nobody tell him.',
    kind: 'wardrobe', slot: 'hat', anchor: 'head',
    tags: ['hat', 'gag'],
    gate: { overcast: true, minF: 40 },
    weight: 0.35,
    draw: () => [
      stroke('M372 236C410 210 444 200 470 198', '#DCE6E0', 10, { opacity: 0.7 }),
      inked('M452 206C470 192 540 186 604 188C628 172 640 150 636 128C652 128 664 150 660 176C656 200 640 212 616 214C560 218 490 220 452 206Z', '#B9A48A', D),
      ...band('M624 150L612 102', '#B9A48A', 6), ...band('M640 148L650 104', '#B9A48A', 6),
      circle(612, 98, 9, INK), circle(651, 100, 9, INK),
      inked('M470 200C460 142 494 104 540 104C584 104 610 136 606 176C604 196 590 208 570 210C530 214 490 212 470 200Z', '#C9A26B', D),
      stroke('M540 186C512 186 500 164 510 146C522 128 552 132 558 152C562 168 548 176 536 168', '#8C6A3E', 9),
      shade('M584 116C604 134 610 160 604 184C600 198 592 206 576 208C590 180 592 144 584 116Z', '#8C6A3E', 0.5),
    ],
  },
  {
    id: 'hat.birdNest',
    title: 'A bird has nested on him. He is very still about it. Very still.',
    kind: 'wardrobe', slot: 'hat', anchor: 'head',
    tags: ['hat', 'gag', 'spring'],
    gate: { seasons: ['spring'], wet: false },
    weight: 0.45,
    draw: () => [
      inked('M586 136C610 116 630 96 654 92C656 112 640 136 612 156Z', '#3F5F7F', D),
      inked('M446 160C446 106 486 72 532 72C584 72 616 108 612 156C610 176 600 186 580 186H476C458 186 446 176 446 160Z', '#6F93B0', D),
      path('M470 150C484 126 512 118 540 124C538 150 516 170 478 174Z', '#F2E2A8'),
      shade('M560 80C596 92 616 122 610 156C606 172 598 180 586 184C598 150 588 108 560 80Z', '#3F5F7F', 0.5),
      inked('M454 112L408 124L452 138Z', '#E59A3C', 10),
      circle(486, 112, 15, '#F1EFE3', { stroke: INK, strokeWidth: 7 }), circle(482, 114, 7, INK),
      stroke('M466 92C476 86 490 86 500 92', INK, 7),
      inked('M384 232C376 184 426 162 515 162C604 162 654 184 646 232C606 250 424 250 384 232Z', '#8A6B4C', S),
      shade('M594 168C634 176 652 198 646 228C624 236 600 240 576 242C596 220 602 192 594 168Z', '#6B5038', 0.6),
      ...['M398 206L360 184', 'M424 180L398 146', 'M616 182L654 156', 'M630 212L674 206', 'M436 228Q500 210 570 228', 'M404 210Q470 194 534 208', 'M540 196Q590 188 628 204'].map((d) => stroke(d, '#6B5038', 8)),
    ],
  },
  {
    id: 'hat.heartAntennae',
    title: 'A headband with two heart antennae on springs. Boing.',
    kind: 'wardrobe', slot: 'hat', anchor: 'head',
    tags: ['hat', 'holiday'],
    gate: { holidays: ['valentine'], wet: false },
    weight: 7,
    draw: () => [
      ...band('M450 214C446 192 456 184 444 170C432 156 446 148 436 132C428 118 438 110 430 96', '#B9BDB5', 6),
      ...band('M580 214C584 192 574 184 586 170C598 156 584 148 594 132C602 118 592 110 600 96', '#B9BDB5', 6),
      inked(heart(426, 76, 40), '#D9465A', D), inked(heart(604, 76, 40), '#D9465A', D),
      glint('M404 62C408 52 418 48 426 52C418 56 412 60 410 68Z'), glint('M582 62C586 52 596 48 604 52C596 56 590 60 588 68Z'),
      ...band('M352 286C368 230 434 206 515 206C596 206 662 230 678 286', '#C24A5A', 14),
    ],
  },
  {
    id: 'hat.trafficCone',
    title: 'A traffic cone, worn as a hat. Gub is a road works now.',
    kind: 'wardrobe', slot: 'hat', anchor: 'head',
    tags: ['hat', 'gag', 'tall'],
    gate: { wet: false },
    weight: 0.15,
    draw: () => [
      inked('M386 284L404 250H626L644 284Z', '#E07B39', S),
      inked('M424 254L494 40C500 26 530 26 536 40L606 254Z', '#E07B39', S),
      shade('M524 34C530 30 534 34 536 40L606 254H566Z', '#B05A26', 0.6),
      path('M466 128H564L578 172H452Z', '#F4F0E0'),
      path('M444 192H586L598 228H432Z', '#F4F0E0'),
      shade('M548 128H564L578 172H562ZM570 192H586L598 228H580Z', '#C8D5D5', 0.7),
    ],
  },
  {
    id: 'hat.newYearTiara',
    title: 'A New Year tiara of springy stars. He is the countdown.',
    kind: 'wardrobe', slot: 'hat', anchor: 'head',
    tags: ['hat', 'holiday'],
    gate: { holidays: ['newYear'], wet: false },
    weight: 3,
    draw: () => [
      ...band('M456 212C452 180 432 150 414 120', '#B9BDB5', 6), ...band('M515 204V112', '#B9BDB5', 6), ...band('M574 212C578 180 598 150 616 120', '#B9BDB5', 6),
      inked(star(412, 104, 40, 18), '#E2B44A', D), inked(star(515, 86, 48, 21), '#E2B44A', D), inked(star(618, 104, 40, 18), '#E2B44A', D),
      ...[[436, 66], [550, 40], [646, 74], [376, 140]].map(([x, y]) => path(star(x, y, 12, 4, 4), '#F4F0E0')),
      ...band('M352 286C368 230 434 206 515 206C596 206 662 230 678 286', '#2E2A33', 14),
    ],
  },
];


// ---------------------------------------------------------------- face
