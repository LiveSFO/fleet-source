// Philippine Airlines' paint (LS-464), one for its A320s, A321s and A321neos: white all over, "Philippines" alone, the flag behind the last door, and the fin: red from the trailing edge, a sun with eight rays
// between it and navy, white over the sun, and the front edge bare from the rudder's foot to near the top. The title and the sun were outlined once (philippine-airlines.json) from photographs laid
// flat on the kits' bodies and fins; all six aircraft whose photographs may be taken from, three of each A321, have them at the same places within a few centimetres, and four A320s that were looked at too.
import { drawBody, marks, layers, cabin, inkOf, solid, rows } from '../sibling-ink.mjs';
import { inkFin } from '../fin-ink.mjs';
import { lettering } from './aer-lingus.mjs';
import { onRow, onFin } from './jet2.mjs';

export const INK = inkOf('philippine-airlines');
export const white = [240, 241, 243], navy = [42, 48, 105], red = [212, 50, 24], orange = [226, 141, 20], black = [27, 30, 38], bare = [196, 199, 203], dark = [66, 60, 56], grey = [189, 189, 189];
export const colors = { cowl: '#f0f1f3', belly: '#f0f1f3', winglet: '#f0f1f3' };

// The fin, in the metres of the A321s'; an A320's stands 6.94 m further forward and is the same.
const SUN = solid(INK.sun.loops), FOOT = [5.88, 36.62, 42.105], TOP = [11.89, 41.74, 43.62], along = ([a, b], [c, d]) => y => a + (c - a) * (y - b) / (d - b);
const front = y => FOOT[1] + (TOP[1] - FOOT[1]) * (y - FOOT[0]) / (TOP[0] - FOOT[0]);
/** the red's front edge and the white's: straight lines */
export const redFrom = along([39.3, 5.874], [43.574, 11.85]), whiteFrom = along([41.239, 8.752], [41.672, 11.601]);
/** the fin's paint at a place of it, metres from the nose and over the ground; `edge`: the bare front edge too */
export function finAt(z, y, edge = true) {
  if (edge && y > 7.23 && y < 11.6 && z < front(y) + 0.1) return bare;
  if (z < 35.72) return white;   // (the kit's fillet begins further forward than the real one, whose navy runs to its tip)
  return z > redFrom(y) ? onFin(red) : SUN(z, y) ? onFin(orange) : z > whiteFrom(y) ? white : onFin(navy);
}
export const fin = (img, kit) => { const aft = /^a321/.test(kit) ? 0 : 6.94; return inkFin(img, kit, [FOOT[0], FOOT[1] - aft, FOOT[2] - aft], [TOP[0], TOP[1] - aft, TOP[2] - aft], (z, y) => finAt(z + aft, y)); };

/**
 * The sun on a sharklet's outer face: the fin's own, drawn smaller behind a pale front edge, over a level line above the bend, the top left white (RP-C9935, RP-C9914). `c` the share of the chord from the
 * front edge, `t` of the blade's height from that line to the tip; null under the line
 */
export function sharkletAt(c, t) {
  if (t < 0) return null; if (c < 0.27) return bare;
  const y = 5.89 + 8.055 * t, back = 40.93 + 0.371 * (y - 5.89), lead = 37.37 + 0.665 * (y - 5.9), z = lead + c * (back - lead);
  return y > 11.85 ? white : finAt(z, y, false);
}

/** the flag, in stations and degrees from the crown: its edges follow the body as it tapers. The mean of six aircraft, whose places differ by 5 cm; blue over red, the white triangle towards the nose */
const FLAG = { fore: 37.24, aft: 38.31, top: [66.4, 67.3], foot: [87.3, 89.9], point: [37.77, 78], mid: 78.9, blocks: [67.5, 78.75], gold: [[37.39, 77.2, 0.27], [37.262, 69.2, 0.055], [37.28, 84.8, 0.055], [37.67, 78, 0.055]] }, row = d => 256 * (180 - d) / 180;
/** a small sun of eight rays that widen outwards, and a star, each one across */
const small = { length: 1, height: 1, test: (x, y) => { const u = x - 0.5, w = y - 0.5, r = Math.hypot(u, w), a = Math.atan2(w, u) * 4 / Math.PI, off = Math.abs(Math.sin((a - Math.round(a)) * Math.PI / 4)) * r; return r < 0.28 || (r < 0.48 && off < 0.028 + 0.32 * (r - 0.28)); } };
const star = { length: 1, height: 1, test: solid([Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.22 : 0.5, a = Math.PI / 2 + i * Math.PI / 5; return [0.5 + r * Math.cos(a), 0.5 + r * Math.sin(a)]; })]) };
/** `block`, in the distant picture, metres: that is packed four texels by four, each block in shades of one colour, so blue in one block with white came out black, a dark line along the flag's end and top. There
 * the blue's two edges and the line between it and the red lie where blocks meet (`blocks`, degrees), 3 cm off their places at most. `F`: another type's flag (philippine-wide.mjs) */
