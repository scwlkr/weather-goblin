import type { PrimitiveNode } from '../../../../animation/procedural/types';
import { circle, ellipse, group, inked, only, path, rect, stroke } from '../../shapes';
import type { AmbientItem } from '../../types';

/**
 * Critters and gags on the ambient plane, behind Gub. Units are points; the
 * hero frame is about 360 × 380 pt. Drawn around a centre origin, facing right
 * (the renderer mirrors for leftward motion). Ink outlines 1.2–2.2 pt: these
 * are small, so silhouettes are bold and details are a dot or two. `t` is
 * seconds, for flapping; keep each drawing under ~30 nodes.
 *
 * Night readability: the composer relights everything, so a brown fox at night
 * is a dark shape on a dark hill. Night company carries a `glow` rim (moonlight
 * on the top edge) and eyeshine, which are not relit.
 *
 * Lanes: `high` the sky over Gub's head, `sky` the strip above the temperature,
 * `low` beside Gub's body, `ground` the meadow, `everywhere` falling things.
 * Everyday company weighs 1–3; jokes 0.2–0.5; holiday treats more, since their
 * window is short.
 */
export const INK = '$ink';
export const n = (value: number) => value.toFixed(1);
export const DARK = ['twilight', 'night'] as const;
export const flapOf = (t: number, speed: number, index: number) => Math.sin(t * speed + index * 1.9);
/** Moonlight on a top edge: only after dark, never relit. */
export const rim = (d: string) => only('glow', [stroke(d, '#DCE4E6', 1.1, { opacity: 0.55 })]);
/** Eyeshine after dark. */
export const shine = (x: number, y: number, r = 1, color = '#E9F2C9') => only('glow', [circle(x, y, r, color)]);

/** A broad flapping wing from the shoulder (front x0, back x1) to a tip. */
export const wing = (tipX: number, tipY: number, x0 = 3, x1 = -5) =>
  `M${x0} -1.5C${n(x0 - 1)} ${n(tipY * 0.5)} ${n(tipX + 3)} ${n(tipY)} ${n(tipX)} ${n(tipY)}C${n(tipX - 3)} ${n(tipY + 2)} ${n(x1 + 1)} ${n(tipY * 0.3)} ${x1} -0.5Z`;

export interface Plumage { body: string; wing: string; head?: string; belly?: string; beak: string; eye?: string }

/** A small bird in flight, side on, facing right. */
export function flyer(p: Plumage, t: number, index: number, speed = 13, lift = 1): PrimitiveNode[] {
  const f = flapOf(t, speed, index) * lift, tipY = -1 - 10 * f, tipX = -7 + 2 * Math.abs(f);
  return [
    inked('M-5 -1L-12.5 -4Q-11.5 0-12.5 2.5L-5 2Z', p.wing, 1.7),
    ellipse(0, 0, 7.5, 4.4, p.body, { stroke: INK, strokeWidth: 1.8 }),
    ...(p.belly ? [path('M-5 1.6Q0 5 6 1.4Q1 3.2-5 1.6Z', p.belly)] : []),
    circle(6.4, -2.4, 3.7, p.head ?? p.body, { stroke: INK, strokeWidth: 1.8 }),
    inked('M9.6 -3.4L13.4 -1.9L9.7 -0.6Z', p.beak, 1.2),
    circle(7.4, -3.2, 1.05, p.eye ?? INK),
    inked(wing(tipX, tipY), p.wing, 1.7),
    rim('M-6 -3.2Q0 -5.6 5 -5.8'),
  ];
}

