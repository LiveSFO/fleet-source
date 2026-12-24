import { barrel } from './trace/cabin-paint.mjs';
import { fusOf } from './trace/kitgeo.mjs';

// Ryanair's body on both kits (the MAX 8's is the 737-800's, bake-siblings.json), where the bake of the library's model
// isn't its paint sheet: LS-411's review.
//  · The chin: the library maps the nose's underside and its flanks to separate islands of the sheet, whose texels the
//    unwrap laid over one another by the section's angle: on the starboard side a square of the yellow line, and beside
//    it the doors of the nose wheel, open and white. The line's edges here are the sheet's own, both sides.
//  · The tail: the unwrap's rays from outside meet the tailplane from 34.8 m on, so the body behind it was its grey, and
//    the line stopped short of it in steps. The line runs on to the tail's end as on G-RUKE and EI-DCM (Commons, CC BY
//    4.0; measured, not copied): just under the tailplane, the navy below it and the white above.
//  · The crown: the foot of the library's dorsal fin left its outline, two thin navy lines with white between. That foot
//    is the fin's navy.
// Rows (v) are angles round the section, 0 the belly's centre and 255 the crown's; heights are over the centreline.
const WHITE = [230, 230, 230], NAVY = [27, 45, 93], GOLD = [219, 163, 35], INK = [20, 22, 30];   // (the library's sheet)

/** a smooth curve through [station, value] points, its ends held (each tangent from the points on either side) */
export const curve = pts => s => {
  const n = pts.length - 1;
  if (s <= pts[0][0]) return pts[0][1];
  if (s >= pts[n][0]) return pts[n][1];
  let i = 0; while (s > pts[i + 1][0]) i++;
  const slope = j => { const a = pts[Math.max(0, j - 1)], b = pts[Math.min(n, j + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); };
  const [a, b] = [pts[i], pts[i + 1]], h = b[0] - a[0], t = (s - a[0]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * h * slope(i) + (3 * t2 - 2 * t3) * b[1] + (t3 - t2) * h * slope(i + 1);
};
// the line's two edges round the chin, [station, row], where the port side's bake has them (from 2.5 m) and the sheet
// ahead of that; the starboard side's art lies two rows lower
const CHIN_TOP = curve([[1.82, 0], [1.87, 12], [1.95, 24], [2.05, 33.5], [2.17, 42.5], [2.32, 51], [2.48, 58.2], [2.63, 63.3], [2.78, 67.4], [2.94, 71.2], [3.09, 74.4], [3.25, 77.1], [3.4, 79.4], [3.56, 81.5], [3.71, 83.3], [3.86, 85], [4.02, 86.5], [4.17, 87.8], [4.33, 89], [4.48, 90.1], [4.64, 91.1], [4.79, 92], [5, 93]]);
const CHIN_FOOT = curve([[2.24, 0], [2.29, 10], [2.37, 20], [2.48, 28.5], [2.63, 35.2], [2.78, 40.8], [2.94, 46.3], [3.09, 51], [3.25, 55], [3.4, 58.4], [3.56, 61.4], [3.71, 63.9], [3.86, 66.1], [4.02, 68.2], [4.17, 70.1], [4.33, 71.8], [4.48, 73.2], [4.64, 74.4], [4.79, 75.4], [5, 76.6]]);
// and along the tail, [station, height]
export const TAIL_TOP = curve([[32.5, 0.155], [33.3, 0.2], [34, 0.28], [35, 0.42], [36, 0.565], [37, 0.705], [38, 0.83], [39.47, 0.89]]);
export const TAIL_FOOT = curve([[32.5, -0.165], [33.3, -0.12], [34, -0.035], [35, 0.125], [36, 0.285], [37, 0.43], [38, 0.57], [39.47, 0.79]]);
// the dorsal fin's foot on the crown, [column at L, row]
const FOOT = curve([[1403, 256], [1410, 249], [1460, 246], [1560, 241], [1660, 236], [1700, 233], [1760, 229], [1812, 226], [1870, 238], [1892, 243], [1916, 248], [1940, 254], [1948, 256]]);

const clamp = x => Math.max(0, Math.min(1, x)), DOOR = 32.58, STAB = 35.02;   // (the aft door's rear edge; past the trim mark ahead of the tailplane)
export function ryanairPaint(source, out) {
  const { each, px, put } = barrel(source, out, 'b737-800');
  // how much of a texel lies under an edge given in rows: its distance to it, along the steeper of the two
  const under = (edge, s, v) => clamp(0.5 + (edge(s) - v) / Math.hypot(1, (edge(s + px / 2) - edge(s - px / 2))));
  // (the sheet draws the line's edges with a thin dark rule, half a texel here)
  const line = (q, top, foot) => { put(q, WHITE); put(q, GOLD, top); put(q, NAVY, foot); put(q, INK, 2 * top * (1 - top)); put(q, INK, foot * (1 - foot)); };
  each((s, y, right, v, q) => {
    if (v > Math.max(CHIN_TOP(s) + 3, s < 3.3 ? 68 : 0)) return;
    const low = right ? 2 * clamp((s - 1.8) / 1.2) : 0;
    line(q, under(CHIN_TOP, s, v + low), under(CHIN_FOOT, s, v + low));
  }, 1.6, 4.6);
  const F = fusOf('b737-800'), at = (s, v) => F.raw(s, v * Math.PI / 256, [0, 0, 0])[1];
  each((s, y, right, v, q) => {
    const row = at(s, v + 0.5) - at(s, v - 0.5), below = edge => clamp(0.5 + (edge(s) - y) / Math.hypot(row, edge(s + px / 2) - edge(s - px / 2)));
    // ahead of the tailplane only the line and what stood on either side of it; behind, the whole of the body
    if (s < STAB ? v > 140 || y < TAIL_FOOT(s) - 0.35 : v > 256) return;
    line(q, below(TAIL_TOP), below(TAIL_FOOT));
  }, DOOR);
  each((s, y, right, v, q) => { put(q, NAVY, clamp(v + 0.5 - FOOT((s - px / 2) / px))); }, 26.9, 37.6);
}

/** The fin: its leading edge is bare metal in the library, in the brown of the engines' tailpipes, which the bake also
 *  grows over the canvas ahead of it. On EI-EBZ and EI-IJS it's near white from the tip to the dorsal fin. */
export function ryanairFin(fin) {
  const BROWN = [126, 118, 106], LIGHT = [214, 216, 219], d = fin.data;
  for (let q = 0; q < d.length; q += 4) {
    const t = (d[q] - NAVY[0]) / (BROWN[0] - NAVY[0]);
    if (t <= 0.04 || t > 1.05 || [1, 2].some(c => Math.abs(d[q + c] - NAVY[c] - t * (BROWN[c] - NAVY[c])) > 5)) continue;   // (the yellow's own edges aren't on the way from navy to brown)
    for (let c = 0; c < 3; c++) d[q + c] = Math.round(NAVY[c] + Math.min(1, t) * (LIGHT[c] - NAVY[c]));
  }
  return fin;
}
