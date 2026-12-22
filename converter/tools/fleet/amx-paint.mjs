import { barrel } from './trace/cabin-paint.mjs';
import { typeOf } from './trace/kitgeo.mjs';

// Aeroméxico's 737-800 in the paint its photographs of 2012 to 2024 show, measured on XA-AMC's side view (LS-347's
// review, LS-373; looked at, not copied from): stations from doors 1 and 4, heights from the window row, the photo's parallax between the side and
// the crown taken out (it looks 14 degrees aft). The MAX donor's serial falls behind the aft door on the shorter
// aircraft: the registration follows the 737-800's own panel below the last panes.
const NAVY = [0, 50, 99], AZURE = [0, 126, 214], RED = [191, 19, 53], GREEN = [4, 110, 82];   // (the fin's own navy, so that the body meets it)

/** a smooth curve through [station, value, …] points (each tangent from the points on either side), its ends held */
const along = (pts, k = 1) => s => {
  const n = pts.length - 1;
  if (s <= pts[0][0]) return pts[0][k];
  if (s >= pts[n][0]) return pts[n][k];
  let i = 0; while (s > pts[i + 1][0]) i++;
  const slope = j => { const a = pts[Math.max(0, j - 1)], b = pts[Math.min(n, j + 1)]; return (b[k] - a[k]) / (b[0] - a[0]); };
  const [a, b] = [pts[i], pts[i + 1]], h = b[0] - a[0], t = (s - a[0]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * a[k] + (t3 - 2 * t2 + t) * h * slope(i) + (3 * t2 - 2 * t3) * b[k] + (t3 - t2) * h * slope(i + 1);
};
// the sweep's two edges, [station, height over the centreline]: white below the first, azure to the second, navy above
const SKY = along([[26.8, 2.05], [27.61, 1.66], [28.45, 1.38], [29.3, 1.04], [30.18, 0.65], [31.06, 0.25], [31.98, -0.14], [32.94, -0.46], [33.9, -0.54], [34.87, -0.52], [35.83, -0.29], [36.82, 0.25], [37.5, 0.8], [38.3, 1.6]]);
const DEEP = along([[27.2, 2.05], [27.7, 1.81], [28.51, 1.59], [29.35, 1.33], [30.22, 1.01], [31.08, 0.63], [31.98, 0.2], [32.94, -0.2], [33.9, -0.45], [34.87, -0.42], [35.83, -0.21], [36.82, 0.31], [37.5, 0.86], [38.3, 1.66]]);
// the red line, [station, height, width]: from behind door 1 under the windows, over the wing, and out before the winglet
const LINE = [[6.5, -0.26, 0], [7.29, -0.37, 0.05], [8.2, -0.44, 0.09], [9.12, -0.46, 0.137], [10.03, -0.44, 0.16], [10.95, -0.38, 0.17], [11.86, -0.26, 0.16], [12.77, -0.07, 0.155], [13.69, 0.15, 0.14], [14.6, 0.37, 0.137], [15.52, 0.59, 0.137], [16.43, 0.76, 0.137], [17.35, 0.9, 0.13], [18.26, 1.005, 0.13], [19.17, 1.07, 0.13], [20.09, 1.105, 0.13], [21, 1.095, 0.125], [21.92, 1.045, 0.105], [22.83, 0.95, 0.06], [23.1, 0.92, 0]];
const lineY = along(LINE), lineW = along(LINE, 2);

// the title's letters as the photo has them, in its pixels: x along (560 a metre), y up from the baseline (478 a metre)
const GLYPHS = {
  A: [[[0, 0], [68, 0], [113, 111], [258, 111], [300, 0], [403, 0], [263, 335], [158, 335]], [[135, 151], [240, 151], [191, 273]]],
  E: [[[0, 0], [245, 0], [250, 43], [92, 43], [95, 151], [212, 151], [212, 183], [95, 183], [100, 265], [235, 265], [250, 296], [10, 296]]],
  R: [[[0, 0], [87, 0], [87, 128], [133, 128], [220, 0], [318, 0], [215, 151], [250, 172], [271, 202], [278, 236], [268, 267], [235, 291], [180, 301], [5, 301]],
    [[92, 263], [150, 263], [178, 253], [193, 235], [195, 215], [189, 192], [174, 174], [150, 166], [88, 166]]],
  M: [[[0, 0], [77, 0], [103, 245], [200, 1], [260, 1], [357, 245], [382, 0], [487, 0], [443, 348], [335, 348], [242, 151], [152, 348], [40, 348]]],
  X: [[[0, 303], [107, 303], [167, 218], [243, 303], [301, 303], [200, 171], [308, 0], [212, 0], [137, 106], [63, 0], [0, 0], [108, 154]]],
  I: [[[0, 0], [93, 0], [93, 303], [0, 303]]]
};
const WORD = [['A', 0], ['E', 438], ['R', 748], ['O', 1071], ['M', 1523], ['E', 2078], ['X', 2363], ['I', 2725], ['C', 2881], ['O', 3215]], WORD_END = 3616;
const inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
const inOval = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
function title(x, y) {
  if (x < 0 || x > WORD_END || y < -10 || y > 350) return false;
  let i = WORD.length - 1; while (i > 0 && x < WORD[i][1]) i--;
  const [ch, x0] = WORD[i]; x -= x0;
  if (ch === 'O') return inOval(x, y, 201, 153.5, 201, 161.5) && !inOval(x, y, 202, 159.5, 100, 122.5);
  if (ch === 'C') return inOval(x, y, 222, 155, 222, 161) && !inOval(x, y, 247, 159, 140, 120) && x < 325 - 18 * y / 316;
  return GLYPHS[ch].filter(P => inPoly(P, x, y)).length % 2 === 1;
}

// the registration's plain strokes
function letter(ch, x, y) {
  if (y < 0 || y >= 1 || x < 0 || x >= 1) return false;
  if (ch === 'X') return Math.abs(Math.abs(x - 0.5) - Math.abs(y - 0.5) * 0.86) < 0.105;
  if (ch === 'A') return Math.abs(Math.abs(x - 0.5) - (0.43 - 0.38 * y)) < 0.084 || (Math.abs(y - 0.37) < 0.075 && Math.abs(x - 0.5) < 0.31);
  if (ch === '-') return x > 0.1 && x < 0.9 && Math.abs(y - 0.47) < 0.07;
  if (ch === 'M') return x < 0.15 || x > 0.85 || (y > 0.30 && Math.abs(Math.abs(x - 0.5) - 0.58 * (y - 0.31)) < 0.09);
  const d = Math.hypot(x - 0.5, y - 0.5);
  return d <= 0.5 && d > 0.355 && (x < 0.5 || Math.abs(y - 0.5) > 0.15);
}

// The livery in metres: s from the nose, y over the centreline. The title starts at the nose's end on the port side and
// at the tail's on the starboard one, over the same stations; the flag is aft of it on both, its green forward.
const TITLE = { s0: 6.48, s1: 12.94, y0: 0.735 }, FLAG = { s0: 13.37, s1: 14.08, y0: 0.76, y1: 1.13 };

export function amxPaint(source, out) {
  const { each, T, px, put, pale, cabin } = barrel(source, out, 'b737-800');
  const cover = d => Math.max(0, Math.min(1, 0.5 + d / px));   // (an edge's own texel, by its distance inside)
  each((s, y, right, v, q) => {
    put(q, pale);
    if (s > 26) {
      put(q, AZURE, cover((y - SKY(s)) * 0.9));
      put(q, NAVY, cover((y - DEEP(s)) * 0.9));
    }
    if (s > 6.4 && s < 23.2) put(q, RED, cover(lineW(s) / 2 - Math.abs(y - lineY(s))) * Math.min(1, lineW(s) / px));
    if (s > TITLE.s0 - 0.1 && s < TITLE.s1 + 0.1 && y > 0.65 && y < 1.55) {
      // (a row's height at this one: the section is round, 2 m, along the title)
      const dy = Math.sqrt(Math.max(0, 4 - y * y)) * Math.PI / 256; let hits = 0;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const ss = s + (i - 1.5) / 4 * px;
        if (title((right ? TITLE.s1 - ss : ss - TITLE.s0) * 560, (y + (j - 1.5) / 4 * dy - TITLE.y0) * 478)) hits++;
      }
      put(q, NAVY, hits / 16);
    }
    if (s >= FLAG.s0 && s < FLAG.s1 && y >= FLAG.y0 && y < FLAG.y1) { const f = (s - FLAG.s0) / (FLAG.s1 - FLAG.s0); put(q, f < 1 / 3 ? GREEN : f < 2 / 3 ? pale : RED); }
  });
  const bare = cabin();
  each((s, y, right, v, q) => {
    const u = s * 2048 / T.L;
    if (u < 1454 || u >= 1574 || v < 91 || v >= 107) return;
    const x = (right ? 1574 - u : u - 1454) / 20, ch = 'XA-AMC'[Math.floor(x)]; let hits = 0;
    for (const dx of [-0.25, 0.25]) for (const dy of [-0.25, 0.25]) if (letter(ch, ((x % 1) * 20 + dx) / 17, (v + dy - 91) / 16)) hits++;
    put(q, NAVY, hits / 4);
  }, 27, 31);
  return bare;
}

