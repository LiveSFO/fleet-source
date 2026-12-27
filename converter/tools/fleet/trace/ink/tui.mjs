// TUI's paint (LS-415), one scheme on every type of its five airlines: a sky blue upper body that dips under the nose, rises to the crown's shoulder over the
// wing and comes down again aft, navy in a long V from the crown behind it, white below, a sky blue fin with the red smile. The outlines were taken once, on
// photographs laid flat on the kits' bodies and fins, all CC BY: the smile is the mean of nine faces (G-TUMF, G-TUMH's two, G-TUMP, G-TAWY, G-TAWX, G-TUIN,
// G-TUIO, G-TUIC), which agree within 2 cm on average and 6 at most; the title the mean of four right sides (G-TUMP, G-TUMH, G-TAWX, G-TAWY), within 3 cm;
// TUI.COM G-TAWX's left engine. The two faces of a fin have the smile the same way round, its bar on the left and its dot on the right as one looks.
import { pen, solid, through } from '../sibling-ink.mjs';
import { curve } from '../body-ink.mjs';
import { inside } from '../fin-ink.mjs';
import { cockpitPolygons } from '../../cockpit-panes.mjs';
import { capitals } from './small.mjs';

// (paints, not a photograph's pixels: each has through the page, in light and in shade, the share of the white beside it that it has on fifteen photographs. The fin's
// blue, the dorsal's and the winglets', is a paler one than the body's)
export const white = [240, 241, 243], sky = [80, 166, 230], tail = [130, 200, 250], navy = [42, 56, 88], red = [212, 40, 24], bare = [196, 198, 201], pale = [222, 222, 220], dark = [66, 60, 56];
/** an exit's or a door's outline: white on the blues, this blue on the white */
export const outline = [84, 158, 216];

const arc = (x, y, rx, ry, a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [x + rx * Math.cos(t), y + ry * Math.sin(t)]; });
/** a closed outline from its corners, [x, y, the corner's radius]; a corner without one is a point of the outline as it stands */
export function round(P) {
  return P.flatMap(([x, y, r], i) => {
    if (!r) return [[x, y]];
    const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], u = [a[0] - x, a[1] - y], v = [b[0] - x, b[1] - y], U = Math.hypot(...u), V = Math.hypot(...v), p = u.map(k => k / U), q = v.map(k => k / V);
    const half = Math.acos(Math.max(-1, Math.min(1, p[0] * q[0] + p[1] * q[1]))) / 2, d = Math.min(r / Math.tan(half), U / 2, V / 2), R = d * Math.tan(half), m = [p[0] + q[0], p[1] + q[1]], M = Math.hypot(...m), c = [x + m[0] / M * R / Math.sin(half), y + m[1] / M * R / Math.sin(half)];
    const from = [x + p[0] * d - c[0], y + p[1] * d - c[1]], to = [x + q[0] * d - c[0], y + q[1] * d - c[1]], A = Math.atan2(from[1], from[0]); let B = Math.atan2(to[1], to[0]) - A; if (B > Math.PI) B -= 2 * Math.PI; if (B < -Math.PI) B += 2 * Math.PI;
    return Array.from({ length: 9 }, (_, k) => [c[0] + R * Math.cos(A + B * k / 8), c[1] + R * Math.sin(A + B * k / 8)]);
  });
}
// the title on a 737, metres up the skin and along it from the T's left end and the U's foot
const up = l => l.map(([x, y, r]) => [x, y + 0.02, r]);
const T = [[0, 1.11, 0.06], [0.02, 1.39, 0.085], [1.172, 1.39, 0.07], [1.166, 1.11, 0.1], [0.752, 1.11, 0.02], [0.752, 0, 0.065], [0.422, 0, 0.065], [0.422, 1.11, 0.02]];
const U = [[1.405, 1.39, 0.085], [1.735, 1.39, 0.085], ...arc(1.965, 0.48, 0.23, 0.212, 180, 360), [2.195, 1.39, 0.085], [2.53, 1.39, 0.085], ...arc(1.9675, 0.44, 0.5625, 0.46, 0, -180, 40)];
const I = [[2.852, 0, 0.065], [2.852, 1.39, 0.09], [3.18, 1.39, 0.09], [3.18, 0, 0.065]];
export const title = { length: 3.18, height: 1.41, loops: [T, U, I].map(l => round(up(l))) };

