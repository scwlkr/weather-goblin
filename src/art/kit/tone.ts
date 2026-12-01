import { blend, parseHex, toHex } from '../../state/color';
import type { PrimitiveNode } from '../../animation/procedural/types';
import type { TimeOfDayValue } from '../../state/layers';
import type { SeasonValue } from '../../state/variety';
import type { KitContext } from './types';

/**
 * Colour is the composer's job, not the author's.
 *
 * Authors paint in plain daylight using literal hexes or `$tokens`. The composer
 * then (1) drops nodes whose `role` does not apply, (2) resolves tokens for the
 * season and the scene, and (3) tones every remaining colour for depth, light
 * and weather. That is what lets one drawing of a tree serve a spring dawn, a
 * snowy night and a foggy afternoon without the author drawing any of them.
 */

export interface ScenePalette {
  sky: string; haze: string; cloud: string; cloudShade: string; distant: string;
  hill: string; meadow: string; grass: string; lightGrass: string; mist: string;
}

const FOLIAGE: Record<SeasonValue, Record<string, string>> = {
  spring: { bush: '#6E9448', bushLight: '#9DBE63', bushDark: '#4C6E38', leaf: '#78A04E', leafLight: '#A8C66A', leafDark: '#527A3A', leafAlt: '#E7B3BB', flowerA: '#F2C14E', flowerB: '#E8A0B4', flowerC: '#F4F0E0' },
  summer: { bush: '#5F7F40', bushLight: '#8DA957', bushDark: '#415F33', leaf: '#5C7F3E', leafLight: '#8EAA55', leafDark: '#3E5E32', leafAlt: '#76923F', flowerA: '#E9B949', flowerB: '#D9644A', flowerC: '#F1EFE3' },
  autumn: { bush: '#7E7F3E', bushLight: '#A9A253', bushDark: '#5A5A32', leaf: '#C47A35', leafLight: '#E2A94A', leafDark: '#8E4A2C', leafAlt: '#B04F2E', flowerA: '#D98A3A', flowerB: '#B7523A', flowerC: '#E9D9A6' },
  winter: { bush: '#5E6F55', bushLight: '#84937A', bushDark: '#42523F', leaf: '#6C7F67', leafLight: '#8E9E86', leafDark: '#4C5E4B', leafAlt: '#7D8A78', flowerA: '#C9D6D6', flowerB: '#E5E9E1', flowerC: '#A9B9C0' },
};

const FIXED: Record<string, string> = {
  ink: '#20231D', moss: '#7A8F45', mossLight: '#A3B261', glow: '#FFD98A', glowHot: '#FFB85C',
  pine: '#3F6248', pineLight: '#5C8059', pineDark: '#2B4A3A',
  bark: '#6B5038', barkLight: '#8A6B4C', barkDark: '#4A3628',
  rock: '#9C9B8B', rockLight: '#BDBBA8', rockDark: '#6E6F64',
  wood: '#9C7248', woodLight: '#BE9461', woodDark: '#6B4A30',
  roof: '#9A4F32', roofDark: '#6F3426', roofLight: '#B86A44',
  cream: '#F3E7C6', snow: '#F4F5EE', snowShade: '#C8D5D5',
  water: '#7FA6B0', waterLight: '#B9D3D2', waterDark: '#4F7883',
  skin: '#7D8C45', skinLight: '#9AA45F', skinDark: '#59652F',
  mushroom: '#C2553C', mushroomLight: '#E58E6A', stalk: '#EFE2C4',
};

export function tokenTable(ctx: KitContext, palette: ScenePalette): Record<string, string> {
  return { ...FIXED, ...FOLIAGE[ctx.season], ...palette };
}

/** Multiplicative light per time of day, per channel. */
const LIGHT: Record<TimeOfDayValue, readonly [number, number, number]> = {
  midday: [1, 1, 1],
  morning: [1, 1, 0.98],
  afternoon: [1.02, 0.99, 0.93],
  dawn: [1.03, 0.9, 0.86],
  dusk: [0.8, 0.73, 0.86],
  evening: [0.5, 0.58, 0.68],
  night: [0.36, 0.45, 0.55],
};
const WEATHER_DIM: Partial<Record<string, number>> = {
  rain: 0.9, heavyRain: 0.8, thunderstorm: 0.72, sleet: 0.9, cloudy: 0.95, fog: 0.97,
};

