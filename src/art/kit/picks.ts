import type { GubScene } from '../../state/layers';
import { eligible, kitContext } from './context';
import { rand, weighted } from './rand';
import { AMBIENT, WARDROBE } from './registry';
import type { AmbientItem, KitContext, WardrobeItem, WardrobeSlot } from './types';

/**
 * What wanders past and what Gub has on. Pure functions of the scene, so the
 * app, widget poster and studio all agree.
 */

/** The old gag layer values, now drawn by kit items. */
const GAG_ITEMS: Record<string, string> = { ufo: 'gag.ufo', moon: 'gag.moon', birds: 'gag.birds', balloon: 'gag.balloon', confetti: 'gag.confetti' };

export interface AmbientPick { item: AmbientItem; ctx: KitContext; key: string }

export function pickAmbient(scene: GubScene): AmbientPick[] {
  if (!scene.layers) return [];
  const ctx = kitContext(scene);
  const picks: AmbientPick[] = [];
  const pinned = scene.variety?.pin?.critter;
  if (pinned === 'none') return [];
  if (pinned) {
    const item = AMBIENT.find((entry) => entry.id === pinned);
    if (item) return [{ item, ctx, key: item.id }];
  }
  // The gag layer still owns its rarity; the kit owns the drawing.
  const gag = GAG_ITEMS[scene.layers.gag];
  const gagItem = gag && AMBIENT.find((entry) => entry.id === gag);
  if (gagItem) picks.push({ item: gagItem, ctx, key: gagItem.id });
  // Everyday company: usually one, often two, occasionally nobody. Jokes the
  // gag layer does not own (a kite, a sock) join the pool at low weight. A
  // gag-layer gag leaves room for one more; one thing per lane so they never
  // pile up in the same patch of sky.
  const random = rand(ctx.seed, 'ambient');
  const company = eligible(AMBIENT.filter((item) => item.kind === 'critter' || !Object.values(GAG_ITEMS).includes(item.id)), ctx);
  const roll = random.next();
  const count = Math.min(roll < 0.06 ? 0 : roll < 0.56 ? 1 : 2, gagItem ? 1 : 2);
  for (let i = 0; i < count; i++) {
    const options = company.filter((item) => !picks.some((pick) => pick.item.id === item.id || pick.item.lane === item.lane));
    // When only rare things are left (a lone sock on a windy night) they
    // should stay rare, not fill the slot by default.
    const total = options.reduce((sum, item) => sum + (item.weight ?? 1), 0);
    if (!random.chance(Math.min(1, total / 1.5))) continue;
    const item = weighted(options, random);
    if (item) picks.push({ item, ctx, key: item.id });
  }
  return picks;
}

const SLOT_CHANCE: Record<WardrobeSlot, (ctx: KitContext) => number> = {
  // Holidays are when the hats come out; weather that demands a hat gets one.
  hat: (ctx) => (ctx.holiday !== 'none' ? 0.8 : ctx.frosty || ctx.hot || ctx.wet ? 0.75 : 0.55),
  face: (ctx) => (ctx.snowy ? 0.4 : ctx.light === 'day' && !ctx.overcast ? 0.35 : 0.15),
  neck: (ctx) => (ctx.frosty ? 0.65 : ctx.hot ? 0.3 : 0.2),
  held: () => 0.55,
  chest: () => 0.28,
  tunic: () => 0.45,
};
const SLOTS: readonly WardrobeSlot[] = ['tunic', 'hat', 'face', 'neck', 'chest', 'held'];

/** Slots the base art already fills: the bucket is a hat, the drift hides the body. */
function occupied(base: string): Set<WardrobeSlot> {
  if (base === 'storm') return new Set(['hat']);
  if (base === 'snow') return new Set(['held', 'chest', 'tunic', 'neck']);
  if (base === 'cold') return new Set(['neck']);
  return new Set();
}

export function pickWardrobe(scene: GubScene): WardrobeItem[] {
  const ctx = kitContext(scene);
  const blocked = occupied(scene.art.base);
  const pins = scene.variety?.pin ?? {};
  const worn: WardrobeItem[] = [];
  for (const slot of SLOTS) {
    if (blocked.has(slot)) continue;
    if (pins[slot] === 'none') continue;
    const pinned = pins[slot] && WARDROBE.find((item) => item.id === pins[slot]);
    if (pinned) { worn.push(pinned); pinned.blocks?.forEach((other) => blocked.add(other)); continue; }
    // Lifecycle scenes wear nothing new; their acting carries them.
    if (!scene.layers) continue;
    const random = rand(ctx.slow, 'wear', slot);
    if (!random.chance(SLOT_CHANCE[slot](ctx))) continue;
    const item = weighted(eligible(WARDROBE.filter((entry) => entry.slot === slot), ctx), random);
    if (!item) continue;
    worn.push(item);
    item.blocks?.forEach((other) => blocked.add(other));
  }
  return worn;
}
