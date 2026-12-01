import content from './content.json';
import type { GubScene } from '../state/layers';

export type PerformanceId = keyof typeof content.performances;
export const PERFORMANCE_CONTENT = content;

/** A bounded weather-compatible slice. All other compositions keep their renderer. */
export function performanceForScene(scene: GubScene): PerformanceId | null {
  const l = scene.layers;
  const compatible = content.compatibility;
  if (!l || !compatible.conditions.includes(l.condition) || !compatible.winds.includes(l.wind)
    || !compatible.temperatures.includes(l.temperature) || !compatible.gags.includes(l.gag)) return null;
  const found = Object.entries(content.performances).find(([, p]) =>
    p.binding?.mood === l.mood && p.binding.backgrounds.includes(l.background));
  return found ? found[0] as PerformanceId : null;
}

/** One-shot, clamped frame addressing. Backward seeks have no accumulated state. */
export function performanceFrame(seconds: number): number {
  const {fps, duration} = content.export;
  const t = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
  return Math.min(fps * duration - 1, Math.floor(t * fps));
}

export function performancePosterKey(id: PerformanceId): string {
  return `performance-${id}`;
}

/** Explicit authoring auditions do not need a production weather binding. */
export function performanceForDisplay(scene: GubScene, audition?: PerformanceId): PerformanceId | null {
  return audition ?? performanceForScene(scene);
}
