// LS-417: Jet2's silver 737-800 on the library's: "Jet2.com" over "Friendly Low Fares" on the engines' outboard faces (G-DRTZ, G-GDFX and G-JZHC left, G-JZHB and G-DRTU right), and
// "Jet2.com" along both faces of the upper winglets, up the ones that look left and down the ones that look right, the letters' tops to the bare front edge; the lower blades red with
// the same edge (G-DRTZ, G-DRTU). The winglets' places are by their share of the blade's height and breadth, which is a seventh lower and narrower here than the aircraft's.
import { winglets } from './b738-parts.mjs';
import { ENGINES, bothWays, feet, front, lowerBlades, rudderFoot } from './b738-drawn.mjs';
import { onFace, stamp } from './stamp.mjs';
import { solid } from '../sibling-ink.mjs';
import { INK, onFin, red738 as paint, white, silver2 } from '../ink/jet2.mjs';

const letters = solid(INK.address.loops), two = solid(INK['address 2'].loops), low = solid(INK.script.loops), K = INK.address.length;
/** "Jet2.com", in its outline's own metres */
const address = (x, h) => (letters(x, h) ? white : two(x, h) ? silver2 : null);
// along a blade: from A, near its foot, to B, by the metres aft of its front edge's foot and up; the frame's middle line
const A = [0.541, 4.432], B = [1.354, 5.737], LONG = Math.hypot(B[0] - A[0], B[1] - A[1]), D = [(B[0] - A[0]) / LONG, (B[1] - A[1]) / LONG], k = K / LONG, HALF = INK.address.height / 2;
const onBlade = (z, y, right) => { const x = ((z - A[0]) * D[0] + (y - A[1]) * D[1]) * k, h = ((y - A[1]) * D[0] - (z - A[0]) * D[1]) * k + HALF; return address(right ? K - x : x, h); };

const METAL = [168, 170, 174], red = onFin(paint);
export const solids = { window_window: '#18242f' };   // (the cabin's panes dark, in the frames the drawing puts round them, F-159)

/** the flap fairings' picture, which the redraw leaves alone (128 texels square; these are for 2,048): the movable rear bodies of each wing's three lie in it from the side, one over the other,
 * the left wing's above the right's. Their last 60 cm are red on every silver one (G-DRTI and G-JZBJ from below, G-DRTZ, G-GDFX, G-DRTU) */
export const also = [3];
const REDS = [[2033 - 0.6 * 230.2, 1850, 2048, 1950], [1979 - 0.6 * 226.2, 1950, 2048, 2048]];

export function restore(atlas, index) {
  if (index === 3) for (const box of REDS) stamp(atlas, 2048, box, () => red);
  if (index !== 2) return;
  rudderFoot(atlas, red); feet(atlas, red, METAL);
  bothWays(atlas, (to, right) => winglets(to, p => (front(p) ? METAL : onBlade(p.z, p.y, right) || (p.across < 0.135 && red))));
  lowerBlades(atlas, p => (p.across < 1 / 7 ? METAL : red));
  const LONG = 1.94, q = K / LONG, r = INK.script.length / LONG;
  for (const e of ENGINES) onFace(atlas, 2048, { ...e, near: e.lip + 0.6, y: e.axis, long: LONG }, [-0.28, 0.33], (x, h) => (h > 0 ? address(x * q, (h - 0.007) * q) : low(x * r, (h + 0.264) * r) && white));
}
