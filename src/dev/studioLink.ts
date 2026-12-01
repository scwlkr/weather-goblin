import { PERFORMANCE_CONTENT } from '../animation/performance';
import { PREVIEW_SEEDS } from './fixtures';

/** Known development seeds only; production never calls this route. */
export function parsePreviewLink(url: string): number | null {
  try {
    const parsed=new URL(url);
    if(parsed.protocol!=='weather-goblin:'||parsed.hostname!=='preview')return null;
    const key=decodeURIComponent(parsed.pathname.slice(1));
    const index=PREVIEW_SEEDS.findIndex(seed=>seed.key===key||seed.mode===key);
    return index<0?null:index;
  } catch {return null;}
}

/** Optional exact audition time; existing links retain autonomous playback. */
export function parsePreviewTime(url:string):number|undefined {
 if(parsePreviewLink(url)===null)return undefined;
 const value=new URL(url).searchParams.get('time');
 if(value===null||value.trim()==='')return undefined;
 const seconds=Number(value);
 return Number.isFinite(seconds)&&seconds>=0&&seconds<=24?seconds:undefined;
}

export function stagesWidgetPreview(url:string):boolean {
 return parsePreviewLink(url)!==null&&new URL(url).searchParams.get('widget')==='1';
}

/** Only known content can enter the existing development preview screen. */
export function parseStudioLink(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'weather-goblin:' || parsed.hostname !== 'studio') return null;
    const id = decodeURIComponent(parsed.pathname.slice(1));
    const index = PREVIEW_SEEDS.findIndex(seed => seed.performance === id);
    if (index < 0) return null;
    const time = parsed.searchParams.get('time');
    const seconds = time === null || time.trim() === '' ? undefined : Number(time);
    return {
      index,
      renderer: parsed.searchParams.get('renderer') === 'atlas' ? 'atlas' as const : 'rig' as const,
      seconds: seconds !== undefined && Number.isFinite(seconds)
        ? Math.max(0, Math.min(PERFORMANCE_CONTENT.export.duration, seconds)) : undefined,
    };
  } catch {
    return null;
  }
}
