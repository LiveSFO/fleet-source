// United's paint of 2019 on the types our library has none of (LS-485): the title's block letters, the globe on the fin, the navy line over a pale
// belly. The letters' strokes were measured on N28912 (a 787-8, 12 Sep 2025) and N69063 (a 767-400, 20 Jun 2024), one alphabet at two sizes; the
// globe is the library's own (its 787-9's fin), laid where the photographs show it. Metres from the nose, rows (256 the crown).
import { drawBody, marks, layers, field, through, rgb, cabin, inkOf, mix, solid } from '../sibling-ink.mjs';
import { inkFin } from '../fin-ink.mjs';
import { curve } from '../body-ink.mjs';
import { starAlliance } from './star-alliance.mjs';
import { usFlag } from './small.mjs';

const { globe } = inkOf('united');
export const white = [239, 240, 242], blue = rgb('#0333a0'), sky = rgb('#6eafe4'), navy = [12, 36, 66], grey = rgb('#d1d1d1'), bare = [172, 175, 180], line = [150, 153, 160];
export const colors = { cowl: '#0333a0', belly: '#d1d1d1', winglet: '#d1d1d1' };

// the letters, 1.78 m high
const at = (x, P) => P.map(([a, b]) => [a + x, b]), bow = (P, x) => P.map(([a, b]) => [2 * x - a, b]);
const uOut = [[1.98, 0.78], [1.965, 0.58], [1.9, 0.38], [1.77, 0.2], [1.57, 0.07], [1.3, 0], [0.99, -0.025]], uIn = [[0.475, 0.78], [0.49, 0.63], [0.56, 0.52], [0.68, 0.435], [0.83, 0.395], [0.99, 0.38]];
const U = [[0, 1.78], [0.475, 1.78], ...uIn, ...bow(uIn, 0.99).reverse().slice(1), [1.505, 1.78], [1.98, 1.78], ...uOut, ...bow(uOut, 0.99).reverse().slice(1)];
const N = [[0, 0], [0, 1.78], [0.38, 1.78], [1.545, 0.7], [1.545, 1.78], [1.975, 1.78], [1.975, 0], [1.655, 0], [0.44, 1.14], [0.44, 0]];
const I = [[0, 0], [0, 1.78], [0.49, 1.78], [0.49, 0]];
const T = [[0.68, 0], [0.68, 1.39], [0, 1.39], [0, 1.78], [1.83, 1.78], [1.83, 1.39], [1.17, 1.39], [1.17, 0]];
const E = [[0, 0], [0, 1.78], [1.64, 1.78], [1.64, 1.395], [0.49, 1.395], [0.49, 1.075], [1.46, 1.075], [1.46, 0.75], [0.49, 0.75], [0.49, 0.39], [1.7, 0.39], [1.7, 0]];
const D = [[[0, 0], [0, 1.78], [1.08, 1.78], [1.32, 1.755], [1.53, 1.69], [1.745, 1.555], [1.91, 1.36], [2, 1.145], [2.034, 0.89], [2, 0.635], [1.91, 0.42], [1.745, 0.225], [1.53, 0.09], [1.32, 0.025], [1.08, 0]],
  [[0.51, 0.385], [1.05, 0.385], [1.21, 0.41], [1.38, 0.515], [1.49, 0.675], [1.53, 0.89], [1.49, 1.12], [1.38, 1.28], [1.21, 1.375], [1.05, 1.395], [0.51, 1.395]]];
export const title = { length: 14.56, height: 1.78, loops: [U, at(2.945, N), at(5.965, I), at(7.29, T), at(9.95, E), ...D.map(d => at(12.525, d))] };

/**
 * a body: `o.title` { s, length, row }, `o.line` the navy line's middle and `o.half` half its breadth in rows (both over the station), `o.prow` its outline
 * where it turns down under the chin and across the keel, `o.under` where the pale belly starts, `o.gaps` stations the line leaves out (the tailplane's own
 * plate), `o.cone` from where the tail's end is bare, `o.star`, `o.flag`, `o.more(M)` other marks, `o.cab(lib)` doors and windows
 */
