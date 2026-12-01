import type { SceneryItem } from '../../types';
import { ITEMS as BROADLEAF } from './broadleaf';
import { ITEMS as EVERGREEN } from './evergreen';
import { ITEMS as FRUIT } from './fruit';
import { ITEMS as ODDITIES } from './oddities';

/** Trees. One module per responsibility; order is pick order. */
export const TREE_ITEMS: SceneryItem[] = [...BROADLEAF, ...EVERGREEN, ...FRUIT, ...ODDITIES];
