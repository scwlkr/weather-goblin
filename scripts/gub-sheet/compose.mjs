// Turns the authored part markup into the documents the sheet ships: a flat
// render per state (what the app displays), a layered render with named,
// pivot-tagged groups, and one single-part document per animatable part.

import { armParts } from './parts/arms.mjs';
import { bodyParts } from './parts/body.mjs';
import { headParts } from './parts/head.mjs';
import { mouthParts } from './parts/mouth.mjs';
import { propMarkup } from './parts/props.mjs';
import { CANVAS } from './palette.mjs';
import { allOrder, partById } from './rig.mjs';
import { orderFor, stateConfig } from './states.mjs';

/** Markup for one state: its body, its head, and its props. */
export function stateParts(state) {
  const config = stateConfig(state);
  const parts = {
    ...bodyParts(),
    ...armParts(config.body),
    ...headParts(),
    ...mouthParts(config.head),
  };
  for (const id of [...config.behind, ...config.front]) {
    parts[id] = propMarkup(id);
  }
  return parts;
}

/**
 * The rig is the contract, so it is checked against the artwork rather than
 * trusted. Scoped to one state's own order: a prop belonging only to `rain` is
 * absent from `snow` by design, and that is not a disagreement.
 */
export function validateParts(parts, order) {
  const problems = [];
  for (const id of order) {
    if (!allOrder().some((part) => part.id === id)) {
      problems.push(`state part "${id}" is not in the rig`);
    }
    const markup = parts[id];
    if (markup === undefined) {
      problems.push(`state part "${id}" has no artwork`);
    }
  }
  for (const id of Object.keys(parts)) {
    if (!allOrder().some((part) => part.id === id)) {
      problems.push(`artwork part "${id}" is not in the rig`);
    }
  }
  return problems;
}

function document(body) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${CANVAS.width}" height="${CANVAS.height}" viewBox="0 0 ${CANVAS.width} ${CANVAS.height}">
${body}
</svg>`;
}

/** Flat artwork for a state: its parts in z-order, with no group wrapping. */
export function flatSvg(parts, state) {
  const body = orderFor(state)
    .map((id) => `  <g id="gub-${id}">${parts[id]}</g>`)
    .join('\n');
  return document(body);
}

/** Layered artwork: same pixels, but each part is a named, tagged group. */
export function layeredSvg(parts, state) {
  const body = orderFor(state)
    .map((id) => {
      const part = partById(id);
      const { x, y } = { x: part.pivot[0], y: part.pivot[1] };
      return [
        `  <!-- ${part.label} | pivot ${x},${y} | ${part.motion} -->`,
        `  <g id="gub-${id}" data-part="${id}" data-pivot-x="${x}" data-pivot-y="${y}" data-motion="${part.motion}">`,
        `    ${parts[id]}`,
        '  </g>',
      ].join('\n');
    })
    .join('\n');
  return document(body);
}

/** A single part on its own canvas, in exactly the same coordinate space. */
export function partSvg(parts, id) {
  partById(id);
  const markup = parts[id];
  if (markup === undefined) {
    throw new Error(`Cannot render unknown part: ${id}`);
  }
  return document(`  <g id="gub-${id}">${markup}</g>`);
}