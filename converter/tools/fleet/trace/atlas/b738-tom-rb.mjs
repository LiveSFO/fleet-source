// LS-415: TUI's 737-800 on the library's: TUI.COM on the engines' outboard faces, and its split winglets, in the fin's blue with the smile on both faces, their bare
// front edges and the lower blades' red ends (G-TAWX and G-TAWY, both sides of each). The winglets' places are by their share of the blade's height and
// breadth, which is a seventh lower and narrower here than the aircraft's.
import { winglets } from './b738-parts.mjs';
import { ENGINES, bothWays, feet, front, lowerBlades, rudderFoot } from './b738-drawn.mjs';
import { words, onBlade, edge } from './tui-parts.mjs';
import { tail, red } from '../ink/tui.mjs';

// (the smile stands further back, a sixth smaller, on the faces that look right)
const blade = { front: y => (y - 4.08) / 1.82 * 1.3, rear: y => 0.952 + (y - 4.08) / 1.82 * 0.67, foot: 4.46 };
const looksLeft = onBlade({ ...blade, from: 0.31, wide: 0.4 }), looksRight = onBlade({ ...blade, from: 0.93, wide: 0.335, right: true });
const TIP = [[54, 340, 86, 378, 86.5, 355.33, 0.178], [1976, 118, 2002, 152, 1976.5, 131.69, -0.224]];
const METAL = [160, 162, 166];   // (mid-grey in the shade, near white in the sun, on all four photographs)

/** the cabin's panes, a grey-blue on the library's: dark, as on the photographs, in the frames the drawing puts round them */
export const solids = { window_window: '#18242f' };

export function restore(atlas, index) {
  if (index !== 2) return;
  rudderFoot(atlas, tail); feet(atlas, tail, METAL); edge(atlas, TIP);
  bothWays(atlas, (to, right) => winglets(to, p => (front(p) ? METAL : (right ? looksRight : looksLeft)(p.z, p.y) ? red : p.across < 0.135 && tail)));
  lowerBlades(atlas, p => (p.out > 6 / 7 ? red : p.across < 1 / 7 ? METAL : tail));
  for (const e of ENGINES) words(atlas, 2048, { ...e, near: e.lip + 0.63, y: 1.59, long: 2.16 });
}
