// LS-486: the 737-800's doors, over-wing exits and cabin windows, for the airlines drawn whole from photographs of the type: Solaseed Air's and Skymark's
// 737-800s have them alike. Each station is the mean of four photographs laid flat on the kit's body (JA811X's and JA73NA's left sides, JA807X's and
// JA73NY's right), which agree within 4 cm. Stations are the aircraft's own from its nose: its doors stand 0.33 m ahead of the kit's nominal ones, its
// windscreen and fin's tip where the kit has them. Heights are metres above the body's middle. And the 737-700's: the same aircraft 5.84 m shorter, with one
// exit a side, its windows the mean of JA11AN's two sides (New Chitose, 9 Jun 2026, S5A-0043; Haneda, 17 Sep 2024, BWard 1997).
import { pen, rows } from './sibling-ink.mjs';
import { onLibrary } from './library-places.mjs';

const line = [150, 154, 160], black = [52, 54, 58], recess = [128, 131, 138];
const FOOT = -0.184, TALL = 1.079, R = 0.17;
/** the over-wing exits: [station of the outline's edge, width] */
export const EXITS = [[16.475, 0.65], [17.43, 0.66]], EXIT_700 = [[14.405, 0.65]];
/** the four doors, the aft ones `ahead` of the 737-800's, and the exits; `band`: the width of their outlines. On the library's own 737-800 and 737-700 (`lib`) the skin round the aft doors
 * lies steeper in its picture than the kit's: an outline as tall as the aircraft's came out a tenth to a sixth too low there, so it's drawn that much taller about its middle */
const AFT_LIB = { port: [1.127, 0.02], right: [1.165, 0.03] };   // (as much taller; and as much lower on the 737-700)
const openings = (ahead, exits, band, lib) => [{ s: 4.723, w: 0.815, y: -0.412, tall: 2, pane: 0.55, paneY: 0.826, side: 'port', sill: 0 }, { s: 31.571 - ahead, w: 0.718, y: -0.412, tall: 1.92, pane: 0.54, paneY: 0.592, side: 'port', sill: 0.07 },
  { s: 4.469, w: 0.7, y: -0.446, tall: 1.734, pane: 0.54, paneY: 0.639, side: 'right', sill: 0.07 }, { s: 31.573 - ahead, w: 0.72, y: -0.446, tall: 1.686, pane: 0.54, paneY: 0.592, side: 'right', sill: 0.07 }]
  .map(d => { if (!lib || d.s < 20) return d; const [k, down] = AFT_LIB[d.side]; return { ...d, y: d.y - d.tall * (k - 1) / 2 - (ahead ? down : 0), tall: d.tall * k }; })
  .map(d => ({ paneW: 0.17, paneH: 0.17, sillInk: black, line: band || 0.04, r: 0.15, handle: false, ...d })).concat(exits.map(([s, w]) => ({ s, w, y: FOOT, tall: TALL, pane: null, handle: false, line: band || 0.035, r: R })));
/** cabin()'s argument. `front`: a window ahead of the row on the left side (Skymark's); `rim`: the panes' frames, seen on dark paint */
export const cabin738 = ({ front = false, rim, lib = false } = {}) => {
  const pane = { y: 0.473, w: 0.27, h: 0.357, ...(rim ? { rim } : {}) };
  return {
    doors: openings(0, EXITS, undefined, lib),
    panes: [{ ...pane, at: rows([6.73, 9.265, 6], 9.79, 10.355, 10.9, 11.48, 12.08, 12.575, 13.12, 14.235, 15.3, 15.8, 16.28, 16.805, 17.755, 18.36, 18.95, 19.485, 20.03, 20.54, 21.05, 21.56, 22.08, 22.63, 23.2, 23.725, 24.29, 24.87, 25.4, [25.91, 29.96, 9]) },
      { ...pane, at: [13.69], side: 'right' }, ...(front ? [{ ...pane, at: [6.215], side: 'port' }] : [])], dark: line, pale: [240, 241, 243]
  };
};
/** the frames round the panes of the library's own 737-800, which are plain glass without one and stand up to half a metre from the aircraft's: cabin()'s `rims`, in the real stations its drawing
 * is laid along (LS-415) */
const OWN = [[rows([7.039, 13.134, 13], 14.154, 15.174, 15.68, 16.193, 16.85, 17.589, [18.218, 29.401, 23])], [[6.531], 'port'], [[13.64], 'right']];
export const rims738 = (kit, rim, rimOn) => OWN.flatMap(([at, side]) => at.map(z => { const [a, b] = [z - 0.1275, z + 0.1275].map(onLibrary(kit).s); return { y: 0.473, w: b - a, h: 0.35, rim, rimOn, at: [(a + b) / 2], ...(side && { side }) }; }));
/** and the 737-700's, 34 windows on the left and 37 on the right: two more ahead of the row and one behind it, which the library's has no panes for (`painted`, as large, as high
 * and as dark as its own when the drawing is for it, `lib`: its panes' row lies 0.05 m higher in the drawing at the tail than at the front) */
export const cabin737 = ({ band, lib = false } = {}) => {
  const pane = { y: 0.473, w: 0.27, h: 0.357 }, more = (at, y, h, w) => ({ ...pane, ...(lib && { y, w, h, r: 0.1, ink: [18, 26, 38] }), at, side: 'right', painted: true });
  return {
    doors: openings(5.842, EXIT_700, band, lib),
    panes: [{ ...pane, at: rows([6.71, 8.715, 5], [9.23, 10.74, 4], 11.26, 12.27, 12.76, 13.23, 13.72, 14.2, 14.73, 15.33, 15.92, 16.46, 16.99, 17.53, [18.01, 24.09, 13]) }, more([5.72, 6.21], 0.466, 0.378, 0.232), more([24.6], 0.518, 0.365, 0.247)],
    dark: [152, 155, 161], pale: [240, 241, 243]
  };
};
/** the paint round them: the plate under the left front door's sill, turned up at both ends, and the doors' `handles` in their recesses (the library's doors
 * have theirs in the geometry: none is painted for the detailed model). `M`: marks(kit); `ahead`: the aft doors', as the 737-700's 5.842 m */
export const fittings738 = (M, { handles = true, ahead = 0 } = {}) => [
  M.mark({ length: 0.98, height: 0.2, test: pen([[[0.03, 0.17], [0.05, 0.08], [0.12, 0.035], [0.86, 0.035], [0.93, 0.08], [0.95, 0.17]]], 0.06) }, { s: 4.64, y: -0.52, side: 'port', ink: black }),
  ...(handles ? [[4.95, 155, 'port'], [31.84 - ahead, 138, 'port'], [4.74, 150, 'right'], [31.82 - ahead, 137, 'right']] : []).map(([s, row, side]) => M.patch({ s, w: 0.4, y: M.y(s, row), h: 0.05, side, ink: recess }))
];
/** a band of plain paint round each exit's outline, `ink`, where a title runs under them */
export const exitBands738 = (M, ink, half = 0.085) => EXITS.map(([s, w]) => {
  const round = (x, y) => { const a = Math.abs(x - w / 2) - w / 2 + R, b = Math.abs(y - TALL / 2) - TALL / 2 + R; return Math.hypot(Math.max(0, a), Math.max(0, b)) + Math.min(0, Math.max(a, b)) - R; };
  return M.mark({ length: w + 0.2, height: TALL + 0.2, test: (x, y) => Math.abs(round(x - 0.1, y - 0.1)) < half }, { s: s - 0.1, y: FOOT - 0.1, ink });
});