/** the fin: the donor's own letters ("DJK", the last of XA-DJK, which the canvas's mirror showed reversed on the right
 * side), the light mark by its leading edge and the light line along its root, in the navy round them; and navy past
 * its two edges, where the donor's canvas is streaks of other colours that the models' edges took. The canvas is the
 * kit's fin box, 80 px a metre at L: 1071 × 690. */
export function amxFin(fin) {
  if (fin.w !== 1071 || fin.h !== 690) throw new Error(`Aeroméxico's fin is ${fin.w} × ${fin.h}, not 1071 × 690`);
  const navy = (x, y) => fin.data.set(NAVY, 4 * (y * fin.w + x));
  for (const [x0, y0, x1, y1] of [[895, 50, 980, 100], [598, 420, 650, 445], [0, 595, 660, 600]])
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) navy(x, y);
  const F = typeOf('b737-800').fin, tanS = Math.tan(F.sweepLE * Math.PI / 180), z0 = F.dorsal.z0 - 0.3, yTop = F.yBase + F.height + 0.3;
  for (let y = 46; y < fin.h; y++) {   // (below the red at its tip)
    const h = Math.max(0, yTop - (y + 0.5) / 80 - F.yBase), le = F.rootZ + h * tanS, te = le + F.rootChord + (F.tipChord - F.rootChord) * h / F.height;
    for (let x = 0; x < fin.w; x++) { const z = z0 + (x + 0.5) / 80; if (z < le + 0.05 || z > te - 0.05) navy(x, y); }
  }
  return fin;
}
