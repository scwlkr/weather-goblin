import {Directory,File} from 'expo-file-system';
import {widgetsDirectory} from 'expo-widgets';
import {buildSceneScenery} from '../art/sceneScenery';
import type {GubScene} from '../state/layers';
import {sceneryExporter} from './sceneryExport';

const WIDTH=840,HEIGHT=756;
const owned=/^weather-goblin-scenery-[a-f0-9]{32}-840x756\.png$/;
let inputSequence=0;

/** Exact Phone SVG source is hashed natively; cached PNGs are static WidgetKit files. */
export async function stageWidgetScenery(scenes:readonly GubScene[]) {
 const uris:Record<string,string>={},stats:{cached:number;rendered:number;bytes:number;durationsMs:number[];error?:string}={cached:0,rendered:0,bytes:0,durationsMs:[]};
 if(!widgetsDirectory)return {uris,stats:{...stats,error:'Widget directory unavailable'}};
 const batchStarted=Date.now();
 for(const scene of scenes) {
  if(Date.now()-batchStarted>12000){stats.error='Scenery batch time budget reached';break;}
  const scenery=buildSceneScenery(scene,'poster');
  if(uris[scenery.identity])continue;
  const jobID=++inputSequence;
  const source=new File(widgetsDirectory,`weather-goblin-scenery-input-${jobID}.svg`);
  let temporary:File|undefined;
  try {
   source.write(scenery.svg+`<!-- native-svg viewport-v2 poster raster ${WIDTH}x${HEIGHT} -->`);
   const hash=source.md5;if(!hash)throw new Error('Scenery content hash unavailable');
   const destination=new File(widgetsDirectory,`weather-goblin-scenery-${hash}-${WIDTH}x${HEIGHT}.png`);
   if(destination.exists&&destination.size>0){uris[scenery.identity]=destination.uri;stats.cached++;continue;}
   const started=Date.now(),png=await sceneryExporter.export({svg:scenery.svg,width:WIDTH,height:HEIGHT});
   if(destination.exists&&destination.size>0){uris[scenery.identity]=destination.uri;stats.cached++;continue;}
   temporary=new File(widgetsDirectory,`weather-goblin-scenery-tmp-${jobID}.png`);
   temporary.write(png,{encoding:'base64'});
   if(!temporary.size)throw new Error('Scenery PNG staging empty');
   await temporary.move(destination);temporary=undefined;
   uris[scenery.identity]=destination.uri;stats.rendered++;stats.bytes+=destination.size;stats.durationsMs.push(Date.now()-started);
  }catch(error){stats.error=String(error);break;}
  finally{if(source.exists)source.delete();if(temporary?.exists)temporary.delete();}
 }
 return {uris,stats};
}

/** Preserve installed/new timeline files; prune only our oldest unreferenced PNGs. */
export function pruneWidgetScenery(referenced:readonly string[]) {
 if(!widgetsDirectory)return;
 const keep=new Set(referenced),files=new Directory(widgetsDirectory).list().filter((file):file is File=>file instanceof File&&owned.test(file.name));
 files.sort((a,b)=>(b.modificationTime??0)-(a.modificationTime??0));
 for(const file of files.slice(64))if(!keep.has(file.uri))file.delete();
}
