import type { PrimitiveNode } from '../../../../animation/procedural/types';
import { circle, ellipse, group, inked, only, path, rect, stroke } from '../../shapes';
import type { AmbientItem } from '../../types';
import { INK, n, DARK, flapOf, rim, shine, wing, Plumage, flyer, owl, bat, wings, LEAF } from './shared';

/** Up high: birds, balloons, night flyers. */
export const ITEMS: AmbientItem[] = [

  // ---- Birds by day ----
  {
    id: 'critter.sparrows', title: 'A couple of sparrows, bickering their way across.', kind: 'critter', tags: ['critter', 'bird'],
    gate: { lights: ['day'], notConditions: ['heavyRain', 'thunderstorm'], maxWind: 'windy' }, weight: 2.5,
    size: { w: 26, h: 16 }, lane: 'high', motion: 'swoop', period: 7, flock: [1, 3],
    draw: (_ctx, t, i) => [group(flyer({ body: '#9C7A55', wing: '#6E5238', belly: '#E0CFAE', beak: '#C9A35A' }, t, i, 15), { transform: 'scale(1.2)' })],
  },
  {
    id: 'critter.swallows', title: 'Swallows scything about after gnats.', kind: 'critter', tags: ['critter', 'bird'],
    gate: { lights: ['day', 'twilight'], seasons: ['spring', 'summer'], minF: 52, wet: false, maxWind: 'windy' }, weight: 1.5,
    size: { w: 30, h: 14 }, lane: 'high', motion: 'swoop', period: 5.5, flock: [2, 3],
    draw: (_ctx, t, i) => {
      const f = flapOf(t, 16, i), tipY = -1 - 9 * f;
      return [group([
        inked('M-5 -0.5L-15 -4L-9.5 0L-15 3.5L-5 1Z', '#2F3D58', 1.4),
        inked('M-6 -0.5Q0 -4.6 7 -2.6Q9.5 -1.8 10.5 0Q8.6 2 6 2Q0 3-6 0.8Z', '#2F3D58', 1.6),
        path('M-3 1.2Q2 2.6 6.5 1.4Q3 3.4-3 1.2Z', '#EADBB8'),
        circle(7.6, 0.2, 1.1, '#B8432F'),
        circle(6.8, -1.6, 0.6, '#F4F0E0'),
        inked(wing(-12, tipY, 3, -3), '#25304A', 1.5),
        rim('M-5 -1.6Q1 -4.2 8 -2.4'),
      ], { transform: 'scale(1.25)' })];
    },
  },
  {
    id: 'critter.crow', title: 'A crow doing slow circles, judging everyone.', kind: 'critter', tags: ['critter', 'bird'],
    gate: { lights: ['day', 'twilight'], notConditions: ['thunderstorm'], maxWind: 'gale' }, weight: 1.5,
    size: { w: 38, h: 24 }, lane: 'high', motion: 'circle', period: 16,
    draw: (_ctx, t, i) => [group(flyer({ body: '#3A3A40', wing: '#25252B', beak: '#4E4C48', eye: '#E8E2CC' }, t, i, 8), { transform: 'scale(1.45)' })],
  },
  {
    id: 'critter.seagull', title: 'A seagull that has clearly lost the sea.', kind: 'critter', tags: ['critter', 'bird'],
    gate: { lights: ['day'], notConditions: ['thunderstorm', 'fog'] }, weight: 0.7,
    size: { w: 40, h: 22 }, lane: 'high', motion: 'drift', period: 22,
    draw: (_ctx, t, i) => {
      const f = flapOf(t, 5, i) * 0.7, tipY = -1 - 12 * f;
      return [
        inked('M-6 -1L-13 -2.5L-12 2L-6 2Z', '#F2F1EA', 1.6),
        ellipse(0, 0, 8.5, 4.4, '#F2F1EA', { stroke: INK, strokeWidth: 1.8 }),
        circle(7, -2.6, 3.6, '#F2F1EA', { stroke: INK, strokeWidth: 1.8 }),
        inked('M10 -3L15 -2L10.2 -0.8Z', '#E2B13C', 1.2),
        circle(8, -3.4, 0.9, INK),
        inked(wing(-15, tipY, 4, -5), '#BCC4C7', 1.6),
        stroke(`M-15 ${n(tipY)}L-11.6 ${n(tipY + 0.6)}`, INK, 2.6),
      ];
    },
  },
  {
    id: 'critter.ducks', title: 'Ducks in a V, honking about somewhere else.', kind: 'critter', tags: ['critter', 'bird'],
    gate: { lights: ['day', 'twilight'], seasons: ['spring', 'autumn'], notConditions: ['thunderstorm'] }, weight: 1.6,
    size: { w: 34, h: 16 }, lane: 'sky', motion: 'cross', period: 26, flock: [3, 5],
    draw: (_ctx, t, i) => {
      const f = flapOf(t, 11, i), tipY = -1 - 9 * f;
      return [
        inked('M-7 -1L-12 -2.5L-11.5 2L-7 2Z', '#6E5A44', 1.5),
        ellipse(-1, 0, 8, 4.2, '#8B7355', { stroke: INK, strokeWidth: 1.7 }),
        inked('M5 -2Q8 -3 10 -2.5L10 1Q8 1.5 5 1.8Z', '#8B7355', 1.5),
        stroke('M8.6 -2.4V1', '#F4F0E0', 1.2),
        circle(11.5, -1.6, 3, '#3F6B4A', { stroke: INK, strokeWidth: 1.6 }),
        inked('M13.8 -2.4L17.5 -1.2L14 0Z', '#D99A3A', 1.1),
        circle(12.3, -2.4, 0.8, INK),
        inked(wing(-9, tipY, 3, -5), '#9C8466', 1.6),
        stroke(`M-1 ${n(Math.min(-1.5, tipY * 0.3))}h3`, '#4E6F8F', 1.4),
      ];
    },
  },

  // ---- Night flyers ----
  {
    id: 'critter.owl', title: 'An owl on a slow night patrol, lamps on.', kind: 'critter', tags: ['critter', 'bird', 'night'],
    gate: { lights: ['night'], notConditions: ['heavyRain', 'thunderstorm'], maxWind: 'windy' }, weight: 2,
    size: { w: 32, h: 26 }, lane: 'high', motion: 'circle', period: 20,
    draw: (_ctx, t, i) => [group(owl({ body: '#9C7F5E', shade: '#6E5840', face: '#E2D2AE' }, t, i), { transform: 'scale(1.25)' })],
  },
  {
    id: 'critter.snowyOwl', title: 'A snowy owl, entirely unbothered by all this.', kind: 'critter', tags: ['critter', 'bird', 'snow'],
    gate: { when: (ctx) => ctx.snowy || (ctx.season === 'winter' && ctx.frosty), maxWind: 'gale' }, weight: 1.3,
    size: { w: 32, h: 26 }, lane: 'high', motion: 'circle', period: 22,
    draw: (_ctx, t, i) => [group(owl({ body: '#F1EFE6', shade: '#CFCCBE', face: '#FFFFFA', spot: '#8E8B7E' }, t, i), { transform: 'scale(1.25)' })],
  },
  {
    id: 'critter.bats', title: 'Bats doing erratic little laps at dusk.', kind: 'critter', tags: ['critter', 'night'],
    gate: { lights: DARK, minF: 47, notConditions: ['heavyRain', 'thunderstorm', 'snow', 'sleet'], maxWind: 'breezy' }, weight: 2,
    size: { w: 24, h: 12 }, lane: 'high', motion: 'swoop', period: 6, flock: [2, 3],
    draw: (_ctx, t, i) => bat(t, i, '#4A3F4F'),
  },
  {
    id: 'critter.satellite', title: 'A satellite blinking its patient way across a clear night.', kind: 'critter', tags: ['critter', 'night', 'space'],
    gate: { lights: ['night'], conditions: ['clear', 'partlyCloudy'] }, weight: 1,
    size: { w: 22, h: 8 }, lane: 'sky', motion: 'drift', period: 24,
    draw: (_ctx, t) => [
      rect(-11, -1.6, 7, 3.2, '#4E6F8F', { stroke: INK, strokeWidth: 0.9 }),
      rect(4, -1.6, 7, 3.2, '#4E6F8F', { stroke: INK, strokeWidth: 0.9 }),
      rect(-2.6, -2.2, 5.2, 4.4, '#C9C3B0', { stroke: INK, strokeWidth: 1 }),
      only('glow', [stroke('M-11 -1.6H-4M4 -1.6H11', '#DCE4E6', 0.9, { opacity: 0.7 }), circle(0, -3.4, 1.4, '#FF8A72', { opacity: Math.sin(t * 3) > 0.4 ? 1 : 0.15 })]),
    ],
  },
  {
    id: 'critter.shootingStar', title: 'A shooting star. Gone if you blink.', kind: 'critter', tags: ['critter', 'night', 'space'],
    gate: { lights: ['night'], conditions: ['clear', 'partlyCloudy'] }, weight: 0.6,
    size: { w: 34, h: 8 }, lane: 'high', motion: 'streak', period: 13,
    draw: () => [only('glow', [
      path('M-32 -0.3L-1 -1.8Q1.5 0-1 1.8L-32 0.3Z', '#FFF1C7', { opacity: 0.6 }),
      circle(0, 0, 4.6, '#FFE9A8', { opacity: 0.3 }),
      circle(0, 0, 2, '#FFFBEF'),
    ])],
  },
  {
    id: 'critter.hotAirBalloon', title: 'A hot-air balloon, going nowhere at no speed at all.', kind: 'critter', tags: ['critter', 'craft'],
    gate: { lights: ['day', 'twilight'], conditions: ['clear', 'partlyCloudy'], maxWind: 'breezy' }, weight: 0.8,
    size: { w: 30, h: 42 }, lane: 'high', motion: 'drift', period: 44,
    draw: () => [
      stroke('M-4 4L-3 9.6M4 4L3 9.6', INK, 1),
      inked('M0 -24C-14 -24-15 -10-9 -2L-4 4H4L9 -2C15 -10 14 -24 0 -24Z', '#B8432F', 1.8),
      path('M0 -24C-5 -24-6 -8-3 4H3C6 -8 5 -24 0 -24Z', '#F3E7C6', { stroke: INK, strokeWidth: 1 }),
      path('M8 -21C12 -16 12 -7 7 0L9 -2C15 -10 14 -20 8 -21Z', '#6F3426', { opacity: 0.45 }),
      stroke('M-8 -19Q-10 -14-9 -9', '#E58E6A', 1.6),
      rect(-3.6, 9.4, 7.2, 5, '#9C7248', { stroke: INK, strokeWidth: 1.4 }),
    ],
  },
  {
    id: 'critter.blimp', title: 'A blimp, advertising nothing to nobody.', kind: 'critter', tags: ['critter', 'craft'],
    gate: { lights: ['day'], notConditions: ['thunderstorm', 'heavyRain', 'fog'], maxWind: 'breezy' }, weight: 0.5,
    size: { w: 62, h: 24 }, lane: 'sky', motion: 'drift', period: 48,
    draw: () => [
      inked('M-20 -3L-29 -11L-26 -1Z', '#9C9B8B', 1.5),
      inked('M-20 3L-29 11L-26 1Z', '#9C9B8B', 1.5),
      ellipse(0, 0, 26, 8.4, '#C9C3B0', { stroke: INK, strokeWidth: 2 }),
      path('M-22 3Q0 9.6 24 2Q20 7.6 0 8Q-18 7.6-22 3Z', '#9C9B8B', { opacity: 0.55 }),
      stroke('M-5 -7.8Q-6.4 0-5 7.8M5 -7.8Q6.4 0 5 7.8', INK, 1),
      stroke('M-14 -5Q0 -8.4 14 -5.6', '#F3E7C6', 1.6),
      rect(-5, 7.6, 10, 3.8, '#6E6F64', { stroke: INK, strokeWidth: 1.3 }),
    ],
  },
];
