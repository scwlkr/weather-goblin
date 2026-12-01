// Authored Studio motion, extracted without changing its formulas or timing.
import {PERFORMANCE_CONTENT} from '../performance';
import type {LayerValues} from '../../state/layers';
import {chestFrame,warpPoint} from './body';
import {about,matrix,rotateAt,scale,translate} from './transforms';
import type {ActingEntry,ActingPose,PerformanceSample,Point,RigPart,Transform,TransformOp} from './types';

function samplePerformance(entry:ActingEntry,t:number):PerformanceSample|null {
 if(!entry.performance)return null;
 const content=entry.performanceContent??PERFORMANCE_CONTENT;
 const p=content.performances[entry.performance as keyof typeof content.performances];
 if(!p)throw new Error('Missing procedural performance: '+entry.performance);
 const time=Math.max(0,Math.min(content.export.duration,t));
 const emotion=content.emotions[p.emotion as keyof typeof content.emotions];
 const emote=content.emotes[p.emote as keyof typeof content.emotes];
 const pose=content.poses[p.pose as keyof typeof content.poses];
 if(!emotion||!emote||!pose)throw new Error('Missing procedural performance content for '+entry.performance);
 return {...p,pose,emotion:{...emotion,gaze:[emotion.gaze[0],emotion.gaze[1]]},
  emote:{...emote,elbow:[emote.elbow[0],emote.elbow[1]],wrist:[emote.wrist[0],emote.wrist[1]]},lean:track(time,pose.lean),
  reach:track(time,emote.reach),sweep:track(time,emote.sweep)};
}
const TAU = Math.PI * 2;
export const mod = (t:number, period:number) => ((t % period) + period) % period;
const ease = (p:number) => p * p * (3 - 2 * p);
export function track(t:number, keys:readonly (readonly number[])[]) {
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [a, x] = keys[i - 1], [b, y] = keys[i];
      return x + (y - x) * ease(Math.max(0, (t - a) / (b - a)));
    }
  }
  return keys[keys.length - 1][1];
}
const pointBy = (m:readonly number[],x:number,y:number):Point => [m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
const beat=(t:number)=>track(mod(t,8),[
 [0,0],[1.25,0],[1.85,-.7],[2.15,-1],[2.46,1],[2.8,.55],[3.2,-.2],[3.65,.08],[4.2,0],[8,0],
]);
function plantedLeg(part:RigPart, pose:ActingPose):Transform {
  const right = part.id === 'leg-right';
  const [hx, hy] = right ? [566, 786] : [458, 786];
  const [ax, ay] = right ? [612, 916] : [412, 916];
  const hip = pointBy(pose.bodyMatrix, hx, hy);
  const vx = hx - ax, vy = hy - ay, length2 = vx * vx + vy * vy;
  const dx = hip[0] - hx, dy = hip[1] - hy;
  const a = 1 + dx * vx / length2, b = dy * vx / length2;
  const c = dx * vy / length2, d = 1 + dy * vy / length2;
  return [matrix([a, b, c, d, ax - a * ax - c * ay, ay - b * ax - d * ay])];
}
function spring(t:number,start:number,duration:number,cycles:number) {
  const p = (mod(t, 8) - start) / duration;
  return p > 0 && p < 1 ? Math.sin(p * TAU * cycles) * Math.exp(-p * 4) * (1 - p) : 0;
}
export function sampleActingPose(entry:ActingEntry, t:number):ActingPose {
  const resolved:Partial<LayerValues> = entry.scene?.layers ?? entry.layers ?? {};
  const layers:Partial<LayerValues> = entry.performance ? {...resolved,mood:'content',condition:'clear',temperature:'67',wind:'calm',gag:'none'} : resolved;
  const content=entry.performanceContent??PERFORMANCE_CONTENT;
  if(entry.performance) t = Math.max(0,Math.min(content.export.duration - 1 / content.export.fps,t));
  const mode = entry.scene?.mode ?? 'weather';
  const mood = layers.mood ?? (({ loading: 'weird', offline: 'sad', locationDenied: 'derp', weatherError: 'sad', confused: 'weird' } as Record<string,string>)[mode] ?? 'content');
  const wind = entry.motion?.variant ?? 'bob';
  const condition = layers.condition ?? entry.art;
  const cycle = mod(t, 8);
  const performance = samplePerformance(entry,t);
  const lookAt = (seconds:number) => track(mod(seconds,8), [[0, 0], [0.75, 0], [1.15, 1], [2.15, 1], [2.65, 0.5], [3.8, 0.5], [4.4, 0], [8, 0]]);
  const look = lookAt(t);
  const thoughtAt = (seconds:number) => track(mod(seconds,8), [[0,0],[.8,0],[1.55,.2],[2.35,1],[4.1,1],[5.1,0],[8,0]]);
  const thought = thoughtAt(t), thoughtLag = thoughtAt(t - .22);
  let gazeX = look * (mood === 'sad' ? -8 : mood === 'weird' ? -12 : 10);
  let gazeY = look * (mood === 'sad' ? 7 : -8);
  const attention = ({balloon:-1, moon:1, birds:1, ufo:1} as Record<string,number>)[layers.gag??'none'] ?? 0;
  if (attention) { gazeX = look * attention * 16; gazeY = -look * 19; }
  const severity = { calm: 0, breezy: 0.25, windy: 0.5, gale: 0.8, extreme: 1 }[layers.wind??'calm'] ?? 0;
  const attitude = ({ content: 0.8, derp: 1.1, sad: 0.55, weird: 1.25, silly: 1.4, sixtySeven: 1.1, dab: 1.35 } as Record<string,number>)[mood] ?? 1;
  // The glance leads the physical response. Thunder has its own late cue;
  // rain braces the canopy, heat sighs, and cold gives a short clustered shiver.
  const storm = condition === 'thunderstorm';
  const physical = (seconds:number) => storm
    ? track(mod(seconds, 8), [[0,0],[5.16,0],[5.25,-1],[5.48,0.8],[5.72,-0.25],[6.05,0.06],[6.35,0],[8,0]])
    : condition === 'heavyRain'
      ? track(mod(seconds,8), [[0,0],[1.2,0],[1.8,.12],[2.2,-.8],[2.5,-.6],[3.1,.2],[3.7,0],[8,0]])
      : beat(seconds);
  let action = physical(t), delayed = physical(t - 0.12), settle = physical(t - 0.24);
  if (condition === 'fog') { action *= 0.65; delayed *= 0.65; }
  const coldness = Math.max(0, Math.min(1, (37 - Number(layers.temperature ?? 67)) / 90));
  const cold = coldness > 0;
  const shiver = cold ? Math.sin(t * 35) * (0.3 + coldness * 0.7) * Math.exp(-Math.pow((cycle - 3.2) / 0.65, 2)) : 0;
  const breath = Math.sin(t * TAU / 4.8);
  // Studio body mass responds to a slow pressure envelope, independently of
  // the app's unchanged WIND_MOTION half-cycle metadata. Force never reverses.
  const pressurePeriod = {calm:8,breezy:6.8,windy:5.8,gale:4.8,extreme:4.4}[layers.wind??'calm'] ?? 8;
  const gustAt = (seconds:number) => track(mod(seconds / pressurePeriod,1), [[0,0],[.1,0],[.2,1],[.4,.92],[.58,.55],[.85,0],[1,0]]);
  // Resistance builds after the force arrives, holds, then releases slowly.
  // No spring overshoot: each pulse has one loaded pose and one slow return.
  const bodyAt = (seconds:number) => track(mod(seconds / pressurePeriod,1), [[0,0],[.12,0],[.25,.85],[.48,.85],[.7,.35],[.95,0],[1,0]]);
  const gust = gustAt(t), bodyGust = bodyAt(t), gustLag = bodyAt(t - .14);
  // Area compensation preserves the silhouette's apparent volume. Feet are
  // the scale origin; weather and background never inherit this deformation.
  const gestureAt = (seconds:number) => track(mod(seconds,8), [[0,0],[1.8,0],[2.12,0.08],[2.46,1],[4.2,1],[4.55,0.75],[5.2,0],[8,0]]);
  const gesture = gestureAt(t);
  const dabBody = mood === 'dab' ? gestureAt(t - .12) : 0;
  const dab = mood === 'dab' ? gesture : 0;
  gazeX = gazeX * (1 - dab) + dab * 8;
  gazeY = gazeY * (1 - dab) + dab * 10;
  const heat = Number(layers.temperature) >= 87;
  const heatness = heat ? Math.min(1, (Number(layers.temperature) - 77) / 40) : 0;
  const sigh = track(cycle, [[0,0],[0.8,0],[1.8,0.2],[3.6,1],[4.3,1],[5.6,0.2],[6.8,0],[8,0]]);
  const slump = mood === 'sad' ? look * 0.025 : coldness * look * 0.02;
  const sy = 1 - slump - heatness * sigh * 0.04 + action * (mood === 'dab' ? 0.10 : mood === 'sixtySeven' ? 0.06 : 0.045) * attitude + breath * 0.004 - severity * bodyGust * 0.04;
  const sx = 1 / sy;
  const load = wind === 'sway' ? severity * (-4 + bodyGust * 8) : bodyGust * severity * 0.7;
  const angle = (performance ? performance.lean * performance.pose.angle : 0) + load + action * 1.1 * attitude - dabBody * 6 + shiver * 0.5;
  const weightX = (performance ? performance.lean * performance.pose.shift : 0) + action * 7 * attitude + dabBody * 22 + severity * (-2 + bodyGust * 5) + shiver * 3;
  const drop = Math.max(0, -action) * 4 + dabBody * 8 + slump * 80 + heatness * sigh * 4 + severity * bodyGust * 8;
  const radians = angle * Math.PI / 180, c = Math.cos(radians), sn = Math.sin(radians);
  const bodyMatrix:ActingPose['bodyMatrix'] = [c * sx, sn * sx, -sn * sy, c * sy, 0, 0];
  bodyMatrix[4] = 512 + weightX - bodyMatrix[0] * 512 - bodyMatrix[2] * 786;
  bodyMatrix[5] = 786 + drop - bodyMatrix[1] * 512 - bodyMatrix[3] * 786;
  // Feet remain undeformed. The legs map the moving hips to fixed ankles;
  // the belly preserves area and the skull counter-scales around its neck.
  const bend = (performance ? performance.lean * performance.pose.bend : 0) + severity * (-8 + bodyGust * 12) + action * 3 - dabBody * 10 + coldness * -8 * look + heatness * sigh * 10;
  const chest = chestFrame(bend);
  const root:Transform = [], torso:Transform = [matrix(bodyMatrix)];
  const peer = condition === 'fog' ? track(cycle, [[0,0],[1.2,-1],[2.2,-1],[3.3,0.55],[4.2,0.55],[5.5,0],[8,0]]) : 0;
  const recovery = spring(t, storm ? 5.25 : 2.46, 1.5, 1.3);
  const neck0 = warpPoint(512, 594, bend);
  const neck1 = warpPoint(513, 594, bend);
  const chestAngle = Math.atan2(neck1.y - neck0.y, neck1.x - neck0.x);
  const ch = Math.cos(chestAngle), sh = Math.sin(chestAngle);
  const [ba, bb, bc, bd] = bodyMatrix;
  const pa = ba * ch + bc * sh, pb = bb * ch + bd * sh;
  const pc = -ba * sh + bc * ch, pd = -bb * sh + bd * ch;
  const det = pa * pd - pb * pc;
  const rc = Math.cos(radians + chestAngle), rs = Math.sin(radians + chestAngle);
  // Cancel the complete parent shear, not just its unrotated scale. The
  // skull and all facial features stay rigid while the belly takes the squash.
  const skullCounter = [(pd * rc - pc * rs) / det, (-pb * rc + pa * rs) / det,
    (-pd * rs - pc * rc) / det, (pb * rs + pa * rc) / det, 0, 0];
  const head:Transform = [...about(512, 590, [matrix(skullCounter)]),
    translate(dab * 18 + peer * 7,dab * 12 + heatness * sigh * 6),
    ...rotateAt(512, 590, dab * 20 + delayed * -2.4 * attitude + recovery * 2.2 + look * (mood === 'sad' ? 5 : cold ? 2 : -1.5) + peer * 3 + attention * lookAt(t - .16) * 5 + (mood === 'derp' ? thoughtLag * 4 : mood === 'weird' ? thoughtLag * -3 : 0) - gustLag * severity * 0.7)];
  gazeX += peer * 7;
  gazeY += heatness * sigh * 5;
  const alert = storm ? track(cycle, [[0,0],[5.1,0],[5.16,1],[5.27,.9],[5.34,.3],[5.42,.7],[5.65,.25],[6.2,0],[8,0]]) : 0;
  const wince = storm ? track(cycle, [[0,0],[5.28,0],[5.35,1],[5.4,1],[5.55,0],[8,0]]) : 0;
  const rainLoad = condition === 'heavyRain' ? Math.max(0,-action) : 0;
  const effort = severity * (0.3 + bodyGust * 0.7) + rainLoad * .7;
  gazeX += -alert * 12 - effort * 4;
  gazeY += -alert * 12;
  if (performance) { gazeX += performance.emotion.gaze[0]; gazeY += performance.emotion.gaze[1]; }
  const blinkTime = mod(t, 8);
  const close = track(blinkTime, [[0, 0], [1.96, 0], [2.04, 1], [2.09, 1], [2.24, 0], [5.9, 0], [5.98, 1], [6.03, 1], [6.19, 0], [8, 0]]);
  const kneeFlex = Math.min(22, Math.max(0, -action) * 14 + dabBody * 8 + severity * bodyGust * 16 + coldness * look * 5);
  const blink = 1 - Math.max(close, dab * 0.82, wince, effort * 0.43, heatness * sigh * 0.43) * 0.94;
  return {performance, root, torso, head, bodyMatrix, bend, chest, storm, action, delayed, settle, attitude, severity,
    gesture, dab, coldness, heatness, sigh, gust, bodyGust, kneeFlex, mode, alert, effort, rainLoad, blink,
    gazeX, gazeY, look, thought, thoughtLag, condition, breath, t, mood, layers};
}
const FACE = new Set(['head', 'hair', 'nose', 'freckles', 'mouth', 'eye-left', 'eye-right', 'brow-left', 'brow-right', 'ear-left', 'ear-right']);
export function sampleJoint(part:RigPart, pose:ActingPose):Transform {
  const { t, attitude, action, delayed, settle, severity } = pose;
  const id = part.id, side = part.side === 'left' ? -1 : 1;
  if (id.startsWith('foot-')) return [];
  if (id.startsWith('leg-')) return plantedLeg(part, pose);
  const result:TransformOp[] = [...pose.root];
  if (!/^(leg|foot)-/.test(id)) result.push(...pose.torso);
  if (FACE.has(id) || id.startsWith('arm-')) result.push(...pose.chest);
  if (FACE.has(id)) result.push(...pose.head);
  if (id.startsWith('ear-')) {
    // Delayed ear tips continue after the head settles; occasional asymmetric flick.
    const flick = spring(t, (pose.storm ? 5.25 : 2.46) + (side > 0 ? 0.14 : 0.23), 1.65, side > 0 ? 1.3 : 1.6);
    result.push(...rotateAt(part.pivot.x, part.pivot.y, side * (flick * 5 * attitude + (delayed - settle) * 3 + Math.sin(t * 4.5 - side) * severity * 1.4)));
  } else if (id === 'hair') {
    result.push(...rotateAt(512, 230, spring(t, pose.storm ? 5.4 : 2.6, 0.8, 2) * 4 + Math.sin(t * 5) * severity));
  } else if (id.startsWith('arm-')) {
    // Meme poses hold their readable silhouette; the gesture is a small accent.
    const held = pose.mood === 'dab' || pose.mood === 'sixtySeven';
    result.push(...rotateAt(part.pivot.x, part.pivot.y, side * ((pose.mood === 'sixtySeven' ? beat(t - (side > 0 ? 0 : 0.65)) * 7 : settle * (held ? 2 : 5)) * attitude + Math.sin(t * 1.1 - side * 0.4) * 0.65)));
  } else if (id.startsWith('eye-')) {
    // Eyelids are redrawn by the face renderer; never flatten the drawing.
  } else if (id.startsWith('brow-')) {
    if(pose.performance) result.push(...rotateAt(part.pivot.x,part.pivot.y,side*pose.performance.emotion.browTilt));
    result.push(translate(0,Number((-delayed * 3.5 * attitude - pose.look * 3 - pose.alert * 18).toFixed(3))));
    if (pose.effort) result.push(...rotateAt(part.pivot.x, part.pivot.y, side * pose.effort * -8));
    if (pose.dab) result.push(...rotateAt(part.pivot.x, part.pivot.y, side * pose.dab * -7));
    if (pose.mood === 'sad') result.push(...rotateAt(part.pivot.x, part.pivot.y, side * 9));
    if (pose.mood === 'weird' || pose.mood === 'derp') {
      result.push(...rotateAt(part.pivot.x, part.pivot.y, (side > 0 ? 10 : -3) * pose.thought));
      result.push(translate(0,side > 0 ? -9 * pose.thought : 3 * pose.thoughtLag));
    }
  } else if (id === 'mouth') {
    result.push(...about(512,520,[scale(1,Number((1+Math.max(0,delayed)*0.08).toFixed(4)))]));
  } else if (id === 'tunic') {
    result.push(...rotateAt(512, 570, (action - settle) * 0.6));
  }
  return result;
}
