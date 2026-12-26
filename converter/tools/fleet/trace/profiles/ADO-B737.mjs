// LS-486: AIRDO's 737-700, drawn whole from photographs of the type: we have no paint of theirs, nor has the library. Places from two, each one's camera
// fitted to the kit's body and laid flat on it: JA11AN's left side (New Chitose, 9 Jun 2026, S5A-0043; within 4.7 pixels, 4 cm, the aircraft seen from 34°
// behind) and its right (Haneda, 17 Sep 2024, BWard 1997; within 2.2 pixels), both CC BY 4.0 (credits/ADO-B737.json), which agree within 10 cm; JA07AN and
// JA12AN looked at beside them. White, with a blue and a yellow band that come down from the fin over the crown, across the windows and under the belly;
// the title black across the forward windows. Under the belly, which neither shows, the bands are measured on two aircraft climbing out of Haneda
// (JA07AN, 4 Oct 2021, and JA08AN, 31 Aug 2022; looked at and measured only), which agree within 10 cm: the blue ends in a line straight across by the
// front of the wheels, the white and the yellow behind it in round points. Its doors, exits and windows: cabin-737.mjs.
import { drawBody, marks, layers, cabin, through, solid, rgb } from '../sibling-ink.mjs';
import { cabin737, fittings738 } from '../cabin-737.mjs';
import { onLibrary } from '../library-places.mjs';
import { title, line } from '../ink/airdo.mjs';
import { inkFin } from '../fin-ink.mjs';

export const white = [240, 241, 243], blue = rgb('#8fd2f4'), yellow = rgb('#f7e62c'), black = [30, 31, 36], bare = [188, 190, 194];
export const colors = { cowl: '#eef0f2', belly: '#eceef0', winglet: '#f7e62c' };

// the bands' four edges, stations by row from the belly's centre line to the crown's: both sides' mean, below row 96 the two aircraft's from below
const EDGES = [
  [[0, 15.86], [20, 15.88], [40, 15.95], [56, 16.1], [72, 16.42], [88, 16.7], [104, 16.96], [120, 17.27], [136, 17.59], [160, 18.13], [176, 18.52], [192, 18.91], [208, 19.42], [216, 19.7], [224, 20.02], [232, 20.42], [240, 20.95], [248, 21.55], [256, 22.2]],
  [[0, 17.82], [12, 17.86], [24, 17.97], [36, 18.17], [48, 18.47], [58, 18.7], [68, 18.81], [82, 18.9], [96, 19.03], [112, 19.24], [128, 19.47], [144, 19.79], [160, 20.19], [176, 20.63], [192, 21.11], [208, 21.7], [216, 22.03], [224, 22.38], [232, 22.75], [240, 23.13], [248, 23.45], [256, 23.72]],
  [[0, 18.87], [10, 18.9], [26, 19], [43, 19.17], [60, 19.35], [76, 19.44], [96, 19.57], [112, 19.77], [128, 20.03], [144, 20.43], [160, 20.82], [176, 21.3], [192, 21.87], [208, 22.56], [216, 22.94], [224, 23.32], [232, 23.7], [240, 24.02], [248, 24.24], [256, 24.35]],
  [[0, 21.06], [16, 21.08], [36, 21.11], [48, 21.16], [60, 21.25], [72, 21.34], [84, 21.44], [96, 21.57], [112, 21.82], [128, 22.12], [144, 22.47], [160, 22.97], [176, 23.45], [192, 24.03], [208, 24.8], [216, 25.24], [224, 25.68], [232, 26.12], [240, 26.52], [248, 26.87], [256, 27.2]]
].map(through);
const bands = (s, v) => (s < EDGES[0](v) || s > EDGES[3](v) ? white : s < EDGES[1](v) ? blue : s < EDGES[2](v) ? white : yellow);

export function body(kit, { w = 2048, h = 512, glass = true, lib = false } = {}) {
  // (the bands meet the fin's, which stands where the aircraft's does: on the library's airframe too they keep their own stations)
  const M = marks(kit), at = [['port', 6.155], ['right', 5.8]], own = lib ? onLibrary(kit).lib : s => s;
  const paint = layers([
    ...fittings738(M, { handles: !lib, ahead: 5.842 }), ...at.map(([side, s]) => M.mark(title, { s, y: -0.487, side, ink: black })),
    ...[['port', 6.155], ['right', 10.58]].map(([side, s]) => M.mark(line, { s, y: M.y(6.9, 174.5), side, ink: black })), (s, v) => bands(own(s), v)
  ]);
  return drawBody(kit, w, h, cabin(kit, cabin737({ band: 0.052, lib }), paint, { glass }), { ...M, lib });
}

// The fin, in the metres of JA11AN's own: the bands' edges run on from the body, blue in front under a bare leading edge, white at its foot; the title half as
// large as the body's, read from tail to nose on the right face.
const FOOT = [5.03, 25.7, 31.54], TOP = [12.25, 31.78, 33.42], lead = y => FOOT[1] + (TOP[1] - FOOT[1]) * (y - FOOT[0]) / (TOP[0] - FOOT[0]), K = 0.505;
const [sky, sun, foot] = [
  [[22.5, 5.03], [23, 5.12], [24, 5.3], [25, 5.49], [26, 5.745], [27, 6.06], [28, 6.5], [29, 7.08], [30, 7.75], [31, 8.69], [32, 9.855], [32.5, 10.59], [33, 11.37], [33.4, 12.05]],
  [[22.5, 4.93], [23, 5.01], [24, 5.195], [25, 5.385], [26, 5.635], [27, 5.925], [28, 6.275], [29, 6.755], [30, 7.285], [31, 7.975], [32, 8.87], [32.5, 9.41], [33, 10]],
  [[23, 4.4], [24, 4.7], [25, 4.94], [26, 5.07], [27, 5.19], [28, 5.42], [29, 5.665], [30, 5.89], [31, 6.145], [31.5, 6.3], [32, 6.49], [33, 6.95]]
].map(through);
/** the bands' colour at a station and height, on the fin and on its dorsal, which begins 22.9 m aft of the nose */
export const band = (z, y) => (y > sky(z) ? blue : y > sun(z) ? white : y > foot(z) ? yellow : white);
const letters = solid(title.loops), face = right => (img, kit) => inkFin(img, kit, FOOT, TOP, (z, y) => (letters((right ? 31.82 - z : z - 28.45) / K, (y - 7.2) / K) ? black
  : y > 6.9 && z < lead(y) + 0.13 ? bare : band(z, y)));
export const fin = face(false), finRight = face(true);
