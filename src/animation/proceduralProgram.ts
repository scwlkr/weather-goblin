import source from './proceduralSource.generated.json';
import {createProceduralProgram,sampleProceduralFrame} from './procedural';
import type {ProceduralSource} from './procedural/types';
import type {GubScene} from '../state/layers';
export const proceduralSource=source as unknown as ProceduralSource;
export const programForScene=(scene:GubScene)=>createProceduralProgram(scene,proceduralSource);
export {sampleProceduralFrame};
