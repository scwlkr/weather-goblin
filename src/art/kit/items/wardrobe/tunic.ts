import { rand } from '../../rand';
import { circle, ellipse, group, inked, only, path, stroke } from '../../shapes';
import { formatNumber as f } from '../../svg';
import type { KitContext, WardrobeItem } from '../../types';
import { D, Dye, INK, P, S, band, dye, glint, heart, oval, partyHat, petals, shade, star } from './shared';

export const dyed = (id: string, title: string, main: string, dark: string, gate?: WardrobeItem['gate'], weight = 1): WardrobeItem => ({
  id, title, kind: 'wardrobe', slot: 'tunic', anchor: 'torso', tags: ['tunic'], gate, weight,
  recolor: { '#9A4F32': main, '#6F3426': dark },
  draw: () => [],
});
export const stitches = (points: readonly (readonly [number, number])[]) => stroke(points.map(([x, y]) => `M${x - 6} ${y - 6}L${x + 6} ${y + 6}`).join(''), INK, 4, { opacity: 0.7 });

export const TUNICS: WardrobeItem[] = [
  dyed('tunic.denim', 'Tunic dyed slate blue. Same rag, new outlook.', '#5A7894', '#3D566F'),
  dyed('tunic.moss', 'Tunic dyed deep moss. He is a hill now, mostly.', '#4A6B4E', '#334B37'),
  dyed('tunic.mustard', 'Tunic dyed mustard. Bold choice. He did not choose.', '#B8892E', '#87621F'),
  dyed('tunic.plum', 'Tunic dyed plum. Evening wear, all day.', '#6E4466', '#4C2E47'),
  dyed('tunic.charcoal', 'Tunic dyed charcoal. Very serious. Still a rag.', '#4A4C4E', '#2F3133'),
  dyed('tunic.berry', 'Tunic dyed berry red. Someone sat on a bush.', '#9C3550', '#6C2237'),
  dyed('tunic.sky', 'Tunic dyed sky blue, to match a sky he likes.', '#86AFC6', '#5F8AA3', { overcast: false }),
  dyed('tunic.pumpkin', 'Tunic dyed pumpkin orange for the season of gourds.', '#D9782E', '#A8561F', { holidays: ['halloween'] }, 6),
  {
    id: 'tunic.patched',
    title: 'The tunic, with patches over the patches. Lovingly maintained.',
    kind: 'wardrobe', slot: 'tunic', anchor: 'torso',
    tags: ['tunic'],
    weight: 1.2,
    draw: () => [
      inked('M436 682L492 674L498 732L442 740Z', '#5A7894', D),
      stitches([[444, 690], [488, 684], [492, 726], [448, 732]]),
      inked(oval(578, 764, 30, 24), '#D9A23F', D),
      stitches([[556, 756], [600, 756], [578, 744], [578, 784]]),
      inked('M540 646L574 642L578 670L544 674Z', '#8C9A5B', 10),
    ],
  },
  {
    id: 'tunic.pocket',
    title: 'The tunic, now with a pocket. A twig lives in it.',
    kind: 'wardrobe', slot: 'tunic', anchor: 'torso',
    tags: ['tunic'],
    weight: 1,
    draw: () => [
      ...band('M486 716L500 640', '#8A6B4C', 6),
      inked('M498 652C512 640 528 642 534 650C522 660 508 660 498 652Z', '#6E9448', 7),
      inked('M436 700H512C516 700 520 704 518 708L512 762C510 770 504 774 496 774H452C444 774 438 770 436 762L430 708C430 704 432 700 436 700Z', '#7E3D2A', S),
      stroke('M440 716H510', '#5E2A1E', 6),
    ],
  },
];
