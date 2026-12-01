// Shared visual tokens for the Gub asset sheet.
//
// These deliberately mirror the locked palette in scripts/generate-art.mjs so the
// sheet is a drop-in lookalike of the shipped artwork. Nothing here may drift
// away from those values without also updating the shipped generator.

export const CANVAS = { width: 1024, height: 1024 };

export const COLOR = {
  ink: '#20231D',
  skin: '#7D8C45',
  skinLight: '#9AA45F',
  skinDark: '#59652F',
  tunic: '#9A4F32',
  tunicDark: '#6F3426',
  tooth: '#EADCA9',
  sclera: '#E5D8A8',
  // Weather accents. Same values the shipped generator uses, so a state
  // derived from this sheet is a lookalike of the art already in the app.
  sky: '#91B9C5',
  ice: '#DCEEF1',
  rain: '#5D8495',
  snow: '#F2F0E6',
  metal: '#7B807A',
  metalLight: '#A8AAA2',
  sun: '#D7A83F',
  tongue: '#B95E56',
  leaf: '#6F3426',
};

// A single silhouette weight, one interior-detail weight, one hair weight.
// Consistency here is most of what reads as "professional" versus "drawn".
export const STROKE = {
  silhouette: 18,
  detail: 13,
  hair: 8,
};

// Light arrives from the upper left. Every shading shape in the sheet is
// justified against this note rather than placed by eye.
export const LIGHT = {
  from: 'upper-left',
  shade: { color: COLOR.skinDark, opacity: 0.45 },
  shadowSide: 'right',
};

export function strokeAttributes(width, color = COLOR.ink) {
  return `stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`;
}

export function shape({ d, fill = COLOR.skin, stroke = STROKE.silhouette, opacity = null }) {
  const fade = opacity === null ? '' : ` opacity="${opacity}"`;
  if (stroke === null) {
    return `<path d="${d}" fill="${fill}"${fade}/>`;
  }
  return `<path d="${d}" fill="${fill}" ${strokeAttributes(stroke)}${fade}/>`;
}

export function line({ d, stroke = COLOR.ink, width = STROKE.detail, opacity = null }) {
  const fade = opacity === null ? '' : ` opacity="${opacity}"`;
  return `<path d="${d}" fill="none" ${strokeAttributes(width, stroke)}${fade}/>`;
}

export function blob(cx, cy, r, fill = COLOR.skinDark, opacity = null) {
  const fade = opacity === null ? '' : ` opacity="${opacity}"`;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${fade}/>`;
}