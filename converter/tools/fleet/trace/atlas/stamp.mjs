// LS-485: a small mark drawn into a model's picture (a title on a cowl), its edges smoothed in linear light, 16 samples a texel.
import { lin, enc } from '../fin-ink.mjs';
const SS = 4;
/**
 * @param {{ w: number, h: number, data: Uint8Array }} atlas the picture, changed in place @param {number} size the side the places below are given for
 * @param {number[]} box where to look, [x0, y0, x1, y1] @param {(x: number, y: number) => number[] | null | false | undefined} inkAt the colour at a place, or none
 */
export function stamp(atlas, size, [x0, y0, x1, y1], inkAt) {
  const k = atlas.w / size;
  for (let y = Math.max(0, Math.floor(y0 * k)); y < Math.min(atlas.h, y1 * k); y++) for (let x = Math.max(0, Math.floor(x0 * k)); x < Math.min(atlas.w, x1 * k); x++) {
    const q = 4 * (y * atlas.w + x), own = [0, 1, 2].map(c => lin(atlas.data[q + c])), t = [0, 0, 0]; let hit = 0;
    for (let i = 0; i < SS; i++) for (let j = 0; j < SS; j++) { const c = inkAt((x + (i + 0.5) / SS) / k, (y + (j + 0.5) / SS) / k); if (c) hit++; for (let n = 0; n < 3; n++) t[n] += c ? lin(c[n]) : own[n]; }
    if (hit) t.forEach((p, n) => { atlas.data[q + n] = Math.round(enc(p / SS / SS)); });
  }
}
/**
 * lettering on one engine's outboard face (LS-415). `charts`: how the face lies in the picture, a piece each: [texels a metre aft, the column of station 0, texels a metre up, the row of height 0,
 * the piece's first column, its last, and rows down for each metre aft]; `near`: the station of the words' end by the lip, `long` their length, `y` the height they are measured from (all
 * metres); on a right engine they begin aft and end there @param {{ w: number, h: number, data: Uint8Array }} atlas @param {number} size @param {{ charts: number[][], near: number, y: number, long: number, right?: boolean }} place
 * @param {[number, number]} tall how far below and above `y` to look @param {(x: number, h: number) => number[] | null | false | undefined} inkAt by the metres along the words, as one reads them, and over `y`
 */
export function onFace(atlas, size, { charts, near, y, long, right = false }, tall, inkAt) {
  for (const [a, b, c, d, first, last, fall = 0] of charts) {
    const cols = [near, near + long].map(z => a * z + b).sort((p, q) => p - q), rows = tall.map(h => c * (y + h) + d + fall * (near + long / 2)).sort((p, q) => p - q);
    stamp(atlas, size, [Math.max(first, cols[0] - 2), rows[0] - 2, Math.min(last, cols[1] + 2), rows[1] + 2], (u, v) => { const z = (u - b) / a; return inkAt(right ? near + long - z : z - near, (v - d - fall * z) / c - y); });
  }
}
