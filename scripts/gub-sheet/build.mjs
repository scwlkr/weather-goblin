// Entry point for the rigged Gub asset sheet.
//
//     node scripts/gub-sheet/build.mjs
//
// Writes, for every state:
//   assets/gub/<state>.png                  the flat render the app and widget display
//   assets/gub/sheet/<state>/layered.svg    the same pixels as named, pivot-tagged groups
//   assets/gub/sheet/<state>/parts/<id>.png one transparent 1024x1024 layer per part
// plus assets/gub/rig.json, the pivot spec.
//
// The app-facing filenames are unchanged, so src/art/gubAssets.ts and
// src/widget/timeline.ts need no edits. Nothing here touches assets/icon.png or
// assets/splash-icon.png; those remain owned by scripts/generate-art.mjs,
// because the app icon is an owner publication-gate decision.

import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

import { flatSvg, layeredSvg, partSvg, stateParts, validateParts } from './compose.mjs';
import { CANVAS, STROKE } from './palette.mjs';
import { rigDocument } from './rig.mjs';
import { STATE_KEYS, orderFor } from './states.mjs';
import { buildWidgetPoses } from './widgetPoses.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');
const gubDirectory = path.join(root, 'assets', 'gub');
const sheetDirectory = path.join(gubDirectory, 'sheet');
const rigPath = path.join(gubDirectory, 'rig.json');

// Flat artwork with many semi-transparent shading layers needs truecolour. An
// indexed palette quantises those blended edges and bands the shading.
const pngOptions = { compressionLevel: 9 };

function render(svg) {
  return sharp(Buffer.from(svg)).png(pngOptions).toBuffer();
}

/** Which states render a given part, for the rig document. */
function buildMembership() {
  const membership = {};
  for (const state of STATE_KEYS) {
    for (const id of orderFor(state)) {
      (membership[id] ??= []).push(state);
    }
  }
  return membership;
}

async function buildState(state) {
  const parts = stateParts(state);
  const problems = validateParts(parts, orderFor(state));
  if (problems.length > 0) {
    throw new Error(`Rig and artwork disagree:\n  ${problems.join('\n  ')}`);
  }

  const partsDirectory = path.join(sheetDirectory, state, 'parts');
  await rm(path.join(sheetDirectory, state), { recursive: true, force: true });
  await mkdir(partsDirectory, { recursive: true });

  const flat = flatSvg(parts, state);
  const flatPng = await render(flat);

  // The app and the widget both display assets/gub/<state>.png.
  await writeFile(path.join(gubDirectory, `${state}.png`), flatPng);
  await writeFile(path.join(sheetDirectory, state, 'flat.svg'), flat);
  await writeFile(path.join(sheetDirectory, state, 'layered.svg'), layeredSvg(parts, state));

  for (const id of orderFor(state)) {
    const png = await render(partSvg(parts, id));
    await writeFile(path.join(partsDirectory, `${id}.png`), png);
  }
}

async function main() {
  await mkdir(gubDirectory, { recursive: true });
  await rm(sheetDirectory, { recursive: true, force: true });

  for (const state of STATE_KEYS) {
    await buildState(state);
  }

  await writeFile(
    rigPath,
    `${JSON.stringify(
      rigDocument({
        canvas: CANVAS,
        stroke: STROKE,
        states: STATE_KEYS,
        membership: buildMembership(),
        orders: Object.fromEntries(STATE_KEYS.map((state) => [state, orderFor(state)])),
      }),
      null,
      2,
    )}\n`,
  );

  // Widget poses need the part PNGs above; bake one flat image per
  // resolver-emitted base × pose so the Home Screen stays a single URI.
  const widget = await buildWidgetPoses();
  process.stdout.write(
    `widget poses: ${widget.count} figures @ ${widget.size}px (${(widget.bytes / (1024 * 1024)).toFixed(2)} MiB)\n`,
  );
}

await main();
