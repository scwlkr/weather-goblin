import {encodedPosterAsset} from './posterAssetCache';
import {File,Directory} from 'expo-file-system';
import {widgetsDirectory} from 'expo-widgets';
import {performanceForScene} from '../animation/performance';
import {assetForPart} from '../art/partAssets';
import {programForScene,sampleProceduralFrame} from '../animation/proceduralProgram';
import type {PrimitiveNode} from '../animation/procedural/types';
import type {GubScene} from '../state/layers';
import {proceduralFigureKey,proceduralPosterSvg} from './proceduralPoster';
import {sceneryExporter} from './sceneryExport';

let sequence=0;
// Include the complete scene (including render overrides), not only layer names.
// Source/art revision is already in proceduralFigureKey. This cache lives only
// for this module/raster implementation and always rechecks the disk artifact.
const stagedPosters=new Map<string,string>();
function rememberPoster(identity:string,uri:string) {
 stagedPosters.delete(identity);stagedPosters.set(identity,uri);
 if(stagedPosters.size>64)stagedPosters.delete(stagedPosters.keys().next().value!);
}
const owned=/^weather-goblin-acting-[a-f0-9]{32}\.png$/;
/** Export only requested fallback frames; no combinatorial image bank. */
export async function stageProceduralPosters(scenes:readonly GubScene[]) {
 const uris:Record<string,string>={},stats={cached:0,rendered:0,durationsMs:[] as number[],error:undefined as string|undefined};
 if(!widgetsDirectory)return {uris,stats:{...stats,error:'Widget directory unavailable'}};
 const started=Date.now();
 for(const scene of scenes){
  if(performanceForScene(scene))continue;
  const key=proceduralFigureKey(scene);if(uris[key])continue;
  if(Date.now()-started>12000){stats.error='Acting poster batch time budget reached';break;}
  const identity=key+JSON.stringify(scene),cached=stagedPosters.get(identity);
  if(cached){
   const file=new File(cached);
   if(file.exists&&file.size>0){uris[key]=cached;stats.cached++;rememberPoster(identity,cached);continue;}
   stagedPosters.delete(identity);
  }
  const job=++sequence,source=new File(widgetsDirectory,`weather-goblin-acting-input-${job}.svg`);
  let temporary:File|undefined;
  try{
   const assets=new Map<string,string>(),frame=sampleProceduralFrame(programForScene(scene),2.5,'widget-assets');
   const collect=(nodes:readonly PrimitiveNode[])=>{for(const node of nodes){if(node.asset)assets.set(`${node.asset.sheet}/${node.asset.part}`,'');collect(node.children);}};
   collect([...frame.backgroundGags,...frame.worldBack,...frame.viewportAir,...frame.actor,...frame.worldFront]);
   await Promise.all([...assets.keys()].map(async id=>{
    const slash=id.indexOf('/'),asset=assetForPart(id.slice(0,slash),id.slice(slash+1));
    if(typeof asset!=='number')throw Error('Missing native procedural asset '+id);
    // Embed pixels to make export completion independent of SVG file-image loading.
    assets.set(id,await encodedPosterAsset(asset));
   }));
   const svg=proceduralPosterSvg(scene,(sheet,part)=>{const uri=assets.get(`${sheet}/${part}`);if(!uri)throw Error('Unstaged actor asset');return uri;});
   source.write(svg+'<!-- native-svg images-ready-v3 raster768 -->');
   const hash=source.md5;if(!hash)throw Error('Acting content hash unavailable');
   const destination=new File(widgetsDirectory,`weather-goblin-acting-${hash}.png`);
   if(destination.exists&&destination.size>0){uris[key]=destination.uri;rememberPoster(identity,destination.uri);stats.cached++;continue;}
   const start=Date.now(),png=await sceneryExporter.export({svg,width:768,height:768});
   if(!destination.exists||!destination.size){if(destination.exists)destination.delete();temporary=new File(widgetsDirectory,`weather-goblin-acting-tmp-${job}.png`);temporary.write(png,{encoding:'base64'});if(!temporary.size)throw Error('Empty acting poster');await temporary.move(destination);temporary=undefined;}
   uris[key]=destination.uri;rememberPoster(identity,destination.uri);stats.rendered++;stats.durationsMs.push(Date.now()-start);
  }catch(error){stats.error=String(error);break;}
  finally{if(source.exists)source.delete();if(temporary?.exists)temporary.delete();}
 }
 return {uris,stats};
}
export function pruneProceduralPosters(referenced:readonly string[]) {
 if(!widgetsDirectory)return;
 const keep=new Set(referenced),files=new Directory(widgetsDirectory).list().filter((file):file is File=>file instanceof File&&owned.test(file.name));
 files.sort((a,b)=>(b.modificationTime??0)-(a.modificationTime??0));
 for(const file of files.slice(64))if(!keep.has(file.uri))file.delete();
}
