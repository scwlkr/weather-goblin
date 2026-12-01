/**
 * Variety: the seed the art kit draws from.
 *
 * The state layer owns *when* things change; the art kit (src/art/kit) owns
 * *what* is drawn. A scene carries only this small record, and every art pick is
 * a pure function of it plus the layer values, so the app, the widget timeline,
 * the studio and the CLI independently draw the same picture for the same
 * moment. There is still no runtime randomness anywhere.
 *
 * Two cadences:
 *   seed  changes every mood bucket (30 minutes): critters, clouds, held items.
 *   slow  changes every six buckets (3 hours): the place Gub is standing in and
 *         what Gub is wearing. Both divide the hour, so widget entries always
 *         land on a boundary.
 */

export const SEASON_VALUES = ['spring', 'summer', 'autumn', 'winter'] as const;
export type SeasonValue = (typeof SEASON_VALUES)[number];

export const HOLIDAY_VALUES = ['none', 'newYear', 'valentine', 'halloween', 'winterLights'] as const;
export type HolidayValue = (typeof HOLIDAY_VALUES)[number];

export interface SceneVariety {
  /** Fast cadence seed (one mood bucket). */
  seed: string;
  /** Slow cadence seed (three hours). */
  slow: string;
  season: SeasonValue;
  holiday: HolidayValue;
  /** Lunar phase 0..1: 0 new, 0.5 full. Real, from the observation instant. */
  moon: number;
  /**
   * Authoring pins: force a pick by id (studio audition, CLI review). Never set
   * by the resolver for real weather.
   */
  pin?: VarietyPins;
}

export type VarietyPin = 'biome' | 'far' | 'skyfx' | 'celestial' | 'critter' | 'hat' | 'face' | 'neck' | 'held' | 'chest' | 'tunic';
export type VarietyPins = Partial<Record<VarietyPin, string>>;

/** Buckets per slow block. 6 × 30 min = 3 hours, which divides the day. */
export const SLOW_BLOCK_BUCKETS = 6;

const SYNODIC_DAYS = 29.530588853;
/** A reference new moon: 2000-01-06 18:14 UTC. */
const REFERENCE_NEW_MOON_MS = Date.UTC(2000, 0, 6, 18, 14);

export function moonPhaseAt(timestampMs: number): number {
  const days = (timestampMs - REFERENCE_NEW_MOON_MS) / 86_400_000;
  const phase = (days / SYNODIC_DAYS) % 1;
  return Number((phase < 0 ? phase + 1 : phase).toFixed(4));
}

/**
 * IANA zones south of the equator. There is no latitude on a snapshot, and the
 * zone is the one location signal the resolver already trusts for time of day.
 */
const SOUTHERN_PREFIXES = [
  'Australia/', 'Antarctica/', 'America/Argentina/', 'Pacific/Auckland', 'Pacific/Chatham', 'Pacific/Fiji',
  'Pacific/Tongatapu', 'Pacific/Apia', 'Pacific/Noumea', 'Pacific/Port_Moresby', 'Pacific/Efate', 'Pacific/Tahiti',
  'America/Santiago', 'America/Sao_Paulo', 'America/Montevideo', 'America/Asuncion', 'America/La_Paz', 'America/Lima',
  'America/Buenos_Aires', 'America/Punta_Arenas', 'America/Recife', 'America/Bahia', 'America/Fortaleza', 'America/Manaus',
  'America/Cuiaba', 'America/Campo_Grande', 'America/Porto_Velho', 'America/Belem', 'America/Maceio',
  'Africa/Johannesburg', 'Africa/Maputo', 'Africa/Harare', 'Africa/Windhoek', 'Africa/Gaborone', 'Africa/Lusaka',
  'Africa/Luanda', 'Africa/Lubumbashi', 'Africa/Blantyre', 'Africa/Maseru', 'Africa/Mbabane', 'Africa/Dar_es_Salaam',
  'Indian/Mauritius', 'Indian/Reunion', 'Indian/Antananarivo', 'Indian/Mayotte', 'Atlantic/Stanley', 'Atlantic/St_Helena',
];

export function isSouthernZone(timezone: string): boolean {
  return SOUTHERN_PREFIXES.some((prefix) => timezone === prefix || timezone.startsWith(prefix));
}

/** Local month (1..12) and day in the given zone. Falls back to UTC on a bad zone. */
function localMonthDay(timestampMs: number, timezone: string): { month: number; day: number } {
  let parts: Intl.DateTimeFormatPart[];
  try {
    parts = new Intl.DateTimeFormat('en-CA', { timeZone: timezone, month: '2-digit', day: '2-digit' }).formatToParts(new Date(timestampMs));
  } catch {
    parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'UTC', month: '2-digit', day: '2-digit' }).formatToParts(new Date(timestampMs));
  }
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? '1');
  return { month: value('month'), day: value('day') };
}

/** Meteorological seasons, flipped south of the equator. */
export function seasonFor(month: number, southern: boolean): SeasonValue {
  const north: SeasonValue = month >= 3 && month <= 5 ? 'spring' : month >= 6 && month <= 8 ? 'summer' : month >= 9 && month <= 11 ? 'autumn' : 'winter';
  if (!southern) return north;
  return ({ spring: 'autumn', summer: 'winter', autumn: 'spring', winter: 'summer' } as const)[north];
}

/** Calendar windows. Small on purpose: a holiday is a treat, not a theme. */
export function holidayFor(month: number, day: number): HolidayValue {
  if ((month === 12 && day === 31) || (month === 1 && day <= 2)) return 'newYear';
  if (month === 2 && (day === 13 || day === 14)) return 'valentine';
  if (month === 10 && day >= 24) return 'halloween';
  if (month === 12 && day >= 10 && day <= 30) return 'winterLights';
  return 'none';
}

export function varietyFor(input: {
  timestampMs: number;
  timezone: string;
  bucket: number;
  override?: Partial<SceneVariety>;
}): SceneVariety {
  const { month, day } = localMonthDay(input.timestampMs, input.timezone);
  const derived: SceneVariety = {
    seed: `v${input.bucket}`,
    slow: `s${Math.floor(input.bucket / SLOW_BLOCK_BUCKETS)}`,
    season: seasonFor(month, isSouthernZone(input.timezone)),
    holiday: holidayFor(month, day),
    moon: moonPhaseAt(input.timestampMs),
  };
  const override = input.override ?? {};
  // A single override seed drives both cadences, so the studio's shuffle moves
  // everything at once.
  const seed = override.seed ?? derived.seed;
  return {
    ...derived,
    ...override,
    seed,
    slow: override.slow ?? (override.seed !== undefined ? override.seed : derived.slow),
  };
}

/** Lifecycle scenes have no observation, so they share one calm, fixed picture. */
export const LIFECYCLE_VARIETY: SceneVariety = Object.freeze({
  seed: 'lifecycle',
  slow: 'lifecycle',
  season: 'summer',
  holiday: 'none',
  moon: 0.5,
});
