import type { ConditionValue, LifecycleMode, MoodValue, TimeOfDayValue, WindValue } from './layers';

/**
 * Dialogue candidates, per layer.
 *
 * Each layer may contribute candidate lines. The resolver picks which contributing
 * layer speaks using the same seeded hash, so the displayed sentence always
 * describes something visible in the scene. This is a selection among
 * contributors, not a suppression: every candidate remains legal, the seed just
 * decides who talks this time.
 *
 * Lifecycle copy is unchanged from the shipped implementation.
 */

const lines = (...values: string[]) => values;

/** Wind severity dialogue. Carries the shipped `windy` / `extremeWind` copy. */
export const WIND_DIALOGUE: Record<WindValue, readonly string[]> = {
  calm: lines('AIR BEHAVING.', 'NOT A BREATH.', 'WIND IS BEING POLITE.'),
  breezy: lines('AIR IS CHATTING.', 'SLIGHT BREEZE. SLIGHT JUDGEMENT.', 'SOMETHING MOVED MY EAR.'),
  windy: lines('AIR TOO FAST.', 'EARS ARE NOW SAILS.', 'WIND STOLE MY POSTURE.', 'HOLDING ON TO TODAY.'),
  gale: lines('AIR IS ANGRY NOW.', 'WORLD IS PUSHING.', 'HOLDING ON TO EVERYTHING.', 'GALE HAS MY WHOLE BODY.'),
  extreme: lines(
    'I LIVE IN SKY NOW.',
    'GROUND HAS ABANDONED ME.',
    'TOO MUCH AIR.',
    'SEND HEAVIER GOBLIN.'
  ),
};

/** Sky dialogue. Carries the shipped condition copy verbatim. */
export const CONDITION_DIALOGUE: Record<ConditionValue, readonly string[]> = {
  clear: lines('SUN TOO CLOSE.', 'SKY HAS NO CEILING.', 'LIGHT EVERYWHERE. RUDE.', 'NOT A CLOUD TO BLAME.'),
  partlyCloudy: lines('SUN HIDING BADLY.', 'CLOUDS DOING HALF JOB.', 'SKY UNDECIDED.', 'SOME SHADE. NOT ENOUGH.'),
  cloudy: lines('SKY IS ONE BIG CLOUD.', 'SUN HAS LEFT ME.', 'GRAY. VERY COMMITTED.', 'CEILING LOOKS LOW.'),
  fog: lines('WHERE WORLD?', 'AIR HIDES EVERYTHING.', 'I CAN SEE MAYBE.', 'VERY PRIVATE WEATHER.'),
  rain: lines('BAD WATER.', 'SKY LEAKING AGAIN.', 'EVERYTHING SLIGHTLY WET.', 'I DID NOT ASK FOR BATH.'),
  heavyRain: lines('UMBRELLA HAS FAILED.', 'TOO MUCH BAD WATER.', 'SKY ATTACKING GROUND.', 'I AM MOSTLY PUDDLE.'),
  sleet: lines('WATER HAS TEETH.', 'SKY THROWING PEBBLES.', 'RAIN BUT MEANER.', 'TINY ICE BETRAYAL.'),
  snow: lines('GROUND ATE MY LEGS.', 'COLD DUST EVERYWHERE.', 'WORLD HAS GONE WHITE.', 'I HAVE BECOME A HILL.'),
  thunderstorm: lines('SKY ANGRY.', 'BUCKET PROTECTS BRAIN.', 'LOUD CLOUDS. BAD CLOUDS.', 'THUNDER KNOWS MY NAME.'),
};

/** Mood dialogue. Moods are the sillier register. */
export const MOOD_DIALOGUE: Record<MoodValue, readonly string[]> = {
  content: lines('THIS IS FINE.', 'GUB IS COMFORTABLE.', 'NOTHING TO REPORT. GOOD NOTHING.'),
  silly: lines('GUB IS BEING SILLY NOW.', 'NO REASON. STILL DOING IT.', 'VERY FUNNY. TRUST ME.'),
  sad: lines('GUB IS A LITTLE SAD.', 'MISSING THE SUN.', 'THIS IS FINE. (NOT FINE.)'),
  weird: lines('SOMETHING IS NOT QUITE RIGHT.', 'SKY HAS A SHAPE I DO NOT KNOW.', 'GUB IS BEING WEIRD.'),
  derp: lines('GUB HAS DERPPED.', 'EYES ARE DOING THEIR OWN THING.', 'VERY DERPY IN HERE.'),
  sixtySeven: lines('SIXTY-SEVEN. NO EXPLANATION.', 'GUB IS BEING SEVEN.', 'ARM HAS A NUMBER IN IT.'),
  dab: lines('DAB. REGRETTED NOTHING.', 'GUB IS DABBING.', 'ARM IS NOW A STATEMENT.'),
};

