import { rand } from '../../rand';
import { circle, ellipse, group, inked, only, path, stroke } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { KitContext, WardrobeItem } from '../../types';
import { D, Dye, INK, P, S, band, dye, glint, heart, oval, partyHat, petals, shade, star } from './shared';

export const wood = '#9C7248';
export const HELD: WardrobeItem[] = [
  {
    id: 'held.mug',
    title: 'A steaming mug of something brown, held very carefully.',
    kind: 'wardrobe', slot: 'held', anchor: 'hand',
    tags: ['held', 'cosy'],
    gate: { maxF: 57 },
    weight: 2,
    draw: (ctx) => {
      const [fill, dark] = dye(ctx, 'mug', [['#E8DCC0', '#C2B494'], ['#7FA6B0', '#5D8495'], ['#C25E3A', '#8E3F28']]);
      return [
        stroke('M34 -46C6 -50 -4 -14 34 -6', INK, D),
        inked('M30 -66H114V18C114 30 106 36 94 36H50C38 36 30 30 30 18Z', fill, S),
        shade('M88 -60H110V18C110 26 104 30 96 30H88Z', dark, 0.6),
        stroke('M34 -24H110', dark, 9, { opacity: 0.7 }),
        ellipse(72, -60, 36, 8, '#6F3426'),
        path('M40 -50H50V12C50 18 46 22 40 20Z', '#FFFFFF', { opacity: 0.35 }),
        group([stroke('M60 -86C50 -104 70 -114 60 -134', '#F4F5EE', 7), stroke('M88 -82C80 -98 98 -108 90 -126', '#F4F5EE', 7)], { opacity: 0.7 }),
      ];
    },
  },
  {
    id: 'held.iceCream',
    title: 'An ice cream cone, melting faster than he can decide where to start.',
    kind: 'wardrobe', slot: 'held', anchor: 'hand',
    tags: ['held', 'sun'],
    gate: { minF: 67, notConditions: ['heavyRain', 'thunderstorm'] },
    weight: 3,
    draw: (ctx) => {
      const [scoop, dark] = dye(ctx, 'iceCream', [['#E8A0B4', '#C27088'], ['#A8D5B5', '#74A884'], ['#F3E7C6', '#D2BE8E'], ['#8A5A3B', '#5F3C27']]);
      return [
        inked('M2 -84L78 -54L-6 52Z', '#D9A55A', S),
        stroke('M18 -70L4 6M44 -62L18 -4M66 -56L30 -14M6 -54L56 -36M2 -24L40 -10', '#A97A3A', 6, { opacity: 0.8 }),
        inked('M-6 -92C-12 -138 18 -166 50 -164C86 -162 104 -132 98 -100C102 -86 94 -74 84 -80C80 -68 68 -66 62 -76C54 -64 40 -66 36 -80C26 -70 12 -72 10 -84C2 -80 -6 -84 -6 -92Z', scoop, S),
        shade('M70 -158C94 -146 104 -122 98 -100C100 -90 96 -82 90 -82C90 -110 84 -140 70 -158Z', dark, 0.6),
        path('M10 -124C14 -144 30 -156 46 -156C32 -148 22 -136 20 -120Z', '#FFFFFF', { opacity: 0.45 }),
        only('hot', [stroke('M84 -78C86 -60 80 -40 82 -22', scoop, 10), circle(84, 0, 8, scoop, { stroke: INK, strokeWidth: 5 })]),
      ];
    },
  },
  {
    id: 'held.lantern',
    title: 'A lantern on a stick, held out to light the way to nowhere in particular.',
    kind: 'wardrobe', slot: 'held', anchor: 'hand',
    tags: ['held', 'night'],
    gate: { lights: ['twilight', 'night'] },
    weight: 3,
    draw: () => [
      only('glow', [circle(118, -170, 86, '#FFD98A', { opacity: 0.18 }), circle(118, -170, 52, '#FFD98A', { opacity: 0.25 })]),
      ...band('M-8 44L112 -252', wood, 10),
      stroke('M112 -252C126 -262 132 -246 120 -238', INK, 7),
      stroke('M96 -212C98 -236 110 -244 120 -238C130 -232 140 -224 140 -212', INK, 7),
      inked('M94 -214H142L150 -198H86Z', '#3A3B3F', D),
      inked('M90 -198H146V-140H90Z', '#F3E7C6', D),
      only('glow', [path('M90 -198H146V-140H90Z', '#FFD98A'), path('M118 -186C130 -170 128 -154 118 -150C108 -154 106 -170 118 -186Z', '#FFB85C')]),
      only('day', [inked('M112 -168H124V-146H112Z', '#F4F0E0', 6), stroke('M118 -168V-176', INK, 5)]),
      stroke('M108 -198V-140M128 -198V-140', '#3A3B3F', 7),
      inked('M86 -140H150L142 -126H94Z', '#3A3B3F', D),
    ],
  },
  {
    id: 'held.walkingStick',
    title: 'A gnarled walking stick. He is not going anywhere. Just in case.',
    kind: 'wardrobe', slot: 'held', anchor: 'hand',
    tags: ['held', 'everyday'],
    weight: 1.5,
    draw: () => [
      ...band('M30 -150L66 -186', wood, 8),
      ...band('M14 168C6 100 4 40 2 0C0 -60 18 -120 30 -170C36 -196 34 -214 42 -228', wood, 16),
      stroke('M22 160C16 100 12 40 12 0C12 -50 26 -110 38 -164', '#6B4A30', 5, { opacity: 0.6 }),
      circle(44, -234, 20, '#8A6B4C', { stroke: INK, strokeWidth: D }),
      ellipse(14, -70, 6, 10, '#6B4A30'),
    ],
  },
  {
    id: 'held.flower',
    title: 'A single flower, picked for nobody. He will hold it until it is time.',
    kind: 'wardrobe', slot: 'held', anchor: 'hand',
    tags: ['held', 'spring'],
    gate: { seasons: ['spring', 'summer'], notConditions: ['heavyRain', 'thunderstorm', 'snow'] },
    weight: 2,
    draw: (ctx) => {
      const [fill, eye] = dye(ctx, 'flower', [['#F4F0E0', '#E2A94A'], ['#E8A0B4', '#F2C14E'], ['#F2C14E', '#8A5A3B'], ['#B9A0D6', '#F2C14E']]);
      return [
        ...band('M0 30C10 -40 34 -110 62 -176', '#5C7F3E', 8),
        inked('M30 -96C46 -116 70 -118 84 -110C74 -94 52 -86 30 -96Z', '#6E9448', 10),
        inked(petals(64, -190, 44, 7), fill, D),
        circle(64, -190, 15, eye, { stroke: INK, strokeWidth: 7 }),
      ];
    },
  },
  {
    id: 'held.balloon',
    title: 'A balloon on a string. He will not let go. He might, though.',
    kind: 'wardrobe', slot: 'held', anchor: 'hand',
    tags: ['held', 'silly'],
    gate: { maxWind: 'windy' },
    weight: 0.7,
    draw: (ctx) => {
      const [fill, dark] = dye(ctx, 'balloon', [['#D9464A', '#9E2A2E'], ['#3F6F8C', '#2C5068'], ['#E2B44A', '#A57A26'], ['#E8A0B4', '#C27088']]);
      return [
        stroke('M0 -20C40 -120 60 -260 106 -372', INK, 5),
        inked('M100 -380L116 -380L120 -366L96 -366Z', fill, 8),
        inked(oval(110, -452, 60, 74), fill, S),
        shade('M136 -516C160 -496 172 -466 168 -436C164 -410 146 -388 124 -380C150 -410 156 -470 136 -516Z', dark, 0.55),
        path('M70 -480C76 -504 92 -516 108 -518C94 -506 84 -492 82 -474Z', '#FFFFFF', { opacity: 0.6 }),
      ];
    },
  },
  {
    id: 'held.book',
    title: 'A book, upside down. He has been on page one for a while.',
    kind: 'wardrobe', slot: 'held', anchor: 'hand',
    tags: ['held', 'everyday'],
    weight: 1,
    draw: (ctx) => {
      const [fill, dark] = dye(ctx, 'book', [['#3F6F8C', '#2C5068'], ['#8A2F28', '#5E1F1A'], ['#3F7F7A', '#2B5A56']]);
      return [
        inked('M12 -164L120 -150L106 4L-2 -8Z', '#EFE2C4', S),
        inked('M2 -170L110 -158L96 -6L-12 -18Z', fill, S),
        path('M2 -170L24 -168L10 -16L-12 -18Z', dark, { opacity: 0.7 }),
        path('M48 -116L84 -112L62 -62Z', '#E2B44A', { stroke: INK, strokeWidth: 5 }),
        stroke('M66 -114L68 -132', INK, 6),
        ...band('M62 -6L60 30', '#D9464A', 6),
      ];
    },
  },
  {
    id: 'held.fishingRod',
    title: 'A fishing rod with no water in sight. Rain counts, he says.',
    kind: 'wardrobe', slot: 'held', anchor: 'hand',
    tags: ['held', 'rain'],
    gate: { notConditions: ['snow'], maxWind: 'windy' },
    weight: 1,
    draw: () => [
      stroke('M188 -384C200 -320 206 -240 206 -168', INK, 3),
      ...band('M-14 40C40 -100 110 -264 188 -384', '#5E4636', 6),
      ...band('M-16 46L14 -30', '#C9A26B', 12),
      circle(26, -40, 17, '#A8AAA2', { stroke: INK, strokeWidth: D }),
      inked('M192 -168C192 -180 220 -180 220 -168Z', '#D9464A', 7),
      inked('M192 -168C192 -152 220 -152 220 -168Z', '#F4F0E0', 7),
    ],
  },
  {
    id: 'held.spoon',
    title: 'A spoon. There is no soup. He is ready in case there is soup.',
    kind: 'wardrobe', slot: 'held', anchor: 'hand',
    tags: ['held', 'silly'],
    weight: 0.8,
    draw: () => [
      ...band('M-6 30L34 -104', '#B9BDB5', 12),
      inked(oval(46, -150, 32, 46), '#B9BDB5', S),
      shade('M60 -186C74 -174 80 -150 74 -128C68 -114 58 -106 48 -104C66 -124 70 -160 60 -186Z', '#7B807A', 0.6),
      path('M28 -158C30 -176 40 -188 52 -190C42 -178 36 -166 36 -152Z', '#FFFFFF', { opacity: 0.7 }),
    ],
  },
  {
    id: 'held.sock',
    title: 'A single sock, held up as evidence. The other one is gone.',
    kind: 'wardrobe', slot: 'held', anchor: 'hand',
    tags: ['held', 'silly'],
    weight: 0.6,
    draw: (ctx) => {
      const [fill, stripe] = dye(ctx, 'sock', [['#F1EFE3', '#B8473A'], ['#E2B44A', '#3F6F8C'], ['#B8473A', '#F1EFE3']]);
      return [
        inked('M-14 -190H42V-104C66 -104 100 -102 114 -86C130 -70 124 -42 100 -38H10C-6 -38 -14 -50 -14 -66Z', fill, S),
        path('M78 -102C100 -98 114 -92 120 -78C126 -62 118 -44 100 -40C108 -60 100 -84 78 -102Z', stripe),
        stroke('M-12 -170H40M-12 -150H40', stripe, 10),
        shade('M26 -186H40V-104C36 -104 32 -104 28 -104Z', '#20231D', 0.12),
        stroke('M0 -134V-60', '#FFFFFF', 7, { opacity: 0.5 }),
      ];
    },
  },
  {
    id: 'held.rubberDuck',
    title: 'A rubber duck, brought out for the rain. It is having a great time.',
    kind: 'wardrobe', slot: 'held', anchor: 'hand',
    tags: ['held', 'rain'],
    gate: { wet: true },
    weight: 2.5,
    draw: () => [
      inked('M-32 -92C-20 -76 -10 -74 0 -78C20 -94 62 -94 72 -66C78 -44 56 -28 24 -28C-10 -28 -34 -44 -32 -92Z', '#F2C14E', S),
      inked(oval(52, -110, 30, 30), '#F2C14E', S),
      inked('M76 -114C92 -120 104 -112 102 -102C96 -94 82 -96 76 -100Z', '#E07B39', D),
      circle(60, -118, 6, INK),
      stroke('M8 -64C24 -54 42 -54 52 -64', '#C99A2E', 8),
      shade('M50 -88C66 -82 74 -66 70 -54C64 -40 48 -32 30 -30C52 -46 58 -66 50 -88Z', '#C99A2E', 0.55),
      path('M30 -122C34 -134 44 -140 54 -138C46 -132 40 -126 38 -116Z', '#FFFFFF', { opacity: 0.6 }),
    ],
  },
  {
    id: 'held.marshmallow',
    title: 'A toasted marshmallow on a long stick. Slightly on fire. Fine.',
    kind: 'wardrobe', slot: 'held', anchor: 'hand',
    tags: ['held', 'night'],
    gate: { lights: ['twilight', 'night'], wet: false },
    weight: 1.5,
    draw: () => [
      ...band('M-8 32L150 -262', wood, 7),
      inked('M134 -304C150 -314 178 -304 182 -288L172 -248C166 -236 140 -240 132 -252L128 -286C128 -294 130 -300 134 -304Z', '#F4F0E0', D),
      path('M134 -304C150 -314 178 -304 182 -288L178 -272C162 -280 146 -284 130 -284L128 -290C128 -296 130 -300 134 -304Z', '#B07A3E'),
      only('glow', [circle(158, -318, 30, '#FFB85C', { opacity: 0.3 })]),
      inked('M156 -306C144 -320 150 -340 162 -354C164 -340 176 -334 174 -318C172 -308 164 -304 156 -306Z', '#FFB85C', 7),
    ],
  },
  {
    id: 'held.snowball',
    title: 'A snowball, held with no plan at all.',
    kind: 'wardrobe', slot: 'held', anchor: 'hand',
    tags: ['held', 'snow'],
    gate: { when: (c) => c.snowy || (c.frosty && c.condition === 'sleet') },
    weight: 3,
    draw: () => [
      inked('M-6 -78C-10 -112 16 -136 46 -134C78 -132 96 -110 92 -80C90 -54 70 -40 42 -40C14 -40 -4 -56 -6 -78Z', '#F4F5EE', S),
      shade('M64 -128C86 -116 96 -94 90 -72C84 -54 68 -44 50 -42C74 -62 78 -98 64 -128Z', '#C8D5D5', 0.8),
      circle(24, -102, 6, '#C8D5D5'), circle(50, -86, 5, '#C8D5D5'), circle(34, -64, 4, '#C8D5D5'),
      path('M14 -104C18 -118 30 -126 42 -126C32 -118 26 -110 24 -98Z', '#FFFFFF', { opacity: 0.9 }),
    ],
  },
  {
    id: 'held.pinwheel',
    title: 'A pinwheel, held up to check the wind. The wind is checked.',
    kind: 'wardrobe', slot: 'held', anchor: 'hand',
    tags: ['held', 'wind'],
    gate: { minWind: 'breezy' },
    weight: 2.5,
    draw: () => {
      const cx = 34, cy = -206;
      const colors = ['#D9464A', '#E2B44A', '#3F6F8C', '#6E9448'];
      const blade = (a: number) => {
        const at = (angle: number, r: number) => `${f(cx + Math.cos(angle) * r)} ${f(cy + Math.sin(angle) * r)}`;
        return `M${at(a, 6)}L${at(a, 74)}Q${at(a + 0.9, 70)} ${at(a + 1.35, 34)}Z`;
      };
      return [
        ...band(`M-2 34L${cx} ${cy}`, '#E8DCC0', 8),
        ...colors.map((fill, i) => inked(blade(-0.4 + (i * Math.PI) / 2), fill, D)),
        circle(cx, cy, 10, '#F4F0E0', { stroke: INK, strokeWidth: 7 }),
      ];
    },
  },
  {
    id: 'held.magnifier',
    title: 'A magnifying glass. He is investigating the weather up close.',
    kind: 'wardrobe', slot: 'held', anchor: 'hand',
    tags: ['held', 'everyday'],
    weight: 0.9,
    draw: () => [
      ...band('M-6 40L30 -86', '#6B4A30', 16),
      circle(58, -146, 54, '#DCEEF1', { fillOpacity: 0.35, stroke: INK, strokeWidth: S }),
      circle(58, -146, 44, 'none', { stroke: '#C9A24A', strokeWidth: 7 }),
      stroke('M28 -160C32 -176 44 -186 58 -188', '#FFFFFF', 8, { opacity: 0.8 }),
    ],
  },
  {
    id: 'held.fish',
    title: 'A fish, held up by the tail. Neither of them knows why.',
    kind: 'wardrobe', slot: 'held', anchor: 'hand',
    tags: ['held', 'rain', 'gag'],
    gate: { notConditions: ['snow'] },
    weight: 0.45,
    draw: () => [
      inked('M-40 30L-4 -30L36 30C14 18 -16 18 -40 30Z', '#7FA0AE', D),
      inked('M-6 -28C-40 -84 -24 -196 32 -248C72 -228 78 -136 42 -64C32 -44 14 -30 -6 -28Z', '#8FA9B5', S),
      path('M2 -60C-14 -110 -6 -180 26 -224C14 -170 14 -110 24 -66Z', '#D99AA0', { opacity: 0.6 }),
      shade('M44 -224C66 -190 66 -122 40 -66C34 -54 26 -44 18 -38C50 -100 56 -170 44 -224Z', '#5D7F8E', 0.6),
      inked('M58 -150L84 -136L54 -118Z', '#7FA0AE', 8),
      stroke('M4 -190C16 -182 30 -182 44 -192', INK, 6),
      circle(22, -214, 10, '#F1EFE3', { stroke: INK, strokeWidth: 5 }), circle(24, -214, 4, INK),
      ellipse(34, -244, 8, 6, INK),
    ],
  },
  {
    id: 'held.map',
    title: 'A paper map. He is on it. He is also on the hill. Confusing.',
    kind: 'wardrobe', slot: 'held', anchor: 'hand',
    tags: ['held', 'everyday'],
    gate: { maxWind: 'breezy' },
    weight: 0.8,
    draw: () => [
      inked('M-8 -26L120 -46L136 -198L6 -180Z', '#EFE2C4', S),
      path('M36 -33L50 -187L92 -192L78 -40Z', '#C2B494', { opacity: 0.5 }),
      path('M30 -116C50 -132 70 -120 66 -100C50 -92 34 -98 30 -116Z', '#9DBE63', { opacity: 0.8 }),
      path('M84 -168C100 -176 116 -168 112 -154C100 -150 88 -154 84 -168Z', '#7FA6B0', { opacity: 0.8 }),
      ...[[22, -64], [38, -78], [56, -86], [74, -100], [86, -118]].map(([x, y]) => circle(x, y, 4, '#8A2F28')),
      stroke('M92 -136L108 -122M108 -136L92 -122', '#D9464A', 6),
    ],
  },
  {
    id: 'held.bubbleWand',
    title: 'A bubble wand. The bubbles are going exactly where they want.',
    kind: 'wardrobe', slot: 'held', anchor: 'hand',
    tags: ['held', 'sun'],
    gate: { wet: false, minF: 50, maxWind: 'breezy' },
    weight: 1,
    draw: () => [
      ...band('M-2 30L26 -120', '#E8A0B4', 7),
      ...band(oval(30, -150, 28, 28), '#E8A0B4', 6),
      circle(112, -232, 38, '#DCEEF1', { fillOpacity: 0.25, stroke: INK, strokeWidth: 6 }),
      circle(64, -304, 24, '#DCEEF1', { fillOpacity: 0.25, stroke: INK, strokeWidth: 5 }),
      circle(150, -330, 16, '#DCEEF1', { fillOpacity: 0.25, stroke: INK, strokeWidth: 5 }),
      stroke('M90 -248C94 -258 102 -264 112 -264', '#FFFFFF', 6, { opacity: 0.9 }),
      stroke('M50 -312C54 -318 58 -320 64 -320', '#FFFFFF', 5, { opacity: 0.9 }),
    ],
  },
];

// ---------------------------------------------------------------- tunic
