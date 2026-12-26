// A fuselage drawn instead of photographed (LS-418: Air India's and SAS's A350s, whose canvases carried the photographs'
// wings, shade and smears), in the canvas's own places: columns of 2048 from the nose, rows from the belly's centre line
// (0) to the crown (256), on either side alike. What is measured on a photograph's canvas is drawn where it was read.
export { shape, lineAt } from './fin-ink.mjs';

const COL = 1 / 2048;
/** the points of a curve through the given ones, ends included (Catmull and Rom's), `n` to each stretch */
export function curve(P, n = 6) {
  const out = [];
  for (let i = 0; i + 1 < P.length; i++) {
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < n; k++) { const t = k / n; out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); }
  }
  return [...out, P[P.length - 1]];
}
/** every texel of both flanks: `colour(u, v, right)` gives the paint, [r, g, b]; where paints meet, the mean of sixteen points */
export function inkBody(out, colour, SS = 4) {
  const { w, h, data } = out, half = h / 2, cu = 2048 / w, rv = 512 / h, same = (a, b) => a === b || (a[0] === b[0] && a[1] === b[1] && a[2] === b[2]);
  for (const right of [false, true]) {
    const flat = new Array(w * half);
    for (let j = 0; j < half; j++) for (let i = 0; i < w; i++) flat[j * w + i] = colour((i + 0.5) * cu, (j + 0.5) * rv, right);
    for (let j = 0; j < half; j++) for (let i = 0; i < w; i++) {
      let c = flat[j * w + i], edge = false;
      for (let n = Math.max(0, j - 1); n <= Math.min(half - 1, j + 1); n++) for (let m = Math.max(0, i - 1); m <= Math.min(w - 1, i + 1); m++) edge ||= !same(flat[n * w + m], c);
      if (edge) {
        const sum = [0, 0, 0];
        for (let n = 0; n < SS; n++) for (let m = 0; m < SS; m++) colour((i + (m + 0.5) / SS) * cu, (j + (n + 0.5) / SS) * rv, right).forEach((x, k) => { sum[k] += x; });
        c = sum.map(x => Math.round(x / SS / SS));
      }
      data.set([...c, 255], 4 * ((right ? h - 1 - j : j) * w + i));
    }
  }
}

/** lines of paint over it: `strokes` are polylines of [u, v], `width` in metres on a body `L` metres long and `R` in radius */
export function strokes(out, list, { width, ink, L, R, right, alpha = 1 }) {
  const { w, h, data } = out, mu = L * COL, mv = Math.PI * R / 256, px = L / w, half = h / 2;
  for (const line of list) {
    const P = line.map(([u, v]) => [u * mu, v * mv]), xs = P.map(p => p[0]), ys = P.map(p => p[1]), m = width / 2 + 2 * px;
    for (let i = Math.max(0, Math.floor((Math.min(...xs) - m) / px)); i <= Math.min(w - 1, Math.ceil((Math.max(...xs) + m) / px)); i++) for (let j = Math.max(0, Math.floor((Math.min(...ys) - m) / mv * h / 512)); j <= Math.min(half - 1, Math.ceil((Math.max(...ys) + m) / mv * h / 512)); j++) {
      const x = (i + 0.5) * px, y = (j + 0.5) * 512 / h * mv; let d = 1e9;
      for (let k = 1; k < P.length; k++) {
        const [a, b] = P[k - 1], dx = P[k][0] - a, dy = P[k][1] - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1)));
        d = Math.min(d, Math.hypot(x - a - t * dx, y - b - t * dy));
      }
      const a = alpha * Math.max(0, Math.min(1, 0.5 + (width / 2 - d) / px)); if (a <= 0) continue;
      const q = 4 * ((right ? h - 1 - j : j) * w + i); for (let c = 0; c < 3; c++) data[q + c] = Math.round(data[q + c] * (1 - a) + a * ink[c]);
    }
  }
}