/** An owl in flight: round head turned to us, slow heavy wingbeats, lamp eyes after dark. */
export function owl(c: { body: string; shade: string; face: string; spot?: string }, t: number, index: number): PrimitiveNode[] {
  const f = flapOf(t, 5, index), tipY = -3 - 10 * f;
  return [
    inked(`M-2 -2Q-10 ${n(tipY * 0.6)} -15 ${n(tipY)}Q-8 ${n(tipY * 0.2 + 3)} 1 3Z`, c.shade, 1.8),
    inked('M-10 2Q-9 -6 0 -6.5Q8 -6 8 1Q6 8-2 8Q-9 7.5-10 2Z', c.body, 1.9),
    ...(c.spot ? [stroke('M-6 1.5h1M-3 4h1M-1 0.5h1', c.spot, 1.6)] : []),
    inked('M1.5 -10.5L1 -14.5L4.2 -11.6Z', c.body, 1.4),
    inked('M9.5 -10.5L11 -14.5L7.8 -11.6Z', c.body, 1.4),
    circle(5.5, -6.5, 6.6, c.body, { stroke: INK, strokeWidth: 1.9 }),
    ellipse(5.6, -6, 4.8, 4, c.face),
    only('day', [circle(3.5, -6.6, 1.9, '#E9D27A', { stroke: INK, strokeWidth: 0.9 }), circle(7.8, -6.6, 1.9, '#E9D27A', { stroke: INK, strokeWidth: 0.9 }), circle(3.8, -6.4, 0.9, INK), circle(8.1, -6.4, 0.9, INK)]),
    only('glow', [circle(3.5, -6.6, 2, '$glow'), circle(7.8, -6.6, 2, '$glow'), circle(3.8, -6.4, 0.9, INK), circle(8.1, -6.4, 0.9, INK)]),
    inked('M5.7 -5L6.6 -2.8L4.8 -3.4Z', '#C9A35A', 1),
    inked(`M-5 0Q-9 ${n(tipY * 0.5 + 2)} -13 ${n(tipY + 3)}Q-5 ${n(tipY * 0.2 + 5)} 2 3Z`, c.shade, 1.8),
    rim('M-8 -2.5Q-3 -7 1 -11.6Q5.5 -13.5 10 -10'),
  ];
}

/** A bat, seen from below: two scalloped wings and a pair of ears. */
export function bat(t: number, index: number, fill: string): PrimitiveNode[] {
  const y = -6 * flapOf(t, 17, index);
  const wing = (s: number) => `M${n(1.5 * s)} -0.5Q${n(6 * s)} ${n(-5 + y)} ${n(12 * s)} ${n(-4 + y)}Q${n(10.4 * s)} ${n(-1 + y * 0.5)} ${n(11 * s)} ${n(1.6 + y * 0.3)}Q${n(8.6 * s)} ${n(0.5 + y * 0.2)} ${n(7.2 * s)} ${n(2.6 + y * 0.1)}Q${n(4.6 * s)} 1 ${n(1.5 * s)} 2Z`;
  return [
    inked(wing(1), fill, 1.5), inked(wing(-1), fill, 1.5),
    inked('M-2.6 -1.5L-2.4 -5.6L-0.9 -3.6H0.9L2.4 -5.6L2.6 -1.5Q2.6 2.5 0 3.4Q-2.6 2.5-2.6 -1.5Z', fill, 1.5),
    only('glow', [circle(-1, -1.7, 0.6, '#F2E2A0'), circle(1, -1.7, 0.6, '#F2E2A0')]),
    rim(`M-11 ${n(-4 + y)}Q-5 ${n(-5.5 + y)} -2 -4M2 -4Q5 ${n(-5.5 + y)} 11 ${n(-4 + y)}`),
  ];
}

/** Top-down flapping wings around a body (butterflies, moths). */
export function wings(t: number, speed: number, fore: string, hind: string, fill: string, shade: string, width = 1.4): PrimitiveNode[] {
  const open = (0.35 + 0.65 * Math.abs(Math.sin(t * speed))).toFixed(2);
  const half = (sx: number) => group([inked(fore, fill, width), inked(hind, shade, width)], { transform: `scale(${sx < 0 ? '-' : ''}${open} 1)` });
  return [half(1), half(-1)];
}

export const LEAF = ['$leaf', '$leafAlt', '$leafLight', '$leafDark'];