export function unitedBody(kit, o, { w = 2048, h = 512, glass = true, lib = false } = {}) {
  const M = marks(kit), y = M.y, mid = through(o.line), half = through(o.half), low = through(o.under), prow = field(o.prow), T = title.height * o.title.length / title.length, star = o.star;
  const paint = layers([
    M.mark(title, { s: o.title.s, length: o.title.length, height: T, y: y(o.title.s + o.title.length / 2, o.title.row), ink: blue }),
    M.mark({ ...starAlliance, test: starAlliance.dark }, { ...star, ink: [84, 87, 96] }), M.mark({ ...starAlliance, test: starAlliance.whole }, { ...star, ink: [188, 191, 198] }),
    ...['port', 'right'].map(side => M.patch({ s: o.flag.s, w: 0.56, y: y(o.flag.s, o.flag.row), h: 0.33, side, ink: usFlag(side === 'right') })),
    ...(o.more ? o.more(M) : []),
    (s, v) => (s < 5 && prow(s, v) ? navy : null),
    (s, v) => (s > o.cone ? bare : s < o.line[0][0] ? null : Math.abs(v - mid(s)) < half(s) && !o.gaps.some(([a, b]) => s > a && s < b) ? navy : null),
    (s, v) => (s > o.under[0][0] && s < (o.belly ?? 99) && v < low(s) ? grey : null),
    () => white
  ]);
  return drawBody(kit, w, h, cabin(kit, { ...o.cab(lib), dark: line, pale: white }, paint, { glass }), { ...M, lib });
}

/**
 * the fin: `o.foot`, `o.top` the real fin's edges (as inkFin has them), `o.lay` = [middle z, y, then the six numbers that carry a place of this fin to the
 * library's], `o.limb` the globe's edge, `o.strip` the pale leading edge's breadth. Above the globe the blue pales in a halftone towards the tip and the trailing edge.
 */
export const unitedFin = o => (img, kit) => {
  const G = solid(globe.loops), [zc, yc, a, b, c, d, e, f] = o.lay, top = o.top[0], limb = curve(o.limb, 6), halo = mix(white, sky, 0.25);
  const lead = y => o.foot[1] + (o.top[1] - o.foot[1]) * (y - o.foot[0]) / (o.top[0] - o.foot[0]);
  const off = (z, y) => { let best = 9, side = 1; for (let i = 1; i < limb.length; i++) { const [p, q] = limb[i - 1], [r, s] = limb[i], dx = r - p, dy = s - q, t = Math.max(0, Math.min(1, ((z - p) * dx + (y - q) * dy) / (dx * dx + dy * dy))), n = Math.hypot(z - p - t * dx, y - q - t * dy); if (n < best) { best = n; side = (z - p) * dy - (y - q) * dx < 0 ? 1 : -1; } } return best * side; };
  const steps = Array.from({ length: 101 }, (_, i) => mix(blue, sky, i / 100).map(Math.round));
  return inkFin(img, kit, o.foot, o.top, (z, y, share) => {
    if (z - lead(y) < o.strip) return [222, 224, 228];
    const over = off(z, y);
    if (over > 0) return over < 0.09 ? halo : steps[Math.max(0, Math.min(90, Math.round(23 * (y - top + 1.25 + 2.2 * share))))];
    if (over > -0.05) return sky;
    const x = z + a + b * (z - zc) + c * (y - yc), h = y + d + e * (z - zc) + f * (y - yc);
    return G(Math.max(0.004, Math.min(globe.length - 0.004, x - globe.at[0])), Math.max(0.004, Math.min(globe.height - 0.004, h - globe.at[2]))) ? sky : blue;
  });
};
