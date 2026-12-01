import type { AmbientItem } from '../../types';
import { ITEMS as GAGS } from './gags';
import { ITEMS as SKY } from './sky';
import { ITEMS as AIR } from './air';
import { ITEMS as GROUND } from './ground';

/** Critters and gags on the ambient plane. One module per responsibility; order is pick order. */
export const AMBIENT_ITEMS: AmbientItem[] = [...GAGS, ...SKY, ...AIR, ...GROUND];
