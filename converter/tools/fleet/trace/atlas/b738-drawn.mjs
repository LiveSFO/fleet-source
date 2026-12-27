// LS-415: what an airline drawn whole needs on the library's 737-800 besides b738-parts.mjs's upper blades: its engines' faces for lettering, the lower blades of the split
// winglets most 737-800s in Europe have, a picture of its own for the winglets' faces that look right, their bare front edge in a metal of the pair's own, and the
// rudder's foot. All on the hull's picture (2), 2048 texels.
import { stamp } from './stamp.mjs';
import { bends } from './b738-parts.mjs';
import { lin, enc } from '../fin-ink.mjs';

/** the engines' outboard faces, the left one's and the right one's: their charts (stamp.mjs, onFace), the cowl's and, behind it, its reverser's sleeve; `lip`: the station of the lip, `axis` its
 *  middle's height. The inboard faces share the other engine's texels: they take plain paint (pylon.mjs, SPLITS) */
export const ENGINES = [{ lip: 13.36, axis: 1.44, charts: [[130.99, -1469.1, -130.97, 1019.15, 308, 568], [126.434, -1341.87, -130.96, 1071.98, 602, 822, -3.383]] },
  { lip: 13.26, axis: 1.44, right: true, charts: [[-127.07, 2557.28, -127.08, 1291.78, 597, 846], [-127.537, 2542.93, -131.41, 1333.57, 376, 596, -2.246]] }];

// the blades' faces that look right: the right winglet's outer and the left one's inner, their boxes in the picture
const LOOK_RIGHT = [[284, 1600, 446, 1801], [474, 1728, 638, 1930]];
/** the winglets drawn twice, for the faces that look left and for those that look right @param {{ w: number, h: number, data: Uint8Array }} atlas @param {(atlas: any, right: boolean) => void} draw */
export function bothWays(atlas, draw) {
  const twin = { ...atlas, data: Uint8Array.from(atlas.data) }; draw(atlas, false); draw(twin, true);
  for (const [x0, y0, x1, y1] of LOOK_RIGHT) for (let y = y0; y < y1; y++) atlas.data.set(twin.data.subarray(4 * (y * atlas.w + x0), 4 * (y * atlas.w + x1)), 4 * (y * atlas.w + x0));
}

// the lower blades' four faces: the front edge and the rear one, [row, column] from the root to the tip, the third row the kink
const LOWER = [{ front: [[1547, 763], [1553.2, 756.2], [1560.8, 736.8], [1711.5, 679.1]], rear: [[1547, 655], [1554.3, 655], [1560.8, 650.4], [1711.5, 634]] },
  { front: [[1548, 1354.9], [1553.8, 1368.2], [1561.4, 1387.5], [1714.7, 1445.3]], rear: [[1548, 1469.6], [1554.8, 1469.6], [1561.3, 1474.2], [1714.7, 1490.5]] },
  { front: [[1426.5, 1494.1], [1433.9, 1505.5], [1440.6, 1523.5], [1578.2, 1579.3]], rear: [[1426.5, 1591.2], [1433, 1598.8], [1439.1, 1603.1], [1578.2, 1620.8]] },
  { front: [[1442.6, 661.8], [1447.9, 649.6], [1455.3, 631.9], [1597.9, 581.3]], rear: [[1442.6, 563.7], [1450.6, 556.2], [1456.8, 552.2], [1597.9, 539.7]] }];
const along = (P, y) => { let i = 1; while (i < P.length - 1 && P[i][0] < y) i++; const [a, b] = P[i - 1], [c, d] = P[i]; return b + (d - b) * Math.max(0, Math.min(1, (y - a) / (c - a))); };
/** @param {{ w: number, h: number, data: Uint8Array }} atlas @param {(p: { across: number, out: number }) => number[]} inkAt the paint by the share of the chord from the front edge and of the blade's length from its kink */
export function lowerBlades(atlas, inkAt) {
  for (const { front, rear } of LOWER) {
    const kink = front[2][0], end = front.at(-1)[0], way = Math.sign(rear[0][1] - front[0][1]), cols = [...front, ...rear].map(p => p[1]);
    stamp(atlas, 2048, [Math.min(...cols) - 6, front[0][0] - 1, Math.max(...cols) + 6, end + 5], (x, y) => {
      const f = along(front, y), across = (x - f) * way / ((along(rear, y) - f) * way); return across < -0.2 || across > 1.15 ? null : inkAt({ across, out: (y - kink) / (end - kink) });
    });
  }
}

/** the upper blades' bare front edge: up to where the blade turns back into its tip (G-TAWX, G-TAWY; G-DRTZ), above the library's blade's foot at 4.08 m @param {{ across: number, y: number }} p */
export const front = p => p.across < 0.135 && p.y < 5.78;
const BARE = [112, 112, 118];   // (b738-parts.mjs's metal)
/** the bends at the blades' feet, b738-parts.mjs's, with the bare front edge in the pair's own metal @param {{ w: number, h: number, data: Uint8Array }} atlas @param {number[]} paint @param {number[]} metal */
export function feet(atlas, paint, metal) {
  const was = Uint8Array.from(atlas.data), D = atlas.data, c = [0, 1, 2].sort((a, b) => Math.abs(paint[b] - BARE[b]) - Math.abs(paint[a] - BARE[a]))[0], [p, m] = [lin(paint[c]), lin(BARE[c])]; bends(atlas, () => paint);
  for (let q = 0; q < D.length; q += 4) if (D[q] !== was[q] || D[q + 1] !== was[q + 1] || D[q + 2] !== was[q + 2]) { const t = Math.max(0, Math.min(1, (lin(D[q + c]) - p) / (m - p))); for (let i = 0; i < 3; i++) D[q + i] = Math.round(enc(lin(paint[i]) * (1 - t) + lin(metal[i]) * t)); }
}
/** the rudder's lower rear corner, which the paint takes for the cone behind the fin (reverse.mjs, CONE_HULL): in the fin's own colour @param {{ w: number, h: number, data: Uint8Array }} atlas @param {number[]} paint */
export function rudderFoot(atlas, paint) { for (const box of [[111, 1988, 129, 2015], [1931, 1988, 1950, 2015]]) stamp(atlas, 2048, box, () => paint); }
