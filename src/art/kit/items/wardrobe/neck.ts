import { rand } from '../../rand';
import { circle, ellipse, group, inked, only, path, stroke } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { KitContext, WardrobeItem } from '../../types';
import { D, Dye, INK, P, S, band, dye, glint, heart, oval, partyHat, petals, shade, star } from './shared';

export const NECKS: WardrobeItem[] = [
  {
    id: 'neck.stripedScarf',
    title: 'A long striped scarf, knotted with one end hanging. Very warm.',
    kind: 'wardrobe', slot: 'neck', anchor: 'torso',
    tags: ['neck', 'cold'],
    gate: { maxF: 47 },
    weight: 3,
    draw: (ctx) => {
      const [fill, stripe] = dye(ctx, 'scarf', [['#B8473A', '#F1EFE3'], ['#3F6F8C', '#E2B44A'], ['#E2B44A', '#3D4A7A'], ['#3F7F7A', '#F1EFE3']]);
      return [
        inked('M424 664C414 724 412 786 420 846L484 842C478 784 480 724 488 674Z', fill, S),
        stroke('M420 730L484 728M418 786L482 784', stripe, 18),
        ...[432, 448, 464, 478].map((x) => stroke(`M${x} 848V872`, INK, 8)),
        inked('M398 612C420 598 470 604 515 604C560 604 610 598 632 612C644 640 634 678 614 690C560 700 470 700 416 690C396 678 386 640 398 612Z', fill, S),
        stroke('M470 616L460 686M540 616L532 688M604 614L594 684', stripe, 16),
        shade('M580 606C604 604 624 606 632 612C642 638 634 676 614 690C600 692 586 694 572 694C590 668 592 630 580 606Z', '#20231D', 0.2),
      ];
    },
  },
  {
    id: 'neck.bandana',
    title: 'A cowboy bandana. Gub has never seen a cow and does not want to.',
    kind: 'wardrobe', slot: 'neck', anchor: 'torso',
    tags: ['neck', 'everyday'],
    weight: 1.5,
    draw: (ctx) => {
      const [fill, dark] = dye(ctx, 'bandana', [['#B8473A', '#8A2F28'], ['#3F6F8C', '#2C5068'], ['#D9A23F', '#A9762A']]);
      return [
        inked('M400 612C440 632 480 640 515 640C550 640 590 632 630 612C626 652 578 706 515 742C452 706 404 652 400 612Z', fill, S),
        shade('M560 636C590 630 612 622 628 614C624 650 580 700 520 736C556 702 566 670 560 636Z', dark, 0.6),
        ...[[460, 650], [515, 666], [570, 650], [490, 696], [540, 696], [515, 718], [430, 632], [600, 632]].map(([x, y]) => circle(x, y, 7, '#F1EFE3')),
      ];
    },
  },
  {
    id: 'neck.bowTie',
    title: 'A small bow tie. Black tie optional, bow tie mandatory.',
    kind: 'wardrobe', slot: 'neck', anchor: 'torso',
    tags: ['neck', 'silly'],
    weight: 1.2,
    draw: (ctx) => {
      const [fill, dark] = dye(ctx, 'bowTie', [['#B8473A', '#8A2F28'], ['#3F7F7A', '#2B5A56'], ['#D9A23F', '#A9762A'], ['#5B3F5E', '#3E2A40']]);
      return [
        inked('M515 652L450 618C436 612 426 620 426 634V672C426 686 436 694 450 688Z', fill, S),
        inked('M515 652L580 618C594 612 604 620 604 634V672C604 686 594 694 580 688Z', fill, S),
        shade('M560 628L580 618C594 612 604 620 604 634V672C604 686 594 694 580 688L560 678Z', dark, 0.6),
        inked('M496 632H534C540 632 544 636 544 642V662C544 668 540 672 534 672H496C490 672 486 668 486 662V642C486 636 490 632 496 632Z', fill, D),
        stroke('M452 640L476 652M452 666L476 656M578 640L554 652M578 666L554 656', dark, 6, { opacity: 0.8 }),
      ];
    },
  },
  {
    id: 'neck.lei',
    title: 'A flower lei. He has decided it is a holiday.',
    kind: 'wardrobe', slot: 'neck', anchor: 'torso',
    tags: ['neck', 'sun'],
    gate: { when: (c) => c.hot || (c.season === 'summer' && c.tempF >= 67) },
    weight: 3,
    draw: () => {
      const colors = ['#E8A0B4', '#F2C14E', '#F4F0E0', '#E07B39', '#E8A0B4', '#F4F0E0', '#F2C14E'];
      return colors.flatMap((fill, i) => {
        const t = i / (colors.length - 1);
        const x = (1 - t) ** 2 * 404 + 2 * (1 - t) * t * 515 + t ** 2 * 626;
        const y = (1 - t) ** 2 * 626 + 2 * (1 - t) * t * 810 + t ** 2 * 626;
        return [inked(petals(x, y, 34, 5, -Math.PI / 2 + i), fill, 9), circle(x, y, 9, '#C9A24A')];
      });
    },
  },
  {
    id: 'neck.bell',
    title: 'A cowbell on a string. Nobody will lose him now.',
    kind: 'wardrobe', slot: 'neck', anchor: 'torso',
    tags: ['neck', 'silly'],
    weight: 0.6,
    draw: () => [
      ...band('M402 614C440 650 480 662 515 662C550 662 590 650 628 614', '#8A6B4C', 7),
      inked('M480 740C478 700 492 670 515 670C538 670 552 700 550 740Z', '#C9A24A', S),
      shade('M530 676C544 690 550 712 548 738H526C534 718 536 694 530 676Z', '#8C6A3E', 0.6),
      glint('M494 728C492 704 498 688 510 680C504 696 502 712 504 728Z', 0.5),
      inked('M466 736H564C570 736 572 746 564 750H466C458 746 460 736 466 736Z', '#C9A24A', D),
      circle(515, 762, 11, '#3A3B3F', { stroke: INK, strokeWidth: 8 }),
    ],
  },
  {
    id: 'neck.capeClasp',
    title: 'A short shoulder cape with a gold clasp. Heroic, from the front.',
    kind: 'wardrobe', slot: 'neck', anchor: 'torso',
    tags: ['neck', 'silly'],
    weight: 0.7,
    draw: (ctx) => {
      const [fill, dark] = dye(ctx, 'cape', [['#6E3A6E', '#4C264C'], ['#2F4A6E', '#20334D'], ['#2B5A56', '#1C3D3A']]);
      return [
        inked('M396 602C430 626 470 636 515 636C560 636 600 626 634 602C652 630 658 668 652 700L622 688L590 706L552 690L515 708L478 690L440 706L408 688L378 700C372 668 378 630 396 602Z', fill, S),
        shade('M580 632C602 626 620 616 634 604C650 632 656 666 650 698L622 688L600 700C610 676 602 650 580 632Z', dark, 0.6),
        stroke('M404 620C392 646 388 670 390 690', '#FFFFFF', 6, { opacity: 0.25 }),
        ...band('M496 664Q515 674 534 664', '#C9A24A', 4),
        circle(490, 660, 17, '#E2B44A', { stroke: INK, strokeWidth: D }), circle(540, 660, 17, '#E2B44A', { stroke: INK, strokeWidth: D }),
        glint('M480 654C482 648 488 646 492 646C488 650 486 652 486 658Z', 0.8),
      ];
    },
  },
  {
    id: 'neck.cowl',
    title: 'A chunky knitted cowl, up to the chin. Possibly beyond.',
    kind: 'wardrobe', slot: 'neck', anchor: 'torso',
    tags: ['neck', 'cold'],
    gate: { maxF: 37 },
    weight: 2,
    draw: (ctx) => {
      const [fill, dark] = dye(ctx, 'cowl', [['#D8C9A3', '#A99A72'], ['#7F96A8', '#5A7083'], ['#D9A23F', '#A9762A'], ['#9AA0A0', '#6E7474']]);
      return [
        inked('M390 604C412 584 470 590 515 590C560 590 618 584 640 604C658 640 650 692 630 712C580 724 450 724 400 712C380 692 372 640 390 604Z', fill, S),
        ...[420, 452, 484, 516, 548, 580, 610].map((x, i) => stroke(`M${x} 612C${x + (i % 2 ? 6 : -6)} 640 ${x + (i % 2 ? -6 : 6)} 676 ${x} 704`, dark, 8, { opacity: 0.75 })),
        stroke('M396 650C460 664 570 664 634 650', dark, 7, { opacity: 0.6 }),
        shade('M588 592C612 590 630 594 640 604C656 640 650 690 630 710C614 714 598 716 580 718C604 680 604 630 588 592Z', dark, 0.5),
      ];
    },
  },
];

// ---------------------------------------------------------------- chest

/** The current weather, as a tiny icon, centred on (cx, cy). */
