// LS-486: what the 737-800s of Solaseed and Skymark and AIRDO's 737-700 need in the library's paint image (image 2, 2048 a side) beyond the kit's paint: the marks on their winglets,
// the bare front edge all three have, and the bend at the blade's foot. (The lower blade, the template's alone, goes: panes.mjs, LOWER_BLADE.)
import { stamp } from './stamp.mjs';
// The winglets' faces as the library's mesh has them in the picture, on both types: the corners along the foot and along the tip, front to rear, each [column, row, metres aft of the foot's
// front corner, metres up] (the 737-800's metres; the 737-700's blade is 3 % narrower), and the long triangles between them, front to rear (f: on to the foot's next corner, t: to the
// tip's). Drawn as if a face were one smooth strip, a mark came out dented, 3 to 6 cm off between the corners. `bare`: how far back the bare front edge comes on the bend below the foot,
// [row, column] (inside, that front is two rows thick, and an edge finer than they are broke into stripes: so it widens to 0.25 m at the wing). All in the right winglet's columns and
// rows; on the left one the columns and these add up to `sum`, the rows are `down` lower. Inside, its corners are the right one's too; outside, the right one's foot has its three middle
// corners 6 cm further forward than the left one's.
const OUTSIDE = [[1801.2, 413.5], [1811.7, 436.2], [1817.4, 447.6], [1819, 453]], FACES = [
  { inner: true, sides: 'RL', sum: 2254.35, down: 126, run: 'tftftftftfftfttf', bare: [[1802, 1648.6], [1805, 1643], [1807.3, 1636], [1810.3, 1624], [1813.5, 1614]],
    foot: [[1634, 1803.8, 0, 4.08], [1636.8, 1802.9, 0.024, 4.095], [1649.5, 1801.9, 0.137, 4.112], [1657.5, 1801.4, 0.207, 4.12], [1667.9, 1801.1, 0.297, 4.125], [1679.9, 1800.8, 0.404, 4.128], [1687.8, 1800.8, 0.474, 4.128], [1705.4, 1802.1, 0.63, 4.11], [1741.9, 1803.8, 0.952, 4.085]],
    tip: [[1706, 1615.8, 1.3, 5.895], [1707.5, 1615, 1.312, 5.908], [1714.1, 1613.8, 1.36, 5.92], [1718.3, 1613.3, 1.39, 5.928], [1723.7, 1613, 1.43, 5.933], [1730.1, 1612.7, 1.477, 5.935], [1734.1, 1612.7, 1.507, 5.935], [1743.3, 1614.1, 1.56, 5.908], [1762.4, 1615.8, 1.622, 5.888]] },
  { inner: false, sides: 'R', sum: 1859.35, down: 130, run: 'ftftftftftft', bare: OUTSIDE,
    foot: [[428.1, 1800.6, 0, 4.08], [426.6, 1801.1, 0.015, 4.072], [419.5, 1801.3, 0.044, 4.013], [382.3, 1801.3, 0.345, 4.015], [374.5, 1801.4, 0.407, 4.013], [356.8, 1801, 0.63, 4.078], [320.4, 1800.6, 0.952, 4.085]],
    tip: [[356.3, 1613, 1.3, 5.895], [355.4, 1613.5, 1.307, 5.888], [351.7, 1613.8, 1.335, 5.885], [332.4, 1613.7, 1.477, 5.885], [328.3, 1614, 1.507, 5.883], [319, 1613.5, 1.56, 5.878], [300.1, 1613, 1.622, 5.888]] },
  { inner: false, sides: 'L', sum: 1859.35, down: 130, run: 'ftftftftftft', bare: OUTSIDE,
    foot: [[428.1, 1800.5, 0, 4.08], [426.5, 1801.1, 0.015, 4.073], [419.4, 1801.3, 0.077, 4.07], [382.3, 1801.2, 0.404, 4.07], [374.5, 1801.5, 0.474, 4.067], [356.6, 1801, 0.632, 4.075], [320.4, 1800.6, 0.952, 4.085]],
    tip: [[356.1, 1613, 1.302, 5.895], [355.3, 1613.5, 1.307, 5.888], [351.6, 1613.9, 1.334, 5.886], [332.3, 1613.7, 1.477, 5.886], [328.2, 1614, 1.507, 5.883], [318.9, 1613.5, 1.56, 5.878], [299.9, 1613, 1.625, 5.888]] }
];
/** a line's place at `y` @param {number[][]} P [[y, place], …], rising */
export const line = (P, y) => { let i = 1; while (i < P.length - 1 && P[i][0] < y) i++; const [a, b] = P[i - 1], [c, d] = P[i], t = Math.max(0, Math.min(1, (y - a) / (c - a))); return b + (d - b) * t; };
/** a face's long triangles @param {{ run: string, foot: number[][], tip: number[][] }} face */
const triangles = ({ run, foot, tip }) => { let i = 0, j = 0; return [...run].map(c => (c === 'f' ? [foot[i], tip[j], foot[++i]] : [foot[i], tip[j], tip[++j]])); };
/** where a texel lies on its face: metres aft of the foot's front corner, metres up; beyond the face's edges as its nearest triangle goes on
 * @param {number[][][]} T @param {number} x @param {number} y */
