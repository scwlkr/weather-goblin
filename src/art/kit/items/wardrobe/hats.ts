import { rand } from '../../rand';
import { circle, ellipse, group, inked, only, path, stroke } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { KitContext, WardrobeItem } from '../../types';
import { D, Dye, INK, P, S, band, dye, glint, heart, oval, partyHat, petals, shade, star } from './shared';

export const HATS: WardrobeItem[] = [
  {
    id: 'hat.beanie',
    title: 'A knitted beanie with a pom-pom, pulled down to the brows.',
    kind: 'wardrobe', slot: 'hat', anchor: 'head',
    tags: ['hat', 'cold'],
    gate: { maxF: 47 },
    weight: 3,
    draw: (ctx) => {
      const [fill, dark] = dye(ctx, 'beanie', [['#B8473A', '#8A2F28'], ['#3F6F8C', '#2C5068'], ['#D9A23F', '#A9762A'], ['#6E8B4A', '#4E6A33']]);
      return [
        circle(515, 110, 38, '#F3E7C6', { stroke: INK, strokeWidth: S }),
        inked('M350 278C338 166 428 132 515 132C602 132 692 166 680 278Z', fill, S),
        shade('M566 146C636 160 676 204 676 272L612 272C616 220 600 178 566 146Z', dark, 0.6),
        ...[410, 462, 515, 568, 620].map((x) => stroke(`M${x} 164Q${x - 6} 214 ${x} 262`, dark, 8, { opacity: 0.7 })),
        inked('M332 268C332 250 350 240 372 240H658C680 240 698 250 698 268V284C698 302 680 308 658 308H372C350 308 332 302 332 284Z', fill, S),
        shade('M576 248H656C674 248 688 256 688 270V284C688 296 674 300 656 300H576Z', dark),
      ];
    },
  },
  {
    id: 'hat.straw',
    title: 'A floppy straw sunhat with a rust band. Gub is on holiday.',
    kind: 'wardrobe', slot: 'hat', anchor: 'head',
    tags: ['hat', 'sun'],
    gate: { minF: 67, lights: ['day'], overcast: false },
    weight: 3,
    draw: () => [
      inked('M250 262C250 222 360 214 515 214C670 214 780 222 780 262C780 300 660 300 515 296C370 300 250 300 250 262Z', '#E2C27A', S),
      shade('M600 222C700 228 770 240 772 262C770 286 690 292 600 290Z', '#B89452', 0.5),
      inked('M402 238C398 168 450 138 515 138C580 138 632 168 628 238Z', '#E8CD8A', S),
      shade('M560 146C606 158 628 190 626 236L576 236C580 200 574 170 560 146Z', '#B89452', 0.45),
      inked('M400 222C470 230 560 230 630 222L628 246C560 254 470 254 402 246Z', '#9A4F32', D),
      stroke('M300 262Q515 280 730 262', '#B89452', 6, { opacity: 0.6 }),
    ],
  },
  {
    id: 'hat.souwester',
    title: "A yellow sou'wester. He is ready for the open sea. He is on a hill.",
    kind: 'wardrobe', slot: 'hat', anchor: 'head',
    tags: ['hat', 'rain'],
    gate: { wet: true },
    weight: 4,
    draw: () => [
      inked('M404 252C394 186 444 140 515 140C586 140 636 186 626 252Z', '#E3B23C', S),
      shade('M566 150C612 168 632 206 624 250L580 250C584 212 578 176 566 150Z', '#B5862A', 0.6),
      path('M436 222C438 186 462 162 494 154C474 174 462 198 460 224Z', '#F6DC8A', { opacity: 0.8 }),
      stroke('M515 146C504 180 502 214 506 250', '#B5862A', 8, { opacity: 0.7 }),
      inked('M286 330C304 278 392 244 515 244C638 244 726 278 744 330C712 318 650 294 515 288C380 294 318 318 286 330Z', '#E3B23C', S),
      shade('M600 250C680 260 728 288 740 322C704 308 660 296 600 292Z', '#B5862A', 0.6),
      stroke('M318 312C380 284 450 272 515 272C580 272 650 284 712 312', '#B5862A', 6, { opacity: 0.6 }),
    ],
  },
  {
    id: 'hat.trapper',
    title: 'A fur trapper hat with the flaps down. Every flap. Down.',
    kind: 'wardrobe', slot: 'hat', anchor: 'head',
    tags: ['hat', 'cold'],
    gate: { maxF: 27 },
    weight: 4,
    draw: (ctx) => {
      const [fill, dark] = dye(ctx, 'trapper', [['#8A5A3B', '#5F3C27'], ['#5E6B7A', '#3F4A57'], ['#7A6A4A', '#55492F']]);
      const fur = '#EADFC6', furShade = '#C7B794';
      return [
        inked('M372 262C360 168 430 124 515 124C600 124 670 168 658 262Z', fill, S),
        shade('M574 136C632 156 664 200 656 258L604 258C610 210 600 168 574 136Z', dark, 0.6),
        inked('M304 262C296 330 302 404 326 444C342 458 366 450 370 424L374 270Z', fill, S),
        inked('M726 262C734 330 728 404 704 444C688 458 664 450 660 424L656 270Z', fill, S),
        shade('M720 280C724 340 718 398 702 432C694 444 680 444 672 432L670 286Z', dark, 0.55),
        path('M314 410C320 430 330 442 342 442C356 442 364 432 368 416L368 398C352 406 332 406 314 398Z', fur),
        path('M716 410C710 430 700 442 688 442C674 442 666 432 662 416L662 398C678 406 698 406 716 398Z', fur),
        ...band('M340 450Q334 480 348 506', '#C7B794', 7),
        ...band('M690 450Q696 480 682 506', '#C7B794', 7),
        inked('M342 292C336 262 352 236 380 232C392 214 420 212 434 226C448 206 478 208 490 222C504 204 532 204 546 222C558 206 590 208 602 226C614 212 642 214 652 232C680 236 696 262 688 292C640 300 580 290 515 290C450 290 390 300 342 292Z', fur, S),
        shade('M612 238C640 230 664 240 674 262C680 276 678 286 676 292C650 294 626 292 602 290C618 276 620 254 612 238Z', furShade, 0.7),
        ...[392, 448, 506, 562].map((x) => stroke(`M${x} 250Q${x + 10} 262 ${x + 6} 278`, furShade, 7)),
      ];
    },
  },
  {
    id: 'hat.bucket',
    title: 'A canvas bucket hat. Not to be confused with the storm bucket.',
    kind: 'wardrobe', slot: 'hat', anchor: 'head',
    tags: ['hat', 'everyday'],
    weight: 2,
    draw: (ctx) => {
      const [fill, dark] = dye(ctx, 'bucket', [['#C9B98A', '#9E8F62'], ['#6E8FA8', '#4F6E86'], ['#C46B57', '#954C3C'], ['#E8DCC0', '#C2B494']]);
      return [
        inked('M420 246C414 184 444 144 515 144C586 144 616 184 610 246Z', fill, S),
        shade('M566 152C600 168 614 204 610 244L568 244C574 208 572 176 566 152Z', dark, 0.6),
        stroke('M424 222Q515 236 606 222', dark, 8, { opacity: 0.8 }),
        inked('M340 296C352 262 404 236 515 236C626 236 678 262 690 296C650 284 592 278 515 278C438 278 380 284 340 296Z', fill, S),
        shade('M600 240C650 248 680 268 688 292C660 284 630 280 600 279Z', dark, 0.6),
        stroke('M366 280C410 262 460 256 515 256C570 256 620 262 664 280', dark, 6, { opacity: 0.6 }),
      ];
    },
  },
  {
    id: 'hat.wizard',
    title: 'A wizard hat with the point flopped over. Spells: none.',
    kind: 'wardrobe', slot: 'hat', anchor: 'head',
    tags: ['hat', 'silly', 'tall'],
    gate: { wet: false },
    weight: 0.4,
    draw: () => [
      inked('M326 262C326 236 418 226 515 226C612 226 704 236 704 262C704 282 612 288 515 288C418 288 326 282 326 262Z', '#3D4A7A', S),
      inked('M410 252C428 172 480 76 544 22C576 -4 626 4 654 46C666 64 668 84 660 100C644 76 616 66 598 84C588 132 606 200 622 252Z', '#3D4A7A', S),
      shade('M598 84C588 132 606 200 620 250L566 250C560 190 566 130 598 84Z', '#28325A', 0.65),
      path(star(492, 182, 22, 9), '#E9C04A'), path(star(548, 106, 15, 6), '#E9C04A'), path(star(458, 236, 12, 5), '#E9C04A'),
      path('M548 210C534 214 526 228 530 242C536 230 546 226 558 228C552 222 548 216 548 210Z', '#E9C04A'),
      inked('M326 262C330 280 418 290 515 290C612 290 700 280 704 262C680 272 610 276 515 276C420 276 350 272 326 262Z', '#3D4A7A', S),
      shade('M600 236C660 240 700 248 704 262C700 274 660 280 600 284Z', '#28325A', 0.6),
    ],
  },
  {
    id: 'hat.party',
    title: 'A tiny party hat. Whose party? Unclear. He is at it.',
    kind: 'wardrobe', slot: 'hat', anchor: 'head',
    tags: ['hat', 'silly', 'tall'],
    gate: { wet: false },
    weight: 0.35,
    draw: () => partyHat('#E59BB0', '#B86F86', '#F2C14E', '#F3E7C6'),
  },
  {
    id: 'hat.partyGold',
    title: 'A gold New Year party hat, tilted at a confident angle.',
    kind: 'wardrobe', slot: 'hat', anchor: 'head',
    tags: ['hat', 'holiday', 'tall'],
    gate: { holidays: ['newYear'], wet: false },
    weight: 7,
    draw: () => partyHat('#D9A93F', '#A57A26', '#2E2A33', '#F4F0E0'),
  },
  {
    id: 'hat.propeller',
    title: 'A propeller beanie. In wind, Gub expects lift-off any minute.',
    kind: 'wardrobe', slot: 'hat', anchor: 'head',
    tags: ['hat', 'wind', 'silly'],
    gate: { minWind: 'breezy' },
    weight: 2.5,
    draw: () => [
      inked('M350 280C338 170 428 136 515 136C602 136 692 170 680 280C620 266 570 262 515 262C460 262 410 266 350 280Z', '#D9A23F', S),
      path('M515 140C470 148 444 200 440 268C410 272 380 276 352 280C346 200 400 152 515 140Z', '#B8473A'),
      path('M515 140C548 156 568 204 572 262C610 264 646 270 678 278C680 200 626 150 515 140Z', '#3F6F8C'),
      inked('M350 280C338 170 428 136 515 136C602 136 692 170 680 280C620 266 570 262 515 262C460 262 410 266 350 280Z', 'none', S),
      shade('M600 160C648 186 676 228 678 276C656 272 636 268 616 266C620 222 614 188 600 160Z', '#20231D', 0.18),
      inked('M506 92H524V138H506Z', '#7B807A', D),
      inked('M515 96C480 74 420 70 398 86C396 102 452 110 515 100Z', '#B8473A', D),
      inked('M515 96C552 108 616 118 636 106C636 88 576 78 515 92Z', '#D9A23F', D),
      circle(515, 96, 14, '#A8AAA2', { stroke: INK, strokeWidth: D }),
      only('windy', [stroke('M392 68C420 54 460 52 486 62', INK, 6, { opacity: 0.5 }), stroke('M548 126C580 134 618 132 644 120', INK, 6, { opacity: 0.5 })]),
    ],
  },
  {
    id: 'hat.flowerCrown',
    title: 'A crown of spring flowers, worn with total seriousness.',
    kind: 'wardrobe', slot: 'hat', anchor: 'head',
    tags: ['hat', 'spring'],
    gate: { seasons: ['spring', 'summer'], notConditions: ['heavyRain', 'thunderstorm', 'snow'] },
    weight: 2,
    draw: () => {
      const blooms: [number, number, number, string, string][] = [
        [372, 250, 34, '#E8A0B4', '#E2A94A'], [440, 214, 40, '#F2C14E', '#B86F2E'], [515, 202, 42, '#F4F0E0', '#E2A94A'],
        [590, 214, 40, '#B9A0D6', '#F2C14E'], [658, 250, 34, '#F4F0E0', '#E2A94A'],
      ];
      const leaf = (x: number, y: number, dx: number, dy: number) =>
        inked(`M${x} ${y}C${x + dx * 0.3 - dy * 0.4} ${y + dy * 0.3 + dx * 0.4} ${x + dx * 0.8 - dy * 0.3} ${y + dy * 0.8 + dx * 0.3} ${x + dx} ${y + dy}C${x + dx * 0.7 + dy * 0.3} ${y + dy * 0.7 - dx * 0.3} ${x + dx * 0.2 + dy * 0.4} ${y + dy * 0.2 - dx * 0.4} ${x} ${y}Z`, '#6E9448', 10);
      return [
        ...band('M344 284C366 232 434 208 515 208C596 208 664 232 686 284', '#5C7F3E', 12),
        leaf(404, 238, -26, -58), leaf(476, 206, -6, -64), leaf(554, 206, 8, -64), leaf(626, 238, 26, -58), leaf(344, 276, -52, -20), leaf(686, 276, 52, -20),
        ...blooms.flatMap(([x, y, r, fill, eye]) => [inked(petals(x, y, r), fill, 10), circle(x, y, r * 0.3, eye, { stroke: INK, strokeWidth: 6 })]),
      ];
    },
  },
];
