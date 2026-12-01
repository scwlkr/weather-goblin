// Exact authored semantic gestures: interpolate joints, palms and occlusion together.
import {node} from './primitives';
import type {ActingPose,Point,PrimitiveNode} from './types';
interface GestureTarget {e:Point;w:Point;angle:number;open:number;reach?:number}
export interface GestureSample {
 nodes:PrimitiveNode[];foregroundNodes:PrimitiveNode[];
 hand:{x:number;y:number};wrist:{x:number;y:number};angle:number;extension:number;foreground:boolean;
}
const clamp = (n:number) => Math.max(0, Math.min(1, n));
const ease = (n:number) => { const p = clamp(n); return p * p * (3 - 2 * p); };
const mix = (a:number,b:number,p:number) => a + (b - a) * p;
const point = (a:Point,b:Point,p:number):Point => [mix(a[0],b[0],p),mix(a[1],b[1],p)];
function track(t:number,keys:readonly (readonly number[])[]) {
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [a, x] = keys[i - 1], [b, y] = keys[i];
      return mix(x, y, ease((t - a) / (b - a)));
    }
  }
  return keys[keys.length - 1][1];
}
function smooth(points:Point[]) {
  const at = (i:number) => points[(i + points.length) % points.length];
  let d = `M${points[0]}`;
  points.forEach((p, i) => {
    const before = at(i - 1), next = at(i + 1), after = at(i + 2);
    d += `C${p[0] + (next[0] - before[0]) / 6},${p[1] + (next[1] - before[1]) / 6} ${next[0] - (after[0] - p[0]) / 6},${next[1] - (after[1] - p[1]) / 6} ${next}`;
  });
  return d + 'Z';
}
const restHand:Point[] = [[23,-9],[26,2],[28,17],[23,28],[14,40],[3,48],[-9,48],[-22,43],[-33,33],[-37,18],[-31,3],[-20,-9]];
// Canonical palm points down. Rotation around the wrist turns it palms-up
// during the six/seven exchange; finger separation opens on the lead-in.
const openHand:Point[] = [[20,-12],[37,-4],[54,10],[53,25],[39,28],[24,17],[30,46],[51,76],[39,88],[16,57],[6,109],[-10,109],[-18,60],[-39,97],[-54,87],[-35,47],[-43,27],[-37,7],[-20,-12]];
// Match the relaxed contour's sample count without changing its volume.
const relaxedPalm = openHand.map((_, i) => {
  const f = i * restHand.length / openHand.length;
  return point(restHand[Math.floor(f)], restHand[(Math.floor(f) + 1) % restHand.length], f % 1);
});
const lifecycleModes = new Set(['loading', 'offline', 'locationDenied', 'weatherError', 'confused']);
function lifecycle(mode:string,left:boolean,t:number,restE:Point,restW:Point):GestureTarget & {reach:number} {
  const flip = (p:Point):Point => left ? [1024-p[0],p[1]] : p;
  const reach = track(t, [[0,0],[.9,0],[1.35,.08],[1.95,1],[3.6,1],[mode === 'weatherError' ? 4.05 : 4.7,0],[8,0]]);
  const scan = track(t, [[0,0],[2.15,0],[2.7,-1],[3.2,1],[3.6,0],[8,0]]);
  if (mode === 'loading') return left
    ? {e:restE,w:restW,angle:0,open:0,reach:0}
    : {e:[180,480],w:[390+scan*12,315],angle:95,open:.45,reach};
  if (mode === 'offline') return {e:flip([398,727]),w:flip([330,813]),angle:36,open:.5,reach};
  if (mode === 'locationDenied') return {e:flip([338,660]),w:flip([265,548+(left?8:0)]),angle:102+(left?-6:6),open:1,reach};
  if (mode === 'weatherError') return {e:flip([355,707]),w:flip([296,647]),angle:92,open:.78,reach};
  return left
    ? {e:[680,722],w:[745,682],angle:85,open:.75,reach}
    : {e:[180,450],w:[350+scan*9,245],angle:-120,open:.16,reach};
}
function moodAct(mood:string,left:boolean,t:number,umbrellaScene:boolean):GestureTarget|null {
  if (mood === 'silly') {
    // A large, readable greeting happens outside the cheek and below the
    // ear. Only two deliberate wrist sweeps occur before the arm recovers.
    const wave = track(t, [[0,0],[2.46,-1],[2.95,1],[3.45,-1],[3.9,.5],[4.2,0],[8,0]]);
    if (umbrellaScene) return left
      ? {e:[724,640],w:[819-wave*9,485],angle:180+wave*21,open:.9}
      : {e:[270,590],w:[280,448],angle:0,open:0};
    return left
      ? {e:[690,700],w:[628,762],angle:12,open:.08}
      : {e:[300,640],w:[205+wave*9,485],angle:180+wave*21,open:.9};
  }
  if (mood === 'weird') {
    // Offer a hand, reconsider, and cautiously try again. The opposite hand
    // withdraws toward the hip instead of repeating the same outward reach.
    const reach = track(t, [[0,0],[1.8,0],[2.12,.08],[2.46,.95],[2.9,.55],[3.45,.8],[4.2,.72],[5.2,0],[8,0]]);
    if (umbrellaScene) return left
      ? {e:[699,682],w:[802,628],angle:106,open:.65,reach}
      : {e:[270,590],w:[280,448],angle:0,open:0,reach};
    return left
      ? {e:[640,712],w:[617,790],angle:18,open:.12,reach}
      : {e:[325,682],w:[222,628],angle:106,open:.65,reach};
  }
  return null;
}