/** Light and weather only: what a colour looks like out here right now. */
export function lit(hex: string, ctx: KitContext): string {
  const { r, g, b } = parseHex(hex);
  const [mr, mg, mb] = LIGHT[ctx.time];
  const dim = WEATHER_DIM[ctx.condition] ?? 1;
  let out = { r: r * mr * dim, g: g * mg * dim, b: b * mb * dim };
  if (ctx.overcast) {
    const grey = 0.3 * out.r + 0.59 * out.g + 0.11 * out.b;
    out = { r: out.r + (grey - out.r) * 0.22, g: out.g + (grey - out.g) * 0.22, b: out.b + (grey - out.b) * 0.22 };
  }
  return toHex(out);
}

/** Light, then aerial perspective toward the already-lit haze. depth 0 near … 1 far. */
export function tone(hex: string, depth: number, ctx: KitContext, palette: ScenePalette): string {
  const fog = ctx.condition === 'fog' ? 1.7 : ctx.condition === 'heavyRain' || ctx.condition === 'snow' ? 1.25 : 1;
  return blend(lit(hex, ctx), palette.haze, Math.min(0.92, depth * 0.62 * fog));
}

/** Whether a role-tagged node applies. Space-separated roles must all apply. */
export function roleApplies(role: string | undefined, ctx: KitContext): boolean {
  if (!role) return true;
  return role.split(' ').every((part) => {
    switch (part) {
      case 'snowy': return ctx.snowy;
      case 'notSnowy': return !ctx.snowy;
      case 'wet': return ctx.wet;
      case 'dry': return !ctx.wet;
      case 'frosty': return ctx.frosty;
      case 'hot': return ctx.hot;
      case 'day': return ctx.light === 'day';
      case 'dark': return ctx.light !== 'day';
      case 'night': return ctx.light === 'night';
      case 'glow': return ctx.light !== 'day';
      case 'leafy': return ctx.season !== 'winter' || ctx.condition === 'clear';
      case 'bare': return ctx.season === 'winter' && ctx.condition !== 'clear';
      case 'spring': case 'summer': case 'autumn': case 'winter': return ctx.season === part;
      case 'windy': return ctx.windLevel >= 2;
      case 'halloween': case 'winterLights': case 'newYear': case 'valentine': return ctx.holiday === part;
      default: return true; // Non-gating roles (e.g. 'lip') pass through.
    }
  });
}

const COLOR_PROPS = ['fill', 'stroke', 'stopColor'] as const;

/**
 * Drop roles that do not apply, resolve tokens, tone colours. `glow` nodes keep
 * their resolved colour so window light reads at night.
 */
export function finishNodes(
  nodes: readonly PrimitiveNode[],
  ctx: KitContext,
  palette: ScenePalette,
  depth: number,
  options: { light?: boolean } = {},
): PrimitiveNode[] {
  const tokens = tokenTable(ctx, palette);
  const visit = (list: readonly PrimitiveNode[], glowing: boolean): PrimitiveNode[] =>
    list.filter((node) => roleApplies(node.role, ctx)).map((node) => {
      const glow = glowing || Boolean(node.role?.split(' ').includes('glow'));
      const props = { ...node.props };
      for (const key of COLOR_PROPS) {
        const value = props[key];
        if (typeof value !== 'string' || value === 'none' || value.startsWith('url(')) continue;
        const resolved = value.startsWith('$') ? tokens[value.slice(1)] : value;
        if (!resolved) throw new Error(`Unknown art token ${value}`);
        props[key] = glow || options.light === false ? resolved : tone(resolved, depth, ctx, palette);
      }
      return { ...node, props, children: visit(node.children, glow) };
    });
  return visit(nodes, false);
}

export const TOKEN_NAMES = Object.keys({ ...FIXED, ...FOLIAGE.summer, sky: 1, haze: 1, cloud: 1, cloudShade: 1, distant: 1, hill: 1, meadow: 1, grass: 1, lightGrass: 1, mist: 1 });
