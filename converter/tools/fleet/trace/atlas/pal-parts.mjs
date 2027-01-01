// LS-464: what Philippine Airlines' three narrow-bodies need in the library's pictures beyond the kit's paint: the A321s' sharklets, on one picture of the library's (its image 6 on JetBlue's), the two
// blades sharing their texels, which suits an art that mirrors. Outside the fin's sun, drawn smaller, behind a light grey front edge and over a level line; inside white behind the same front edge.
import { stamp } from './stamp.mjs';
import { onFin } from '../ink/jet2.mjs';
import { sharkletAt, white, bare, red, orange, navy } from '../ink/philippine-airlines.mjs';

// each face by [texels a metre aft, the same up, the column], [the same for the rows], and its box at 1024 texels
const FACES = [{ x: [66.69, 20.39, -1587.5], y: [0.04, -72.03, 884.5], box: [180, 384, 380, 580] }, { x: [-64.5, -23.33, 2587.3], y: [-0.16, -73.485, 909.4], box: [660, 394, 862, 590], inside: true }];
// the blade's front edge and its rear one by height, and the level line, 2.36 m under the tip, where the chord is three times the tip's as on RP-C9935
const FRONT = [[4.44, 25.2], [4.55, 25.35], [4.94, 25.67], [5.67, 26.13], [6.38, 26.57], [6.67, 26.76], [6.83, 27]], REAR = [[4.44, 26.45], [4.64, 26.62], [4.93, 26.71], [5.67, 26.92], [6.38, 27.12], [6.83, 27.27]], LEVEL = 4.47, TIP = 6.83;
const WING = [160, 161, 163], along = (P, y) => { let i = 1; while (i < P.length - 1 && P[i][0] < y) i++; const [a, b] = P[i - 1], [c, d] = P[i]; return b + (d - b) * (y - a) / (c - a); };
export function sharklets(atlas) {
  if (atlas.w !== 1024 || atlas.h !== 1024) throw new Error(`the A321s' sharklets' picture is ${atlas.w} × ${atlas.h}, not 1024 × 1024`);
  for (const { x: [a, b, c], y: [d, e, f], box, inside } of FACES) {
    const n = a * e - b * d;
    stamp(atlas, 1024, box, (u, v) => {
      const p = u - c, r = v - f, z = (p * e - b * r) / n, y = (a * r - p * d) / n, from = along(FRONT, y), share = (z - from) / (along(REAR, y) - from), up = (y - LEVEL) / (TIP - LEVEL);
      return up < 0 ? WING : inside ? (share < 0.27 ? bare : white) : sharkletAt(share, up);
    });
  }
  stamp(atlas, 1024, [995, 765, 1024, 815], () => WING);   // (the curve's front, on the wing's own picture)
}

/**
 * The escape paths over the A321s' wing roots taken off (image 1): white, framed in red, with arrows, they lead from exits over the wing, and an A321 with four doors a side has none; RP-C9929's wing is one
 * grey up to the body. The wing beside them is laid over them, turned about their edge, sheared so that the dark line by the spoilers runs on; under it the nearest strip of the spoilers' own paint
 */
export function wingRoot({ w, h, data }) {
  const own = data.slice(), left = Math.round(0.9165 * w), step = Math.round(0.6955 * h), strip = Math.round(0.024 * w), SHEAR = 0.58 * h / w;
  for (let x = left; x < w; x++) for (let y = Math.round((x - left < 0.015 * w ? 0.468 : 0.462) * h); y < 0.7505 * h; y++) {
    const d = x - left + 1, turn = d % (2 * strip), over = y < step, sx = left - (over ? d : Math.min(turn, 2 * strip - turn) + 1), sy = over ? Math.min(y + SHEAR * d, step - 0.004 * h) : y, r = Math.floor(sy);
    const q = 4 * (y * w + x), k = 4 * (r * w + sx); for (let c = 0; c < 3; c++) data[q + c] = Math.round(own[k + c] + (own[k + 4 * w + c] - own[k + c]) * (sy - r));
  }
}

/**
 * The fin's foot on the library's hulls (image 3 of all three, laid alike). Its fillet, a long tongue ahead of the kit's own, came out white with ragged strips where the real one is navy to its tip; and
 * under and in the red lay white patches and the other airline's blue, which showed as specks along the crown: each takes the paint above it
 */
export function finFoot(atlas) {
  const { w, h, data } = atlas, k = w / 2048, blue = onFin(navy); if (w !== h) throw new Error(`the hull's picture is ${w} × ${h}, not square: place the fin's foot again`);
  for (const [from, to] of [[780, 943], [1106, 1262]]) for (let y = Math.round(1950 * k); y < 2040 * k; y++) for (let x = Math.round(from * k); x < to * k; x++) {
    const q = 4 * (y * w + x); if (data[q] > data[q + 2] + 20) continue;   // (the sun's lowest ray ends there)
    data.set(blue, q);
  }
  // (its own: the red, the orange, the navy and what lies between two of them that meet)
  const own = [[red, orange], [orange, navy]].map(pair => pair.map(onFin)), foreign = q => own.every(([a, b]) => {
    const d = a.map((v, i) => b[i] - v), p = a.map((v, i) => data[q + i] - v), t = Math.max(0, Math.min(1, p.reduce((n, v, i) => n + v * d[i], 0) / d.reduce((n, v) => n + v * v, 0))); return Math.hypot(...p.map((v, i) => v - t * d[i])) > 30;
  });
  for (const [from, to] of [[346, 780], [1262, 1704]]) for (let y = Math.round(1970 * k); y < 2040 * k; y++) for (let x = Math.round(from * k); x < to * k; x++) { const q = 4 * (y * w + x); if (foreign(q)) data.copyWithin(q, q - 4 * w, q - 4 * w + 3); }
}
/** the neo's engine core (image 4): pale marbled metal with a purple seam on the library's, the warm brown grey of hot metal on RP-C9935's */
export function core({ w, h, data }) {
  if (w !== 512 || h !== 512) throw new Error(`the neo's engine picture is ${w} × ${h}, not 512 × 512`);
  for (let y = 231; y < 320; y++) for (let x = 158; x < 278; x++) {
    const q = 4 * (y * w + x), light = 0.3 * data[q] + 0.59 * data[q + 1] + 0.11 * data[q + 2]; if (light < 90 && x < 229) continue;
    const f = Math.max(0.86, Math.min(1.08, light / 196)); [126, 115, 104].forEach((v, c) => { data[q + c] = Math.round(v * f); });
  }
}
/** the neo's cowls (image 5) to their very ends: the redraw paints them as far as the kit's engine, 30 cm short, and what followed had taken the colour of their inside: a blue-grey ring with a ragged
 * edge, plain at night. White right up to the nozzle on RP-C9935 */
export function cowlEnds({ w, h, data }) {
  if (w !== 1024 || h !== 1024) throw new Error(`the neo's cowls' picture is ${w} × ${h}, not 1024 × 1024`);
  const own = 4 * (100 * w + 800); for (const [x0, y0, x1, y1] of [[904, 4, 992, 206], [642, 234, 728, 440]]) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) data.copyWithin(4 * (y * w + x), own, own + 3);
}
