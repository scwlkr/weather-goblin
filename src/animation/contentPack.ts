/** The finite authoring vocabulary consumed by the existing studio and exporter. */
export interface ContentDocument {
  rig: {id: string; canvas: number; bones: Record<string, number[]>; slots: Record<string, {bone: string; before: string}>; attachments: Record<string, number[]>};
  export: {fps: number; duration: number; cell: number; columns: number; posterSeconds: number};
  skins: Record<string, {label: string; rig: string; attachments: Array<Record<string, string>>}>;
  emotions: Record<string, {label: string; gaze: number[]; browTilt: number; mouthLift: number}>;
  poses: Record<string, {label?: string; duration: number; lean: number[][]; angle: number; bend: number; shift: number}>;
  emotes: Record<string, {label?: string; duration: number; reach: number[][]; sweep: number[][]; elbow: number[]; wrist: number[]; angle: number; opening: number}>;
  scenery: Record<string, Record<string, string>>;
  performances: Record<string, {skin: string; emotion: string; pose: string; emote: string; scenery: string; binding: null | {mood: string; backgrounds: string[]}}>;
  drawings: Record<string, string>;
  compatibility: {conditions: string[]; temperatures: string[]; winds: string[]; gags: string[]};
  budgets: {maxDecodedAtlasMiB: number; maxPackagedMiB: number};
}

const maps = ['skins', 'emotions', 'poses', 'emotes', 'scenery', 'performances', 'drawings'] as const;
const reserved = new Set(['__proto__', 'prototype', 'constructor']);
function require(ok: unknown, message: string): asserts ok {if (!ok) throw Error(message);}
function object(value: unknown, at: string): Record<string, unknown> {
  require(value !== null && typeof value === 'object' && !Array.isArray(value), `${at}: expected an object`);
  const result = value as Record<string, unknown>;
  require(Object.keys(result).every(k => !reserved.has(k)), `${at}: reserved key`);
  return result;
}
function keys(value: Record<string, unknown>, allowed: readonly string[], at: string) {
  require(Object.keys(value).every(k => allowed.includes(k)), `${at}: unknown field`);
}
function id(value: unknown, at: string): asserts value is string {
  require(typeof value === 'string' && /^[a-z][a-zA-Z0-9-]{0,63}$/.test(value) && !reserved.has(value), `${at}: expected a scalar content ID`);
}
function text(value: unknown, at: string) {
  require(typeof value === 'string' && value.trim().length > 0 && value.length <= 100 && !/[\x00-\x1f<>]/.test(value), `${at}: invalid label`);
}
function number(value: unknown, low: number, high: number, at: string): asserts value is number {
  require(typeof value === 'number' && Number.isFinite(value) && value >= low && value <= high, `${at}: expected finite number in ${low}..${high}`);
}
function pair(value: unknown, at: string, low = 0, high = 1024) {
  require(Array.isArray(value) && value.length === 2, `${at}: expected a coordinate pair`);
  value.forEach(n => number(n, low, high, at));
}
function track(value: unknown, duration: number, low: number, high: number, at: string) {
  require(Array.isArray(value) && value.length >= 2 && value.length <= 128, `${at}: expected 2..128 keyframes`);
  let previous = -1;
  for (const key of value) {
    require(Array.isArray(key) && key.length === 2, `${at}: expected [seconds, value]`);
    number(key[0], 0, duration, at); number(key[1], low, high, at);
    require(key[0] > previous, `${at}: keyframe times must increase`); previous = key[0];
  }
  require(value[0][0] === 0 && previous === duration, `${at}: track must span 0..${duration}`);
}
function ref(value: unknown, choices: Record<string, unknown>, at: string) {
  id(value, at); require(Object.hasOwn(choices, value), `${at}: missing record ${value}`);
}