function place(T, x, y) {
  let most = -Infinity, at = [0, 0];
  for (const [a, b, c] of T) {
    const d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]), l = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / d, m = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / d, least = Math.min(l, m, 1 - l - m);
    if (least > most) { most = least; at = [2, 3].map(k => a[k] * (1 - l - m) + b[k] * l + c[k] * m); if (least >= 0) break; }
  }
  return at;
}
/** a box of a face's picture, on the side or the sides that have it @param {(x: number, y: number) => number[] | null | false | undefined} inkAt */
const draw = (atlas, { sides, sum, down }, [x0, y0, x1, y1], inkAt) => { if (sides.includes('R')) stamp(atlas, 2048, [x0, y0, x1, y1], inkAt); if (sides.includes('L')) stamp(atlas, 2048, [sum - x1, y0 + down, sum - x0, y1 + down], (x, y) => inkAt(sum - x, y - down)); };
const sized = atlas => { if (atlas.w !== 2048 || atlas.h !== 2048) throw new Error(`the 737's paint image is ${atlas.w} × ${atlas.h}, not 2048 × 2048`); };
const BARE = [112, 112, 118], SHARE = 0.135;   // the bare front edge, and its share of the chord all the way up: 13 to 15 % on JA73NX, JA802X and JA12AN
/** `inkAt`: the colour at a place on a face, or none: `z`, metres aft of the blade's own front edge at the foot, `y`, its height in metres, `across`, 0 at the front edge to 1 at the rear
 * @param {{ w: number, h: number, data: Uint8Array }} atlas @param {(p: { z: number, y: number, across: number, inner: boolean }) => number[] | null | false | undefined} inkAt */
export function winglets(atlas, inkAt) {
  sized(atlas);
  for (const face of FACES) {
    const T = triangles(face), { foot, tip, inner } = face, [a, b] = [foot[0], foot.at(-1)], [c, d] = [tip[0], tip.at(-1)], cols = [a, b, c, d].map(p => p[0]), end = Math.floor(a[1]);
    draw(atlas, face, [Math.min(...cols) - 14, d[1] - 10, Math.max(...cols) + 14, end], (x, row) => {
      const t = (a[1] - row) / (a[1] - c[1]), front = a[0] + (c[0] - a[0]) * t, across = (x - front) / (b[0] + (d[0] - b[0]) * t - front); if (across < -0.14 || across > 1.03) return null;   // (ahead of it the padding)
      const [z, y] = place(T, x, row); return inkAt({ z, y, across, inner });
    });
  }
}
/** the front edge, bare metal, a dark line against the sky */
export const edge = p => (p.across < SHARE ? BARE : null);
/** the bends from the blades' feet round to the wing, the bare front edge running on along them (JA802X, JA813X; JA12AN from its cabin). `inkAt`: the paint at a place, by the right
 *  winglet's columns and rows @param {(p: { x: number, row: number, inner: boolean }) => number[]} inkAt */
export function bends(atlas, inkAt) {
  sized(atlas);
  for (const face of FACES) {
    const { inner, bare, foot } = face, way = Math.sign(foot.at(-1)[0] - foot[0][0]), top = Math.floor(foot[0][1]), cols = inner ? [1588, 1744] : [314, 476];
    draw(atlas, face, [cols[0], top, cols[1], top + 24], (x, row) => (way * (x - line(bare, row)) < 0 ? BARE : inkAt({ x, row, inner })));
  }
}
/** the right front door's rear edge, drawn on across the window's hole and the handle's recess that panes.mjs's FITTINGS close: the template has no skin there to paint. A stretch of
 *  rows takes the clean one above it @param {{ w: number, h: number, data: Uint8Array }} atlas */
export function door(atlas) {
  if (atlas.w !== 2048) throw new Error(`the 737-800's paint image is ${atlas.w} wide, not 2048`);
  for (const [from, rows, x0, x1] of [[598, [600, 622], 206, 250], [628, [630, 656], 206, 260]]) for (let y = rows[0]; y <= rows[1]; y++) atlas.data.copyWithin(4 * (y * 2048 + x0), 4 * (from * 2048 + x0), 4 * (from * 2048 + x1));
}
