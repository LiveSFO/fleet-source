// A fin drawn instead of photographed (LS-418: SAS's, Air India's and British Airways' A350s), edge to edge on the kit's.
// A photograph's fin never fills the kit's exactly: the real A350's is half a metre narrower and its tip 20 cm lower, so the
// traced canvas ended in a blur along the trailing edge and cut a word at the leading one. Here a design is measured on the
// photographs with the real fin's own outline, and every spot of the kit's fin asks for the paint at the same share of the
// chord and of the height between the crown and the top: the reading reverse.mjs and fin-check.mjs lay a fin by.
import { kitFin } from './kitgeo.mjs';

const P = 80;   // the L canvas's pixels a metre (project.mjs)

/** paints the kit's fin canvas: `colour(u, v, share)` gives the paint, [r, g, b], at a place of the measured fin (`share` of its
 *  chord, 0 the leading edge). `foot` and `top` say where that fin lies in its own units: [v, the leading edge's u, the trailing
 *  edge's u] at the crown by the middle of the root, and at the top. Where paints meet, the mean of nine points */
export function inkFin(image, kit, foot, top, colour) {
  const K = kitFin(kit), { w, h } = image, SS = 3;
  const paint = (x, y) => {
    const Y = K.box.y1 - y / P, [l, t] = K.edges(Y), rise = (Y - K.foot) / (K.top - K.foot), share = (K.box.z0 + x / P - l) / (t - l), at = i => foot[i] + rise * (top[i] - foot[i]);
    return colour(at(1) + share * (at(2) - at(1)), at(0), share);
  };
  const flat = Array.from({ length: w * h }, (_, k) => paint(k % w + 0.5, Math.floor(k / w) + 0.5));
  const same = (a, b) => a === b || (a[0] === b[0] && a[1] === b[1] && a[2] === b[2]);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    let c = flat[j * w + i], edge = false;
    for (let m = Math.max(0, i - 1); m <= Math.min(w - 1, i + 1); m++) for (let n = Math.max(0, j - 1); n <= Math.min(h - 1, j + 1); n++) edge ||= !same(flat[n * w + m], c);
    if (edge) {
      const sum = [0, 0, 0];
      for (let m = 0; m < SS; m++) for (let n = 0; n < SS; n++) paint(i + (m + 0.5) / SS, j + (n + 0.5) / SS).forEach((v, k) => { sum[k] += v; });
      c = sum.map(v => Math.round(v / SS / SS));
    }
    image.data.set([...c, 255], 4 * (j * w + i));
  }
  return image;
}

/** is a point inside an outline ([[x, y], …], either way round) */
export function inside(outline, x, y) {
  let c = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) { const [a, b] = outline[i], [d, e] = outline[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; }
  return c;
}
/** outlines that skip the points outside their own box */
export const shape = outline => { const xs = outline.map(p => p[0]), ys = outline.map(p => p[1]), B = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; return (x, y) => x >= B[0] && x <= B[1] && y >= B[2] && y <= B[3] && inside(outline, x, y); };
/** the height of a line of points at x, run on straight past its ends (points in order of x) */
export function lineAt(line, x) {
  let i = 1; while (i < line.length - 1 && x > line[i][0]) i++;
  const [a, b] = [line[i - 1], line[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
}
export const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
export const enc = x => 255 * Math.max(0, Math.min(1, x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055));
