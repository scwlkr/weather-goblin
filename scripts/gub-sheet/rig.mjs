// The rig: the single source of truth for which parts exist, what they are
// called, which end of the body they belong to, and where their rotation pivot
// sits in the 1024x1024 sheet space.
//
// Conventions that downstream tooling relies on:
//  - `id` is stable and is used verbatim as the SVG group id, the PNG filename
//    and the animation handle. Never rename one without renaming all three.
//  - `pivot` is the joint the part rotates around, in sheet space. It is chosen
//    so that a part at rest sits in the same place as the flat artwork, which
//    is what lets parts and flat renders be compared pixel for pixel.
//  - `side` is anatomical, so `left` is the character's left and appears on the
//    right of the sheet. `screenSide` is included so nobody has to guess.
//
// Body parts belong to every state. Prop parts carry the states they appear in;
// membership is resolved by scripts/gub-sheet/states.mjs, which also owns
// z-order, so this file stays a declaration of parts rather than of scenes.

const bodyPart = (id, group, label, side, screenSide, pivot, motion) => ({
  id,
  group,
  label,
  side,
  screenSide,
  pivot,
  motion,
});

const prop = (id, label, pivot, motion) => ({
  id,
  group: 'prop',
  label,
  side: 'centre',
  screenSide: 'centre',
  pivot,
  motion,
});

const parts = [
  bodyPart('ear-right', 'head', "Gub's right ear (screen left)", 'right', 'left', [354, 340], 'flick'),
  bodyPart('ear-left', 'head', "Gub's left ear (screen right)", 'left', 'right', [670, 340], 'flick'),
  bodyPart('arm-right', 'body', "Gub's right arm (screen left, far side of the pose)", 'right', 'left', [434, 594], 'swing'),
  bodyPart('leg-right', 'body', "Gub's right leg", 'right', 'right-of-centre', [566, 786], 'step'),
  bodyPart('foot-right', 'body', "Gub's right foot", 'right', 'right', [612, 916], 'step'),
  bodyPart('leg-left', 'body', "Gub's left leg", 'left', 'left-of-centre', [458, 786], 'step'),
  bodyPart('foot-left', 'body', "Gub's left foot", 'left', 'left', [412, 916], 'step'),
  bodyPart('torso', 'body', 'Torso and belly', 'centre', 'centre', [512, 616], 'breathe'),
  bodyPart('tunic', 'body', 'Tunic, drawn over the torso', 'centre', 'centre', [512, 592], 'breathe'),
  bodyPart('arm-left', 'body', "Gub's left arm (screen right, near side of the pose)", 'left', 'right', [590, 594], 'swing'),
  bodyPart('head', 'head', 'Skull, cheeks and jaw', 'centre', 'centre', [514, 604], 'bob'),
  bodyPart('eye-right', 'face', "Gub's right eye", 'right', 'left', [443, 362], 'blink'),
  bodyPart('brow-right', 'face', "Gub's right brow", 'right', 'left', [447, 300], 'expression'),
  bodyPart('eye-left', 'face', "Gub's left eye", 'left', 'right', [581, 362], 'blink'),
  bodyPart('brow-left', 'face', "Gub's left brow", 'left', 'right', [577, 300], 'expression'),
  bodyPart('nose', 'face', 'Nose, including nostrils', 'centre', 'centre', [516, 424], 'expression'),
  bodyPart('freckles', 'face', 'Warts and freckles', 'centre', 'centre', [512, 460], 'none'),
  bodyPart('mouth', 'face', 'Mouth, tusks and lower lip', 'centre', 'centre', [516, 558], 'talk'),
  bodyPart('hair', 'head', 'Head hair and stray strands', 'centre', 'centre', [512, 230], 'bob'),

  prop('prop-umbrella', 'Leaf umbrella held above the head', [404, 250], 'none'),
  prop('prop-bucket', 'Inverted bucket over the head', [512, 200], 'none'),
  prop('prop-scarf', 'Scarf around the neck', [512, 640], 'none'),
  prop('prop-sun', 'Sun behind the head', [812, 188], 'none'),
  prop('fx-rain', 'Falling rain', [512, 300], 'none'),
  prop('fx-lightning', 'Lightning behind the head', [560, 190], 'none'),
  prop('fx-snowdrift', 'Snowdrift covering the lower body', [512, 780], 'none'),
  prop('fx-snowfall', 'Falling snow', [512, 500], 'none'),
  prop('fx-sweat', 'Sweat on the face', [512, 470], 'none'),
  prop('fx-frost', 'Frost marks and breath', [512, 560], 'none'),
  prop('fx-windlines', 'Wind streaks behind the figure', [512, 420], 'none'),
  prop('fx-leaves', 'Leaves blowing past', [512, 420], 'none'),
  prop('fx-fog', 'Fog banks across the figure', [512, 500], 'none'),
  prop('fx-shadow', 'Ground shadow, opt-in', [512, 990], 'ground'),
];

const byId = new Map(parts.map((part) => [part.id, part]));

export const PARTS = parts;

export function partIds() {
  return parts.map((part) => part.id);
}

export function partById(id) {
  const part = byId.get(id);
  if (!part) {
    throw new Error(`Unknown Gub part: ${id}`);
  }
  return part;
}

export function allOrder() {
  return parts;
}

/**
 * Serializable rig description, written to assets/gub/rig.json.
 * `states` on each part records which state renders it.
 */
export function rigDocument({ canvas, stroke, states, membership, orders }) {
  return {
    version: 2,
    character: 'gub',
    canvas: { width: canvas.width, height: canvas.height, stroke },
    appArt: 'assets/gub/<state>.png',
    partPrefix: 'assets/gub/sheet/<state>/parts/<id>.png',
    states,
    zOrder: orders,
    notes: [
      'Anatomical sides: "left" is the character left, drawn on the right of the sheet.',
      'Pivots are in sheet space and are the rotation origin for that part.',
      'zOrder lists each state back to front.',
      'Re-composing a state\'s parts in its zOrder must reproduce that state\'s flat render exactly.',
      'assets/gub/<state>.png is what the app and the widget display.',
    ],
    parts: parts.map((part) => ({
      id: part.id,
      group: part.group,
      label: part.label,
      side: part.side,
      screenSide: part.screenSide,
      pivot: { x: part.pivot[0], y: part.pivot[1] },
      motion: part.motion,
      optIn: part.optIn === true,
      states: membership[part.id] ?? states,
    })),
  };
}