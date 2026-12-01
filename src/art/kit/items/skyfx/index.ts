import type { SkyItem } from '../../types';
import { ITEMS as LIGHT } from './light';
import { ITEMS as WEATHER } from './weather';
import { ITEMS as HOLIDAY } from './holiday';

/** Sky effects. One module per responsibility; order is pick order. */
export const SKYFX_ITEMS: SkyItem[] = [...LIGHT, ...WEATHER, ...HOLIDAY];
