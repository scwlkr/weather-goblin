/**
 * Determinism. Every layer value in the composition is a pure function of its
 * inputs and a seed, so there is no runtime randomness anywhere in the app.
 *
 * The mood hold interval divides the hour, so bucket boundaries fall on the hour
 * and the half hour. WidgetKit timeline entries land on the hour and therefore
 * always land on a bucket boundary: app and widget agreement is structural
 * rather than a coincidence to be tested for.
 */

/** Fixed FNV-1a parameters, shared by every hash in the project. */
const FNV_OFFSET = 2166136261;
const FNV_PRIME = 16777619;

export function fnv1a(value: string): number {
  let result = FNV_OFFSET;

  for (let index = 0; index < value.length; index += 1) {
    result ^= value.charCodeAt(index);
    result = Math.imul(result, FNV_PRIME);
  }

  return result >>> 0;
}

/** Stable pick from a list, by hash of the given parts. */
export function seededIndex<T>(parts: readonly (string | number)[], length: number): number {
  if (length <= 0) {
    return 0;
  }
  return fnv1a(parts.join('|')) % length;
}

export function seededPick<T>(parts: readonly (string | number)[], values: readonly T[]): T {
  return values[seededIndex(parts, values.length)];
}

/**
 * The mood hold interval. A constant that divides the hour, chosen for exactly
 * that reason — see the note above. Mood and background gags both bucket on it,
 * so a reroll lands on the hour and the half hour.
 */
export const MOOD_HOLD_INTERVAL_MS = 30 * 60 * 1000;

if (60 * 60 * 1000 % MOOD_HOLD_INTERVAL_MS !== 0) {
  throw new Error('MOOD_HOLD_INTERVAL_MS must divide the hour for app/widget agreement.');
}

/**
 * How rare a background gag is. Present in roughly one bucket in twelve, so a
 * gag is a surprise rather than noise. Written as a divisor so tuning it is a
 * number change.
 */
export const BACKGROUND_GAG_RATE = 12;

if (!Number.isInteger(BACKGROUND_GAG_RATE) || BACKGROUND_GAG_RATE < 1) {
  throw new Error('BACKGROUND_GAG_RATE must be a positive integer.');
}

/** Bucket index for an instant: floor(timestamp / hold interval). */
export function moodBucket(timestampMs: number): number {
  return Math.floor(timestampMs / MOOD_HOLD_INTERVAL_MS);
}

/** YYYY-MM-DD in the given timezone. Defaults to the snapshot's own zone. */
export function dateKeyInZone(timestampMs: number, timezone: string): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  return formatter.format(new Date(timestampMs));
}

/**
 * Local hour in the given timezone, 0..23. Gub is nocturnal where the user is,
 * so time of day comes from the snapshot's zone rather than the device's.
 */
export function localHourInZone(timestampMs: number, timezone: string): number {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone,
    hour: '2-digit',
    hourCycle: 'h23',
  });

  return Number(formatter.format(new Date(timestampMs)));
}