/** Time-of-day dialogue. */
export const BACKGROUND_DIALOGUE: Record<TimeOfDayValue, readonly string[]> = {
  night: lines('NIGHT. EVENING. SAME.', 'WORLD IS CLOSED.', 'GUB IS AWAKE. UNFORTUNATELY.'),
  dawn: lines('SKY IS DECIDING.', 'EARLY LIGHT. SUSPICIOUS.', 'MORNING HAS NOT AGREED YET.'),
  morning: lines('MORNING HAS ARRIVED.', 'SKY IS BEING POLITE.', 'LIGHT IS NEW TODAY.'),
  midday: lines('SUN IS DIRECT.', 'HIGH SKY. NO FILTER.', 'MIDDAY HAS NO SHADOW.'),
  afternoon: lines('LIGHT IS GOING YELLOW.', 'AFTERNOON IS LONG.', 'SUN IS TIRED.'),
  dusk: lines('SKY IS MAKING DECISIONS.', 'DUSK IS A MOOD.', 'LIGHT IS LEAVING GRACEFULLY.'),
  evening: lines('EVENING AGAIN.', 'WORLD IS COOLING DOWN.', 'SKY IS GOING TO BED.'),
};

/**
 * Temperature dialogue, derived from the band so the ladder stays the only place
 * a band is defined. Each band gets its own line set keyed by its id.
 */
export const TEMPERATURE_DIALOGUE: Record<string, readonly string[]> = {
  117: lines('GUB IS NOW SOUP.', 'DEGREES ARE ILLEGAL.', 'SUN HAS WON.', 'AIR IS ALSO OVEN.'),
  107: lines('THIS IS TOO HOT.', 'SHADE IS A MYTH.', 'GUB IS DRYING OUT.'),
  97: lines('TOO MANY DEGREES.', 'SUN TOO CLOSE.', 'GUB IS OVERHEATING.'),
  87: lines('GUB IS STICKING TO THINGS.', 'VERY HOT. VERY BAD.', 'PANTS UNCOMFORTABLE.'),
  77: lines('SUN HAS NO CHILL.', 'IT IS HOT ENOUGH TO NOTICE.', 'SHADE EXISTS SOMEWHERE.'),
  67: lines('QUITE WARM ACTUALLY.', 'SUN IS WORKING.', 'GUB IS COMFORTABLE. RARE.'),
  57: lines('WARM. NICE.', 'NOT BAD AT ALL.', 'GUB IS PLEASED WITH SUN.'),
  47: lines('TEMPERATURE IS REASONABLE.', 'THIS IS FINE.', 'GUB IS NEUTRAL.'),
  37: lines('MILD. GOOD.', 'SKY IS BEING FAIR.', 'NOT TOO MUCH OF ANYTHING.'),
  27: lines('COOL ENOUGH.', 'A LITTLE CHILL.', 'GUB IS APPROVING.'),
  17: lines('SLIGHTLY COLD.', 'AIR HAS OPINIONS NOW.', 'GUB IS MENTIONING IT.'),
  7: lines('CHILLY ENOUGH TO NOTICE.', 'AIR BITES SLIGHTLY.', 'GUB IS BRACING.'),
  '-3': lines('TEETH VERY BUSY.', 'COLD HAS ARRIVED.', 'WHY BREATH VISIBLE?'),
  '-13': lines('COLD IS NOW THE TOPIC.', 'TOES HAVE RESIGNED.', 'GUB IS COLD.'),
  '-23': lines('AIR BITES.', 'EVERYTHING HURTS.', 'GUB IS VERY COLD.'),
  '-33': lines('FREEZING.', 'GUB HAS FROZEN.', 'THOUGHTS ARE ICE NOW.'),
  '-43': lines('NO WARMTH DETECTED.', 'GUB IS A FROZEN THING.', 'RETURN ME IN SPRING.'),
  '-53': lines('DEEP FREEZE NOW.', 'GUB IS PART OF THE ICE.', 'COLD HAS WON.'),
  '-63': lines('THIS IS NOT WEATHER, THIS IS A THREAT.', 'GUB IS STONE.', 'VERY COLD. TOO COLD.'),
  '-73': lines('BITTER.', 'GUB HAS STOPPED MOVING.', 'COLD IS PERSONAL NOW.'),
  '-83': lines('GUB IS FROZEN SOLID.', 'THIS IS BITTER.', 'COLD HAS TAKEN EVERYTHING.'),
  '-93': lines('GUB IS PART OF THE LANDSCAPE.', 'NOTHING IS MOVING HERE.', 'BITTER THAN BITTER.'),
  '-103': lines('PERMAFROST.', 'GUB IS NOW A LANDSCAPE FEATURE.', 'NO. STILL NO.'),
  '-113': lines('ABSOLUTE COLD.', 'GUB IS A WEATHER RECORD.', 'THIS IS NOW STATISTICS.'),
  '-123': lines('GUB HAS LEFT THE BUILDING.', 'THIS IS NOT A TEMPERATURE.', 'COLD ENDED THE CONVERSATION.'),
};

/** Lifecycle dialogue, unchanged from the shipped implementation. */
export const LIFECYCLE_DIALOGUE: Record<LifecycleMode, readonly string[]> = {
  loading: lines('GUB LOOKING OUTSIDE…'),
  offline: lines('GUB LOST CONTACT WITH ATMOSPHERE.'),
  locationDenied: lines('GUB DOES NOT KNOW WHERE HE IS.'),
  weatherError: lines('GUB CANNOT READ SKY.'),
  confused: lines(
    'GUB REFUSES TO COMMENT.',
    'SKY MAKES NO SENSE.',
    'WEATHER IS SUSPICIOUS.',
    'ATMOSPHERE HIDES TRUTH.'
  ),
};