import type {GubScene} from '../../state/layers';
export const weatherType = {body:'AvenirNext-Medium',strong:'AvenirNext-DemiBold',heavy:'AvenirNext-Heavy',mono:'Menlo'};
export function weatherTheme(scene:GubScene) {
 const dark = scene.layers?.background==='night'||scene.layers?.background==='evening';
 return {dark,ink:dark?'#F3F2DF':'#20291E',muted:dark?'#D2DDD0':'#53614F',surface:dark?'rgba(32,58,51,0.92)':'rgba(245,246,235,0.88)',
  glassSurface:dark?'rgba(239,247,235,0.08)':'rgba(255,255,247,0.14)',glassBorder:dark?'rgba(245,250,235,0.18)':'rgba(255,255,247,0.42)',
  ground:dark?'#29483F':'#D9E2D3',border:dark?'rgba(234,242,222,0.12)':'rgba(255,255,245,0.35)',icon:dark?'rgba(213,230,207,0.12)':'rgba(122,148,111,0.10)',chart:dark?'#BDCD9D':'#849A71'};
}
export type WeatherTheme=ReturnType<typeof weatherTheme>;
