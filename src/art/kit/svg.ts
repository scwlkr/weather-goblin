import { svgTransform } from '../../animation/procedural/transforms';
import type { PrimitiveNode } from '../../animation/procedural/types';

/**
 * PrimitiveNode → SVG markup. The landscape is static, so it ships as one SVG
 * string (SvgXml on native, innerHTML in the studio, sharp in the CLI); animated
 * planes keep the typed tree. Both come from the same drawings.
 */
const KEEP_CAMEL = new Set(['gradientUnits', 'maskUnits', 'maskContentUnits', 'filterUnits', 'stdDeviation', 'clipPathUnits', 'viewBox', 'preserveAspectRatio']);
const attribute = (name: string) => (KEEP_CAMEL.has(name) ? name : name.replace(/[A-Z]/g, (letter) => '-' + letter.toLowerCase()));
const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) throw new Error('Non-finite number in art');
  return String(Math.round(value * 100) / 100);
}

export function svgOf(nodes: readonly PrimitiveNode[], asset?: (sheet: string, part: string) => string): string {
  return nodes.map((node) => {
    const props: Record<string, string | number> = { ...node.props };
    if (node.transform?.length) props.transform = svgTransform(node.transform);
    if (node.asset) {
      if (!asset) throw new Error(`No asset resolver for ${node.asset.sheet}/${node.asset.part}`);
      props.href = asset(node.asset.sheet, node.asset.part);
    }
    const attrs = Object.entries(props)
      .map(([key, value]) => `${attribute(key)}="${escape(typeof value === 'number' ? formatNumber(value) : value)}"`)
      .join(' ');
    const open = attrs ? `<${node.tag} ${attrs}` : `<${node.tag}`;
    return node.children.length ? `${open}>${svgOf(node.children, asset)}</${node.tag}>` : `${open}/>`;
  }).join('');
}

/** Node count, for budgets. */
export function countNodes(nodes: readonly PrimitiveNode[]): number {
  return nodes.reduce((sum, node) => sum + 1 + countNodes(node.children), 0);
}
