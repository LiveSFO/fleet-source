// Aer Lingus's paint of 2019 (LS-463), drawn once for its narrow-bodies: white, the title in teal with a small shamrock after it, a green band that climbs aft
// over a teal tail, and the shamrock on the fin. Places are of the kit's A320 (stations in metres from the nose, rows up from the belly's centre line, heights in
// metres over the body's middle), read off photographs laid flat on it within seven pixels, each one's camera fitted to the body:
//   the A320neo: EI-NSE's left side and its belly from below, EI-NSH's right (London Heathrow, 20 Mar to 1 Apr 2026, kitmasterbloke, CC BY 4.0);
//   the A320: EI-DEO's right side (Dubrovnik, 10 Oct 2026, VynedJ, CC BY 4.0); EI-DEJ's left and EI-GAM's right (share-alike: only measured), which agree within 5 cm;
//   the A321neo: EI-LRH's left side (Boston, 1 Apr 2025, 4300streetcar, CC BY 4.0), whose title and shamrock gave the outlines (aer-lingus.json).
// Title and shamrocks stand alike on all three. The band doesn't: the older A320's is narrower and up to a quarter of a metre further aft; the A321neo's, 6.93 m on, is up to 0.35 m wider under the
// windows and meets the A320neo's at the fin (EI-LRH's left side, EI-XLV's right, and EI-LRA's right from below, Boston, 23 Aug 2025, 4300streetcar, CC BY 4.0, which agree within 6 cm).
// Not drawn, as each aircraft has its own: the saint's name on the nose, the registration's last letters on the fin's tip and the nose gear's doors, and the registration (painted live).
import { drawBody, marks, layers, cabin, through, rows, pen, solid, inkOf } from '../sibling-ink.mjs';
import { inkFin } from '../fin-ink.mjs';

export const INK = inkOf('aer-lingus'); const hex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
/** The teal is chosen by its picture in the page, not by the photographs' own number (24 105 138): on eleven of them the fin's teal has 0.007, 0.165 and 0.266 of the light of the white hull beside it (red, green, blue), and only a
 *  greener paint than that number has as much here, where the sky's light and the tone curve take blue further than white. The green, 0.25, 0.56 and 0.03 there, came out as it is. */
export const teal = [18, 114, 128], green = [122, 189, 36], leafShade = [52, 146, 84], white = [238, 240, 242], navy = [24, 74, 98];
export const frame = [176, 181, 190], pale = [240, 241, 243], tray = [98, 98, 104], trayAft = [92, 82, 80], red = [186, 62, 64], grey = [160, 163, 168], seam = [172, 175, 181], black = [34, 38, 46], flagInk = [[0, 132, 88], [238, 124, 38]];
export const colors = { cowl: hex(teal), belly: '#e9ebed', winglet: hex(teal) };

/** the band's two edges, white to green and green to teal, the measured places smoothed within 3 cm (one of the A320's 7): `body` by row, round the belly, up both sides alike and over the crown at the fin's foot; `fin` by height (the model's centre line at 3.99), on over the
 *  fillet before the fin, to the point where it ends on the leading edge */
