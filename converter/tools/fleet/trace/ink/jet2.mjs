// Jet2's paints (LS-417). Two schemes fly side by side, about half of the 737-800s each, and there is one picture for a type: the silver one with the red
// "Jet2" as high as the body on the 737-800, Jet2holidays' white one with the blue tail and its sun on the A321neo, which most of those wear. The lettering
// (jet2.json) and the sun were outlined once, from photographs laid flat on the kits' bodies and fins, all CC BY; each pair's profile names them. The paints
// are the ones that come out through the page as the photographs' (docs/FLEET.md, LS-486): each one's share of the white beside it on five aircraft or more.
import { inkOf, mix, solid, through } from '../sibling-ink.mjs';

export const INK = inkOf('jet2');
/** `red738`: the silver ones' red is a cooler one than Jet2holidays': its hue is -2.8 degrees on six photographs of the big "Jet2", the other's +1.1 on seven. In the A321neo's red the 737-800's tail
 * leaned to orange in a low sun and at night, where Virgin's red in the same light doesn't */
export const white = [240, 241, 243], red = [200, 58, 51], red738 = [200, 45, 49], blue = [62, 116, 200], silver2 = [207, 209, 214], bare = [196, 199, 203], dark = [66, 60, 56];

/** By day the page lights a body's lower half and a fin weakly, and its curve presses dim red and orange down harder than the white beside them: 0.5 of it came out where the photographs have
 * 0.8 to 0.95 (five of each type, row by row), crimson for the airline's clear red and brown for its orange. There the paint is brighter by so much, the best mean of a sunny side, a shady one and
 * the night, whose lamps light all of it: by the row of a body; on a fin, a winglet and an engine as low on a body. A red goes no higher than 221, or the lamps turned it coral */
const DIM = through([[0, 1.3], [136, 1.28], [160, 1.2], [184, 1.08], [204, 1], [256, 1]]), FIN_DIM = 1.3;
const enc = x => Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)), dec = c => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4), RED_TOP = dec(221), TOP = dec(248), done = new Map();
/** a paint so many times as bright. What's weaker in it rises half as far, as the curve lightens a brighter colour's hue, and a trace stays */
export function lifted(paint, by) {
  const key = ((paint[0] << 16) + (paint[1] << 8) + paint[2]) * 1024 + Math.round(400 * by); let p = done.get(key);
  if (!p) {
    const x = paint.map(dec), most = Math.max(...x), hue = Math.max(0, Math.min(1, (x[1] / most - 0.075) / 0.2)), f = Math.max(1, Math.min(by, (RED_TOP + (TOP - RED_TOP) * hue) / most));
    done.set(key, p = x.map(c => enc(c * (c === most ? f : c > 0.1 * most ? Math.sqrt(f) : 1))));
  }
  return p;
}
export const onRow = (paint, v) => lifted(paint, DIM(Math.round(v))), onFin = paint => lifted(paint, FIN_DIM);
/** the fin's blue: its white and blue come out at 0.8 to 0.85 of the photographs' there */
export const finBlue = lifted(blue, 1.15);
/** a mark's own test, with its paint by the row */
export const lit = (test, paint) => (s, v, right) => (test(s, v, right) ? onRow(paint, v) : null);

/** the sun, the same on both sides of the fin and of the body behind it, its spikes running on from the one to the other: on the fin [z, y], the mean of six
 * faces (G-HLYJ, G-SUNJ, G-SUNC, G-HLYI, G-HLYL, G-SUNH), which agree within 7 cm; the trailing edge and the fin's foot are beyond its ends */
