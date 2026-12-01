import {PERFORMANCE_CONTENT,performanceForDisplay,performancePosterKey,type PerformanceId} from '../animation/performance';
import {widgetFigureKey} from '../art/widgetFigureKey';
import type {GubScene} from '../state/layers';
import {proceduralFigureKey} from './proceduralPoster';

/** Keep selective staging and the final widget payload on the same selection. */
export function widgetFigureSelection(scene:GubScene,performance?:PerformanceId) {
 const selected=performanceForDisplay(scene,performance);
 const preferred=selected?(!performance&&PERFORMANCE_CONTENT.performances[selected].scenery==='pondEdge'
  ?`weather-performance-${selected}`:performancePosterKey(selected)):proceduralFigureKey(scene);
 const fallback=selected?undefined:widgetFigureKey(scene.art.base,scene.art.poseOverlay);
 return {preferred,fallback,bundled:fallback??preferred};
}