export const BANDS = {
  neo: { body: [[0, 23.128, 24.269], [5, 23.145, 24.281], [10, 23.197, 24.317], [15, 23.282, 24.377], [20, 23.392, 24.455], [30, 23.675, 24.659], [40, 24.009, 24.91], [50, 24.369, 25.193], [60, 24.751, 25.499], [70, 25.145, 25.819], [80, 25.541, 26.141], [90, 25.925, 26.456], [100, 26.29, 26.765],
    [110, 26.634, 27.069], [120, 26.963, 27.366], [130, 27.281, 27.658], [140, 27.589, 27.944], [150, 27.886, 28.221], [160, 28.165, 28.482], [170, 28.422, 28.718], [180, 28.655, 28.929], [190, 28.862, 29.116], [200, 29.045, 29.28], [210, 29.202, 29.416], [220, 29.329, 29.522], [230, 29.42, 29.598], [240, 29.48, 29.652], [248, 29.514, 29.686], [256, 29.541, 29.716]],
  fin: [[5.4, 29, 29.22], [5.8, 29.36, 29.56], [6, 29.55, 29.72], [6.1, 29.67, 29.8], [6.2, 29.79, 29.9], [6.3, 29.91, 29.99], [6.4, 30.04, 30.1], [6.5, 30.15, 30.17], [6.52, 30.18, 30.18]] },
  ceo: { body: [[0, 23.209, 24.219], [5, 23.232, 24.228], [10, 23.304, 24.259], [15, 23.414, 24.311], [20, 23.553, 24.386], [30, 23.88, 24.608], [40, 24.232, 24.91], [50, 24.605, 25.25], [60, 24.994, 25.599], [70, 25.383, 25.943], [80, 25.766, 26.275], [90, 26.138, 26.599], [100, 26.499, 26.918],
    [110, 26.846, 27.225], [120, 27.175, 27.509], [130, 27.483, 27.772], [140, 27.774, 28.021], [150, 28.05, 28.26], [160, 28.308, 28.486], [170, 28.544, 28.699], [180, 28.759, 28.895], [190, 28.958, 29.078], [200, 29.144, 29.252], [210, 29.318, 29.414], [220, 29.473, 29.561], [230, 29.605, 29.687], [240, 29.708, 29.787], [248, 29.765, 29.845], [256, 29.805, 29.884]],
  fin: [[5.4, 29.1, 29.21], [5.8, 29.5, 29.6], [6, 29.8, 29.875], [6.1, 29.94, 30.01], [6.2, 30.05, 30.12], [6.3, 30.15, 30.215], [6.4, 30.25, 30.31], [6.5, 30.35, 30.4], [6.6, 30.44, 30.48], [6.8, 30.59, 30.625], [6.95, 30.72, 30.74], [7, 30.77, 30.77]] },
  a321: { body: [[0, 22.997, 24.233], [5, 23.014, 24.249], [10, 23.066, 24.294], [15, 23.147, 24.359], [20, 23.247, 24.438], [30, 23.489, 24.643], [40, 23.795, 24.912], [50, 24.121, 25.227], [60, 24.482, 25.558], [70, 24.873, 25.885], [80, 25.279, 26.214], [90, 25.683, 26.538], [100, 26.071, 26.856],
    [110, 26.444, 27.162], [120, 26.796, 27.464], [130, 27.138, 27.76], [140, 27.482, 28.034], [150, 27.823, 28.296], [160, 28.14, 28.549], [170, 28.422, 28.784], [180, 28.673, 28.985], [190, 28.895, 29.167], [200, 29.099, 29.33], [210, 29.275, 29.468], [220, 29.41, 29.578], [230, 29.51, 29.65], [240, 29.54, 29.68], [248, 29.545, 29.698], [256, 29.55, 29.716]] }
};
BANDS.a321.fin = BANDS.neo.fin;   // (one picture of the fin for both)
export const edgesOf = table => [1, 2].map(k => through(table.map(b => [b[0], b[k]])));
const SIDE = Object.fromEntries(Object.entries(BANDS).map(([k, b]) => [k, { body: edgesOf(b.body), fin: edgesOf(b.fin), end: b.fin.at(-1)[0] }]));
/** the paint behind the marks: `band` which of the two, `aft` metres longer behind the wing, `cone` the bare end of the tail cone */
export const ground = ({ band = 'neo', aft = 0, cone = 37.32 } = {}) => { const [a, b] = SIDE[band].body; return (s, v) => (s - aft > cone ? [104, 99, 98] : s - aft < a(v) ? white : s - aft < b(v) ? green : teal); };