const FIN = [[38.56, 5.86], [38.14, 6.28], [38.03, 6.4], [38.01, 6.44], [38, 6.47], [38, 6.5], [38.03, 6.53], [38.07, 6.55], [38.12, 6.55], [39.33, 6.41], [39.42, 6.41], [39.46, 6.45], [39.47, 6.47], [39.46, 6.51], [39.41, 6.57],
  [39, 6.91], [38.46, 7.34], [38.43, 7.39], [38.42, 7.44], [38.44, 7.47], [38.48, 7.49], [38.54, 7.5], [38.62, 7.48], [39.79, 7.14], [39.92, 7.13], [39.95, 7.14], [39.98, 7.17], [39.99, 7.19], [39.99, 7.23], [39.96, 7.3], [39.24, 8.29], [39.21, 8.36], [39.22, 8.4], [39.23, 8.42], [39.29, 8.45], [39.33, 8.44], [39.38, 8.43],
  [39.95, 8.06], [40.45, 7.73], [40.52, 7.7], [40.59, 7.69], [40.63, 7.71], [40.65, 7.74], [40.66, 7.77], [40.66, 7.82], [40.6, 8.05], [40.33, 8.95], [40.31, 9.07], [40.32, 9.1], [40.34, 9.12], [40.37, 9.13], [40.41, 9.13], [40.45, 9.12], [40.48, 9.09], [40.9, 8.58], [41.28, 8.09], [41.33, 8.04], [41.38, 8.02], [41.43, 8.02],
  [41.46, 8.04], [41.48, 8.08], [41.48, 8.12], [41.55, 9.32], [41.56, 9.4], [41.6, 9.45], [41.65, 9.46], [41.69, 9.43], [41.74, 9.38], [41.78, 9.3], [42.11, 8.18], [42.14, 8.13], [42.17, 8.11], [42.2, 8.1], [42.24, 8.11], [42.27, 8.14], [42.29, 8.17], [42.67, 9.14], [42.74, 9.32], [42.78, 9.38], [42.82, 9.4], [42.86, 9.4],
  [42.89, 9.38], [42.91, 9.34], [42.93, 9.24], [42.94, 8.95], [42.97, 8.73]];
export const sunFin = solid([[...FIN, [45, 8.73], [45, 3], [38.5, 3], [38.5, 5.9], [38.56, 5.86]]]);
/** and on the body [station, row], the mean of five sides; below row 45 of three, in the shade: between the lowest two spikes the edge runs round the belly */
const BODY = [[38.47, 256], [38.55, 245], [38.7, 221], [38.83, 216.3], [38.93, 211.5], [39.08, 201.7], [39.1, 199.7], [39.1, 197.5], [39.08, 195], [39.04, 193.3], [38.97, 191.8], [38.8, 190.5], [37.86, 188], [37.81, 187.4], [37.78, 186.5], [37.76, 185.2], [37.75, 183.5], [37.76, 181.9], [37.79, 180.4], [37.87, 177.4],
  [38.66, 159.3], [38.9, 153], [38.97, 150.3], [39, 147], [39, 144.7], [38.95, 143.3], [38.45, 136.8], [37.93, 131.4], [37.74, 129.2], [37.68, 128.1], [37.64, 126.9], [37.61, 125.6], [37.59, 124], [37.59, 121.4], [37.61, 119.3], [37.65, 117.8], [37.72, 116.3], [37.8, 115.1], [38.08, 112.2], [38.22, 110.2], [38.7, 104.6],
  [38.91, 101.3], [38.99, 99.2], [39.02, 96.9], [39.04, 94.3], [39.04, 91.2], [39.02, 88.6], [38.98, 87], [38.9, 83.9], [38.65, 76.6], [38.3, 66], [37.92, 57], [37.7, 52.5], [37.62, 50], [37.6, 47.5], [37.61, 45], [37.65, 43], [37.74, 41.2], [38, 39.2], [38.5, 36.8], [38.8, 34.3], [38.96, 31], [39.04, 27], [39.12, 19], [39.18, 10], [39.2, 0]];
export const sunBody = solid([[...BODY, [46, 0], [46, 256]]]);
/** its colours, on the fin and the body alike: the green in them as a share of the red, and the paint that comes out so. Red at the spikes, but for the aftmost; orange within a line that rises
 * from the belly 39.7 m from the nose and bends aft up the fin; yellower from 41 m on, up to the fin's foot. [height, station], the mean of six sides */
