/**
 * The temperature ladder: twenty-five bands, defined once in Fahrenheit,
 * breaking on the digit seven and spaced ten degrees apart.
 *
 * Reading a band: the band named 77 covers 68 through 77 inclusive. The band
 * named -3 covers -12 through -3 inclusive.
 *
 * The top band (117) is open above and the bottom band (-123) absorbs
 * everything below, so no reading ever falls through.
 *
 * Why those two endpoints: the ladder spans the range of temperatures actually
 * recorded on Earth. 134°F at Furnace Creek, Death Valley (1913-07-10) is the
 * WMO world record high; the top rung covers 108..117 and is open above, so it
 * absorbs that and anything hotter. -128.6°F at Vostok Station, Antarctica
 * (1983-07-21) is the WMO-confirmed world record low; the bottom rung covers
 * -132..-123 and is open below, so it absorbs that and anything colder. The
 * open ends are pure absorbers, which is the point: they guarantee a total
 * function without pretending the ladder stops being true at the edges.
 *
 * The ladder is applied after a single Celsius → Fahrenheit conversion, never
 * re-expressed as Celsius thresholds. The weather provider reports Celsius, and
 * the band edges land on fractional Celsius; converting once keeps every edge a
 * clean seven.
 */

/** One rung. `topF` is the inclusive upper edge; the band spans topF-9 .. topF. */
export interface TemperatureBand {
  readonly id: string;
  /** Inclusive upper edge in Fahrenheit. */
  readonly topF: number;
  /** True when this band also absorbs every reading above `topF`. */
  readonly openAbove: boolean;
  /** True when this band also absorbs every reading below `topF - 9`. */
  readonly openBelow: boolean;
}

const band = (
  topF: number,
  options: { openAbove?: boolean; openBelow?: boolean } = {}
): TemperatureBand => ({
  id: String(topF),
  topF,
  openAbove: options.openAbove === true,
  openBelow: options.openBelow === true,
});

/**
 * Descending, hottest to coldest. Adding or retuning a rung is a change to this
 * table alone; no consumer knows how many bands there are.
 *
 * The run crosses zero once, between the 7 band and the -3 band. That single rung
 * is the ladder's only one that does not end in a seven, because the spacing is
 * ten degrees and zero falls between two consecutive multiples of ten offset by
 * seven. Every other rung breaks on the digit seven as intended.
 */
export const TEMPERATURE_LADDER: readonly TemperatureBand[] = [
  band(117, { openAbove: true }),
  band(107),
  band(97),
  band(87),
  band(77),
  band(67),
  band(57),
  band(47),
  band(37),
  band(27),
  band(17),
  band(7),
  band(-3),
  band(-13),
  band(-23),
  band(-33),
  band(-43),
  band(-53),
  band(-63),
  band(-73),
  band(-83),
  band(-93),
  band(-103),
  band(-113),
  band(-123, { openBelow: true }),
];

export type TemperatureBandId = string;

export const TEMPERATURE_BAND_IDS: readonly TemperatureBandId[] =
  TEMPERATURE_LADDER.map((entry) => entry.id);

export function celsiusToFahrenheit(celsius: number): number {
  return (celsius * 9) / 5 + 32;
}

export function fahrenheitToCelsius(fahrenheit: number): number {
  return ((fahrenheit - 32) * 5) / 9;
}

/**
 * Total: every finite Fahrenheit reading lands in exactly one band.
 *
 * The band named 77 covers 68 through 77, so the band that owns a reading is the
 * coldest rung whose inclusive upper edge still reaches it. Walking the table
 * hottest-first and keeping the last match finds exactly that rung, which is why
 * this does not return early: the first rung that covers the reading is the
 * hottest one, not the coldest.
 *
 * Because the top rung is open above and the bottom rung is open below, no input
 * can fall through the end of the table.
 */
export function bandForFahrenheit(fahrenheit: number): TemperatureBand {
  let resolved = TEMPERATURE_LADDER[0];

  for (const entry of TEMPERATURE_LADDER) {
    if (fahrenheit <= entry.topF) {
      resolved = entry;
    }
  }

  // Unreachable for finite input: the last rung absorbs everything below it.
  // Reached only by NaN or Infinity, which the resolver screens before calling.
  return resolved;
}

/** Converts once, then applies the ladder. This is the provider path. */
export function bandForCelsius(celsius: number): TemperatureBand {
  return bandForFahrenheit(celsiusToFahrenheit(celsius));
}

/** Inclusive Fahrenheit span of a band, for labels and the studio. */
export function bandRangeF(bandId: TemperatureBandId): { lowF: number; highF: number } {
  const entry = TEMPERATURE_LADDER.find((candidate) => candidate.id === bandId);
  const topF = entry ? entry.topF : 0;
  return { lowF: topF - 9, highF: topF };
}

/**
 * e.g. "68-77°F". The open ends report the range they actually cover, so
 * "108°F and up" is what the top band means rather than "117 and up" — the band
 * starts at 108 and everything above that is absorbed too.
 */
export function describeBand(bandId: TemperatureBandId): string {
  const entry = TEMPERATURE_LADDER.find((candidate) => candidate.id === bandId);
  if (!entry) {
    return `${bandId}°F`;
  }

  const low = entry.topF - 9;

  if (entry.openAbove) {
    return `${low}°F and up`;
  }
  if (entry.openBelow) {
    return `${low}°F and down`;
  }
  return `${low} to ${entry.topF}°F`;
}