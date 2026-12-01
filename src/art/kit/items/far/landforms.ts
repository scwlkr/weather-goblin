import type { PrimitiveNode } from '../../../../animation/procedural/types';
import type { Rand } from '../../rand';
import { circle, group, only, path, rect, smooth, stroke, type Pt } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { SceneryItem } from '../../types';
import { silhouette, poly, horizon, withKnoll, sea, lit, puffs, cottage, windmill } from './shared';

/** Landforms: hills, mountains, water, fields. */
export const ITEMS: SceneryItem[] = [
  {
    id: 'far.rollingHills',
    title: 'Soft rolling hills fading into haze. The quiet default horizon.',
    kind: 'far',
    tags: ['hills', 'meadow', 'farm'],
    weight: 2,
    size: { w: 520, h: 70 },
    draw: (_ctx, r) => {
      const pts: Pt[] = [];
      for (let x = -260; x <= 260; x += 40) pts.push([x, -10 - (x + 260) / 520 * 34 - Math.sin(x / 60 + r.range(0, 6)) * 12 - r.range(0, 8)]);
      return [path(silhouette(pts), '#97A98A')];
    },
  },
  {
    id: 'far.mountains',
    title: 'Blue mountains, the tallest snow-capped peak framed between the copy and Gub.',
    kind: 'far',
    tags: ['mountains', 'highland', 'forest'],
    size: { w: 520, h: 140 },
    draw: (_ctx, r) => {
      const peaks: { x: number; h: number; w: number }[] = [
        { x: -170, h: r.range(28, 42), w: 70 }, { x: -70, h: r.range(40, 55), w: 75 },
        { x: 170, h: r.range(42, 56), w: 80 }, { x: 80, h: r.range(55, 70), w: 80 },
        { x: r.range(-6, 10), h: r.range(95, 122), w: 90 },
      ];
      const nodes = peaks.map((peak) => {
        const top: Pt = [peak.x + r.range(-8, 8), -peak.h];
        const d = `M${peak.x - peak.w} 20L${top[0] - 6} ${top[1] + 6}Q${top[0]} ${top[1] - 2} ${top[0] + 6} ${top[1] + 6}L${peak.x + peak.w} 20Z`;
        const shade = `M${top[0] + 6} ${top[1] + 6}L${peak.x + peak.w} 20L${top[0] + peak.w * 0.15} 20L${top[0] + 4} ${top[1] + 18}Z`;
        const cap = `M${top[0] - 6} ${top[1] + 6}Q${top[0]} ${top[1] - 2} ${top[0] + 6} ${top[1] + 6}L${top[0] + peak.h * 0.22} ${top[1] + peak.h * 0.28}L${top[0] + 8} ${top[1] + peak.h * 0.22}L${top[0]} ${top[1] + peak.h * 0.3}L${top[0] - 8} ${top[1] + peak.h * 0.2}L${top[0] - peak.h * 0.2} ${top[1] + peak.h * 0.27}Z`;
        return group([path(d, '#8A9AA6'), path(shade, '#6F7F8E', { opacity: 0.55 }), ...(peak.h > 60 ? [path(cap, '#F1F2EC', { opacity: 0.9 })] : [only('snowy', [path(cap, '#F1F2EC')])])]);
      });
      return [...nodes, path(silhouette([[-260, 4], [-120, -4], [0, 2], [120, -2], [260, -6]]), '#8FA295')];
    },
  },
  {
    id: 'far.pineLine',
    title: 'A dark band of distant pines along the horizon.',
    kind: 'far',
    tags: ['forest', 'highland', 'woods'],
    size: { w: 520, h: 60 },
    draw: (_ctx, r) => {
      const trees: string[] = [];
      for (let x = -262; x <= 262; x += r.range(7, 12)) {
        const h = 14 + ((x + 260) / 520) * 26 + r.range(-4, 8), w = h * 0.28;
        trees.push(`M${x - w} 2L${x} ${-h}L${x + w} 2Z`);
      }
      return [path(trees.join(''), '#5F7A66'), path(silhouette([[-260, 0], [0, -4], [260, -8]]), '#6A8470')];
    },
  },
  {
    id: 'far.sea',
    title: 'Open sea to the edge of the world, a low island and maybe one tiny sail.',
    kind: 'far',
    tags: ['sea', 'coast'],
    size: { w: 520, h: 40 },
    draw: (_ctx, r) => {
      const line = -14, ix = r.range(-60, 120), sail = r.range(-220, -80);
      return [
        path(smooth([[ix - 50, line + 1], [ix - 20, line - 7], [ix + 10, line - 10], [ix + 40, line + 1]], false) + 'Z', '#8EA095'),
        ...sea(r, line),
        ...(r.chance(0.6) ? [group([
          path(poly([[sail - 6, line + 9], [sail + 6, line + 9], [sail + 4, line + 12], [sail - 4, line + 12]]), '#6B4A30'),
          path(poly([[sail, line + 8], [sail, line - 6], [sail + 6, line + 7]]), '#F3EEDF'),
        ])] : []),
      ];
    },
  },
  {
    id: 'far.cliffs',
    title: 'Sea cliffs on both sides and a lone sea stack with a bird on top.',
    kind: 'far',
    tags: ['sea', 'coast'],
    size: { w: 520, h: 70 },
    draw: (_ctx, r) => {
      const line = -12, sx = r.range(-14, 14);
      return [
        ...sea(r, line),
        path(poly([[-260, -40], [-200, -44], [-150, -38], [-128, -30], [-120, line + 2], [-120, 160], [-260, 160]]), '#9AA28A'),
        path(poly([[-150, -38], [-128, -30], [-120, line + 2], [-120, 40], [-140, 40]]), '#7A8274', { opacity: 0.6 }),
        path(poly([[260, -48], [200, -44], [150, -36], [132, -26], [126, line + 2], [126, 160], [260, 160]]), '#9AA28A'),
        path(poly([[150, -36], [132, -26], [126, line + 2], [126, 40], [160, 40], [158, -30]]), '#7A8274', { opacity: 0.5 }),
        path(poly([[sx - 9, line + 4], [sx - 7, -46], [sx - 2, -54], [sx + 6, -50], [sx + 9, line + 4]]), '#A29C8B'),
        path(poly([[sx + 1, -52], [sx + 6, -50], [sx + 9, line + 4], [sx + 2, line + 4]]), '#7E796C', { opacity: 0.6 }),
        path(poly([[sx - 6, -48], [sx - 2, -54], [sx + 6, -50], [sx + 5, -47]]), '#8FA27A'),
        ...(r.chance(0.6) ? [path(poly([[sx - 1, -55], [sx + 3, -58], [sx + 6, -55]]), '#F3F1EA')] : []),
        only('snowy', [path(poly([[-260, -40], [-200, -44], [-150, -38], [-150, -35], [-260, -37]]), '$snow'), path(poly([[260, -48], [200, -44], [150, -36], [150, -33], [260, -45]]), '$snow')]),
      ];
    },
  },
  {
    id: 'far.lake',
    title: 'A still lake under far wooded hills, sometimes with a one-tree island.',
    kind: 'far',
    tags: ['pond'],
    size: { w: 520, h: 50 },
    draw: (_ctx, r) => {
      const line = -6, ix = r.range(-30, 20);
      const shore = horizon(r, 16, 34, 7);
      const trees: string[] = [];
      for (let x = -255; x <= 255; x += r.range(9, 15)) {
        const y = -(16 + ((x + 260) / 520) * 18) + 2, s = r.range(4, 7);
        trees.push(`M${f(x - s)} ${f(y)}Q${f(x - s)} ${f(y - s * 2)} ${f(x)} ${f(y - s * 2.2)}Q${f(x + s)} ${f(y - s * 2)} ${f(x + s)} ${f(y)}Z`);
      }
      return [
        path(silhouette(shore), '#93A68C'),
        path(trees.join(''), '#7E9579'),
        path(poly([[-260, line - 4], [260, line - 4], [260, line], [-260, line]]), '#7E9579'),
        path(poly([[-260, line], [260, line], [260, 160], [-260, 160]]), '$waterLight'),
        path(poly([[-260, line], [260, line], [260, line + 5], [-260, line + 5]]), '#8FAA9C', { opacity: 0.5 }),
        stroke(Array.from({ length: 6 }, () => { const x = r.range(-230, 220), y = line + r.range(7, 20); return `M${f(x)} ${f(y)}L${f(x + r.range(8, 20))} ${f(y)}`; }).join(''), '#F4F5EE', 1.3, { opacity: 0.7 }),
        ...(r.chance(0.6) ? [group([
          path(`M${f(ix - 16)} ${line + 3}Q${f(ix)} ${line - 5} ${f(ix + 16)} ${line + 3}Z`, '#7E9579'),
          path(`M${f(ix - 5)} ${line - 1}Q${f(ix - 6)} ${line - 18} ${f(ix + 1)} ${line - 22}Q${f(ix + 7)} ${line - 16} ${f(ix + 5)} ${line - 1}Z`, '#5F7A66'),
        ])] : []),
      ];
    },
  },
  {
    id: 'far.patchwork',
    title: 'A patchwork of fields and hedgerows on the far slopes.',
    kind: 'far',
    tags: ['farm', 'hills'],
    size: { w: 520, h: 60 },
    draw: (_ctx, r) => {
      // Fields are skewed patches laid down the slope; hedgerows and the odd tree between them.
      const ground = withKnoll(horizon(r, 20, 34, 6, 20), r.range(-20, 20), 120, 14);
      const at = (x: number) => { const u = Math.max(0, Math.min(ground.length - 1.001, (x + 260) / 20)), i = Math.floor(u); return ground[i][1] + (ground[i + 1][1] - ground[i][1]) * (u - i); };
      const tones = ['#C8B66A', '#86A266', '#A08A60', '#B7C27E', '#9DB06C'];
      const fields: PrimitiveNode[] = [];
      const hedges: string[] = [];
      const trees: string[] = [];
      for (let x = -262; x < 262;) {
        const w = r.range(34, 56), x1 = x + w, k = r.range(0.38, 0.62), sk = r.range(-6, 6);
        const edge = (px: number, kk: number): Pt => [px + sk * (kk - 0.5), at(px) * kk];
        fields.push(path(poly([edge(x, 0.92), edge(x1, 0.92), edge(x1, k), edge(x, k)]), r.pick(tones), { opacity: 0.75 }));
        fields.push(path(poly([edge(x, k), edge(x1, k), edge(x1, 0.04), edge(x, 0.04)]), r.pick(tones), { opacity: 0.75 }));
        const [hx, hy] = edge(x, 0.92), [bx, by] = edge(x, 0.04), [mx, my] = edge(x, k), [nx, ny] = edge(x1, k);
        hedges.push(`M${f(hx)} ${f(hy)}L${f(bx)} ${f(by)}M${f(mx)} ${f(my)}L${f(nx)} ${f(ny)}`);
        if (r.chance(0.45)) trees.push(`M${f(hx + 2.6)} ${f(hy)}a2.6 2.6 0 1 0 -5.2 0a2.6 2.6 0 1 0 5.2 0Z`);
        x = x1;
      }
      return [
        path(silhouette(ground), '#93A47E'),
        only('notSnowy', fields),
        stroke(hedges.join(''), '#667E5C', 1.2, { opacity: 0.7 }),
        path(trees.join(''), '#5F7A5A'),
      ];
    },
  },
  {
    id: 'far.twinPeaks',
    title: 'Two sharp peaks side by side, white-tipped, with low hills at their feet.',
    kind: 'far',
    tags: ['mountains', 'highland'],
    size: { w: 520, h: 110 },
    draw: (_ctx, r) => {
      const peak = (x: number, h: number, w: number, tone: string) => {
        const tx = x + r.range(-3, 3);
        const cap = poly([[tx - h * 0.16, -h * 0.74], [tx, -h], [tx + h * 0.14, -h * 0.76], [tx + 4, -h * 0.7], [tx - 3, -h * 0.78]]);
        return group([
          path(poly([[x - w, 20], [tx, -h], [x + w, 20]]), tone),
          path(poly([[tx, -h], [x + w, 20], [tx + w * 0.2, 20]]), '#6F7F8E', { opacity: 0.5 }),
          h > 70 ? path(cap, '#F1F2EC', { opacity: 0.92 }) : only('snowy', [path(cap, '#F1F2EC')]),
        ]);
      };
      return [
        peak(r.range(-22, -14), r.range(70, 84), 58, '#8C9BA6'),
        peak(r.range(12, 22), r.range(86, 100), 62, '#8A98A3'),
        peak(-170, r.range(26, 36), 70, '#93A1A8'),
        path(silhouette(horizon(r, 6, 16, 6)), '#8FA295'),
      ];
    },
  },
  {
    id: 'far.mesas',
    title: 'Flat-topped mesas baking in the distance, one tall butte in the middle.',
    kind: 'far',
    tags: ['mesa', 'dry'],
    size: { w: 520, h: 80 },
    draw: (_ctx, r) => {
      const mesa = (x: number, w: number, h: number) => {
        const t = w * 0.18;
        return group([
          path(poly([[x - w / 2, 10], [x - w / 2 + t, -h + 3], [x - w / 2 + t + 3, -h], [x + w / 2 - t - 3, -h], [x + w / 2 - t, -h + 3], [x + w / 2, 10]]), '#BFA27C'),
          path(poly([[x + w / 2 - t - 3, -h], [x + w / 2 - t, -h + 3], [x + w / 2, 10], [x + w * 0.1, 10]]), '#97785C', { opacity: 0.55 }),
          path(poly([[x - w / 2 + t + 1, -h + 1], [x + w / 2 - t - 1, -h + 1], [x + w / 2 - t, -h + 5], [x - w / 2 + t, -h + 5]]), '#D3BC93'),
          only('snowy', [path(poly([[x - w / 2 + t + 2, -h - 1], [x + w / 2 - t - 2, -h - 1], [x + w / 2 - t, -h + 3], [x - w / 2 + t, -h + 3]]), '$snow')]),
        ]);
      };
      return [
        mesa(r.range(-200, -160), r.range(90, 120), r.range(24, 32)),
        mesa(r.range(150, 190), r.range(90, 130), r.range(34, 46)),
        mesa(r.range(-8, 8), r.range(70, 84), r.range(54, 62)),
        path(silhouette(horizon(r, 4, 8, 3)), '#C4AD86'),
      ];
    },
  },
  {
    id: 'far.dunes',
    title: 'Soft sand dunes rolling away, ridged by the wind.',
    kind: 'far',
    tags: ['dry', 'mesa'],
    size: { w: 520, h: 56 },
    draw: (_ctx, r) => {
      const back = horizon(r, 18, 40, 10, 30), front = horizon(r, 6, 14, 6, 40);
      return [
        path(silhouette(back), '#CDB58C'),
        path(silhouette(back.map(([x, y]) => [x + 14, y + 6] as Pt)), '#AE936E', { opacity: 0.4 }),
        path(silhouette(front), '#D6C29A'),
      ];
    },
  },
  {
    id: 'far.birchLine',
    title: 'A pale birch wood along the horizon, white trunks catching the light.',
    kind: 'far',
    tags: ['woods'],
    size: { w: 520, h: 60 },
    draw: (_ctx, r) => {
      const row = (lift: number, scale: number, gap: [number, number]) => {
        const crowns: string[] = [], trunks: string[] = [];
        for (let x = -258 + r.range(0, 6); x <= 258; x += r.range(gap[0], gap[1])) {
          const base = -(lift + ((x + 260) / 520) * 6), h = (18 + ((x + 260) / 520) * 14 + r.range(-5, 9)) * scale, w = h * r.range(0.2, 0.3);
          crowns.push(`M${f(x - w)} ${f(base - h * 0.3)}Q${f(x - w)} ${f(base - h)} ${f(x)} ${f(base - h - 2)}Q${f(x + w)} ${f(base - h)} ${f(x + w)} ${f(base - h * 0.3)}Z`);
          if (r.chance(0.6)) trunks.push(`M${f(x)} ${f(base + 2)}L${f(x)} ${f(base - h * 0.32)}`);
        }
        return { crowns: crowns.join(''), trunks: trunks.join('') };
      };
      const back = row(10, 0.85, [7, 12]), front = row(3, 1, [10, 22]);
      return [
        path(silhouette(horizon(r, 8, 14, 3)), '#8FA486'),
        path(back.crowns, '$leaf', { opacity: 0.55 }),
        path(front.crowns, '$leafLight', { opacity: 0.8 }),
        stroke(front.trunks, '#ECE8DC', 1.1, { opacity: 0.85 }),
        path(silhouette(horizon(r, 2, 6, 3)), '#9DAF90'),
      ];
    },
  },
];
