import posterRevisions from '../animation/posterRevisions.generated.json';
const revisions: Record<string, string> = posterRevisions;

/** A re-export changes its cache handle; unchanged legacy figures retain theirs. */
export function widgetArtworkFileName(figureKey: string): string {
  return `weather-goblin-${figureKey}-${revisions[figureKey] ?? (figureKey === 'snow' || figureKey.startsWith('snow--') ? 'v6' : 'v5')}.png`;
}