const leaf = solid(INK.shamrock.loops), shade = solid(INK.shade.loops), SM = INK.shamrock;
/** the shamrock's colour at a place of its box, 3.38 by 3.16, as on the fin's left face, or null */
export const shamrockAt = (x, y) => (leaf(x, y) ? (shade(x, y) ? leafShade : green) : null);
const whole = { length: SM.length, height: SM.height, test: leaf }, dim = { length: SM.length, height: SM.height, test: shade };
/** the small shamrock, read alike on both sides: its box's end nearest the nose, its foot and its size */
export const shamrock = (M, o) => [M.mark(dim, { ...o, ink: leafShade }), M.mark(whole, { ...o, ink: green })];

// Airbus's own lettering of a type's name, one high: [width, strokes]; the neo's small letters hang from the capitals' tops, thinner
const oval = (x, y, a, b) => Array.from({ length: 17 }, (_, i) => [x + a * Math.cos(i * Math.PI / 8), y + b * Math.sin(i * Math.PI / 8)]);
const L = {
  A: [1.14, [[0.1, 0.12], [0.53, 0.88], [0.62, 0.88], [1.04, 0.12]], [[0.34, 0.34], [0.84, 0.34]]], I: [0.28, [[0.14, 0.12], [0.14, 0.88]]], R: [0.93, [[0.12, 0.12], [0.12, 0.88], [0.62, 0.88], [0.8, 0.76], [0.8, 0.58], [0.62, 0.46], [0.16, 0.46]], [[0.5, 0.46], [0.82, 0.12]]],
  B: [0.97, [[0.12, 0.12], [0.12, 0.88], [0.68, 0.88], [0.82, 0.76], [0.82, 0.64], [0.68, 0.52], [0.16, 0.52]], [[0.68, 0.52], [0.85, 0.4], [0.85, 0.24], [0.7, 0.12], [0.12, 0.12]]], U: [0.95, [[0.12, 0.88], [0.12, 0.32], [0.3, 0.12], [0.64, 0.12], [0.82, 0.32], [0.82, 0.88]]],
  S: [0.92, [[0.78, 0.8], [0.66, 0.88], [0.26, 0.88], [0.12, 0.76], [0.14, 0.62], [0.3, 0.53], [0.64, 0.47], [0.8, 0.36], [0.8, 0.22], [0.66, 0.12], [0.24, 0.12], [0.1, 0.2]]], 3: [0.94, [[0.12, 0.78], [0.26, 0.88], [0.64, 0.88], [0.79, 0.77], [0.78, 0.62], [0.64, 0.53], [0.38, 0.53]], [[0.64, 0.53], [0.82, 0.4], [0.82, 0.24], [0.66, 0.12], [0.24, 0.12], [0.1, 0.22]]],
  2: [0.95, [[0.12, 0.72], [0.24, 0.87], [0.64, 0.88], [0.8, 0.74], [0.76, 0.58], [0.16, 0.13], [0.84, 0.12]]], 0: [0.98, oval(0.48, 0.5, 0.36, 0.38)], 1: [0.5, [[0.12, 0.7], [0.34, 0.86], [0.34, 0.12]]], '-': [0.6, [[0.14, 0.42], [0.46, 0.42]]], ' ': [0.36],
  n: [0.78, [[0.12, 0.46], [0.16, 0.74], [0.32, 0.88], [0.52, 0.88], [0.64, 0.76], [0.64, 0.46]]], e: [0.8, [[0.14, 0.68], [0.64, 0.68], [0.62, 0.8], [0.46, 0.89], [0.24, 0.87], [0.13, 0.72], [0.16, 0.54], [0.32, 0.46], [0.64, 0.46]]], o: [0.8, oval(0.4, 0.67, 0.27, 0.21)]
};
export const lettering = (text, { lean = 0 } = {}) => { let x = 0; const S = [[], []]; for (const c of text) { const [w, ...l] = L[c]; for (const q of l) S[+/[a-z]/.test(c)].push(q.map(([a, b]) => [x + a + lean * b, b])); x += w; } const big = pen(S[0], 0.23), low = S[1].length ? pen(S[1], 0.15) : () => false; return { length: x + lean, height: 1, test: (u, v) => big(u, v) || low(u, v) }; };
/** Airbus's ball of stripes before the older types' names */
const ball = { length: 1, height: 1, test: (x, y) => { const u = x - 0.5, w = y - 0.5; return Math.hypot(u, w) < 0.5 && Math.sin((w - u * 0.45 + 0.35 * u * u) * 21) > -0.25; } };
/** the type's name behind the first doors: `port` and `right` the station of the end nearest the nose, its foot at row `row`; `mark` the ball's size, before the name as read */
export const typeName = (M, { text, port, right, row, length, height, lean = 0, mark = 0 }) => ['port', 'right'].flatMap(side => {
  const s = side === 'port' ? port : right, w = length - (mark && mark + 0.03), y = M.y(s + length / 2, row), first = side === 'port' && mark ? s + mark + 0.03 : s;
  return [M.mark(lettering(text, { lean }), { s: first, y, length: w, height, side, ink: navy }), ...(mark ? [M.mark(ball, { s: side === 'port' ? s : s + w + 0.03, y: y + (height - mark) / 2, length: mark, height: mark, side, ink: [120, 140, 152] })] : [])];
});
/** the type's short name across the chin behind the radome, to be read from ahead: its letters' tops at station `s`, `height` metres, `reach` metres of skin to either side of the keel */
export function chin(M, { text, s, height, reach, lean = 0 }) {
  const m = lettering(text, { lean }), k = m.length / (2 * reach), low = M.y(s, 0.01); M.fine.push([s, s + height, low, reach]);
  return (z, v, right) => { if (z < s || z > s + height || v > 60) return null; const d = M.up(z, v, M.y(z, 0.01)); return d <= reach && m.test((right ? reach - d : reach + d) * k, (s + height - z) / height) ? navy : null; };
}
/** a thin line through places [station, row] of one side or both */
export function line(M, P, width, ink, side) {
  const y0 = Math.min(...P.map(([s, r]) => M.y(s, r))) - width, Q = P.map(([s, r]) => [s, M.up(s, r, y0)]), a = Math.min(...P.map(p => p[0])) - width, b = Math.max(...P.map(p => p[0])) + width, H = Math.max(...Q.map(q => q[1])) + width, hit = pen([Q], width); M.fine.push([a, b, y0, H, side]);
  return (s, v, right) => { if (s < a || s > b || (side && (side === 'right') !== right)) return null; const h = M.up(s, v, y0); return h >= 0 && h <= H && hit(s, h) ? (typeof ink === 'function' ? ink(s, v) : ink) : null; };
}