const HUES = [[0.05, [202, 65, 49]], [0.08, [203, 73, 45]], [0.13, [206, 86, 39]], [0.2, [210, 101, 32]], [0.26, [213, 112, 26]], [0.3, [216, 118, 22]], [0.33, [218, 124, 20]], [0.39, [220, 134, 16]], [0.45, [222, 143, 11]], [0.52, [223, 153, 4]]];
/** the paint of a share of green, in steps, so that a flat of one colour stays one */
const hue = g => { let i = 1; while (i < HUES.length - 1 && HUES[i][0] < g) i++; const [a, p] = HUES[i - 1], [b, q] = HUES[i]; return mix(p, q, Math.round(16 * Math.max(0, Math.min(1, (g - a) / (b - a)))) / 16); };
const orange = through([[1, 39.72], [5, 39.68], [5.65, 39.67], [6, 39.72], [6.35, 39.82], [6.7, 39.98], [7.05, 40.18], [7.4, 40.44], [7.75, 40.76], [8.1, 41.14], [8.45, 41.53], [8.8, 41.86], [9.2, 42.14], [9.6, 42.35]]);
const line = P => x => { let i = 1; while (i < P.length - 1 && P[i][0] < x) i++; const [a, p] = P[i - 1], [b, q] = P[i]; return p + (q - p) * Math.max(0, Math.min(1, (x - a) / (b - a))); };
const byOrange = line([[-0.4, 0.05], [-0.22, 0.08], [-0.1, 0.13], [0, 0.2], [0.1, 0.26], [0.22, 0.3], [0.45, 0.33]]), byYellow = line([[-0.8, 0.33], [-0.3, 0.37], [0, 0.44], [0.35, 0.5], [0.7, 0.52]]);
/** metres aft of a line, at right angles to it */
const behind = (f, z, y) => (z - f(y)) / Math.hypot(1, (f(y + 0.05) - f(y - 0.05)) / 0.1);
export function sunAt(z, y) {
  const d = behind(orange, z, y), g = byOrange(d) + (d > 0 ? (byYellow(Math.min(z - 41.02, (6.12 - y) * 1.6 + (z - 42.2) * 0.35)) - 0.33) * Math.min(1, d / 0.45) : 0);
  return hue(g);
}
/** half a sun, of eight spikes, behind a sharklet's middle: its outline in metres from its centre on the trailing edge, aft and up, and its paint by the distance from there, orange within and
 * red at the spikes. The mean of G-SUNJ's, G-HLYI's and G-HLYL's, the same on both faces; that edge leans aft by 0.468 of its height */
export const halfSun = solid([[[0.19, 0.369], [0.123, 0.486], [0.051, 0.316], [-0.059, 0.464], [-0.076, 0.27], [-0.211, 0.373], [-0.17, 0.188], [-0.345, 0.233], [-0.232, 0.091], [-0.411, 0.08], [-0.261, -0.043], [-0.43, -0.119], [-0.261, -0.178],
  [-0.4, -0.298], [-0.211, -0.301], [-0.309, -0.46], [-0.176, -0.415], [0.6, -0.415], [0.6, 0.369]]]);
const round = line([[0, 0.37], [0.1, 0.3], [0.15, 0.25], [0.2, 0.19], [0.25, 0.16], [0.3, 0.12], [0.35, 0.1], [0.4, 0.09], [0.5, 0.07]]);
export const sunRound = r => hue(round(r));
/** where the blue begins on the body: the station, by row from the belly's centre line, the mean of five sides within 4 cm above the wing's shadow; under the belly, where
 * G-SUNJ alone is seen in the light, its curve: round, not a point */
export const blueFrom = through([[0, 29.13], [4, 29.16], [8, 29.23], [12, 29.34], [16, 29.48], [20, 29.63], [24, 29.77], [28, 29.91], [32, 30.06], [40, 30.36], [50, 30.74], [60, 31.12], [70, 31.5], [80, 31.87], [90, 32.25], [100, 32.67], [110, 33.07], [120, 33.47], [130, 33.87], [140, 34.29], [150, 34.68], [160, 35.02], [170, 35.34], [180, 35.63], [190, 35.89], [200, 36.1], [210, 36.27],
  [220, 36.43], [230, 36.53], [240, 36.61], [248, 36.68], [256, 36.75]]);

/** "holidays" from red at its foot to orange: the paint by the height over the frame's foot, the mean of five sides */
const RISE = [[0.55, red], [0.68, [198, 74, 46]], [0.78, [203, 89, 38]], [0.88, [210, 110, 35]], [1, [214, 116, 31]], [1.12, [218, 120, 29]], [1.3, [220, 130, 22]], [1.42, [222, 144, 10]], [1.6, [224, 150, 5]]];
export function rise(h) { let i = 1; while (i < RISE.length - 1 && RISE[i][0] < h) i++; const [a, p] = RISE[i - 1], [b, q] = RISE[i]; return mix(p, q, Math.round(24 * (h - a) / (b - a)) / 24); }

/** a mark drawn with a paint that changes up it: marks().mark's own test, then `colour(h)` at the height over its foot, in the mark's metres */
export function shaded(M, m, o, colour) {
  const at = M.mark(m, { ...o, ink: true }), y0 = o.y ?? M.y(o.s + (o.length || m.length) / 2, o.row), k = m.height / (o.height || m.height);
  return (s, v, right) => (at(s, v, right) ? onRow(colour(M.up(s, v, y0) * k), v) : null);
}
/** a mark's outlines moved up by `by` metres, so that its frame's foot is a level line of the body */
export const raised = (m, by) => ({ ...m, height: m.height + by, loops: m.loops.map(l => l.map(([x, y]) => [x, y + by])) });
