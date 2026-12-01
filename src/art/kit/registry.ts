/**
 * Every art kit item, by family. Each family lives in its own module so many
 * hands can add art at once without touching each other's files. Adding an
 * item is adding it to its family's array; `./project art:lint` checks it.
 */
import type { AmbientItem, Biome, SceneryItem, SkyItem, WardrobeItem } from './types';
import { BIOME_ITEMS } from './items/biomes';
import { FAR_ITEMS } from './items/far';
import { TREE_ITEMS } from './items/trees';
import { BUSH_ITEMS } from './items/bushes';
import { ROCK_ITEMS } from './items/rocks';
import { FLORA_ITEMS } from './items/flora';
import { STRUCTURE_ITEMS } from './items/structures';
import { PROP_ITEMS } from './items/props';
import { CLOUD_ITEMS } from './items/clouds';
import { CELESTIAL_ITEMS } from './items/celestial';
import { SKYFX_ITEMS } from './items/skyfx';
import { AMBIENT_ITEMS } from './items/ambient';
import { WARDROBE_ITEMS } from './items/wardrobe';

export const BIOMES: readonly Biome[] = BIOME_ITEMS;
export const SCENERY: readonly SceneryItem[] = [
  ...FAR_ITEMS, ...TREE_ITEMS, ...BUSH_ITEMS, ...ROCK_ITEMS, ...FLORA_ITEMS, ...STRUCTURE_ITEMS, ...PROP_ITEMS,
];
export const SKY: readonly SkyItem[] = [...CLOUD_ITEMS, ...CELESTIAL_ITEMS, ...SKYFX_ITEMS];
export const AMBIENT: readonly AmbientItem[] = AMBIENT_ITEMS;
export const WARDROBE: readonly WardrobeItem[] = WARDROBE_ITEMS;
