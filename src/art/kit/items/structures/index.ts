import type { SceneryItem } from '../../types';
import { ITEMS as HOMES } from './homes';
import { ITEMS as FARM } from './farm';
import { ITEMS as LANDMARKS } from './landmarks';
import { ITEMS as HOLIDAY } from './holiday';

/** Things built: homes, farm, landmarks, holiday stands. One module per responsibility; order is pick order. */
export const STRUCTURE_ITEMS: SceneryItem[] = [...HOMES, ...FARM, ...LANDMARKS, ...HOLIDAY];
