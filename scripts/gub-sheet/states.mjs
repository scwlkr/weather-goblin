// Per-state composition.
//
// One body, one rig, eight states. Each state says which arm pose and mouth it
// uses, which prop layers it adds, and which base parts it omits. The body is
// never redrawn per state, so the states stay interchangeable and a fix to Gub
// lands in all eight at once.

/**
 * Base z-order, back to front. Props are inserted around this rather than
 * interleaved by index, so adding a prop never renumbers the body.
 */
export const BASE_ORDER = [
  'ear-right',
  'ear-left',
  'arm-right',
  'leg-right',
  'foot-right',
  'leg-left',
  'foot-left',
  'torso',
  'tunic',
  'arm-left',
  'head',
  'eye-right',
  'brow-right',
  'eye-left',
  'brow-left',
  'nose',
  'freckles',
  'mouth',
  'hair',
];

/** @type {Record<string, {behind?: string[], front?: string[], omit?: string[], body?: object, head?: object, transform?: string}>} */
const STATES = {
  // Clear, cloudy, loading, offline, denied location, weather error and
  // confused all resolve to this art key. It is the reference pose and the
  // fallback, so it stays the plainest state in the set.
  neutral: {},

  heat: {
    behind: ['prop-sun'],
    front: ['fx-sweat'],
    head: { mouth: 'pant' },
  },

  rain: {
    front: ['prop-umbrella', 'fx-rain'],
    // The raised arm is what sells holding the umbrella; without it the prop
    // reads as hovering above him.
    body: { armRight: 'raise' },
  },

  storm: {
    behind: ['fx-lightning'],
    front: ['prop-bucket'],
  },

  snow: {
    // Snow lives in the shared terrain, not in an outlined figure prop.
    front: ['fx-snowfall'],
  },

  wind: {
    behind: ['fx-windlines'],
    front: ['fx-leaves'],
    body: { armLeft: 'out' },
    // No whole-figure lean here, unlike the shipped wind art. A baked rotate
    // would mean the wind part PNGs no longer share the sheet space the other
    // seven states use, so the rig could not stay interchangeable and the
    // recompose check would not mean anything across states. The lean is left
    // to the animator, who can rotate the whole figure about the hip pivot.
  },

  cold: {
    front: ['prop-scarf', 'fx-frost'],
    head: { mouth: 'chatter' },
  },

  fog: {
    front: ['fx-fog'],
    head: { mouth: 'small' },
  },
};

export const STATE_KEYS = Object.keys(STATES);

export function stateConfig(state) {
  const config = STATES[state];
  if (!config) {
    throw new Error(`Unknown Gub state: ${state}`);
  }
  return {
    behind: config.behind ?? [],
    front: config.front ?? [],
    omit: config.omit ?? [],
    body: config.body ?? {},
    head: config.head ?? {},
  };
}

/** Full back-to-front part order for a state. */
export function orderFor(state) {
  const config = stateConfig(state);
  const body = BASE_ORDER.filter((id) => !config.omit.includes(id));
  return [...config.behind, ...body, ...config.front];
}

/** Every part id any state references, for rig validation. */
export function allStatePartIds() {
  const ids = new Set(BASE_ORDER);
  for (const state of STATE_KEYS) {
    const config = stateConfig(state);
    for (const id of [...config.behind, ...config.front]) {
      ids.add(id);
    }
  }
  return [...ids];
}