export function flag(M, aft, last = FLAG.aft, block = 0, F = FLAG) {
  const { fore, top, foot, point: [ps, pd], mid } = block ? { ...F, top: [F.blocks[0], F.blocks[0]], point: [F.point[0], F.blocks[1]], mid: F.blocks[1] } : F, end = block ? Math.round((last - aft) / block) * block + aft : last;
  const P = (s, d) => [s - aft, row(d)], p = P(ps, pd), m = P(end, mid);
  const blue = solid([[P(fore, top[0]), P(end, top[1]), m, p]]), under = solid([[p, m, P(end, foot[1]), P(fore, foot[0])]]), at = (s, d, size) => ({ s: s - aft - size / 2, y: M.y(s - aft, row(d)) - size / 2, length: size, height: size, ink: gold });
  const low = M.y(end - aft, row(foot[1])); M.fine.push([fore - aft - 0.02, end - aft + 0.02, low - 0.02, 0.9]);
  return [...F.gold.map((g, i) => M.mark(i ? star : small, at(...g))), (s, v) => (blue(s, v) ? onRow(navy, v) : under(s, v) ? onRow(red, v) : null)];
}
const gold = [226, 158, 40];

/** Airbus's ball and the type's name under the cockpit's side windows, on the neos: read alike on both sides, the ball first as read (RP-C9934, RP-C9935, RP-C9930). The ball is fine rings, a grey from any
 * distance, a dark edge, and two dark hooks that lie from its edge to the middle, each the other's half turn */
const HOOK = [[-0.48, -0.08], [-0.3, -0.1], [-0.17, -0.06], [-0.1, 0.03], [-0.05, -0.06], [-0.09, -0.18], [-0.2, -0.24], [-0.36, -0.2]], hooks = solid([HOOK, HOOK.map(([x, y]) => [-x, -y])]);
const disc = { length: 1, height: 1, test: (x, y) => Math.hypot(x - 0.5, y - 0.5) < 0.455 }, swirl = { length: 1, height: 1, test: (x, y) => { const r = Math.hypot(x - 0.5, y - 0.5); return r < 0.5 && (r > 0.455 || hooks(x - 0.5, y - 0.5)); } };
function typeName(M, { text, port, right }) {
  const name = lettering(text), h = 0.142, w = 0.83, d = 0.22, y = -0.452;
  return [['port', port, port + 0.27], ['right', right + 0.85, right]].flatMap(([side, b, s]) => [M.mark(swirl, { s: b, y: y - 0.045, length: d, height: 0.235, side, ink: [52, 55, 62] }), M.mark(disc, { s: b, y: y - 0.045, length: d, height: 0.235, side, ink: [176, 179, 183] }), M.mark(name, { s, y, length: w, height: h, side, ink: black })]);
}

