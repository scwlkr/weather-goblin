import {pickWardrobe} from '../art/kit/picks';
import {programForScene,sampleProceduralFrame} from '../animation/proceduralProgram';
import {proceduralNodesSvg} from '../animation/proceduralSvg';
import type {GubScene} from '../state/layers';
import {PROCEDURAL_REVISION} from '../animation/proceduralRevision.generated';

/** The same2.5s frame as native acting, keyed by every contributing input. */
export function proceduralFigureKey(scene:GubScene) {
 // Wardrobe is part of Gub's picture; the ambient plane stays off the widget.
 return ['procedural',PROCEDURAL_REVISION,scene.mode,...Object.values(scene.layers??{}),scene.art.base,...scene.art.poseOverlay,...pickWardrobe(scene).map(item=>item.id)].join('--');
}
export function proceduralPosterSvg(scene:GubScene,assetUri:(sheet:string,part:string)=>string) {
 const frame=sampleProceduralFrame(programForScene(scene),2.5,'widget-acting');
 const fit=scene.art.base==='storm'||['gale','extreme'].includes(scene.layers?.wind??'')?.84:.95;
 const fitTransform=`translate(${1024*(1-fit)/2} ${1024*(1-fit)/2}) scale(${fit})`;
 const group=proceduralNodesSvg([...frame.actor,...frame.worldFront],assetUri);
 return `<svg xmlns="http://www.w3.org/2000/svg" width="768" height="768" viewBox="0 0 1024 1024"><!-- acting ${PROCEDURAL_REVISION}2.5s --><g transform="${fitTransform}">${proceduralNodesSvg(frame.worldBack,assetUri)}</g>${proceduralNodesSvg(frame.viewportAir,assetUri)}<g transform="${fitTransform}">${group}</g></svg>`;
}
