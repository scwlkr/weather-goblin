import { rand } from '../../rand';
import { circle, ellipse, group, inked, only, path, stroke } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { KitContext, WardrobeItem } from '../../types';
import { D, Dye, INK, P, S, band, dye, glint, heart, oval, partyHat, petals, shade, star } from './shared';

export function weatherIcon(ctx: KitContext, cx: number, cy: number) {
  const cloud = (fill: string) => inked(`M${cx - 22} ${cy + 8}C${cx - 30} ${cy + 8} ${cx - 30} ${cy - 6} ${cx - 20} ${cy - 6}C${cx - 18} ${cy - 18} ${cx} ${cy - 20} ${cx + 4} ${cy - 10}C${cx + 14} ${cy - 18} ${cx + 28} ${cy - 10} ${cx + 24} ${cy}C${cx + 32} ${cy + 2} ${cx + 30} ${cy + 10} ${cx + 22} ${cy + 10}Z`, fill, 6);
  if (ctx.snowy) return [stroke(`M${cx} ${cy - 22}V${cy + 22}M${cx - 19} ${cy - 11}L${cx + 19} ${cy + 11}M${cx - 19} ${cy + 11}L${cx + 19} ${cy - 11}`, '#5D8495', 7)];
  if (ctx.wet) return [cloud('#B9BDB5'), stroke(`M${cx - 10} ${cy + 18}l-4 10M${cx + 8} ${cy + 18}l-4 10`, '#5D8495', 6)];
  if (ctx.overcast) return [cloud('#DCE2E0')];
  if (ctx.light !== 'day') return [path(`M${cx + 6} ${cy - 22}C${cx - 18} ${cy - 18} ${cx - 22} ${cy + 16} ${cx + 4} ${cy + 22}C${cx - 6} ${cy + 10} ${cx - 8} ${cy - 10} ${cx + 6} ${cy - 22}Z`, '#E2B44A', { stroke: INK, strokeWidth: 5 })];
  return [
    stroke(Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return `M${f(cx + Math.cos(a) * 18)} ${f(cy + Math.sin(a) * 18)}L${f(cx + Math.cos(a) * 26)} ${f(cy + Math.sin(a) * 26)}`; }).join(''), '#D7A83F', 5),
    circle(cx, cy, 13, '#E2B44A', { stroke: INK, strokeWidth: 5 }),
  ];
}