/** the bare plates the tailplanes swing on, light grey on the teal: six corners in stations and rows, alike on EI-NSE, NSH, DEO, LRH and XLV within 10 cm */
const PLATE = [[32.03, 124], [32.03, 161], [32.95, 173.5], [34.95, 145], [34.6, 135], [33.1, 95]], bare = [203, 206, 210];
function plates(M, aft) {
  const low = M.y(32.95 + aft, 173.5), y0 = M.y(33.1 + aft, 95); M.fine.push([32 + aft, 35 + aft, y0, (low - y0) * 1.2]);
  return (s, v) => { const z = s - aft; if (z < 32 || z > 35 || v < 94 || v > 174) return null; let hit = false; for (let i = 0, j = PLATE.length - 1; i < PLATE.length; j = i++) { const [a, b] = PLATE[i], [c, d] = PLATE[j]; if (b > v !== d > v && z < a + (v - b) * (c - a) / (d - b)) hit = !hit; } return hit ? bare : null; };
}

/** the doors, exits and windows: `panes` the windows' stations, `exits` the over-wing exits', `aft` metres further back behind the wing */
export const cabinAt = ({ aft = 0, panes, exits, door = {}, doors = [] }) => ({
  doors: [...['port', 'right'].flatMap(side => [{ s: 4.6, w: 0.92, y: door.foot ?? -0.37, tall: 1.75 - (door.foot ?? -0.37), pane: 0.76, paneY: 0.654, line: 0.056, side }, { s: 29.073 + aft, w: 0.935, y: -0.43, tall: 2.167, pane: 0.757, paneY: 0.669, line: 0.065, side }])
    .map(d => ({ paneW: 0.15, paneH: 0.15, rim: pale, r: 0.13, handle: false, painted: true, ...d })), ...exits.map(s => ({ s: s - 0.275, w: 0.55, y: -0.088, tall: 1.09, pane: null, handle: false, line: 0.042, r: 0.14 })), ...doors],
  panes: [{ y: 0.575, w: 0.21, h: 0.32, r: 0.095, rim: [158, 161, 168], at: panes }], dark: frame, pale
});
/**
 * The marks of a body: the title and shamrock, the flag, the trays and rain strips of the doors, the small placards and plates, the cargo doors' upper edges on the right side.
 * `flag` { w, port, right }: its bands' width and the stations of the green one's and the orange one's forward ends; `door` { sticker, placard, handle, foot, plate } the rows of the first door's small marks, its handle's colour, its outline's foot, and the colour round the plate on the nose; `type`, `chin` the
 * type's names; `towing` the red T marks under the doors, on the neos; `drain` the station of the dark opening under the windows; `strip` the side whose aft door
 * has the rain strip over it (both where none is named); `stripes` the yellow and black strip by the aft cargo door.
 */
