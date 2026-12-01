import { kitContext } from './kit/context';
import { lit } from './kit/tone';
import { blend } from '../state/color';
import type { GubScene, TimeOfDayValue } from '../state/layers';
import { composeScenery, scenerySvgBody } from './scenery/compose';

export interface LandscapePalette {
  sky: string; haze: string; cloud: string; cloudShade: string;
  distant: string; hill: string; meadow: string; grass: string; lightGrass: string; mist: string;
}

const DAY: LandscapePalette = {
  sky: '#ACCBC5', haze: '#DCE2CF', cloud: '#FFF0CF', cloudShade: '#E5DDBD',
  distant: '#A5B194', hill: '#8D9F5C', meadow: '#526F4C', grass: '#5E7B43', lightGrass: '#A0AD59', mist: '#DAE2D4',
};
const TIMES: Record<TimeOfDayValue, Partial<LandscapePalette>> = {
  morning: { sky: '#B9D2C7', haze: '#E8E7CE' },
  midday: {},
  afternoon: { sky: '#B5CBC0', haze: '#E8E2C9' },
  dawn: { sky: '#C8BEAE', haze: '#F1D9B9', cloud: '#FFF0D2', hill: '#A6A16A', mist: '#E1DFCE' },
  dusk: { sky: '#9B9FB5', haze: '#D7BBB3', cloud: '#EED8C7', cloudShade: '#C6B6B3', hill: '#7B8865', meadow: '#4A6053', mist: '#B9C4B7' },
  evening: { sky: '#3D5967', haze: '#8BA5A2', cloud: '#B8C6BA', cloudShade: '#8DA5A1', distant: '#728978', hill: '#647D57', meadow: '#344F43', grass: '#436345', lightGrass: '#7A905D', mist: '#91A99B' },
  night: { sky: '#233E4B', haze: '#536F76', cloud: '#8EA7A8', cloudShade: '#6B878F', distant: '#526D68', hill: '#4B6650', meadow: '#29483F', grass: '#375B45', lightGrass: '#627E54', mist: '#6E8C82' },
};

/** Illustration colours follow the resolved layers; this does not resolve weather. */
export function landscapePalette(scene: GubScene): LandscapePalette {
  const palette = { ...DAY, ...TIMES[scene.layers?.background ?? 'midday'] };
  const condition = scene.layers?.condition;
  const dark = scene.layers?.background === 'night' || scene.layers?.background === 'evening';
  if (condition && ['rain', 'heavyRain', 'sleet', 'thunderstorm', 'fog'].includes(condition)) {
    const strength = condition === 'thunderstorm' || condition === 'heavyRain' ? 0.55 : 0.3;
    palette.sky = blend(palette.sky, scene.render.background, strength);
    palette.cloud = blend(palette.cloud, dark ? '#A2B3B0' : '#CFD6CC', strength);
    palette.cloudShade = blend(palette.cloudShade, '#91A7A5', strength);
    palette.haze = blend(palette.haze, scene.render.horizon, strength * 0.6);
  }
  const ctx = kitContext(scene);
  if (ctx.snowy) {
    // The snow follows the existing hill contours. Use the same daylight
    // pigments and relighting as snow caps on trees/rocks, including winter
    // ground after the snowfall stops. No separate outlined actor mound.
    palette.distant = lit('#ADBFC3', ctx);
    palette.hill = lit('#E1E6DC', ctx);
    palette.meadow = lit('#BECED0', ctx);
    palette.grass = lit('#899E9C', ctx);
    palette.lightGrass = lit('#E1E6DC', ctx);
    palette.mist = lit('#C7D4D2', ctx);
  }
  // Temperature and time already contribute to these resolved colours.
  palette.distant = blend(palette.distant, scene.render.horizon, 0.14);
  return palette;
}

/** The composed scenery for a scene: nodes, the palette it used, and its plan. */
export function landscapeComposition(scene: GubScene) {
  return composeScenery(scene, landscapePalette(scene));
}

/** Shared SVG source for the native scene, widget, studio and review exports. No baked-in Gub. */
export function buildLandscapeSvg(scene: GubScene, framing: 'portrait' | 'poster' = 'portrait', idPrefix = 'gub-landscape'): string {
  const composed = landscapeComposition(scene);
  const p = composed.palette;
  const prefix = idPrefix.replace(/[^a-zA-Z0-9_-]/g, '');
  const ids = { sky: `${prefix}-sky`, meadow: `${prefix}-meadow`, mist: `${prefix}-mist` };
  const viewBox = framing === 'poster' ? '0 200 400 360' : '0 0 400 640';
  const alignment = framing === 'poster' ? 'xMidYMid' : 'xMidYMin';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="640" viewBox="${viewBox}" preserveAspectRatio="${alignment} slice">
    <defs>
      <linearGradient id="${ids.sky}" x2="0" y2="1"><stop stop-color="${p.sky}"/><stop offset="1" stop-color="${p.haze}"/></linearGradient>
      <linearGradient id="${ids.meadow}" x2=".3" y2="1"><stop stop-color="${p.hill}"/><stop offset="1" stop-color="${p.meadow}"/></linearGradient>
      <linearGradient id="${ids.mist}" x2="0" y2="1"><stop stop-color="${p.mist}" stop-opacity="0"/><stop offset="1" stop-color="${p.mist}"/></linearGradient>
    </defs>
    <path fill="url(#${ids.sky})" d="M0 0H400V640H0Z"/>
    ${scenerySvgBody(composed, { hill: ids.meadow })}
    <path d="M0 466H400V640H0Z" fill="url(#${ids.mist})"/>
  </svg>`;
}