const faint = [204, 208, 213];
/** the doors, exits and windows of a body: `panes` the windows' stations, `blanks` the outlines of windows left out, `middle` the A321's two doors ahead of the wing and behind it, `exits` the A320's over the wing */
const cabinAt = (o, lib) => {
  const { aft = 0, panes, port = [], blanks = [], exits = [], middle = [], line = 0.045 } = o, ink = o.outline, pane = { y: 0.575, w: 0.21, h: 0.32, r: 0.095 };
  const door = { paneW: 0.13, paneH: 0.13, painted: true, line, r: 0.13, handle: false };
  return {
    doors: [
      { ...door, s: 4.585, w: 0.9, y: -0.395, tall: 2.133, pane: 0.76, paneY: 0.662 }, { ...door, s: 36.007 - aft, w: 0.935, y: -0.395, tall: 2.138, pane: 0.757, paneY: 0.69, line: line * 1.2 },
      ...middle.flatMap(([s, y, port, right]) => [['port', port], ['right', right]].map(([side, tall]) => ({ ...door, s, w: 0.885, y, tall, side, pane: 0.32, paneY: 0.66 }))),
      ...exits.map(s => ({ s: s - 0.245, w: 0.49, y: -0.045, tall: 1.01, pane: null, handle: false, line, r: 0.14 })), ...blanks.map(s => ({ s: s - 0.1, w: 0.2, y: 0.42, tall: 0.31, pane: null, handle: false, line: 0.018, r: 0.09, ink: faint }))
    ],
    panes: [{ ...pane, at: panes }, ...(port.length ? [{ ...pane, at: port, side: 'port' }] : [])], dark: ink, pale: white
  };
};

/** the dark plates under the doors, their ends turned up beside the frame: the first two with their lower corners cut, the last one square */
export const PLATE = { length: 1.19, height: 0.215, loops: [[[0, 0.12], [0.01, 0.18], [0.085, 0.215], [0.15, 0.115], [0.23, 0.078], [0.96, 0.078], [1.04, 0.115], [1.105, 0.215], [1.18, 0.18], [1.19, 0.12], [1.1, 0], [0.09, 0]]] };
const SQUARE = { length: 1.18, height: 0.255, loops: [[[0, 0], [0, 0.185], [0.085, 0.255], [0.125, 0.135], [0.2, 0.088], [0.98, 0.088], [1.055, 0.135], [1.095, 0.255], [1.18, 0.185], [1.18, 0]]] };

/**
 * Under the body all is grey that lies lower than a level line, 2 m under its middle: a strip along the keel from the nose wheel's bay to the aft hold, a metre wide and round at both ends, as a plane cuts the hull, and
 * most of the underside of the fairing under the wing (RP-C9914, RP-C9935: the line at 1.96 to 2.08 m on hull and fairing alike; an A320 that was looked at has it too). It gives back some six tenths of the white's
 * light, as the wings' undersides do.
 */
export const KEEL = -2.01;

/** a whole body: `aft` how much shorter than the A321 it is behind the wing, `flag` where its flag ends, where that differs, `type` the neo's name, `outline` the colour of its doors' edges, `plate` that of the plates at their feet */
export function philippineBody(kit, o, { w = 2048, h = 512, glass = true, lib = false } = {}) {
  const M = marks(kit), { aft = 0, middle = [], type, plate } = o, T = INK.title, end = M.T.L - 0.35;
  const at = (s, d, wide, high, ink, side) => M.patch({ s: s - wide / 2, w: wide, y: M.y(s, row(d)) - high / 2, h: high, ink, side });
  // each door's red placard over its window and the dark slot of its handle
  const details = [[5.045, 64, 5.02, 72.5], [36.47 - aft, 64, 36.445 - aft, 74], ...middle.map(([s]) => [s + 0.43, 64.5, s + 0.82, 73])].flatMap(([a, b, c, d]) => [at(a, b, 0.1, 0.035, [168, 72, 70]), at(c, d, 0.026, 0.17, [92, 96, 104])]);
  const paint = layers([
    M.mark(T, { s: 6.05, y: 0.787, length: 5.73, ink: black }), ...flag(M, aft, o.flag, lib ? 0 : M.T.L / 512), ...(type ? typeName(M, type) : []),
    M.mark(PLATE, { s: 4.435, y: -0.52, ink: plate }), M.mark(SQUARE, { s: 35.88 - aft, y: -0.532, ink: plate }), ...(middle.length ? [M.mark(PLATE, { s: middle[0][0] - 0.105, y: -0.505, length: 1.1, ink: plate })] : []), ...details,
    (s, v) => (s > end ? dark : !lib && M.y(s, v) < KEEL ? grey : white)   // (on the library's hulls reverse.mjs lays the grey itself, by height: KEEL there)
  ]);
  return drawBody(kit, w, h, cabin(kit, cabinAt(o, lib), paint, { glass }), { ...M, lib: lib && /^a321/.test(kit) ? 'a321-jetblue' : lib });
}

export { rows };
