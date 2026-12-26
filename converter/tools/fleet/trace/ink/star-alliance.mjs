// The Star Alliance mark its members wear by the nose (LS-485): five arrowheads round a ring, each a pale facet and a dark one. One arrowhead's four corners
// from the mark's middle, turned through five fifths; the proportions and the size are those measured on JA833A at New Chitose. Metres from its lower left.
import { solid } from '../sibling-ink.mjs';
const W = 0.62, H = 0.725, TALL = 1 / 0.84;   // (up the skin, which leans away there, the mark is a sixth taller than it is wide)
// (a corner of the dark facet, the pale tip, the dark facet's other corner, the fold)
const head = [[-0.138, 0.186], [0.029, 0.326], [0.068, 0.112], [-0.018, 0.206]];
const T = [0, 1, 2, 3, 4].map(i => { const a = -i * 2 * Math.PI / 5, c = Math.cos(a), s = Math.sin(a); return head.map(([x, y]) => [x * c - y * s + 0.305, (x * s + y * c) * TALL + 0.33]); });
const whole = solid(T.map(([a, b, c]) => [a, b, c])), dark = solid(T.map(([a, , c, d]) => [a, d, c]));
export const starAlliance = { length: W, height: H, whole, dark };
