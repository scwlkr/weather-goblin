import type { WardrobeItem } from '../../types';
import { HATS } from './hats';
import { HATS_MORE } from './hats-more';
import { FACES } from './face';
import { NECKS } from './neck';
import { CHESTS } from './chest';
import { HELD } from './held';
import { TUNICS } from './tunic';

/** Gub's wardrobe, one module per slot. Order is pick order. */
export const WARDROBE_ITEMS: WardrobeItem[] = [...HATS, ...HATS_MORE, ...FACES, ...NECKS, ...CHESTS, ...HELD, ...TUNICS];