export function common(M, o) {
  const { aft = 0, exits = [], flag, door, type, towing = false, drain = 8.83, strip, stripes = true } = o, under = ground(o);
  const sill = { length: 1.2, height: 0.24, test: pen([[[0.05, 0.19], [0.07, 0.11], [0.14, 0.065], [1.06, 0.065], [1.13, 0.11], [1.15, 0.19]]], 0.12) }, title = { length: INK.title.length, height: INK.title.height, loops: INK.title.loops };
  const at = (s, w, row, h, ink, side) => M.patch({ s: s - w / 2, w, y: M.y(s, row) - h / 2, h, ink, side }), ringed = (s, row, d, w, ink) => M.mark({ length: d, height: d, test: (x, y) => { const r = Math.hypot(x - d / 2, y - d / 2); return (r < d / 2 && r > d / 2 - w) || r < 0.032; } }, { s: s - d / 2, y: M.y(s, row) - d / 2, ink });
  const disc = (s, row, d, ink, side) => M.mark({ length: d, height: d, test: (x, y) => Math.hypot(x - d / 2, y - d / 2) < d / 2 }, { s: s - d / 2, y: M.y(s, row) - d / 2, ink, side });
  // the flag's two bands with the body's white between them, green first as read, each on the crowd's 4 × 4 blocks, so that a block holds one hue
  const bands = ['port', 'right'].flatMap(side => flag[side].map((s, i) => { const q = M.block(s + aft, 122); return M.patch({ s: q.s, w: flag.w, y: q.y, h: 0.275, side, ink: flagInk[i] }); }));
  const plate = { length: 0.43, height: 0.44, test: (x, y) => { const a = Math.abs(x - 0.215) - 0.135, b = Math.abs(y - 0.22) - 0.14, t = Math.hypot(Math.max(0, a), Math.max(0, b)) + Math.min(0, Math.max(a, b)) - 0.08; return t < 0 && t > -0.014; } };
  return [
    ...typeName(M, type), chin(M, o.chin), M.mark(title, { s: 6.462, y: 0.778, side: 'port', ink: teal }), M.mark(title, { s: 7.75, y: 0.778, side: 'right', ink: teal }), ...shamrock(M, { s: 12.051, y: 0.915, length: 0.947, height: 0.915, side: 'port' }), ...shamrock(M, { s: 6.43, y: 0.915, length: 0.947, height: 0.915, side: 'right' }),
    ...bands, M.mark(sill, { s: 4.46, y: -0.56, ink: tray }), M.mark(sill, { s: 28.965 + aft, y: -0.65, ink: trayAft }), line(M, [[4.52, 206], [5.92, 204.8]], 0.022, seam), line(M, [[28.86 + aft, 211.9], [29.5 + aft, 205.6], [30.26 + aft, 198.6]], 0.026, (s, v) => (under(s, v) === white ? seam : black), strip),
    ...shamrock(M, { s: 5, y: M.y(5.08, door.sticker) - 0.08, length: 0.165, height: 0.155, side: 'port' }), at(5.09, 0.1, door.placard, 0.036, red), at(5.05, 0.032, 153.5, 0.18, door.handle), at(29.5 + aft, 0.1, 169, 0.05, [214, 96, 100]), at(29.53 + aft, 0.03, 150, 0.17, black),
    ...exits.flatMap(s => [at(s, 0.1, 164.2, 0.07, red), at(s, 0.1, 137.6, 0.042, red)]), ...(towing ? [[4.58, 98.4], [5.55, 98.4], [28.97 + aft, 83], [29.91 + aft, 74.5]].flatMap(([s, r]) => [at(s, 0.2, r, 0.022, red), at(s, 0.022, r - 5.2, 0.25, red)]) : []),
    at(1.75, 0.17, 107.7, 0.17, grey), M.mark(plate, { s: 1.535, y: M.y(1.75, 107) - 0.22, ink: door.plate || [198, 176, 182] }), ringed(7.777, 121.7, 0.2, 0.014, [128, 108, 116]), disc(drain, 126.5, 0.1, [66, 64, 70]), disc(6.655, 78, 0.18, grey, 'port'),
    line(M, [[7.35, 109], [9.07, 109]], 0.024, seam, 'right'), line(M, [[21.69 + aft, 108], [23.5 + aft, 108]], 0.024, seam, 'right'),
    // the striped strip by the aft cargo door
    plates(M, aft), ...(stripes ? [M.patch({ s: 21.47 + aft, w: 0.11, y: M.y(21.5 + aft, 74), h: 0.42, side: 'right', ink: (u, v) => (Math.floor(u + v * 5.2) % 2 ? [40, 38, 34] : [232, 190, 40]) })] : [])
  ];
}
/** a whole body: the marks as above over the paint, `panes` and `exits` the cabin's */
export function aerLingusBody(kit, o, { w = 2048, h = 512, glass = true, lib = false } = {}) {
  const M = marks(kit); return drawBody(kit, w, h, cabin(kit, cabinAt(o), layers([...common(M, o), ground(o)]), { glass }), { ...M, lib });
}

// The fin: the shamrock in the photographs' own metres, mirrored on the right face; the band by the kit's stations, 9 cm forward of the real fin's, so that it runs on from the body's crown
const FOOT = [5.8, 29.74, 35.37], TOP = [11.93, 35, 36.86];
/** the paint beside the fin's foot by station and height, as the crown's runs on into it (the library's fillets, which its pictures hold in the side view) */
export const footAt = (band, s, y) => { const { fin: [a, b], end } = SIDE[band]; return y > end || s > b(y) ? teal : s > a(y) ? green : white; };
export const aerLingusFin = ({ band = 'neo', aft = 0 } = {}) => { const { fin: [a, b], end } = SIDE[band]; return (img, kit) => inkFin(img, kit, [FOOT[0], FOOT[1] + aft, FOOT[2] + aft], [TOP[0], TOP[1] + aft, TOP[2] + aft], (z, y) => {
  const s = z - aft, hit = shamrockAt(s - 32.094, y - 6.284); if (hit) return hit;
  return y > end || s - 0.09 > b(y) ? teal : s - 0.09 > a(y) ? green : white;
}); };
export { rows };
