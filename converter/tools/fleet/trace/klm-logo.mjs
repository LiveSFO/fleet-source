// KLM's crown and letters as outlines, for paint drawn instead of photographed (LS-452): Cityhopper's E195-E2 wears them on
// the body, on the fin and, blue, on each engine. Read off the fin of PH-NXA (port: jounigripen, CC BY 2.0) and PH-NXE
// (starboard: Gerard van der Schaaf, CC BY 4.0), laid flat; the two agree within 2 cm of 2.8 m. In metres as they stand on
// the fin: x along the word from the K's left foot, y up from the letters' foot. On the body they are 0.643 of that.
import { shape } from './fin-ink.mjs';

const K = [[0, 0], [0.26, 0], [0.26, 0.24], [0.525, 0], [0.87, 0], [0.487, 0.39], [0.77, 0.69], [0.505, 0.69], [0.26, 0.435], [0.26, 0.69], [0, 0.69]];
const L = [[0.89, 0], [1.525, 0], [1.525, 0.165], [1.14, 0.165], [1.14, 0.69], [0.88, 0.69]];
const M = [[1.62, 0], [1.862, 0], [1.862, 0.525], [2.05, 0], [2.32, 0], [2.507, 0.525], [2.507, 0], [2.775, 0], [2.775, 0.69], [2.35, 0.69], [2.193, 0.285], [2.036, 0.69], [1.62, 0.69]];
const BAR = [[0.87, 0.86], [1.888, 0.86], [1.888, 1.04], [0.87, 1.04]];
const ring = (cx, cy, r, n = 24) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(2 * Math.PI * i / n), cy + r * Math.sin(2 * Math.PI * i / n)]);
const BALLS = [0.862, 1.207, 1.552, 1.897].map(x => ring(x, 1.225, 0.15));
const CROSS = [[-0.052, 0.125], [0.052, 0.125], [0.03, 0.03], [0.13, 0.05], [0.13, -0.05], [0.03, -0.03], [0.052, -0.125], [-0.052, -0.125], [-0.03, -0.03], [-0.13, -0.05], [-0.13, 0.05], [-0.03, 0.03]].map(([x, y]) => [x + 1.38, y + 1.515]);
/** the outlines, each a ring of [x, y] */
export const OUTLINES = [K, L, M, BAR, ...BALLS, CROSS];
/** the word's length and the crown's top */
export const LONG = 2.775, HIGH = 1.64;
const parts = OUTLINES.map(shape);
/** is a point on the logo */
export const logo = (x, y) => x >= 0 && x <= LONG && y >= 0 && y <= HIGH && parts.some(p => p(x, y));
