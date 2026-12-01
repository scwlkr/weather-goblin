import type { PrimitiveNode } from '../../../../animation/procedural/types';
import { circle, ellipse, group, inked, only, path, rect, stroke } from '../../shapes';
import type { AmbientItem } from '../../types';
import { INK, n, DARK, flapOf, rim, shine, wing, Plumage, flyer, owl, bat, wings, LEAF } from './shared';

/** Behind Gub and drifting: insects, petals, leaves. */
export const ITEMS: AmbientItem[] = [
  {
    id: 'critter.moths', title: 'Moths doing laps around nothing in particular.', kind: 'critter', tags: ['critter', 'insect', 'night'],
    gate: { lights: ['night'], minF: 50, wet: false, maxWind: 'breezy', notConditions: ['fog'] }, weight: 1.5,
    size: { w: 16, h: 12 }, lane: 'low', motion: 'flutter', period: 5, flock: [2, 3],
    draw: (_ctx, t, i) => [
      only('glow', [circle(0, 0, 9, '#FFF1C7', { opacity: 0.12 })]),
      ...wings(t + i, 16, 'M0 -1C-3 -8-12 -7-10 -1C-8 2-3 1 0 0Z', 'M0 0C-2 4-7 6-6.5 2.5C-6 0.5-3 0 0 0Z', '#D9CDB2', '#B3A586'),
      ellipse(0, 0.5, 1.4, 4, '#8A7A60', { stroke: INK, strokeWidth: 1 }),
      stroke('M-0.5 -3.5Q-2 -6.5-3.5 -7M0.5 -3.5Q2 -6.5 3.5 -7', INK, 0.9),
      rim('M-9 -4Q-5 -7.5-1 -2M1 -2Q5 -7.5 9 -4'),
    ],
  },
  {
    id: 'critter.fireflies', title: 'A handful of fireflies blinking over the grass.', kind: 'critter', tags: ['critter', 'insect', 'night'],
    gate: { lights: ['night', 'twilight'], minF: 57, wet: false, maxWind: 'breezy', seasons: ['spring', 'summer'] }, weight: 2.5,
    size: { w: 8, h: 8 }, lane: 'low', motion: 'twinkle', period: 3.2, flock: [5, 8],
    draw: () => [only('glow', [circle(0, 0, 7, '$glow', { opacity: 0.25 }), circle(0, 0, 2.6, '$glow')]), only('day', [circle(0, 0, 1.5, INK)])],
  },

  // ---- Insects by day ----
  {
    id: 'critter.butterfly', title: 'A cabbage-white butterfly doing laps.', kind: 'critter', tags: ['critter', 'insect'],
    gate: { lights: ['day'], minF: 57, wet: false, maxWind: 'breezy', seasons: ['spring', 'summer', 'autumn'] }, weight: 2,
    size: { w: 20, h: 16 }, lane: 'low', motion: 'flutter', period: 9,
    draw: (_ctx, t) => [group([
      ...wings(t, 11, 'M0 0C-4 -10-14 -10-12 -2C-10 4-4 3 0 0Z', 'M0 0C-3 6-10 8-9 3C-8 0-4 0 0 0Z', '#F4F0E0', '#E6E0C8', 1.5),
      circle(-7, -5, 1.4, INK), circle(7, -5, 1.4, INK), stroke('M0 -4V5', INK, 2.2),
      stroke('M0 -4Q-1.5 -7.5-3 -8.5M0 -4Q1.5 -7.5 3 -8.5', INK, 0.9),
    ], { transform: 'scale(1.25)' })],
  },
  {
    id: 'critter.bee', title: 'A fat bumblebee, frankly overloaded.', kind: 'critter', tags: ['critter', 'insect'],
    gate: { lights: ['day'], seasons: ['spring', 'summer'], minF: 57, wet: false, maxWind: 'breezy' }, weight: 1.6,
    size: { w: 18, h: 14 }, lane: 'low', motion: 'flutter', period: 6, flock: [1, 2],
    draw: (_ctx, t, i) => {
      const buzz = (2.4 + 1.6 * Math.abs(Math.sin(t * 38 + i))).toFixed(1);
      return [
        ellipse(-2, -5.5, 3, Number(buzz), '#EAF4F4', { stroke: INK, strokeWidth: 1, opacity: 0.85 }),
        inked('M-6 2.5L-8.5 3.6L-6 4Z', INK, 0.8),
        ellipse(0, 0, 7, 5.2, '#E3B23C', { stroke: INK, strokeWidth: 1.7 }),
        stroke('M-2.6 -4.8Q-3.8 0-2.6 4.8M1.4 -5Q0.2 0 1.4 5', INK, 1.8),
        circle(6.6, -0.6, 3, '#3A332A', { stroke: INK, strokeWidth: 1.4 }),
        circle(7.6, -1.3, 0.8, '#F4F0E0'),
        stroke('M-1 5V7.5M3 4.8V7', INK, 1),
        ellipse(1.6, -6, 3, Number(buzz), '#EAF4F4', { stroke: INK, strokeWidth: 1, opacity: 0.85 }),
      ];
    },
  },
  {
    id: 'critter.dragonfly', title: 'A dragonfly hovering, then darting, then hovering.', kind: 'critter', tags: ['critter', 'insect'],
    gate: { lights: ['day'], seasons: ['summer', 'spring'], minF: 67, maxWind: 'breezy', notConditions: ['heavyRain', 'thunderstorm'] }, weight: 1.2,
    size: { w: 36, h: 18 }, lane: 'low', motion: 'swoop', period: 6,
    draw: (_ctx, t, i) => {
      const s = 0.45 + 0.55 * Math.abs(Math.sin(t * 46 + i));
      const pane = (x: number, len: number) => path(`M${x} -1Q${n(x - 2)} ${n(-9 * s)} ${n(x - len)} ${n(-8 * s)}Q${n(x - len + 1)} ${n(-3 * s)} ${x} -1Z`, '#D6EEF0', { stroke: INK, strokeWidth: 1, opacity: 0.9 });
      return [group([
        pane(2, 13), pane(-0.5, 11),
        inked('M-17 -0.6L3 -1.6Q6 -1.6 6 0Q6 1.6 3 1.6L-17 0.6Z', '#3E7C86', 1.3),
        stroke('M-12 -1V1M-8 -1.2V1.2M-4 -1.4V1.4', '#2A5560', 0.9),
        circle(7.4, -0.2, 2.6, '#2F6370', { stroke: INK, strokeWidth: 1.2 }),
        circle(8.3, -1, 1, '#B9D3D2'),
      ], { transform: 'scale(1.3)' })];
    },
  },

  // ---- Drifting by ----
  {
    id: 'critter.leaves', title: 'Autumn leaves letting go one at a time.', kind: 'critter', tags: ['critter', 'leaves'],
    gate: { seasons: ['autumn'], notConditions: ['snow'] }, weight: 2.5,
    size: { w: 18, h: 12 }, lane: 'everywhere', motion: 'sway', period: 11, flock: [4, 7],
    draw: (_ctx, t, i) => [group([
      inked('M-6 0Q-2 -5.2 6 0Q-2 5.2-6 0Z', LEAF[i % 4], 1.3),
      stroke('M-6 0H6.6', INK, 0.9),
    ], { transform: `scale(${(1.5 * (0.4 + 0.6 * Math.abs(Math.cos(t * 2.2 + i)))).toFixed(2)} 1.5)` })],
  },
  {
    id: 'critter.petals', title: 'Blossom petals on a spring breeze.', kind: 'critter', tags: ['critter', 'petals'],
    gate: { seasons: ['spring'], wet: false, minWind: 'breezy', maxWind: 'gale' }, weight: 2.2,
    size: { w: 12, h: 9 }, lane: 'everywhere', motion: 'sway', period: 10, flock: [5, 8],
    draw: (_ctx, t, i) => [path('M-3.6 0Q-1 -3.2 3.6 -1.2Q2.4 0 3.6 1.2Q-1 3.2-3.6 0Z', ['#F2CCD2', '#E7B3BB', '#F6E3E3'][i % 3], {
      stroke: INK, strokeWidth: 0.9, strokeLinejoin: 'round', transform: `scale(${(1.5 * (0.45 + 0.55 * Math.abs(Math.cos(t * 2.6 + i)))).toFixed(2)} 1.5)`,
    })],
  },
  {
    id: 'critter.dandelion', title: 'Dandelion seeds off on their summer holidays.', kind: 'critter', tags: ['critter', 'seeds'],
    gate: { seasons: ['summer', 'spring'], lights: ['day'], wet: false, maxWind: 'windy' }, weight: 1.4,
    size: { w: 12, h: 18 }, lane: 'everywhere', motion: 'rise', period: 18, flock: [3, 5],
    draw: () => [
      stroke('M0 1.5V8.5', INK, 1.1),
      ellipse(0, 9.6, 0.9, 1.8, '#8A6B4C', { stroke: INK, strokeWidth: 0.8 }),
      path('M-5.6 0.4Q0 -6.4 5.6 0.4Q0 -1.2-5.6 0.4Z', '#F4F0E0', { stroke: INK, strokeWidth: 1.1, strokeLinejoin: 'round' }),
      stroke('M0 1.2L-3.4 -1.6M0 1.2V-3.2M0 1.2L3.4 -1.6', INK, 0.8),
    ],
  },
];