// the smile, 1 wide from the bar's left end to the arm's right one; the dot stands a little beyond it
const SMILE = [[0.018, 0.654], [0.029, 0.662], [0.047, 0.668], [0.117, 0.671], [0.323, 0.67], [0.346, 0.667], [0.362, 0.658], [0.376, 0.639], [0.382, 0.612], [0.382, 0.579], [0.375, 0.558], [0.366, 0.549], [0.354, 0.543], [0.336, 0.539], [0.279, 0.533], [0.271, 0.53], [0.265, 0.522], [0.265, 0.509], [0.268, 0.49], [0.284, 0.431], [0.301, 0.388], [0.33, 0.334], [0.35, 0.302], [0.383, 0.263], [0.414, 0.235], [0.449, 0.21], [0.482, 0.194], [0.523, 0.182], [0.546, 0.179], [0.574, 0.179], [0.62, 0.186], [0.651, 0.197], [0.676, 0.21], [0.722, 0.241], [0.763, 0.28], [0.804, 0.331], [0.846, 0.399], [0.89, 0.487], [0.901, 0.502], [0.916, 0.513], [0.928, 0.518], [0.946, 0.519], [0.969, 0.513], [0.984, 0.503], [0.993, 0.493], [0.998, 0.48], [0.999, 0.462], [0.996, 0.443], [0.985, 0.402], [0.962, 0.341], [0.941, 0.293], [0.916, 0.248], [0.883, 0.197], [0.857, 0.163], [0.82, 0.121], [0.792, 0.096], [0.763, 0.073], [0.715, 0.043], [0.681, 0.027], [0.646, 0.014], [0.61, 0.005], [0.573, 0.001], [0.53, 0.001], [0.493, 0.006], [0.457, 0.015], [0.426, 0.027], [0.401, 0.039], [0.37, 0.059], [0.343, 0.079], [0.315, 0.104], [0.29, 0.131], [0.267, 0.161], [0.226, 0.224], [0.187, 0.305], [0.157, 0.389], [0.131, 0.499], [0.126, 0.511], [0.117, 0.518], [0.108, 0.52], [0.057, 0.519], [0.038, 0.521], [0.022, 0.529], [0.008, 0.547], [0.002, 0.574], [0.001, 0.612], [0.006, 0.635]];
const face = solid([curve([SMILE.at(-1), ...SMILE, SMILE[0], SMILE[1]], 4).slice(4, -4)]);
/** is a place in the smile: x as one looks, from the bar's left end, and up from the arc's foot, both in shares of its width */
export const smile = (x, y) => Math.hypot(x - 1.03, y - 0.821) <= 0.1034 || face(x, y);
/** the smile on a fin: its left end as one looks at z = `at`, its foot at `foot`, `wide` across; on the right face the nose is to the right */
export const smileAt = (at, foot, wide, right) => (z, y) => smile((right ? at - z : z - at) / wide, (y - foot) / wide);

// TUI.COM as the engines' outboard faces have it, in heights of its letters
const W = 0.17, C = [[3.69, 0.872], [3.58, 0.905], [3.47, 0.914], [3.34, 0.9], [3.2, 0.838], [3.08, 0.73], [3.02, 0.61], [3, 0.5]], lines = [[[1.125, 0.915], [1.12, 0.42], ...arc(1.47, 0.42, 0.35, 0.335, 180, 360, 12), [1.82, 0.915]], [[2.253, 0.085], [2.253, 0.915]], curve([...C, ...C.slice(0, -1).reverse().map(([x, y]) => [x, 1 - y])], 4), arc(4.318, 0.5, 0.417, 0.415, 0, 360, 32), [[5.1, 0.085], [5.1, 0.915], [5.52, 0.36], [5.945, 0.915], [5.945, 0.085]], [[0.44, 0.085], [0.44, 0.9]]];
const strokes = pen(lines, W), bar = solid([round([[0, 0.865, 0.03], [0, 1, 0.03], [0.894, 1, 0.03], [0.894, 0.865, 0.03]])]);
export const web = { length: 6.03, height: 1, test: (x, y) => strokes(x, y) || bar(x, y) || Math.hypot(x - 2.65, y - 0.105) <= 0.112 };

/** the type's name in Boeing's italics */
export const type = (text, height) => capitals(text, height, { lean: 0.36, gap: 0.31, width: 0.22 });

/**
 * The scheme's three paints on a body. `over` and `under`: the navy's and the sky blue's lower edges, [station, row]; `nose`: the blue's edge round the
 * radome, [station, metres over the body's middle], level enough to run round it: ahead of where it meets the nose's upper line all is white (none where `under`
 * goes round the radome itself); `cone`: where the paint ends.
 */
export function scheme(M, { over, under, nose, cone, metal = dark }) {
  const O = through(over), Y = through(under), N = nose && through([...nose, [under[0][0], M.y(...under[0])]]), start = over[0][0], from = under[0][0];
  return (s, v) => (s >= cone ? metal : s < from ? (N && M.y(s, v) >= N(s) ? sky : white) : v < Y(s) ? white : s > start && v >= O(s) ? navy : sky);
}
/** an edge for the library's airframe, whose nose and tail are shaped otherwise than the kit's: `part`, its rows there, in place of the edge's own over those stations. Taken from
 *  the photographs' heights, on the library's skin: rows measured on the kit's made the edge dip and rise round its radomes, and show navy under its 737-800's tailplane */
export const fitted = (edge, part) => [...edge.filter(([s]) => s < part[0][0] - 0.3 || s > part.at(-1)[0] + 0.3), ...part].sort((a, b) => a[0] - b[0]);
/** the pale frames of a 737's windscreens on the kit's body, `wide` metres round each pane and all that is between two of them; the panes themselves are laid on last (emit.mjs) */
export function frames(M, kit, wide = 0.05, ink = [204, 207, 210]) {
  const P = cockpitPolygons(kit).filter(p => p.every(([, r]) => r < 0.5)).map(p => p.map(([u, r]) => [u * M.L, M.up(u * M.L, r * 512, 0)])), all = P.flat(), [s0, s1] = [Math.min(...all.map(p => p[0])), Math.max(...all.map(p => p[0]))], a0 = Math.min(...all.map(p => p[1]));
  const near = (p, s, a) => { let best = 1; for (let i = 0; i < p.length; i++) { const [x, y] = p[i], [X, Y] = p[(i + 1) % p.length], dx = X - x, dy = Y - y, t = Math.max(0, Math.min(1, ((s - x) * dx + (a - y) * dy) / (dx * dx + dy * dy || 1))); best = Math.min(best, Math.hypot(s - x - t * dx, a - y - t * dy)); } return inside(p, s, a) ? 0 : best; };
  return (s, v) => {
    if (s < s0 - wide || s > s1 + wide) return null; const a = M.up(s, v, 0); if (a < a0 - wide) return null;
    const d = P.map(p => near(p, s, a)).sort((x, y) => x - y); return d[0] < wide || d[0] + d[1] < 0.16 ? ink : null;
  };
}
