import { fnv1a } from '../../state/seed';

/**
 * Seeded randomness for the art kit. A Rand is created from string parts with
 * the project's one hash (FNV-1a) and advanced with mulberry32, so a stream is a
 * pure function of its parts. Never reach for Math.random in art.
 */
export interface Rand {
  next(): number;
  range(min: number, max: number): number;
  int(min: number, max: number): number;
  chance(probability: number): boolean;
  pick<T>(values: readonly T[]): T;
  /** A child stream that does not disturb this one. */
  fork(...parts: (string | number)[]): Rand;
}

export function rand(...parts: (string | number)[]): Rand {
  const key = parts.join('|');
  let state = fnv1a(key) || 0x9e3779b9;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  const self: Rand = {
    next,
    range: (min, max) => min + (max - min) * next(),
    int: (min, max) => Math.floor(min + (max - min + 1) * next()),
    chance: (probability) => next() < probability,
    pick: (values) => values[Math.floor(next() * values.length) % Math.max(1, values.length)],
    fork: (...more) => rand(key, ...more),
  };
  return self;
}

/** Weighted pick. Returns undefined only for an empty list. */
export function weighted<T extends { weight?: number }>(values: readonly T[], random: Rand): T | undefined {
  const total = values.reduce((sum, value) => sum + (value.weight ?? 1), 0);
  if (!values.length || total <= 0) return undefined;
  let roll = random.next() * total;
  for (const value of values) {
    roll -= value.weight ?? 1;
    if (roll < 0) return value;
  }
  return values[values.length - 1];
}

/** Up to `count` distinct weighted picks. */
export function weightedDistinct<T extends { weight?: number }>(values: readonly T[], count: number, random: Rand): T[] {
  const pool = [...values];
  const picked: T[] = [];
  while (pool.length && picked.length < count) {
    const value = weighted(pool, random);
    if (!value) break;
    picked.push(value);
    pool.splice(pool.indexOf(value), 1);
  }
  return picked;
}
