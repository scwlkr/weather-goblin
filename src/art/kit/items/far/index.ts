import type { SceneryItem } from '../../types';
import { ITEMS as LANDFORMS } from './landforms';
import { ITEMS as LANDMARKS } from './landmarks';
import { ITEMS as WEIRD } from './weird';

/** Horizon silhouettes. One module per responsibility; order is pick order. */
export const FAR_ITEMS: SceneryItem[] = [...LANDFORMS, ...LANDMARKS, ...WEIRD];
