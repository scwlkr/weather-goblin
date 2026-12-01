import {fnv1a} from '../state/seed';
import {buildLandscapeSvg,landscapePalette} from './gubLandscape';
import {weatherTheme} from '../components/ui/weatherTheme';
import type {GubScene} from '../state/layers';

/** The Phone owns the illustration, palette and readable surface tokens. */
export function buildSceneScenery(scene:GubScene,framing:'portrait'|'poster'='portrait',idPrefix='gub-landscape') {
 const palette=landscapePalette(scene);
 const source=buildLandscapeSvg(scene,framing,idPrefix);
 // Palette alone no longer identifies a picture: the place, sky and props vary.
 const identity=Object.values(palette).map(color=>color.replace('#','')).join('-')+'-'+fnv1a(buildLandscapeSvg(scene,framing,'identity')).toString(16);
 const svg=framing==='poster'?source.replace('height="640"','height="360"'):source;
 return {svg,palette,theme:weatherTheme(scene),background:palette.mist,identity};
}
