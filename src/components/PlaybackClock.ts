import {createContext} from 'react';
/** Undefined means ordinary native playback; authoring may supply an exact time. */
export const PlaybackClock=createContext<number|undefined>(undefined);
