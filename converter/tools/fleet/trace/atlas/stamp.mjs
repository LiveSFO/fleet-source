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
