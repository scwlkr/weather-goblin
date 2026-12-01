import type { PrimitiveNode } from '../../../../animation/procedural/types';
import { circle, ellipse, group, inked, only, path, rect, stroke } from '../../shapes';
import type { AmbientItem } from '../../types';
import { INK, n, DARK, flapOf, rim, shine, wing, Plumage, flyer, owl, bat, wings, LEAF } from './shared';

/** Gags: rare jokes, the gag layer, holidays. */
export const ITEMS: AmbientItem[] = [
  // ---- The gag layer's values, now kit drawings ----
  {
    id: 'gag.ufo', title: 'A small saucer, idling with no intent whatsoever.', kind: 'gag', tags: ['gag'],
    size: { w: 56, h: 30 }, lane: 'high', motion: 'hover', period: 14,
    draw: (_ctx, t) => [
      inked('M-12 -4Q-11 -20 0 -20Q11 -20 12 -4', '#B7D4D8', 2.5),
      circle(1, -9, 4.2, '#7D8C45', { stroke: INK, strokeWidth: 1.4 }),
      circle(2.6, -9.6, 1, INK), circle(-0.4, -9.6, 1, INK),
      path('M-8 -12Q-6 -17 -1 -18', 'none', { stroke: '#EAF4F4', strokeWidth: 1.6, strokeLinecap: 'round', opacity: 0.8 }),
      ellipse(0, 0, 26, 7, '#C1CED1', { stroke: INK, strokeWidth: 2.5 }),
      ellipse(0, 3, 22, 4, '#8399A0'),
      ...[-14, 0, 14].map((x, i) => circle(x, 1, 2, '#E4D48A', { opacity: 0.5 + 0.5 * Math.max(0, Math.sin(t * 4 + i * 2)) })),
      only('glow', [ellipse(0, 9, 14, 3, '#E4D48A', { opacity: 0.25 })]),
    ],
  },
  {
    id: 'gag.moon', title: 'A second, smug moon with a face. Nobody asked.', kind: 'gag', tags: ['gag'],
    size: { w: 40, h: 40 }, lane: 'high', motion: 'bob', period: 18,
    draw: (_ctx, t) => [
      only('glow', [circle(0, 0, 25, '#EEE2B8', { opacity: 0.18 })]),
      only('day', [circle(0, 0, 18, '#EEE2B8', { stroke: INK, strokeWidth: 2.5 })]),
      only('glow', [circle(0, 0, 18, '#EEE2B8', { stroke: INK, strokeWidth: 2.5 })]),
      path('M8 -14Q16 -6 12 8Q6 15-4 16Q10 12 12 2Q13 -7 8 -14Z', '#C6BA92', { opacity: 0.55 }),
      stroke('M-10 -8Q-6 -10.5-2.5 -8.5M2.5 -8.5Q6 -10.5 10 -8', INK, 1.8),
      ellipse(-6, -4, 1.6, Math.sin(t * 0.9) > 0.97 ? 0.3 : 1.9, INK), ellipse(6, -4, 1.6, Math.sin(t * 0.9) > 0.97 ? 0.3 : 1.9, INK),
      stroke('M-6 6Q1 9.5 7 5', INK, 2),
      circle(-9, 9, 2.4, '#C6BA92', { opacity: 0.6 }), circle(-2, -13, 1.6, '#C6BA92', { opacity: 0.6 }),
    ],
  },
  {
    id: 'gag.birds', title: 'Three birds in a loose, disorganised V.', kind: 'gag', tags: ['gag'],
    size: { w: 24, h: 12 }, lane: 'high', motion: 'drift', period: 30, flock: [3, 3],
    draw: (_ctx, t, i) => {
      const flap = Math.sin(t * 7 + i * 1.7) * 5;
      return [stroke(`M-11 ${n(-flap * 0.3)}Q-5 ${n(-6 - flap)} 0 0Q5 ${n(-6 - flap)} 11 ${n(-flap * 0.3)}`, '#35423F', 2.6)];
    },
  },
  {
    id: 'gag.balloon', title: 'A lost red balloon, drifting off to somewhere better.', kind: 'gag', tags: ['gag'],
    size: { w: 26, h: 46 }, lane: 'high', motion: 'drift', period: 40,
    draw: (_ctx, t) => [
      stroke(`M0 12Q${n(Math.sin(t * 2) * 4)} 22 0 32`, '#655C48', 1.2),
      inked('M0 -22C-16 -22-14 0 0 9C14 0 16 -22 0 -22Z', '#B86267', 2.4),
      inked('M-2 9L2 9L1 12H-1Z', '#B86267', 1.4),
      stroke('M-4 -17C-9 -12-8 -6-6 -2', '#E5B5AC', 2.4),
    ],
  },
  {
    id: 'gag.confetti', title: 'Confetti, for no particular reason.', kind: 'gag', tags: ['gag'],
    size: { w: 6, h: 10 }, lane: 'everywhere', motion: 'fall', period: 9, flock: [14, 18],
    draw: (_ctx, t, i) => [path('M-2.5 -5H2.5V5H-2.5Z', ['#A9472B', '#356B83', '#887025', '#79527E'][i % 4], { opacity: 0.9, transform: `scale(${(0.6 + Math.abs(Math.sin(t * 3 + i)) * 0.4).toFixed(2)} 1)` })],
  },
  {
    id: 'gag.batSwarm', title: 'Far too many bats for a normal Tuesday. It is Halloween.', kind: 'gag', tags: ['gag', 'halloween'],
    gate: { holidays: ['halloween'], lights: DARK }, weight: 3,
    size: { w: 24, h: 12 }, lane: 'high', motion: 'swoop', period: 5, flock: [5, 7],
    draw: (_ctx, t, i) => bat(t, i, '#3E3445'),
  },

  // ---- Jokes (rare) ----
  {
    id: 'gag.bannerPlane', title: 'A little plane towing a banner that says absolutely nothing.', kind: 'gag', tags: ['gag', 'craft'],
    gate: { lights: ['day'], notConditions: ['thunderstorm', 'heavyRain', 'fog'], maxWind: 'windy' }, weight: 0.35,
    size: { w: 84, h: 16 }, lane: 'sky', motion: 'cross', period: 30,
    draw: (_ctx, t) => {
      const a = Math.sin(t * 5) * 1.6;
      return [
        stroke('M17 0L8 0', INK, 0.9),
        inked(`M-40 ${n(-5 + a)}Q-28 ${n(-5 - a)} -16 ${n(-5 + a)}Q-4 ${n(-5 - a)} 8 -5L8 5Q-4 ${n(5 - a)} -16 ${n(5 + a)}Q-28 ${n(5 - a)} -40 ${n(5 + a)}Z`, '#F3E7C6', 1.3),
        inked('M18 -2.4Q26 -4.6 34 -2.4Q36.4 0 34 1.8Q26 2.8 18 1.2Z', '#E8E2CC', 1.4),
        inked('M18.4 -2L16.4 -6.6L21 -2.6Z', '#B8432F', 1.1),
        inked('M24 0L29 0L26.4 5Z', '#B8432F', 1.1),
        ellipse(36.4, 0, 1, 4.4, '#E8E2CC', { opacity: 0.5, stroke: INK, strokeWidth: 0.6 }),
        circle(30, -1.4, 1, '#7FA6B0'),
      ];
    },
  },
  {
    id: 'gag.paperPlane', title: 'A paper plane, launched by someone just out of shot.', kind: 'gag', tags: ['gag'],
    gate: { lights: ['day'], wet: false, maxWind: 'windy' }, weight: 0.35,
    size: { w: 20, h: 10 }, lane: 'low', motion: 'cross', period: 16,
    draw: () => [
      inked('M10 0L-8 4.6L-4 0Z', '#D9D3BF', 1.4),
      inked('M10 0L-8 -5L-4 0Z', '#F4F0E0', 1.4),
      stroke('M-4 0L10 0', INK, 0.9),
    ],
  },
  {
    id: 'gag.kite', title: 'A kite on a string. Nobody is holding the string.', kind: 'gag', tags: ['gag'],
    gate: { lights: ['day'], wet: false, minWind: 'breezy', maxWind: 'windy' }, weight: 0.5,
    size: { w: 20, h: 36 }, lane: 'high', motion: 'hover', period: 8,
    draw: (_ctx, t) => {
      const w = Math.sin(t * 3.1) * 3;
      return [group([
        stroke(`M0 2Q-14 ${n(30 + w)} -42 58`, INK, 0.8, { opacity: 0.7 }),
        stroke(`M0 13Q${n(3 + w)} 18 0 23Q${n(-3 - w)} 28 0 33`, INK, 1.1),
        inked(`M0 18L${n(-2.6 + w * 0.3)} 16.4V19.6Z`, '#4E6F8F', 0.9), inked(`M0 28L${n(2.6 - w * 0.3)} 26.4V29.6Z`, '#4E6F8F', 0.9),
        inked('M0 -13L-8 -2L0 13Z', '#B8432F', 1.6),
        inked('M0 -13L8 -2L0 13Z', '#E9B949', 1.6),
        stroke('M-8 -2H8M0 -13V13', INK, 0.9),
      ], { transform: `rotate(${n(Math.sin(t * 1.7) * 10)})` })];
    },
  },
  {
    id: 'gag.umbrella', title: "Somebody's umbrella, tumbling away in the storm.", kind: 'gag', tags: ['gag', 'wet'],
    gate: { when: (ctx) => ctx.wet && ctx.windLevel >= 2 }, weight: 0.5,
    size: { w: 26, h: 26 }, lane: 'low', motion: 'tumble', period: 9,
    draw: () => [
      stroke('M0 0V9Q0 12-3 11.4', INK, 1.7),
      inked('M-12 0Q-12 -11 0 -11Q12 -11 12 0Q9 -2.6 6 0Q3 -2.6 0 0Q-3 -2.6-6 0Q-9 -2.6-12 0Z', '#4E6F8F', 1.7),
      stroke('M0 -11L-6 0M0 -11V0M0 -11L6 0', INK, 0.9, { opacity: 0.6 }),
      stroke('M-8 -6Q-6 -9-2 -9.6', '#9FC0CF', 1.4),
      stroke('M0 -11V-13.6', INK, 1.4),
    ],
  },
  {
    id: 'gag.tumbleweed', title: 'A tumbleweed, here purely for the drama.', kind: 'gag', tags: ['gag', 'hot'],
    gate: { minF: 77, wet: false, minWind: 'breezy' }, weight: 0.5,
    size: { w: 18, h: 18 }, lane: 'ground', motion: 'tumble', period: 11,
    draw: () => [
      circle(0, 0, 8, '#C2A26E', { opacity: 0.35 }),
      stroke('M-7 -2Q-2 -9 5 -6Q9 -1 4 5Q-3 8-7 2Q-8 -4-2 -5Q5 -3 3 3Q-1 5-3 1Q-4 -2 0 -2', '#7A5A38', 1.4),
      circle(0, 0, 8.2, 'none', { stroke: INK, strokeWidth: 1.4, opacity: 0.8 }),
      stroke('M-8 1L-10 2M7 -4L9.4 -5M2 7.6L2.6 9.6', '#7A5A38', 1.2),
    ],
  },
  {
    id: 'gag.bag', title: 'A plastic bag, living its very best life.', kind: 'gag', tags: ['gag', 'windy'],
    gate: { lights: ['day'], minWind: 'windy', wet: false }, weight: 0.3,
    size: { w: 16, h: 20 }, lane: 'high', motion: 'swoop', period: 9,
    draw: (_ctx, t) => [group([
      inked('M-6 -4Q-7.4 4-5 8Q0 10 5 8Q7.4 4 6 -4Q3 -3 0 -4Q-3 -3-6 -4Z', '#EDEBE3', 1.4),
      stroke('M-5.6 -4Q-6 -9.4-3 -8.4Q-1.8 -6.4-2 -4M5.6 -4Q6 -9.4 3 -8.4Q1.8 -6.4 2 -4', INK, 1.2),
      stroke('M-2 0Q-1 4-2.6 6.6M2.4 -1Q3.4 3 2 5.6', '#B9B4A4', 1),
    ], { transform: `scale(${(1 + Math.sin(t * 4) * 0.1).toFixed(2)} ${(1 - Math.sin(t * 4) * 0.08).toFixed(2)})` })],
  },
  {
    id: 'gag.sock', title: 'A single sock on the wind. Where is the other one.', kind: 'gag', tags: ['gag', 'windy'],
    gate: { lights: ['day', 'twilight'], minWind: 'windy' }, weight: 0.25,
    size: { w: 16, h: 22 }, lane: 'high', motion: 'tumble', period: 10,
    draw: () => [
      inked('M-3 -9H3V2Q3 5 6 5H8Q10.6 5 10.6 7.6Q10.6 10.4 7.4 10.4H-0.6Q-3 10.4-3 7.6Z', '#F3E7C6', 1.5),
      stroke('M-3 -6H3M-3 -2.6H3', '#B8432F', 1.8),
      path('M6.6 5.2Q10.2 5 10.4 7.6Q10.4 10 7.6 10.2Q8.6 7.4 6.6 5.2Z', '#B8432F', { opacity: 0.8 }),
    ],
  },
  {
    id: 'gag.hearts', title: "Heart balloons drifting up for Valentine's Day.", kind: 'gag', tags: ['gag', 'valentine'],
    gate: { holidays: ['valentine'], notConditions: ['thunderstorm'] }, weight: 3,
    size: { w: 18, h: 30 }, lane: 'everywhere', motion: 'rise', period: 18, flock: [2, 4],
    draw: (_ctx, t, i) => [
      stroke(`M0 6Q${n(Math.sin(t * 2 + i) * 3)} 13 0 20`, '#655C48', 1),
      inked('M0 6C-9 0-8 -7.4-3.6 -7.4C-1.6 -7.4 0 -5.8 0 -4.6C0 -5.8 1.6 -7.4 3.6 -7.4C8 -7.4 9 0 0 6Z', ['#C9505C', '#E58E9A', '#B8432F'][i % 3], 1.7),
      stroke('M-5 -4.4Q-5 -6-3.6 -6', '#F6D3D6', 1.4),
    ],
  },
  {
    id: 'gag.fireworks', title: 'Fireworks going off over the ridge for New Year.', kind: 'gag', tags: ['gag', 'newYear', 'night'],
    gate: { holidays: ['newYear'], lights: DARK }, weight: 2.5,
    size: { w: 64, h: 64 }, lane: 'high', motion: 'still', period: 2.6, flock: [1, 2],
    draw: (_ctx, t, i) => {
      const k = (((t / 2.6 + i * 0.43) % 1) + 1) % 1, color = ['#FFD98A', '#F29BB0', '#9FD3E0'][i % 3];
      if (k < 0.2) {
        const y = 40 - (k / 0.2) * 40;
        return [only('glow', [stroke(`M0 ${n(y + 7)}V${n(y)}`, color, 1.6, { opacity: 0.8 }), circle(0, y, 1.4, '#FFF7E0')])];
      }
      const q = (k - 0.2) / 0.8, r = 6 + 26 * Math.sqrt(q), fall = q * q * 9, fadeOut = Number((1 - q * q).toFixed(2));
      const ring = (inner: number, outer: number, turn: number) => Array.from({ length: 10 }, (_, j) => {
        const a = (j / 10) * Math.PI * 2 + i + turn;
        return `M${n(Math.cos(a) * r * inner)} ${n(Math.sin(a) * r * inner + fall)}L${n(Math.cos(a) * r * outer)} ${n(Math.sin(a) * r * outer + fall)}`;
      }).join('');
      return [only('glow', [
        circle(0, fall * 0.5, r * 0.9, color, { opacity: Number((0.14 * (1 - q)).toFixed(2)) }),
        stroke(ring(0.55, 1, 0), color, 2.2, { opacity: fadeOut }),
        stroke(ring(0.3, 0.5, 0.31), '#FFF7E0', 1.6, { opacity: fadeOut }),
        ...(q < 0.25 ? [circle(0, 0, 7 * (1 - q * 4) + 1, '#FFF7E0', { opacity: 0.8 })] : []),
      ])];
    },
  },
  {
    id: 'gag.ghost', title: 'A very small ghost, trying its very best.', kind: 'gag', tags: ['gag', 'halloween'],
    gate: { holidays: ['halloween'], lights: DARK }, weight: 1.5,
    size: { w: 18, h: 22 }, lane: 'low', motion: 'circle', period: 14,
    draw: (_ctx, t) => {
      const a = Math.sin(t * 4) * 1.4;
      return [
        only('glow', [ellipse(0, -1, 12, 13, '#E6F4EE', { opacity: 0.16 })]),
        inked(`M-7 5Q-8 -11 0 -11Q8 -11 7 5Q5.8 ${n(8 + a)} 4.6 5.2Q3.4 ${n(8 - a)} 2.3 5Q1.2 ${n(8 + a)} 0 5.2Q-1.2 ${n(8 - a)} -2.3 5Q-3.4 ${n(8 + a)} -4.6 5.2Q-5.8 ${n(8 - a)} -7 5Z`, '#EEF0EA', 1.7),
        ellipse(1, -4, 1.2, 1.8, INK), ellipse(4.6, -4, 1.2, 1.8, INK),
        ellipse(3, 0.4, 1, 1.4, INK),
        stroke('M-5 2Q-8.5 0-9 -3', INK, 1.4),
      ];
    },
  },
  {
    id: 'gag.lanterns', title: 'Paper lanterns floating up into the cold for winter lights.', kind: 'gag', tags: ['gag', 'winterLights', 'night'],
    gate: { holidays: ['winterLights'], lights: DARK, notConditions: ['heavyRain', 'thunderstorm'] }, weight: 3,
    size: { w: 12, h: 16 }, lane: 'everywhere', motion: 'rise', period: 22, flock: [3, 5],
    draw: (_ctx, t, i) => [only('glow', [
      circle(0, 1, 10, '#FFD98A', { opacity: 0.16 }),
      path('M-4.4 -6.4H4.4L5.4 5H-5.4Z', ['#F2B860', '#F29B6A', '#F5CF7A'][i % 3], { stroke: '#8E4A2C', strokeWidth: 1.1, strokeLinejoin: 'round' }),
      circle(0, 3, 1.4 + 0.3 * Math.sin(t * 9 + i), '#FFF3C4'),
    ])],
  },
];
