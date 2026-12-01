import {Asset} from 'expo-asset';
import {File} from 'expo-file-system';

// Metro module IDs identify immutable bundled pixels for this loaded JS runtime.
// Bound retained encodings to 8 MiB of UTF-16 text; failures remain retryable.
const MAX_CHARACTERS=4*1024*1024;
const encodings=new Map<number,string>();
const loading=new Map<number,Promise<string>>();
let characters=0;
export function encodedPosterAsset(moduleId:number):Promise<string> {
 const cached=encodings.get(moduleId);
 if(cached){encodings.delete(moduleId);encodings.set(moduleId,cached);return Promise.resolve(cached);}
 const pending=loading.get(moduleId);if(pending)return pending;
 const work=(async()=>{
  const loaded=await Asset.fromModule(moduleId).downloadAsync();
  if(!loaded.localUri)throw Error('Unloaded procedural asset '+moduleId);
  const uri=`data:image/png;base64,${await new File(loaded.localUri).base64()}`;
  if(uri.length<=MAX_CHARACTERS){
   while(characters+uri.length>MAX_CHARACTERS&&encodings.size){
    const oldest=encodings.keys().next().value!;
    characters-=encodings.get(oldest)!.length;encodings.delete(oldest);
   }
   encodings.set(moduleId,uri);characters+=uri.length;
  }
  return uri;
 })().finally(()=>loading.delete(moduleId));
 loading.set(moduleId,work);return work;
}
