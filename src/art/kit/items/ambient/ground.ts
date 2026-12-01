import type { PrimitiveNode } from '../../../../animation/procedural/types';
import { circle, ellipse, group, inked, only, path, rect, stroke } from '../../shapes';
import type { AmbientItem } from '../../types';
import { INK, n, DARK, flapOf, rim, shine, wing, Plumage, flyer, owl, bat, wings, LEAF } from './shared';

/** On the ground: hoppers, walkers, crawlers. */
export const ITEMS: AmbientItem[] = [

  // ---- On the ground ----
  {
    id: 'critter.ladybird', title: 'A ladybird crawling the long way round.', kind: 'critter', tags: ['critter', 'insect', 'ground'],
    gate: { lights: ['day'], seasons: ['spring', 'summer', 'autumn'], minF: 52, snowy: false }, weight: 1,
    size: { w: 20, h: 12 }, lane: 'ground', motion: 'walk', period: 70,
    draw: (_ctx, t) => {
      const k = Math.sin(t * 12) * 1.2;
      return [group([
        stroke(`M-3 1L${n(-4 + k)} 3.4M0 1L${n(-1 - k)} 3.4M3 1L${n(2 + k)} 3.4`, INK, 1),
        inked('M4.6 1Q8 1 7.6 -1.8Q7 -3.4 4.6 -2.6Z', INK, 1.2),
        inked('M-5.6 1.2Q-5.6 -5.6 0 -5.6Q5.6 -5.6 5.6 1.2Z', '#C0432F', 1.5),
        circle(-2.4, -2, 1.1, INK), circle(1.2, -3.6, 1, INK), circle(2.4, -0.6, 1, INK),
        ellipse(-1.4, -4.2, 1.6, 0.8, '#EBA08A', { opacity: 0.8 }),
      ], { transform: 'scale(1.4)' })];
    },
  },
  {
    id: 'critter.snail', title: 'A snail, out enjoying the damp at full speed.', kind: 'critter', tags: ['critter', 'ground', 'wet'],
    gate: { when: (ctx) => ctx.wet || ctx.condition === 'fog' || ctx.condition === 'cloudy', minF: 42, notConditions: ['thunderstorm'] }, weight: 1.6,
    size: { w: 24, h: 16 }, lane: 'ground', motion: 'walk', period: 150,
    draw: (_ctx, t) => {
      const e = Math.sin(t * 1.6) * 0.8;
      return [
        only('wet', [stroke('M-22 4H-9', '#C9D6D6', 1.6, { opacity: 0.5 })]),
        stroke(`M7 0Q8 -3 ${n(9 + e)} -6.5M8.5 0.5Q10.5 -2 ${n(12 + e)} -4.8`, INK, 1.2),
        circle(9 + e, -6.6, 1.1, INK), circle(12 + e, -4.9, 1.1, INK),
        inked('M-10 4Q-10 1.6-7 1.6L8 0.4Q12 0 12 4Z', '#A8A27E', 1.4),
        circle(-2, -3.4, 6, '#B98A5A', { stroke: INK, strokeWidth: 1.6 }),
        path('M2.6 -0.2Q0 3.6-5 2Q-1 2.4 1.6 -1.6Z', '#8A6B4C', { opacity: 0.7 }),
        stroke('M-2 -3.4Q0 -3.4 0 -5Q-0.5 -7.2-2.8 -6.8Q-5.8 -6.2-5.4 -3Q-4.8 0.2-1 0', INK, 1.1),
        only('wet', [ellipse(-4, -7, 1.6, 0.8, '#E8F0EC', { opacity: 0.8 })]),
      ];
    },
  },
  {
    id: 'critter.frog', title: 'A frog hopping through the wet, delighted.', kind: 'critter', tags: ['critter', 'ground', 'wet'],
    gate: { when: (ctx) => ctx.wet || (ctx.season === 'summer' && ctx.light === 'twilight'), minF: 50, maxWind: 'gale' }, weight: 1.8,
    size: { w: 18, h: 14 }, lane: 'ground', motion: 'hop', period: 1.6, flock: [1, 2],
    draw: () => [
      inked('M-7 3Q-9.5 -1.5-6 -2.6Q-2.6 -1.6-3 3Z', '#5E7A38', 1.4),
      inked('M-6.5 3.2Q-8.2 -3.6-2 -5Q4 -6.2 7.4 -2Q8.4 1.2 6 3.2Z', '#7E9A4A', 1.6),
      path('M-3 3Q1 0.6 6 3Z', '#C9CF8A'),
      circle(-2.6, -2, 0.8, '#5E7A38'), circle(-0.4, -3.6, 0.7, '#5E7A38'),
      circle(3.8, -5.2, 2.5, '#7E9A4A', { stroke: INK, strokeWidth: 1.4 }),
      circle(4.5, -5.4, 1.1, INK),
      shine(4.6, -5.6, 0.8),
      stroke('M4.5 3.2L5 0.6M6 -0.6Q7.5 -0.4 8 -1.4', INK, 1.1),
      rim('M-6 -2.6Q-2 -5.4 2 -5.4M2.4 -7.4Q4 -8.2 5.6 -7.2'),
    ],
  },
  {
    id: 'critter.rabbit', title: 'A rabbit hopping past, ears first.', kind: 'critter', tags: ['critter', 'ground'],
    gate: { lights: ['day', 'twilight'], notConditions: ['heavyRain', 'thunderstorm'], maxWind: 'windy' }, weight: 2,
    size: { w: 24, h: 22 }, lane: 'ground', motion: 'hop', period: 1.25,
    draw: (_ctx, t) => {
      const e = Math.sin(t * 2.3) * 1.2;
      return [
        inked(`M3 -6.4Q${n(0 + e)} -15.5 ${n(2.4 + e)} -15.6Q4.6 -13 5 -7Z`, '#8E7B63', 1.4),
        inked('M-10 3Q-12 -4.5-4.5 -6.4Q2 -7.4 5 -3Q6.6 1 4.6 3Z', '#A8957C', 1.7),
        inked('M-6 3.2Q-8 -0.5-4 -1Q-1 0-1 3.2Z', '#8E7B63', 1.3),
        circle(-10.4, -1.4, 2.6, '#F1E9DA', { stroke: INK, strokeWidth: 1.3 }),
        circle(6.2, -4.6, 4, '#A8957C', { stroke: INK, strokeWidth: 1.7 }),
        inked(`M5 -7.4Q${n(4 + e * 1.4)} -17 ${n(7 + e * 1.4)} -16.6Q9 -13.6 7.6 -7.8Z`, '#A8957C', 1.4),
        stroke(`M6.2 -9Q${n(6 + e * 1.2)} -13.5 ${n(7 + e * 1.3)} -14.6`, '#D9A3A0', 1.2),
        circle(7.6, -5.2, 1, INK), shine(7.8, -5.4, 0.7),
        circle(10.2, -3.8, 0.8, '#C98C8C'),
      ];
    },
  },
  {
    id: 'critter.squirrel', title: 'A squirrel bounding past with a nut and no plan.', kind: 'critter', tags: ['critter', 'ground'],
    gate: { lights: ['day'], seasons: ['spring', 'summer', 'autumn'], notConditions: ['heavyRain', 'thunderstorm'], maxWind: 'windy' }, weight: 1.6,
    size: { w: 26, h: 20 }, lane: 'ground', motion: 'hop', period: 0.9,
    draw: (_ctx, t) => {
      const w = Math.sin(t * 3) * 1.5;
      return [
        inked(`M-6 1Q-14 2-14 -6Q-14 ${n(-14 + w)} -7 ${n(-14 + w)}Q-3 ${n(-14 + w)} -4 -10Q-9 -10-9 -5Q-9 -1-4 -1Z`, '#C27A44', 1.6),
        stroke(`M-12 -6Q-12 ${n(-12 + w)} -7.5 ${n(-12 + w)}`, '#E2A06A', 1.4),
        inked('M-6 3Q-8 -4-1 -5Q5 -5.5 6 -1Q6 3 3 3.2Z', '#B0683A', 1.7),
        path('M0 3Q3 0 5.4 -1Q5.5 2 3 3.2Z', '#E7C9A0'),
        circle(6, -4.6, 3.4, '#B0683A', { stroke: INK, strokeWidth: 1.6 }),
        inked('M4.4 -7.6L4.6 -10.6L6.8 -8Z', '#B0683A', 1.2),
        circle(7.2, -5.2, 0.9, INK),
        circle(9.6, -2.2, 2, '#8A5A2E', { stroke: INK, strokeWidth: 1.2 }),
        stroke('M8.6 -3.8L10.4 -4.2', INK, 1),
      ];
    },
  },
  {
    id: 'critter.hedgehog', title: 'A hedgehog bustling home, late as usual.', kind: 'critter', tags: ['critter', 'ground', 'night'],
    gate: { lights: DARK, seasons: ['spring', 'summer', 'autumn'], minF: 42, snowy: false, notConditions: ['thunderstorm'] }, weight: 1.6,
    size: { w: 22, h: 12 }, lane: 'ground', motion: 'walk', period: 34,
    draw: (_ctx, t) => {
      const k = Math.sin(t * 14) * 1.4;
      const spikes = Array.from({ length: 9 }, (_, j) => {
        const a = Math.PI * (1 - (j + 0.5) / 9);
        return `L${n(Math.cos(a) * 10.5 - 1)} ${n(2 - Math.sin(a) * 9)}L${n(Math.cos(a - 0.17) * 7.5 - 1)} ${n(2 - Math.sin(a - 0.17) * 6.4)}`;
      }).join('');
      return [
        stroke(`M-4 2.6L${n(-4 + k)} 4.6M3 2.6L${n(3 - k)} 4.6`, INK, 1.4),
        inked(`M-11.5 2.6${spikes}L9 2.6Z`, '#6E5A44', 1.5),
        inked('M5 -1.8Q9.5 -2.4 12 1.6Q8.6 3.4 4 2.8Z', '#C9B08A', 1.3),
        circle(11.8, 1.3, 1, INK),
        circle(7.6, -0.4, 0.8, INK), shine(7.7, -0.6, 0.65),
        rim('M-9 -2Q-2 -8.5 5 -4.5'),
      ];
    },
  },
  {
    id: 'critter.fox', title: 'A fox trotting past on important fox business.', kind: 'critter', tags: ['critter', 'ground'],
    gate: { lights: DARK, notConditions: ['heavyRain', 'thunderstorm'], maxWind: 'gale' }, weight: 1.8,
    size: { w: 48, h: 22 }, lane: 'ground', motion: 'walk', period: 16,
    draw: (_ctx, t, i) => {
      const s = Math.sin(t * 9 + i) * 3;
      return [
        stroke(`M-8 0L${n(-8 + s)} 7M7 0L${n(7 - s)} 7`, '#3B2E2A', 2.4),
        inked('M-11 -4Q-20 -7-25 -1Q-22 3-14 0.6Q-12 -0.2-11 -2Z', '#C8662E', 1.6),
        inked('M-21.6 -3.6Q-25 -2-25 -1Q-23 1.8-19.6 0.8Z', '#F1E6D2', 1.2),
        inked('M-12 -2Q-12 -8.6-4 -8.4L6 -8.4Q10.4 -8.4 11 -5L11.4 0Q7 1.8-2 0.8Q-10 1.6-12 -2Z', '#C8662E', 1.8),
        stroke(`M-5 0L${n(-5 - s)} 7M10 0L${n(10 + s)} 7`, '#3B2E2A', 2.4),
        inked('M8 -9L11.4 -15.4L13.8 -11.4L16.6 -11.6L22.6 -7.6Q18.4 -4.8 13 -5Q9 -5 8 -9Z', '#C8662E', 1.7),
        path('M15 -7.2Q19 -6.6 21.8 -7.4Q18 -5.2 14 -5.6Z', '#F1E6D2'),
        circle(15.6, -9, 0.95, INK), shine(15.7, -9.2, 0.75),
        circle(22.4, -7.6, 1, INK),
        rim('M-10 -7Q-2 -9.6 8 -8.8M9 -9.6L11.4 -15'),
      ];
    },
  },
  {
    id: 'critter.mouse', title: 'A field mouse scurrying across, very late.', kind: 'critter', tags: ['critter', 'ground'],
    gate: { notConditions: ['heavyRain', 'thunderstorm'], maxWind: 'windy' }, weight: 1.2,
    size: { w: 24, h: 10 }, lane: 'ground', motion: 'walk', period: 8,
    draw: (_ctx, t) => {
      const k = Math.sin(t * 22) * 1.4;
      return [
        stroke(`M-6 1Q-11 ${n(4 + k * 0.6)} -15 0.5`, '#8E7B70', 1.2),
        stroke(`M-3 1.6L${n(-3 + k)} 3.4M3 1.6L${n(3 - k)} 3.4`, INK, 1.1),
        inked('M-6.5 2Q-7.5 -4 0 -4.6Q5 -4.6 8.6 0.4Q6 2.6-6.5 2Z', '#9A8E80', 1.5),
        circle(2.6, -4.4, 2.3, '#C9A9A0', { stroke: INK, strokeWidth: 1.2 }),
        circle(5.4, -1.6, 0.75, INK), shine(5.5, -1.8, 0.6),
        circle(8.8, 0.2, 0.7, '#C98C8C'),
        rim('M-5.6 -2Q-1 -5.6 4 -4'),
      ];
    },
  },
  {
    id: 'critter.robin', title: 'A round winter robin, hopping about in the cold.', kind: 'critter', tags: ['critter', 'bird', 'ground'],
    gate: { lights: ['day'], when: (ctx) => ctx.season === 'winter' || ctx.snowy, notConditions: ['heavyRain', 'thunderstorm'] }, weight: 2,
    size: { w: 18, h: 16 }, lane: 'ground', motion: 'hop', period: 1.1,
    draw: () => [
      stroke('M-1 4.5V7.6M1.6 4.5V7.6', INK, 1.1),
      inked('M-4.6 -1L-11 -4.6L-10 -0.6Z', '#6B5642', 1.4),
      circle(0, 0, 6, '#7A6650', { stroke: INK, strokeWidth: 1.7 }),
      path('M1.6 -3.4Q7 -1.6 5 3.6Q1 5.2-1 3Q2 0.4 1.6 -3.4Z', '#D0643A'),
      inked('M-4 -1.6Q-1 -2.4 1 1Q-2 3.6-5 1.6Z', '#5E4C3A', 1.2),
      circle(4.2, -4.6, 3.4, '#7A6650', { stroke: INK, strokeWidth: 1.6 }),
      path('M4.4 -2.4Q7.4 -2.8 7.2 -0.6Q5 0 3.6 -1.4Z', '#D0643A'),
      inked('M7.2 -5.6L10.2 -4.6L7.3 -3.6Z', '#4E4C48', 1),
      circle(5.4, -5.4, 0.85, INK),
    ],
  },

  {
    id: 'critter.cardinal', title: 'A cardinal, the only red thing for miles.', kind: 'critter', tags: ['critter', 'bird', 'ground'],
    gate: { lights: ['day', 'twilight'], when: (ctx) => ctx.season === 'winter' || ctx.snowy, notConditions: ['heavyRain', 'thunderstorm'] }, weight: 1.6,
    size: { w: 18, h: 18 }, lane: 'ground', motion: 'hop', period: 1.3,
    draw: () => [
      stroke('M-1 4.5V7.6M1.6 4.5V7.6', INK, 1.1),
      inked('M-4.6 -1L-11.4 -3.6L-10.6 0.4Z', '#8E2A22', 1.4),
      circle(0, 0, 6, '#B8322A', { stroke: INK, strokeWidth: 1.7 }),
      inked('M-4 -1.6Q-1 -2.4 1 1Q-2 3.6-5 1.6Z', '#8E2A22', 1.2),
      inked('M1.4 -6.6L0.6 -11.4L4.6 -7.8Z', '#B8322A', 1.4),
      circle(4.2, -4.6, 3.5, '#B8322A', { stroke: INK, strokeWidth: 1.6 }),
      path('M5.2 -6Q8.2 -5.6 8 -2.6Q6 -2.2 4.6 -3.4Z', '#2A2224'),
      inked('M7.2 -5.4L10.4 -4.2L7.3 -3Z', '#E0873A', 1),
      circle(5.6, -5.2, 0.8, '#F4F0E0'),
    ],
  },
  {
    id: 'critter.deer', title: 'A deer, freezing mid-step to stare at Gub.', kind: 'critter', tags: ['critter', 'ground'],
    gate: { lights: ['twilight', 'day'], notConditions: ['thunderstorm', 'heavyRain'], maxWind: 'windy' }, weight: 1.1,
    size: { w: 40, h: 38 }, lane: 'ground', motion: 'walk', period: 22,
    draw: (_ctx, t, i) => {
      const s = Math.sin(t * 6 + i) * 2.4;
      return [
        stroke(`M-9 2L${n(-9 + s)} 13M7 2L${n(7 - s)} 13`, '#6E5240', 1.8),
        inked('M-13 -6Q-15 -3-14 -1Q-12 -2-11.6 -5Z', '#F1E9DA', 1.2),
        inked('M-13 -1Q-14 -9-6 -9L6 -9.4Q11 -9.4 11 -4Q11 2 6 3Q-2 3.6-9 2.6Q-12.6 2-13 -1Z', '#A0785A', 1.8),
        path('M-10 1.4Q-2 3.6 8 1.6Q4 0-10 1.4Z', '#E7D6BC', { opacity: 0.8 }),
        stroke(`M-6 2L${n(-6 - s)} 13M10 1L${n(10 + s)} 13`, '#6E5240', 1.8),
        inked('M6 -7Q7 -13 10 -17L14 -16Q12.6 -12 11 -6Z', '#A0785A', 1.6),
        inked('M10 -17Q11 -20.6 15 -20Q18.6 -18.6 19.6 -16.4Q18 -14.6 14.6 -14.6Q11 -14 10 -17Z', '#A0785A', 1.6),
        inked('M11.6 -19.2Q8 -21.4 7.6 -24.4Q11 -24.6 13.6 -20.8Z', '#8A664C', 1.2),
        circle(14.4, -18, 1, INK), shine(14.5, -18.2, 0.8),
        circle(19.4, -16.4, 0.9, INK),
        circle(-5, -6, 0.8, '#E7D6BC'), circle(-1, -7, 0.8, '#E7D6BC'),
        rim('M-11 -7.6Q-3 -10 6 -9.6M7 -10Q8 -14 10.4 -17.4'),
      ];
    },
  },
  {
    id: 'critter.cat', title: "The neighbour's cat on patrol. It is not Gub's cat.", kind: 'critter', tags: ['critter', 'ground'],
    gate: { notConditions: ['rain', 'heavyRain', 'thunderstorm', 'sleet'], maxWind: 'windy' }, weight: 1.2,
    size: { w: 32, h: 26 }, lane: 'ground', motion: 'walk', period: 20,
    draw: (_ctx, t, i) => {
      const s = Math.sin(t * 7 + i) * 2, tail = Math.sin(t * 1.6) * 2.5;
      return [
        stroke(`M-7 2L${n(-7 + s)} 9M5 2L${n(5 - s)} 9`, '#A86A34', 2.2),
        stroke(`M-10 -3Q-16 -6 ${n(-15 + tail)} -15Q${n(-14 + tail)} -18 ${n(-12 + tail)} -17`, INK, 4.4),
        stroke(`M-10 -3Q-16 -6 ${n(-15 + tail)} -15Q${n(-14 + tail)} -18 ${n(-12 + tail)} -17`, '#C98A4A', 2.4),
        inked('M-11 -2Q-12 -8-4 -8L5 -8Q9 -8 9 -3Q9 2 4 2.6H-7Q-11 2.4-11 -2Z', '#C98A4A', 1.8),
        stroke('M-5 -7.6V-4.4M-1.6 -7.8V-4.6M1.8 -7.8V-4.6', '#A86A34', 1.2),
        stroke(`M-4 2L${n(-4 - s)} 9M8 1.6L${n(8 + s)} 9`, '#C98A4A', 2.2),
        circle(10.4, -8.4, 4.8, '#C98A4A', { stroke: INK, strokeWidth: 1.7 }),
        inked('M6.8 -11.6L7 -16L10 -13Z', '#C98A4A', 1.3),
        inked('M11.6 -13.2L14.6 -16.2L14.4 -11.4Z', '#C98A4A', 1.3),
        only('day', [circle(12.4, -9, 0.9, INK)]),
        only('glow', [circle(12.4, -9, 1.3, '#C9F08A'), ellipse(12.4, -9, 0.4, 1, INK)]),
        circle(15, -7.4, 0.8, '#C98C8C'),
        rim('M-9 -7Q-2 -9 6 -8.6M7 -12.6Q9.4 -14 12 -13.4'),
      ];
    },
  },
  {
    id: 'critter.worm', title: 'An earthworm, making the absolute most of the rain.', kind: 'critter', tags: ['critter', 'ground', 'wet'],
    gate: { wet: true, minF: 40 }, weight: 1,
    size: { w: 16, h: 16 }, lane: 'ground', motion: 'bob', period: 3,
    draw: (_ctx, t) => {
      const a = Math.sin(t * 2.4) * 3, b = Math.cos(t * 2.4) * 2;
      return [
        ellipse(0, 4.6, 7.4, 2, '#6B5038'),
        stroke(`M0 4.6Q${n(-3 + b)} -1 ${n(a)} -5Q${n(a + 2)} -8 ${n(a + 4)} -6`, INK, 4.6),
        stroke(`M0 4.6Q${n(-3 + b)} -1 ${n(a)} -5Q${n(a + 2)} -8 ${n(a + 4)} -6`, '#D9958E', 2.6),
        stroke(`M${n(-1.6 + b * 0.4)} 0.6h1.8`, '#B8706A', 1),
        circle(a + 3.2, -6.6, 0.6, INK),
        ellipse(-4, 3.6, 2, 0.8, '#8A6B4C'), ellipse(4.6, 3.8, 1.6, 0.7, '#8A6B4C'),
      ];
    },
  },
];
