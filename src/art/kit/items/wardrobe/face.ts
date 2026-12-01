import { rand } from '../../rand';
import { circle, ellipse, group, inked, only, path, stroke } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { KitContext, WardrobeItem } from '../../types';
import { D, Dye, INK, P, S, band, dye, glint, heart, oval, partyHat, petals, shade, star } from './shared';

export const temples = (y = 350) => stroke(`M336 ${y - 6}L388 ${y}M642 ${y}L694 ${y - 6}`, INK, D);

export const FACES: WardrobeItem[] = [
  {
    id: 'face.sunglasses',
    title: 'Round dark sunglasses. Gub cannot see a thing and is fine with it.',
    kind: 'wardrobe', slot: 'face', anchor: 'head',
    tags: ['face', 'sun'],
    gate: { lights: ['day'], overcast: false },
    weight: 1.5,
    draw: () => [
      stroke('M340 344L392 340M632 340L690 344', INK, D),
      inked('M392 362C392 328 420 316 446 316C474 316 500 330 500 362C500 394 476 410 446 410C416 410 392 394 392 362Z', '#2E3A3A', S),
      inked('M528 362C528 330 554 316 582 316C608 316 636 328 636 362C636 394 612 410 582 410C552 410 528 394 528 362Z', '#2E3A3A', S),
      stroke('M500 350Q514 340 528 350', INK, D),
      path('M414 346C420 332 436 328 448 330C436 336 426 344 420 358Z', '#9FB3B3', { opacity: 0.8 }),
      path('M550 346C556 332 572 328 584 330C572 336 562 344 556 358Z', '#9FB3B3', { opacity: 0.8 }),
    ],
  },
  {
    id: 'face.spectacles',
    title: 'Round reading spectacles. He is not reading anything.',
    kind: 'wardrobe', slot: 'face', anchor: 'head',
    tags: ['face', 'everyday'],
    weight: 1.2,
    draw: (ctx) => {
      const [frame] = dye(ctx, 'spectacles', [['#20231D', ''], ['#7A4E2E', ''], ['#C9A24A', '']]);
      return [
        temples(352),
        path(oval(443, 366, 56, 52), '#DCEEF1', { opacity: 0.22 }), path(oval(587, 366, 56, 52), '#DCEEF1', { opacity: 0.22 }),
        ...band(oval(443, 366, 56, 52), frame, 7), ...band(oval(587, 366, 56, 52), frame, 7),
        stroke('M408 340C416 328 428 322 440 320', '#FFFFFF', 7, { opacity: 0.75 }), stroke('M552 340C560 328 572 322 584 320', '#FFFFFF', 7, { opacity: 0.75 }),
      ];
    },
  },
  {
    id: 'face.monocle',
    title: 'A monocle on a little chain. Gub has opinions about the sky now.',
    kind: 'wardrobe', slot: 'face', anchor: 'head',
    tags: ['face', 'silly'],
    weight: 0.6,
    draw: () => [
      ...band('M632 402C664 450 666 516 628 576', '#C9A24A', 5),
      path(oval(587, 366, 60, 58), '#DCEEF1', { opacity: 0.25 }),
      ...band(oval(587, 366, 60, 58), '#C9A24A', 9),
      stroke('M548 338C556 324 570 316 586 314', '#FFFFFF', 8, { opacity: 0.8 }),
    ],
  },
  {
    id: 'face.skiGoggles',
    title: 'Ski goggles pushed up on his forehead. He has never skied.',
    kind: 'wardrobe', slot: 'face', anchor: 'head',
    tags: ['face', 'cold', 'forehead'],
    gate: { when: (c) => c.snowy || (c.frosty && c.windLevel >= 2) },
    weight: 3,
    draw: (ctx) => {
      const [strap] = dye(ctx, 'goggles', [['#3F6F8C', ''], ['#B8473A', ''], ['#D9A23F', '']]);
      return [
        ...band('M330 270C380 236 446 226 515 226C584 226 650 236 700 270', strap, 22),
        inked('M396 238C396 204 424 192 456 192H574C606 192 634 204 634 238C634 270 608 282 578 282C556 282 540 268 515 268C490 268 474 282 452 282C422 282 396 270 396 238Z', '#3A3B3F', S),
        path('M414 236C414 216 432 208 456 208H574C598 208 616 216 616 236C616 256 600 266 578 266C558 266 542 254 515 254C488 254 472 266 452 266C430 266 414 256 414 236Z', '#E59A3C'),
        path('M470 208H512L460 264C440 266 426 260 420 250Z', '#F6D58A', { opacity: 0.8 }),
        shade('M574 208C598 208 616 216 616 236C616 256 600 266 578 266C570 266 562 264 556 260C584 246 590 224 574 208Z', '#9E4F2A', 0.5),
      ];
    },
  },
  {
    id: 'face.heartGlasses',
    title: 'Heart-shaped glasses. Everything is lovely, especially the weather.',
    kind: 'wardrobe', slot: 'face', anchor: 'head',
    tags: ['face', 'holiday'],
    gate: { holidays: ['valentine'] },
    weight: 6,
    draw: () => [
      temples(350),
      path(heart(443, 372, 42), '#F08A9C', { fillOpacity: 0.4 }), path(heart(587, 372, 42), '#F08A9C', { fillOpacity: 0.4 }),
      inked(heart(443, 372, 66) + heart(443, 372, 42), '#D9465A', D, { fillRule: 'evenodd' }),
      inked(heart(587, 372, 66) + heart(587, 372, 42), '#D9465A', D, { fillRule: 'evenodd' }),
      glint('M396 338C402 326 414 322 424 326C414 330 406 336 402 346Z'), glint('M540 338C546 326 558 322 568 326C558 330 550 336 546 346Z'),
    ],
  },
  {
    id: 'face.starGlasses',
    title: 'Star-shaped party glasses. Happy new year, apparently.',
    kind: 'wardrobe', slot: 'face', anchor: 'head',
    tags: ['face', 'holiday'],
    gate: { holidays: ['newYear'] },
    weight: 6,
    draw: () => [
      temples(356),
      path(star(443, 372, 42, 24), '#7A5AA8', { fillOpacity: 0.25 }), path(star(587, 372, 42, 24), '#7A5AA8', { fillOpacity: 0.25 }),
      inked(star(443, 372, 80, 46) + star(443, 372, 42, 24), '#E2B44A', D, { fillRule: 'evenodd' }),
      inked(star(587, 372, 80, 46) + star(587, 372, 42, 24), '#E2B44A', D, { fillRule: 'evenodd' }),
      path(star(380, 320, 10, 3, 4), '#FFFFFF'), path(star(650, 324, 8, 3, 4), '#FFFFFF'),
    ],
  },
  {
    id: 'face.clownNose',
    title: 'A red clown nose, much too small for that nose. He wears it anyway.',
    kind: 'wardrobe', slot: 'face', anchor: 'head',
    tags: ['face', 'gag', 'overNose'],
    weight: 0.25,
    draw: () => [
      stroke('M470 470C420 462 380 452 340 440M562 470C610 462 650 452 690 440', INK, 5),
      circle(516, 472, 50, '#D9464A', { stroke: INK, strokeWidth: S }),
      shade('M546 444C564 462 566 490 548 508C536 516 520 520 506 516C534 500 548 474 546 444Z', '#8E2A2E', 0.55),
      glint('M490 456C494 444 506 438 516 440C506 446 498 452 496 464Z', 0.8),
    ],
  },
  {
    id: 'face.threeD',
    title: 'Cardboard 3D glasses. The weather is now slightly closer.',
    kind: 'wardrobe', slot: 'face', anchor: 'head',
    tags: ['face', 'gag'],
    weight: 0.2,
    draw: () => [
      temples(352),
      path(oval(443, 368, 50, 34), '#4FB3C8', { fillOpacity: 0.5 }), path(oval(587, 368, 50, 34), '#D9464A', { fillOpacity: 0.5 }),
      inked('M368 326H662C674 326 680 334 678 346L670 396C668 408 658 414 646 414H384C372 414 362 408 360 396L352 346C350 334 356 326 368 326Z' + oval(443, 368, 50, 34) + oval(587, 368, 50, 34), '#F1EFE3', S, { fillRule: 'evenodd' }),
      shade('M622 330H662C672 330 676 338 674 346L666 396C664 404 658 410 648 410H630C644 400 646 380 640 360C636 346 630 336 622 330Z', '#C2B494', 0.6),
    ],
  },
];

// ---------------------------------------------------------------- neck
