import type { SceneryItem } from '../../types';
import { ITEMS as WEATHER } from './weather';
import { ITEMS as HOLIDAY } from './holiday';
import { ITEMS as EVERYDAY } from './everyday';

/** Props. One module per responsibility; order is pick order. */
export const PROP_ITEMS: SceneryItem[] = [...WEATHER, ...HOLIDAY, ...EVERYDAY];