export function sampleGesture(id:string,mood:string,mode:string,pose:Pick<ActingPose,'t'> & Partial<ActingPose>,palette:Record<string,string>,prefix:string):GestureSample|null {
 if((!lifecycleModes.has(mode)&&!['dab','sixtySeven','silly','weird'].includes(mood))||!/^arm-(right|left)$/.test(id))return null;
const t = ((pose.t % 8) + 8) % 8;
const left = id === 'arm-left';
const s:Point = left ? [590,594] : [434,594];
const holdsUmbrella = !left && ['rain', 'heavyRain', 'sleet'].includes(pose.condition??'');
const outsideGrip = holdsUmbrella && ['silly','weird'].includes(mood) && !lifecycleModes.has(mode);
const restE:Point = left ? [634,691] : outsideGrip ? [270,590] : holdsUmbrella ? [383,540] : [390,691];
const restW:Point = left ? [676,798] : outsideGrip ? [280,448] : holdsUmbrella ? [384,448] : [348,798];
const gather = track(t, [[0,0],[1.25,0],[1.88,1],[2.13,1],[2.46,0],[4.3,0],[4.7,.25],[5.3,0],[8,0]]);
// The dab hits as one clear silhouette. Both palms instead alternate their
// high and low beats, rather than bobbing in unison.
let extension = track(t, [[0,0],[1.8,0],[2.12,.08],[2.46,1],[2.68,.96],[3.1,1],[4.2,1],[4.55,.75],[5.2,0],[8,0]]);
let targetE:Point,targetW:Point,angle:number;
if (mood === 'dab') {
  targetE = left ? [710,481] : [290,477];
  targetW = left ? [529,409] : [181,375];
  angle = left ? -122 : 132;
} else {
  const alternate = track(t, left
    ? [[0,0],[2.46,-1],[2.78,-.25],[3.15,1],[3.52,.2],[3.85,-.7],[4.2,0],[8,0]]
    : [[0,0],[2.46,1],[2.78,.25],[3.15,-1],[3.52,-.2],[3.85,.7],[4.2,0],[8,0]]);
  targetE = left ? [686,663] : [338,663];
  targetW = left ? [774,574 - alternate * 43] : [250,574 - alternate * 43];
  angle = 100 + alternate * 10;
}
const lifecyclePose = lifecycleModes.has(mode) ? lifecycle(mode,left,t,restE,restW) : null;
const moodPose = lifecyclePose ? null : moodAct(mood,left,t,['rain','heavyRain','sleet'].includes(pose.condition??''));
if (moodPose) {
  targetE = moodPose.e; targetW = moodPose.w; angle = moodPose.angle;
  extension = moodPose.reach ?? extension;
}
if (lifecyclePose) {
  targetE = lifecyclePose.e; targetW = lifecyclePose.w;
  angle = lifecyclePose.angle; extension = lifecyclePose.reach;
}
if (pose.performance) {
  const p=pose.performance;
  extension=left?0:p.reach;
  targetE=p.emote.elbow; targetW=[p.emote.wrist[0]+p.sweep*8,p.emote.wrist[1]];
  angle=p.emote.angle+p.sweep*16;
}
const e = point(restE, targetE, extension);
const w = point(restW, targetW, extension);
const preparation = pose.performance ? 0 : holdsUmbrella && moodPose ? 0 : lifecyclePose
  ? track(t, [[0,0],[.65,0],[1.2,1],[1.6,0],[8,0]]) * (mode === 'loading' && left ? 0 : .65)
  : gather;
e[0] += (left ? -1 : 1) * preparation * 18; e[1] += preparation * 15;
w[0] += (left ? -1 : 1) * preparation * 52; w[1] -= preparation * 24;
// Travel around the cheek, rather than linearly through the jaw, on both
// entry and recovery. Endpoints and the grip contract remain exact.
if (!left && ['loading','confused'].includes(mode)) w[0] -= Math.sin(Math.PI * extension) * 125;
const before = point(e,s,.2), after = point(e,w,.2);
const d = `M${s} L${before} Q${e} ${after} L${w}`;

const forearmPath=`M${before} Q${e} ${after} L${w}`;
const opening = pose.performance ? extension*pose.performance.emote.opening : lifecyclePose ? extension * lifecyclePose.open : moodPose ? extension * moodPose.open : mood === 'sixtySeven' ? extension : extension * .3;
const radians = angle * extension * Math.PI / 180;
const mapHand = (p:Point):Point => {
  let x = p[0] * Math.cos(radians) - p[1] * Math.sin(radians);
  const y = p[0] * Math.sin(radians) + p[1] * Math.cos(radians);
  if (left) x = -x;
  return [w[0]+x,w[1]+y];
};
const handPath = smooth(relaxedPalm.map((p,i)=>mapHand(point(p,openHand[i],opening))));

const restCrease:Point[][] = [[[-15,12],[-16,21],[-17,30]],[[5,12],[5,23],[5,33]]];
const palmCrease:Point[][] = [[[-25,32],[-5,40],[20,32]],[[0,24],[12,8],[29,13]]];
const crease = restCrease.map((curve,i)=>curve.map((p,j)=>point(p,palmCrease[i][j],opening)));
const fingers=crease.map(([a,b,c])=>`M${mapHand(a)} Q${mapHand(b)} ${mapHand(c)}`).join(' ');
const palm = mapHand([0,18]);
const foreground = holdsUmbrella || (extension > .2 && (!!lifecyclePose || !(mood === 'dab' && !left)));

 const {ink,skin,skinDark:shade}=palette;
 const nodes=[node('path',{d,fill:'none',stroke:ink,strokeWidth:78,strokeLinecap:'round',strokeLinejoin:'round'}),
  node('path',{d,fill:'none',stroke:skin,strokeWidth:60,strokeLinecap:'round',strokeLinejoin:'round'}),
  node('path',{d:`M${s[0]+6},${s[1]+6} L${e[0]+6},${e[1]+6} L${w[0]+6},${w[1]+6}`,fill:'none',stroke:shade,strokeWidth:12,strokeLinecap:'round',opacity:.4}),
  node('path',{d:handPath,fill:skin,stroke:ink,strokeWidth:13,strokeLinejoin:'round'}),
  node('path',{d:fingers,fill:'none',stroke:ink,strokeWidth:6,strokeLinecap:'round'})];
 const maskId=`${prefix}-${id}-forearm`;
 const foregroundNodes=[node('defs',{},[node('mask',{id:maskId,maskUnits:'userSpaceOnUse',x:0,y:0,width:1024,height:1024},[
  node('path',{d:forearmPath,fill:'none',stroke:'white',strokeWidth:84,strokeLinecap:'round',strokeLinejoin:'round'}),
  node('path',{d:handPath,fill:'white',stroke:'white',strokeWidth:20}),
  node('circle',{cx:left?590:434,cy:594,r:55,fill:'black'}),
 ])]),node('g',{mask:`url(#${maskId})`},nodes)];
 return {nodes,foregroundNodes,hand:{x:palm[0],y:palm[1]},wrist:{x:w[0],y:w[1]},angle:angle*extension,extension,foreground};
}