/** Only inert, self-closing SVG shapes. No entities, URLs, CSS, scripts or events. */
function drawing(value: unknown, at: string) {
  require(typeof value === 'string' && value.length > 0 && value.length <= 32768 && !value.includes('&'), `${at}: invalid SVG drawing`);
  const shapes = /<(path|ellipse|circle)((?:\s+[a-zA-Z-]+="[^"]*")*)\s*\/>/g;
  let offset = 0, count = 0;
  for (const match of value.matchAll(shapes)) {
    require(value.slice(offset, match.index).trim() === '', `${at}: unsupported SVG markup`);
    offset = match.index + match[0].length; require(++count <= 128, `${at}: too many shapes`);
    const seen = new Set();
    for (const attr of match[2].matchAll(/\s+([a-zA-Z-]+)="([^"]*)"/g)) {
      const [, name, raw] = attr; require(!seen.has(name), `${at}: repeated ${name}`); seen.add(name);
      if (['fill', 'stroke'].includes(name)) require(/^(none|#[0-9a-fA-F]{6}|\{[a-z][a-zA-Z0-9]*\})$/.test(raw), `${at}: invalid ${name}`);
      else if (name === 'd') require(/^[MmZzLlHhVvCcSsQqTtAaEe0-9+.,\s-]+$/.test(raw), `${at}: invalid path data`);
      else if (name === 'stroke-linejoin') require(['round', 'bevel', 'miter'].includes(raw), `${at}: invalid line join`);
      else if (name === 'stroke-linecap') require(['round', 'square', 'butt'].includes(raw), `${at}: invalid line cap`);
      else {
        require(['x', 'y', 'cx', 'cy', 'rx', 'ry', 'r', 'width', 'height', 'opacity', 'stroke-width'].includes(name), `${at}: unsupported SVG attribute ${name}`);
        require(raw.trim() !== '', `${at}: empty ${name}`); number(Number(raw), name === 'opacity' ? 0 : -2048, name === 'opacity' ? 1 : 2048, `${at}.${name}`);
      }
    }
  }
  require(count > 0 && value.slice(offset).trim() === '', `${at}: unsupported SVG markup`);
}
function palette(value: Record<string, unknown>, drawingMarkup: string, fixed: string[], at: string) {
  const tokens = [...drawingMarkup.matchAll(/\{(\w+)\}/g)].map(m => m[1]);
  keys(value, [...fixed, ...tokens], at);
  for (const token of tokens) require(typeof value[token] === 'string' && /^#[0-9a-f]{6}$/i.test(value[token]), `${at}: missing hex color ${token}`);
}

export function validateContent(value: unknown): asserts value is ContentDocument {
  const c = object(value, 'content');
  keys(c, [...maps, 'rig', 'export', 'compatibility', 'budgets'], 'content');
  for (const name of maps) {
    const entries = object(c[name], name); require(Object.keys(entries).length <= 128, `${name}: too many records`);
    for (const key of Object.keys(entries)) id(key, `${name}.${key}`);
  }
  const rig = object(c.rig, 'rig'), output = object(c.export, 'export');
  id(rig.id, 'rig.id'); number(rig.canvas, 1024, 1024, 'rig.canvas');
  const bones = object(rig.bones, 'rig.bones'), slots = object(rig.slots, 'rig.slots');
  Object.entries(bones).forEach(([name, p]) => pair(p, `bone.${name}`));
  Object.entries(object(rig.attachments, 'rig.attachments')).forEach(([name, p]) => pair(p, `attachment.${name}`));
  for (const [name, raw] of Object.entries(slots)) {
    const slot = object(raw, `slot.${name}`); keys(slot, ['bone', 'before'], `slot.${name}`);
    ref(slot.bone, bones, `slot.${name}.bone`); id(slot.before, `slot.${name}.before`);
    require(['hips', 'chest', 'head'].includes(slot.bone as string), `slot.${name}: unsupported bone`);
    require(['torso', 'tunic', 'head', 'arm-right', 'arm-left', 'leg-right', 'leg-left', 'mouth'].includes(slot.before), `slot.${name}: unsupported order anchor`);
  }
  number(output.duration, 0.1, 120, 'export.duration');
  number(output.fps, 1, 60, 'export.fps'); number(output.cell, 64, 1024, 'export.cell');
  number(output.columns, 1, 64, 'export.columns'); number(output.posterSeconds, 0, output.duration, 'export.posterSeconds');
  const duration = output.duration;
  const drawings = c.drawings as Record<string, string>;
  for (const [name, svg] of Object.entries(drawings)) drawing(svg, `drawings.${name}`);
  for (const [name, raw] of Object.entries(c.skins as Record<string, unknown>)) {
    const skin = object(raw, `skins.${name}`); keys(skin, ['label', 'rig', 'attachments'], name); text(skin.label, name);
    require(skin.rig === rig.id, `${name}: incompatible rig`);
    require(Array.isArray(skin.attachments) && skin.attachments.length <= 16, `${name}: invalid attachments`);
    const used = new Set();
    for (const rawAttachment of skin.attachments) {
      const a = object(rawAttachment, `${name}.attachment`); ref(a.slot, slots, `${name}.slot`); ref(a.drawing, drawings, `${name}.drawing`);
      require(!used.has(a.slot), `${name}: duplicate slot`); used.add(a.slot);
      palette(a, drawings[a.drawing as string], ['slot', 'drawing'], name);
    }
  }
  for (const [name, raw] of Object.entries(c.emotions as Record<string, unknown>)) {
    const e = object(raw, name); keys(e, ['label', 'gaze', 'browTilt', 'mouthLift'], name); text(e.label, name);
    pair(e.gaze, name, -24, 24); number(e.browTilt, -30, 30, name); number(e.mouthLift, -60, 60, name);
  }
  for (const [name, raw] of Object.entries(c.poses as Record<string, unknown>)) {
    const p = object(raw, name); keys(p, ['label', 'duration', 'lean', 'angle', 'bend', 'shift'], name);
    require(p.duration === duration, `${name}: duration must match export`); if (p.label !== undefined) text(p.label, name);
    track(p.lean, duration, -2, 2, name); number(p.angle, -45, 45, name); number(p.bend, -64, 64, name); number(p.shift, -100, 100, name);
  }
  for (const [name, raw] of Object.entries(c.emotes as Record<string, unknown>)) {
    const e = object(raw, name); keys(e, ['label', 'duration', 'reach', 'sweep', 'elbow', 'wrist', 'angle', 'opening'], name);
    require(e.duration === duration, `${name}: duration must match export`); if (e.label !== undefined) text(e.label, name);
    track(e.reach, duration, 0, 1, name); track(e.sweep, duration, -1, 1, name);
    pair(e.elbow, name); pair(e.wrist, name); number(e.angle, -180, 180, name); number(e.opening, 0, 1, name);
  }
  for (const [name, raw] of Object.entries(c.scenery as Record<string, unknown>)) {
    const s = object(raw, name); text(s.label, name); ref(s.drawing, drawings, name);
    palette(s, drawings[s.drawing as string], ['label', 'drawing'], name);
  }
  const weatherKeys = new Set<string>();
  for (const [name, raw] of Object.entries(c.performances as Record<string, unknown>)) {
    const p = object(raw, name); keys(p, ['skin', 'emotion', 'pose', 'emote', 'scenery', 'binding'], name);
    for (const [field, map] of Object.entries({skin: 'skins', emotion: 'emotions', pose: 'poses', emote: 'emotes', scenery: 'scenery'})) ref(p[field], c[map] as Record<string, unknown>, `${name}.${field}`);
    if (p.binding === null) continue;
    const binding = object(p.binding, `${name}.binding`); keys(binding, ['mood', 'backgrounds'], name);
    require(['content', 'derp', 'sad', 'weird', 'silly', 'sixtySeven', 'dab'].includes(String(binding.mood)), `${name}: invalid weather mood`);
    require(typeof binding.mood === 'string' && Array.isArray(binding.backgrounds) && binding.backgrounds.length > 0, `${name}: invalid binding`);
    for (const background of binding.backgrounds) {
      require(typeof background === 'string' && ['dawn', 'morning', 'midday', 'afternoon', 'dusk', 'evening', 'night'].includes(background), `${name}: invalid background`);
      const key = `${binding.mood}/${background}`; require(!weatherKeys.has(key), `${name}: ambiguous weather binding ${key}`); weatherKeys.add(key);
    }
  }
  const compatibility = object(c.compatibility, 'compatibility');
  for (const name of ['conditions', 'temperatures', 'winds', 'gags']) require(Array.isArray(compatibility[name]) && compatibility[name].every(v => typeof v === 'string'), `compatibility.${name}: expected strings`);
  const budgets = object(c.budgets, 'budgets');
  number(budgets.maxDecodedAtlasMiB, 1, 64, 'budgets.maxDecodedAtlasMiB'); number(budgets.maxPackagedMiB, 1, 12, 'budgets.maxPackagedMiB');
}

function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value !== null && typeof value === 'object') return `{${Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(',')}}`;
  return JSON.stringify(value);
}

export function mergeContentPack(current: unknown, input: unknown) {
  validateContent(current);
  const pack = object(input, 'pack'); keys(pack, ['version', ...maps], 'pack');
  require(pack.version === 1, 'pack.version: expected 1');
  require(maps.some(name => pack[name] !== undefined), 'pack: no content records');
  const merged = structuredClone(current), added: string[] = [];
  for (const name of maps) {
    if (pack[name] === undefined) continue;
    for (const [key, value] of Object.entries(object(pack[name], `pack.${name}`))) {
      id(key, `pack.${name}.${key}`);
      const map = merged[name] as Record<string, unknown>;
      if (Object.hasOwn(map, key)) require(canonical(map[key]) === canonical(value), `pack.${name}.${key}: conflicting existing record`);
      else {map[key] = structuredClone(value); added.push(`${name}.${key}`);}
    }
  }
  validateContent(merged);
  return {content: merged, added, changed: added.length > 0};
}