export const CHESTS: WardrobeItem[] = [
  {
    id: 'chest.badge',
    title: 'A big button badge of today’s weather, in case he forgets.',
    kind: 'wardrobe', slot: 'chest', anchor: 'torso',
    tags: ['chest', 'everyday'],
    weight: 2,
    draw: (ctx) => {
      const [rim] = dye(ctx, 'badge', [['#3F6F8C', ''], ['#B8473A', ''], ['#3F7F7A', ''], ['#D9A23F', '']]);
      return [
        circle(572, 714, 46, '#F1EFE3', { stroke: INK, strokeWidth: S }),
        circle(572, 714, 36, 'none', { stroke: rim, strokeWidth: 8 }),
        ...weatherIcon(ctx, 572, 714),
        stroke('M538 696C544 684 554 676 566 672', '#FFFFFF', 6, { opacity: 0.8 }),
      ];
    },
  },
  {
    id: 'chest.medal',
    title: 'A participation medal. The event is unknown. He participated.',
    kind: 'wardrobe', slot: 'chest', anchor: 'torso',
    tags: ['chest', 'silly'],
    weight: 1.2,
    draw: () => [
      inked('M466 610L500 720H532L498 610Z', '#3F6F8C', D),
      inked('M564 610L530 720H498L532 610Z', '#B8473A', D),
      circle(515, 752, 38, '#E2B44A', { stroke: INK, strokeWidth: S }),
      shade('M540 726C556 742 558 768 542 784C530 792 514 794 500 790C526 780 540 756 540 726Z', '#A57A26', 0.6),
      inked(star(515, 752, 20, 9), '#F2D27A', 6),
      glint('M488 740C490 728 500 720 510 718C502 726 496 732 494 744Z', 0.7),
    ],
  },
  {
    id: 'chest.satchel',
    title: 'A satchel strap and pouch. Contents: one pebble, kept for luck.',
    kind: 'wardrobe', slot: 'chest', anchor: 'torso',
    tags: ['chest', 'everyday'],
    weight: 1.5,
    draw: () => [
      ...band('M424 606L574 740', '#8A5A3B', 20),
      inked('M526 730H612C620 730 624 736 624 744V800C624 810 618 816 608 816H530C520 816 514 810 514 800V744C514 736 518 730 526 730Z', '#9C7248', S),
      inked('M516 744C516 734 522 728 532 728H606C616 728 622 734 622 744V770C590 782 548 782 516 770Z', '#8A5A3B', D),
      circle(569, 772, 9, '#C9A24A', { stroke: INK, strokeWidth: 6 }),
      shade('M596 732H606C616 732 620 738 620 746V800C620 808 616 812 608 812H594C602 790 602 754 596 732Z', '#5F3C27', 0.5),
    ],
  },
  {
    id: 'chest.suspenders',
    title: 'Suspenders, holding up nothing. The tunic has no trousers.',
    kind: 'wardrobe', slot: 'chest', anchor: 'torso',
    tags: ['chest', 'silly'],
    weight: 1.2,
    draw: (ctx) => {
      const [fill] = dye(ctx, 'suspenders', [['#3F6F8C', ''], ['#B8473A', ''], ['#D9A23F', ''], ['#3A3B3F', '']]);
      return [
        ...band('M466 606C460 680 456 744 460 800', fill, 16),
        ...band('M564 606C570 680 574 744 570 800', fill, 16),
        circle(460, 790, 10, '#E2B44A', { stroke: INK, strokeWidth: 6 }), circle(570, 790, 10, '#E2B44A', { stroke: INK, strokeWidth: 6 }),
      ];
    },
  },
  {
    id: 'chest.frogPocket',
    title: 'A frog is in his pocket. They are both fine with this.',
    kind: 'wardrobe', slot: 'chest', anchor: 'torso',
    tags: ['chest', 'gag'],
    gate: { minF: 45, notConditions: ['snow'] },
    weight: 0.4,
    draw: () => [
      inked('M538 714C538 678 554 660 574 660C594 660 610 678 610 714Z', '#8DB04F', D),
      circle(556, 660, 15, '#8DB04F', { stroke: INK, strokeWidth: D }), circle(594, 660, 15, '#8DB04F', { stroke: INK, strokeWidth: D }),
      circle(556, 660, 9, '#F1EFE3'), circle(594, 660, 9, '#F1EFE3'), circle(558, 662, 5, INK), circle(596, 662, 5, INK),
      stroke('M564 690Q574 696 586 690', INK, 6),
      inked('M526 704H622C628 704 632 708 632 714L626 786C624 794 618 798 610 798H540C532 798 526 794 524 786L518 714C518 708 522 704 526 704Z', '#C9B98A', S),
      shade('M598 708H622C628 708 630 712 628 716L622 786C620 792 616 794 610 794H592C602 770 604 734 598 708Z', '#9E8F62', 0.6),
      circle(552, 706, 9, '#8DB04F', { stroke: INK, strokeWidth: 6 }), circle(598, 706, 9, '#8DB04F', { stroke: INK, strokeWidth: 6 }),
    ],
  },
  {
    id: 'chest.brooch',
    title: 'A beetle brooch. It might be a real beetle. It might be fine.',
    kind: 'wardrobe', slot: 'chest', anchor: 'torso',
    tags: ['chest', 'gag'],
    weight: 0.8,
    draw: () => [
      stroke('M546 662L522 652M544 680L520 684M548 698L528 714M598 662L622 652M600 680L624 684M596 698L616 714', INK, 7),
      circle(572, 638, 13, '#2E3A3A', { stroke: INK, strokeWidth: 8 }),
      stroke('M566 628L556 610M578 628L588 610', INK, 5),
      inked(oval(572, 680, 30, 38), '#3F7F7A', D),
      stroke('M572 646V716', INK, 6),
      ellipse(560, 668, 7, 12, '#9FD3C7', { opacity: 0.8 }),
      shade('M588 650C600 664 602 692 590 708C584 714 578 716 574 716V646C580 646 584 648 588 650Z', '#2B5A56', 0.6),
    ],
  },
];

// ---------------------------------------------------------------- held
