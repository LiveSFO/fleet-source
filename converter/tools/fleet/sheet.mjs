// LS-501: a livery's picture as a sheet to mend by hand. Places are texels of a picture 2048 a side whatever the picture's own size (the library's
// are 2048, 4096 and 8192); edges are smoothed in linear light; every texel that changes is noted under the finding it changed for (`why`), so that a
// test and the before-and-after comparison can say that nothing else did.
import { accessor } from './gltf.mjs';

const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const enc = x => 255 * Math.max(0, Math.min(1, x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055));
const LIN = Float64Array.from({ length: 256 }, (_, i) => lin(i));

/** paints mixed, each with its share, in linear light */
export const mixed = parts => [0, 1, 2].map(k => enc(parts.reduce((n, [c, a]) => n + a * lin(c[k]), 0)));
/** where a line lies along its way: straight, or from bend to bend */
const bend = at => (Array.isArray(at) ? l => { let i = 0; while (i < at.length - 2 && l > at[i + 1][0]) i++; const [a, b] = [at[i], at[i + 1]]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (l - a[0]) / (b[0] - a[0]))); } : () => at);

export class Sheet {
  /** @param {{ w: number, h: number, data: Uint8Array }} png changed in place */
  constructor(png) { this.png = png; this.w = png.w; this.h = png.h; this.d = png.data; this.ch = png.data.length / (png.w * png.h); this.k = png.w / 2048; this.why = new Uint8Array(png.w * png.h); this.now = 0; }
  /** what the next strokes mend: a finding's number, 100 to 255 */
  fix(n) { this.now = n; return this; }
  get changed() { let n = 0; for (const q of this.why) if (q) n++; return n; }
  /** the texels changed, by finding */
  get tally() { const t = {}; for (const q of this.why) if (q) t['F-' + q] = (t['F-' + q] || 0) + 1; return t; }

  at(i) { const o = i * this.ch; return [this.d[o], this.d[o + 1], this.d[o + 2]]; }
  set(i, r, g, b) {
    const o = i * this.ch, d = this.d, [R, G, B] = [Math.round(r), Math.round(g), Math.round(b)];
    if (d[o] === R && d[o + 1] === G && d[o + 2] === B) return;
    d[o] = R; d[o + 1] = G; d[o + 2] = B; this.why[i] = this.now;
  }
  /** the picture's own texels under a box, as [x0, y0, x1, y1) */
  box([u0, v0, u1, v1]) { const { k, w, h } = this; return [Math.max(0, Math.floor(u0 * k)), Math.max(0, Math.floor(v0 * k)), Math.min(w, Math.ceil(u1 * k)), Math.min(h, Math.ceil(v1 * k))]; }

  /** every colour moved as the cube's corners are: `to` has the new red, yellow, green, cyan, blue and magenta (black, white and the greys between stay); what lies between goes along */
  recolour(to) {
    const { d, ch } = this, [R, Y, G, C, B, M] = to, memo = new Map();
    const paths = [[0, 1, 2, R, Y], [1, 0, 2, G, Y], [1, 2, 0, G, C], [2, 1, 0, B, C], [2, 0, 1, B, M], [0, 2, 1, R, M]];   // (the six tetrahedra from black to white: the largest share first)
    for (let i = 0; i < this.w * this.h; i++) {
      const c = [d[i * ch], d[i * ch + 1], d[i * ch + 2]]; if (c[0] === c[1] && c[1] === c[2]) continue;
      const k = c[0] << 16 | c[1] << 8 | c[2]; let q = memo.get(k);
      if (!q) { const [a, b, e, one, two] = paths.find(([a, b, e]) => c[a] >= c[b] && c[b] >= c[e]); q = [0, 1, 2].map(n => ((c[a] - c[b]) * one[n] + (c[b] - c[e]) * two[n] + c[e] * 255) / 255); memo.set(k, q); }
      this.set(i, ...q);
    }
    return this;
  }

  /** ink laid where `inkAt` gives one, [r, g, b] or [r, g, b, how much], edges smoothed */
  lay(box, inkAt) {
    const { k, w } = this, n = k >= 4 ? 2 : k >= 2 ? 3 : 4, N = n * n, [x0, y0, x1, y1] = this.box(box);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      let hit = 0, r = 0, g = 0, b = 0;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const c = inkAt((x + (i + 0.5) / n) / k, (y + (j + 0.5) / n) / k); if (!c) continue; const a = c.length > 3 ? c[3] : 1; hit += a; r += a * lin(c[0]); g += a * lin(c[1]); b += a * lin(c[2]); }
      if (!hit) continue;
      const q = y * w + x, o = q * this.ch, m = N - hit;
      this.set(q, enc((r + m * LIN[this.d[o]]) / N), enc((g + m * LIN[this.d[o + 1]]) / N), enc((b + m * LIN[this.d[o + 2]]) / N));
    }
    return this;
  }

  /** closed outlines filled in one ink: `rings` in a frame of their own, `to` from that frame to texels (an upright one: u from x alone, v from y alone), `ink` a colour by v; only inside `clip`, if given */
  print(rings, to, ink, clip) {
    const { k, w } = this, n = k >= 4 ? 2 : k >= 2 ? 3 : 4, P = rings.map(r => r.map(([x, y]) => to(x, y).map(q => q * k))), all = P.flat(), q = clip ? this.box(clip) : [0, 0, w, this.h];
    const x0 = Math.max(q[0], Math.floor(Math.min(...all.map(p => p[0])))), x1 = Math.min(q[2], Math.ceil(Math.max(...all.map(p => p[0])))), y0 = Math.max(q[1], Math.floor(Math.min(...all.map(p => p[1])))), y1 = Math.min(q[3], Math.ceil(Math.max(...all.map(p => p[1]))));
    if (x1 <= x0) return this;
    for (let y = y0; y < y1; y++) {
      const hit = new Uint8Array(x1 - x0);
      for (let j = 0; j < n; j++) { const Y = y + (j + 0.5) / n, X = []; for (const p of P) for (let i = 0, q = p.length - 1; i < p.length; q = i++) if ((p[i][1] > Y) !== (p[q][1] > Y)) X.push(p[i][0] + (Y - p[i][1]) / (p[q][1] - p[i][1]) * (p[q][0] - p[i][0])); X.sort((a, b) => a - b);
        for (let c = 0; c + 1 < X.length; c += 2) for (let x = Math.max(x0, Math.floor(X[c])); x < Math.min(x1, Math.ceil(X[c + 1])); x++) for (let i = 0; i < n; i++) { const q = x + (i + 0.5) / n; if (q >= X[c] && q < X[c + 1]) hit[x - x0]++; } }
      const c = ink((y + 0.5) / k).map(lin);
      for (let x = x0; x < x1; x++) { const f = hit[x - x0] / (n * n); if (!f) continue; const q = y * w + x, own = this.at(q); this.set(q, ...own.map((v, i) => enc(LIN[Math.round(v)] * (1 - f) + c[i] * f))); }
    }
    return this;
  }

  /** which of the picture's own texels a shape holds, any part of them, and `grow` texels round it: { box, m } */
  mask(box, inside, grow = 0) {
    const { k } = this, pad = grow + 1, [x0, y0, x1, y1] = this.box([box[0] - pad, box[1] - pad, box[2] + pad, box[3] + pad]), W = x1 - x0, H = y1 - y0, m = new Uint8Array(W * H);
    const on = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let hit = false; for (let j = 0; j < 3 && !hit; j++) for (let i = 0; i < 3 && !hit; i++) hit = !!inside((x0 + x + i / 2) / k, (y0 + y + j / 2) / k); if (hit) { m[y * W + x] = 1; on.push(x, y); } }
    const R = Math.ceil(grow * k), disc = []; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (Math.hypot(i, j) <= grow * k + 0.01) disc.push([i, j]);
    if (R > 0) for (let q = 0; q < on.length; q += 2) for (const [i, j] of disc) { const X = on[q] + i, Y = on[q + 1] + j; if (X >= 0 && Y >= 0 && X < W && Y < H) m[Y * W + X] = 1; }
    return { x0, y0, W, H, m };
  }

  /** whether a place lies in a mask */
  holds({ x0, y0, W, H, m }) { const { k } = this; return (u, v) => { const x = Math.floor(u * k) - x0, y = Math.floor(v * k) - y0; return x >= 0 && y >= 0 && x < W && y < H && m[y * W + x] === 1; }; }

  /** a mask's texels in one colour */
  fill({ x0, y0, W, H, m }, ink) { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[y * W + x]) this.set((y0 + y) * this.w + x0 + x, ...ink); return this; }

  /** the colours of a box as they stand now, asked by place */
  standing(box) { const g = this.grab(box), k = this.k; return (u, v) => { const x = Math.max(0, Math.min(g.W - 1, Math.floor(u * k) - g.x0)), y = Math.max(0, Math.min(g.H - 1, Math.floor(v * k) - g.y0)), o = 3 * (y * g.W + x); return [g.c[o], g.c[o + 1], g.c[o + 2]]; }; }

  /** a mask grown by `by` texels of 2048 */
  wider({ x0, y0, W, H, m }, by) {
    const { k, w, h } = this, R = Math.ceil(by * k), X0 = Math.max(0, x0 - R), Y0 = Math.max(0, y0 - R), X1 = Math.min(w, x0 + W + R), Y1 = Math.min(h, y0 + H + R), W2 = X1 - X0, H2 = Y1 - Y0, out = new Uint8Array(W2 * H2);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[y * W + x]) for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (Math.hypot(i, j) <= by * k + 0.01) { const X = x + x0 - X0 + i, Y = y + y0 - Y0 + j; if (X >= 0 && Y >= 0 && X < W2 && Y < H2) out[Y * W2 + X] = 1; }
    return { x0: X0, y0: Y0, W: W2, H: H2, m: out };
  }

  /** thin lines drawn darker over the paint, taken out where `among` says: a texel that is the paint round it (the middle of 9 by 9 texels of 2048) only darker takes that paint's colour; edges between two paints are neither and stay */
  unline(box, among, { reach = 4, least = 0.975, off = 9 } = {}) {
    const { k, w, h } = this, [x0, y0, x1, y1] = this.box(box), n = Math.round(reach * k), step = k > 1.5 ? 2 : 1, out = [];
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      if (!among((x + 0.5) / k, (y + 0.5) / k)) continue;
      const ch = [[], [], []]; for (let j = -n; j <= n; j += step) for (let i = -n; i <= n; i += step) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const c = this.at(Y * w + X); for (let q = 0; q < 3; q++) ch[q].push(c[q]); }
      const mid = ch.map(l => l.sort((a, b) => a - b)[l.length >> 1]), own = this.at(y * w + x), top = Math.max(...mid), r = own[mid.indexOf(top)] / (top || 1);
      if (r < least && own.every((c, q) => Math.abs(c - r * mid[q]) < off)) out.push([y * w + x, mid]);
    }
    for (const [q, c] of out) this.set(q, ...c);
    return this;
  }

  /** light specks and dotted lines, a texel or two wide, taken out: what is lighter than the middle of the texels round it, and few there are (edges of light areas stay) */
  specks(box, { reach = 4, least = 24, share = 0.16 } = {}) {
    const { k, w, h } = this, [x0, y0, x1, y1] = this.box(box), n = Math.round(reach * k), sum = c => c[0] + c[1] + c[2], out = [];
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const own = this.at(y * w + x), l = []; for (let j = -n; j <= n; j += 2) for (let i = -n; i <= n; i += 2) { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < w && Y < h) l.push(this.at(Y * w + X)); }
      const mid = l.sort((a, b) => sum(a) - sum(b))[l.length >> 1]; if (sum(own) - sum(mid) < 3 * least) continue;
      let light = 0; for (const c of l) if (sum(c) - sum(mid) >= 3 * least) light++; if (light < share * l.length) out.push([y * w + x, mid]);
    }
    for (const [q, c] of out) this.set(q, ...c);
    return this;
  }

  /**
   * The lap joint that runs along the body beside a door: found near `y` on either side, taken out across the door and drawn on to its outline where
   * the library stops it short. `map` metres to texels, `d` the door. @returns {string} where it lies, front and rear
   */
  jointBy(map, d, y) {
    const { k } = this, rear = d.front + d.width, said = [], refs = [];
    const dark = (x, Y) => { const [u, v] = map.to(x, Y), c = this.look(u, v), a = this.look(u, v - 3.2), b = this.look(u, v + 3.2); const r = Math.min(...[0, 1, 2].map(q => { const g = Math.min(a[q], b[q]); return g < 24 ? 1 : c[q] / g; })); return r < 0.6 ? 1 : r; };   // (darker than that is a painted line)
    for (const [side, probe, at] of [['front', [-0.75, -0.7, -0.62, -0.56, -0.5].map(q => d.front + q), d.front - 0.62], ['rear', [0.46, 0.54, 0.62, 0.7, 0.78].map(q => rear + q), rear + 0.62]]) {
      let best = [0, 1]; for (let Y = y - 0.14; Y <= y + 0.14; Y += 0.004) { const q = probe.map(x => dark(x, Y)).sort((a, b) => a - b)[2]; if (q < best[1]) best = [Y, q]; }   // (three of the five places have it)
      if (best[1] > 0.96) { said.push('-'); continue; }
      const v0 = map.to(0, best[0])[1], uR = map.to(at, 0)[0], front = side === 'front', X = front ? [d.front - 0.45, d.front + d.width / 2] : [d.front + d.width / 2, rear + 0.55];
      // its profile where it is whole, as a share of the paint above and below it (the other side's, where a mark stands on it here)
      const plain = [0, 3.4, -3.4].map(dv => this.look(uR, v0 + dv)), flat = plain[1].every((c, e) => Math.abs(c - plain[2][e]) < 12), own = dv => { const c = this.look(uR, v0 + dv), f = (dv + 3.4) / 6.8, l = [0, 1, 2].map(q => [plain[2][q] * (1 - f) + plain[1][q] * f, c[q]]).filter(q => q[0] >= 24); return Math.min(1, l.reduce((s, q) => s + q[1] / q[0], 0) / l.length); };
      if (flat) refs.push(own); const share = flat ? own : refs[0]; if (!share) { said.push(`${best[0].toFixed(2)} (left)`); continue; }
      const U = X.map(x => map.to(x, 0)[0]).sort((a, b) => a - b), [x0, y0, x1, y1] = this.box([U[0], v0 - 2.6, U[1], v0 + 2.6]), put = [];
      for (let Y = y0; Y < y1; Y++) for (let i = x0; i < x1; i++) {
        const u = (i + 0.5) / k, v = (Y + 0.5) / k, x = map.from(u, 0)[0], q = Y * this.w + i, a = this.look(u, v0 - 3.4), b = this.look(u, v0 + 3.4), f = (v - v0 + 3.4) / 6.8;
        if (a.some((c, e) => Math.abs(c - b[e]) > 40)) continue;   // (two paints meet: left as it is)
        const g = a.map((c, e) => c * (1 - f) + b[e] * f), across = front ? x > d.front : x < rear; if (this.at(q).some((c, e) => g[e] > 60 && c < 0.55 * g[e])) continue;   // (a painted line crosses it)
        put.push([q, across ? g : g.map(c => c * share(v - v0))]);
      }
      for (const [q, c] of put) this.set(q, ...c);
      said.push(`${best[0].toFixed(2)}`);
    }
    return said.join('/');
  }

  /** a mask's texels painted out along a direction, each from the nearest clean one on either side: what crosses the mark goes on through it */
  across({ x0, y0, W, H, m }, [du, dv] = [1, 0]) {
    const { w, h } = this, l = Math.hypot(du, dv), sx = du / l, sy = dv / l, out = [], reach = 6 * Math.max(W, H);
    const seek = (x, y, s) => { for (let t = 1; t < reach; t++) { const X = Math.round(x + s * t * sx), Y = Math.round(y + s * t * sy); if (X < 0 || Y < 0 || X >= w || Y >= h) return null; const i = X - x0, j = Y - y0; if (i < 0 || j < 0 || i >= W || j >= H || !m[j * W + i]) return { t, c: this.at(Y * w + X) }; } return null; };
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (m[j * W + i]) { const a = seek(x0 + i, y0 + j, -1), b = seek(x0 + i, y0 + j, 1); if (!a && !b) continue; const f = !a ? 1 : !b ? 0 : a.t / (a.t + b.t); out.push([(y0 + j) * w + x0 + i, [0, 1, 2].map(c => (a || b).c[c] * (1 - f) + (b || a).c[c] * f)]); }
    for (const [q, c] of out) this.set(q, ...c);
    return this;
  }

  /** a mask's texels as a membrane stretched from what lies round them, solved on texels of 2048 whatever the picture's size: for marks on smooth paint */
  heal({ x0, y0, W, H, m }, rounds = 500) {
    const { w } = this, f = Math.max(1, Math.round(this.k)), Cw = Math.ceil(W / f), Ch = Math.ceil(H / f), C = new Float32Array(Cw * Ch * 3), open = new Uint8Array(Cw * Ch);
    for (let j = 0; j < Ch; j++) for (let i = 0; i < Cw; i++) { let n = 0, r = 0, g = 0, b = 0; for (let y = j * f; y < Math.min(H, j * f + f); y++) for (let x = i * f; x < Math.min(W, i * f + f); x++) { if (m[y * W + x]) { open[j * Cw + i] = 1; continue; } const c = this.at((y0 + y) * w + x0 + x); r += c[0]; g += c[1]; b += c[2]; n++; } if (n) { const q = 3 * (j * Cw + i); C[q] = r / n; C[q + 1] = g / n; C[q + 2] = b / n; } }
    // (a first guess: straight along the row)
    for (let j = 0; j < Ch; j++) for (let i = 0; i < Cw;) { if (!open[j * Cw + i]) { i++; continue; } let e = i; while (e < Cw && open[j * Cw + e]) e++; const at = q => [0, 1, 2].map(c => C[3 * (j * Cw + q) + c]), A = i > 0 ? at(i - 1) : e < Cw ? at(e) : [128, 128, 128], B = e < Cw ? at(e) : A; for (let q = i; q < e; q++) for (let c = 0; c < 3; c++) C[3 * (j * Cw + q) + c] = A[c] + (B[c] - A[c]) * (q - i + 1) / (e - i + 1); i = e; }
    const cell = []; for (let i = 0; i < Cw * Ch; i++) if (open[i]) { const x = i % Cw, y = (i - x) / Cw; cell.push([3 * i, [x > 0 && -1, x < Cw - 1 && 1, y > 0 && -Cw, y < Ch - 1 && Cw].filter(q => q !== false).map(q => 3 * q)]); }
    for (let r = 0; r < rounds; r++) { const over = r < rounds - 40 ? 1.9 : 1; for (const [i, nb] of cell) for (let c = 0; c < 3; c++) { let t = 0; for (const q of nb) t += C[i + q + c]; C[i + c] += over * (t / nb.length - C[i + c]); } }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!m[y * W + x]) continue;
      const X = Math.max(0, Math.min(Cw - 1, (x + 0.5) / f - 0.5)), Y = Math.max(0, Math.min(Ch - 1, (y + 0.5) / f - 0.5)), i = Math.min(Cw - 2 < 0 ? 0 : Cw - 2, Math.floor(X)), j = Math.min(Ch - 2 < 0 ? 0 : Ch - 2, Math.floor(Y)), u = X - i, v = Y - j, q = 3 * (j * Cw + i), R = Cw > 1 ? 3 : 0, D = Ch > 1 ? 3 * Cw : 0;
      this.set((y0 + y) * w + x0 + x, ...[0, 1, 2].map(c => Math.max(0, Math.min(255, (C[q + c] * (1 - u) + C[q + R + c] * u) * (1 - v) + (C[q + D + c] * (1 - u) + C[q + D + R + c] * u) * v))));
    }
    return this;
  }

  /** the colour at a place, between texels (Catmull-Rom, so that a small mark enlarged keeps its edge) */
  look(u, v) {
    const { k, w, h, d, ch } = this, x = u * k - 0.5, y = v * k - 0.5, X = Math.floor(x), Y = Math.floor(y), p = t => [((-t + 2) * t - 1) * t / 2, ((3 * t - 5) * t * t + 2) / 2, ((-3 * t + 4) * t + 1) * t / 2, (t - 1) * t * t / 2], a = p(x - X), b = p(y - Y), o = [0, 0, 0];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const q = ch * (Math.max(0, Math.min(h - 1, Y + j - 1)) * w + Math.max(0, Math.min(w - 1, X + i - 1))), f = a[i] * b[j]; for (let c = 0; c < 3; c++) o[c] += f * d[q + c]; }
    return o.map(v => Math.max(0, Math.min(255, v)));
  }

  /** a box's colours as they are now, to be compared or laid again */
  grab(box) { const [x0, y0, x1, y1] = this.box(box), W = x1 - x0, H = y1 - y0, c = new Float32Array(W * H * 3); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) this.at((y0 + y) * this.w + x0 + x).forEach((v, q) => { c[3 * (y * W + x) + q] = v; }); return { x0, y0, W, H, c }; }
  /**
   * What a mark was above its ground (`mark` against `ground`, two grabs of one box), laid `du`, `dv` texels away: as much ink as it takes at least to
   * make the one of the other, over whatever lies there; only the colours `only` takes, if given
   */
  carry(mark, ground, du, dv, least = 6, only) {
    const { k, w } = this, dx = Math.round(du * k), dy = Math.round(dv * k);
    for (let y = 0; y < mark.H; y++) for (let x = 0; x < mark.W; x++) {
      const q = 3 * (y * mark.W + x), G = [0, 1, 2].map(c => ground.c[q + c]), D = G.map((g, c) => mark.c[q + c] - g);
      if (Math.max(...D.map(Math.abs)) < least || (only && !only([mark.c[q], mark.c[q + 1], mark.c[q + 2]]))) continue;
      const a = Math.min(1, Math.max(...D.map((v, c) => (v < 0 ? -v / (G[c] || 1) : v / (255 - G[c] || 1))))), i = (mark.y0 + y + dy) * w + mark.x0 + x + dx;
      this.set(i, ...this.at(i).map((v, c) => Math.max(0, Math.min(255, v * (1 - a) + G[c] * a + D[c]))));
    }
    return this;
  }
  /** a mark moved along the body: what `isMark` of a box's colours is lifted, the paint above and below it drawn over its place, and laid `du`, `dv` texels away */
  shift(box, [du, dv], isMark, pad = 1.1) {
    const mark = this.grab(box), m = new Uint8Array(mark.W * mark.H); for (let i = 0; i < m.length; i++) m[i] = isMark([mark.c[3 * i], mark.c[3 * i + 1], mark.c[3 * i + 2]]) ? 1 : 0;
    this.across(this.wider({ x0: mark.x0, y0: mark.y0, W: mark.W, H: mark.H, m }, pad), [0, 1]);
    return this.carry(mark, this.grab(box), du, dv, 3);
  }

  /** marks as they stood (`kept`, a grab), laid again over what has been painted since: round or oval ones [u, v, ru, rv], or those of a box's colours that `is` takes (with the place), all if not given */
  relay(kept, marks) {
    const { k } = this, was = (u, v) => { const x = Math.floor(u * k) - kept.x0, y = Math.floor(v * k) - kept.y0, o = 3 * (y * kept.W + x); return x < 0 || y < 0 || x >= kept.W || y >= kept.H ? null : [kept.c[o], kept.c[o + 1], kept.c[o + 2]]; };
    for (const { round: e, box, is } of marks) { if (e) this.lay([e[0] - e[2], e[1] - (e[3] ?? e[2]), e[0] + e[2], e[1] + (e[3] ?? e[2])], (u, v) => (Math.hypot((u - e[0]) / e[2], (v - e[1]) / (e[3] ?? e[2])) < 1 ? was(u, v) : null)); else this.lay(box, (u, v) => { const c = was(u, v); return c && (!is || is(c, u, v)) ? c : null; }); }
    return this;
  }

  /** a mask of the texels of a box whose colours `is` takes, grown by `by` texels of 2048 */
  among(box, is, by = 0) { const [x0, y0, x1, y1] = this.box(box), W = x1 - x0, H = y1 - y0, m = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) m[y * W + x] = is(this.at((y0 + y) * this.w + x0 + x), (x0 + x + 0.5) / this.k, (y0 + y + 0.5) / this.k) ? 1 : 0; const q = { x0, y0, W, H, m }; return by ? this.wider(q, by) : q; }

  /** the texels of a box that hang together with a place in it, edge to edge, and whose colours `is` takes */
  flood(box, seeds, is) {
    const { k, w } = this, [x0, y0, x1, y1] = this.box(box), W = x1 - x0, H = y1 - y0, m = new Uint8Array(W * H), next = [];
    const go = (x, y) => { if (x < 0 || y < 0 || x >= W || y >= H || m[y * W + x] || !is(this.at((y0 + y) * w + x0 + x))) return; m[y * W + x] = 1; next.push(x, y); };
    for (const [u, v] of seeds) go(Math.floor(u * k) - x0, Math.floor(v * k) - y0);
    while (next.length) { const y = next.pop(), x = next.pop(); go(x + 1, y); go(x - 1, y); go(x, y + 1); go(x, y - 1); }
    return { x0, y0, W, H, m };
  }

  /** the rows and columns of such lines (`rule`) taken into a mask whole, so that a healed place doesn't draw their colour out sideways */
  withLines({ x0, y0, W, H, m }, lines, last = H) {
    const { k } = this; for (const { at, along, from = -Infinity, to = Infinity } of lines) { const on = bend(at); for (let y = 0; y < Math.min(H, last); y++) for (let x = 0; x < W; x++) { const u = (x0 + x + 0.5) / k, v = (y0 + y + 0.5) / k, [d, l] = along === 'u' ? [v - on(u), u] : [u - on(v), v]; if (Math.abs(d) < 2.4 && l >= from && l <= to) m[y * W + x] = 1; } }
    return this;
  }

  /** a line of the skin drawn on through a mask, as it is outside: `at` its place (or where it bends, as [along, at]), `along` 'u' or 'v', `ref` where along it it is whole (`like`: another line that is, where this one isn't) */
  rule({ x0, y0, W, H, m }, { at, along, ref, from = -Infinity, to = Infinity, like = { at, along, ref } }) {
    const { k, w } = this, U = along === 'u', on = bend(at), its = bend(like.at), look = d => (like.along === 'u' ? this.look(like.ref, its(like.ref) + d) : this.look(its(like.ref) + d, like.ref)), a = look(-3.4), b = look(3.4), put = [];
    const share = d => { const c = look(d), f = (d + 3.4) / 6.8, l = [0, 1, 2].map(q => [a[q] * (1 - f) + b[q] * f, c[q]]).filter(q => q[0] >= 24); return Math.min(1, l.reduce((s, q) => s + q[1] / q[0], 0) / l.length); };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (!m[y * W + x]) continue; const u = (x0 + x + 0.5) / k, v = (y0 + y + 0.5) / k, d = U ? v - on(u) : u - on(v), l = U ? u : v; if (Math.abs(d) > 2.6 || l < from || l > to) continue; const q = (y0 + y) * w + x0 + x, f = share(d); put.push([q, this.at(q).map(c => c * f)]); }
    for (const [q, c] of put) this.set(q, ...c);
    return this;
  }

  /** a mask's texels take the colour of the nearest texel that `good` takes (a cover's, two texels in from its rim) */
  borrow(mask, cover, by = 2) {
    const { w, k } = this, { x0, y0, W, H, m } = mask, ok = new Uint8Array(W * H), R = Math.round(by * k), C = (x, y) => { const i = x + x0 - cover.x0, j = y + y0 - cover.y0; return i >= 0 && j >= 0 && i < cover.W && j < cover.H && cover.m[j * cover.W + i]; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) ok[y * W + x] = !m[y * W + x] && C(x, y) && C(x - R, y) && C(x + R, y) && C(x, y - R) && C(x, y + R) ? 1 : 0;
    const d = new Float32Array(W * H).fill(1e9), from = new Int32Array(W * H).fill(-1), a = Math.SQRT2; for (let i = 0; i < W * H; i++) if (ok[i]) { d[i] = 0; from[i] = i; }
    const relax = (i, x, y, dx, dy, c) => { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) return; const j = Y * W + X; if (d[j] + c < d[i]) { d[i] = d[j] + c; from[i] = from[j]; } };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; relax(i, x, y, -1, 0, 1); relax(i, x, y, 0, -1, 1); relax(i, x, y, -1, -1, a); relax(i, x, y, 1, -1, a); }
    for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; relax(i, x, y, 1, 0, 1); relax(i, x, y, 0, 1, 1); relax(i, x, y, 1, 1, a); relax(i, x, y, -1, 1, a); }
    const put = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!m[i] || from[i] < 0) continue; const fx = from[i] % W; put.push([(y0 + y) * w + x0 + x, this.at((y0 + (from[i] - fx) / W) * w + x0 + fx)]); }
    for (const [q, c] of put) this.set(q, ...c);
    return this;
  }

  /** the texels that a model's faces read from this picture (`image`, its place in the file), one byte each, over a box; only those of the parts `whose` names, if given */
  cover(glb, image, box, whose) { return this.over(glb, image, box, whose); }
  /** the same with the place on the model that each of them shows, `p`: x, y, z in metres, nothing (NaN) where no face reads */
  places(glb, image, box, whose) { const [x0, y0, x1, y1] = this.box(box), p = new Float32Array(3 * (x1 - x0) * (y1 - y0)).fill(NaN); return { ...this.over(glb, image, box, whose, p), p }; }
  over({ json, bin }, image, box = [0, 0, 2048, 2048], whose, p3) {
    const { w, h } = this, [x0, y0, x1, y1] = this.box(box), W = x1 - x0, H = y1 - y0, m = new Uint8Array(W * H);
    for (const n of json.nodes) {
      if (n.mesh === undefined || (whose && !whose.test(n.name || ''))) continue;
      for (const p of json.meshes[n.mesh].primitives) {
        const t = json.materials[p.material]?.pbrMetallicRoughness?.baseColorTexture; if (!t || json.textures[t.index].source !== image || p.attributes.TEXCOORD_0 === undefined) continue;
        const uv = accessor(json, bin, p.attributes.TEXCOORD_0), at = p3 && accessor(json, bin, p.attributes.POSITION), ix = p.indices === undefined ? Uint32Array.from({ length: uv.length / 2 }, (_, i) => i) : accessor(json, bin, p.indices);
        for (let q = 0; q < ix.length; q += 3) {
          const [ax, ay, bx, by, cx, cy] = [ix[q], ix[q + 1], ix[q + 2]].flatMap(i => [uv[2 * i] * w - x0, uv[2 * i + 1] * h - y0]), D = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
          if (Math.abs(D) < 1e-6) continue;
          const lo = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)), hi = Math.min(H - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
          for (let y = lo; y <= hi; y++) {   // (the row's part inside the face, from its three edges)
            const Y = y + 0.5; let l = -Infinity, r = Infinity, out = false;
            for (const [px, py, qx, qy] of [[ax, ay, bx, by], [bx, by, cx, cy], [cx, cy, ax, ay]]) { const e = D > 0 ? 1 : -1, A = -e * (qy - py), B = e * ((qx - px) * (Y - py) + (qy - py) * px); if (Math.abs(A) < 1e-12) { if (B < 0) out = true; } else if (A > 0) l = Math.max(l, -B / A); else r = Math.min(r, -B / A); }
            if (out) continue;
            for (let x = Math.max(0, Math.ceil(l - 0.5)); x <= Math.min(W - 1, Math.floor(r - 0.5)); x++) {
              m[y * W + x] = 1; if (!at) continue;
              const b = ((x + 0.5 - ax) * (cy - ay) - (cx - ax) * (Y - ay)) / D, c = ((bx - ax) * (Y - ay) - (x + 0.5 - ax) * (by - ay)) / D; for (let e = 0; e < 3; e++) p3[3 * (y * W + x) + e] = at[3 * ix[q] + e] * (1 - b - c) + at[3 * ix[q + 1] + e] * b + at[3 * ix[q + 2] + e] * c;
            }
          }
        }
      }
    }
    return { x0, y0, W, H, m };
  }

  /**
   * The rims of the picture's islands. The library's painters left a line one or two texels wide in the ground's colour inside most of them, which
   * shows as a white seam along the body, or let the ground stand right against them, which the smaller pictures of the far sizes mix in. Every texel
   * within `depth` of a rim, inside, that stands out from the paint further in by more than `least`, and every one outside within `reach`, takes the
   * nearest clean one's colour; where a band's edge meets the rim aslant, that of the clean one in the edge's own direction, so that the edge runs on
   * straight. `ground`: only texels of the ground's own colour, inside and outside.
   */
  rims({ x0, y0, W, H, m }, { depth = 2, reach = 6, least = 14, skip, ground } = {}) {
    const { k, w } = this, D = depth * k, R = reach * k, near = new Int32Array(W * H).fill(-1), far = 1e9;
    // the distance of each covered texel from the nearest uncovered one, near enough: a two-pass chamfer
    const pass = (src) => { const d = new Float32Array(W * H), a = Math.SQRT2; for (let i = 0; i < W * H; i++) d[i] = src(i) ? 0 : far;
      const from = new Int32Array(W * H); for (let i = 0; i < W * H; i++) from[i] = d[i] === 0 ? i : -1;
      const relax = (i, x, y, dx, dy, c) => { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) return; const j = Y * W + X; if (d[j] + c < d[i]) { d[i] = d[j] + c; from[i] = from[j]; } };
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; relax(i, x, y, -1, 0, 1); relax(i, x, y, 0, -1, 1); relax(i, x, y, -1, -1, a); relax(i, x, y, 1, -1, a); }
      for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; relax(i, x, y, 1, 0, 1); relax(i, x, y, 0, 1, 1); relax(i, x, y, 1, 1, a); relax(i, x, y, -1, 1, a); }
      return { d, from }; };
    const edge = pass(i => !m[i] ), inner = pass(i => m[i] && edge.d[i] > D);
    const put = [], clean = (x, y) => x >= 0 && y >= 0 && x < W && y < H && inner.d[y * W + x] === 0, C = (x, y) => this.at((y0 + y) * w + x0 + x), S = Math.round(D * 1.5 + 2), runs = new Map();
    // which way the paint's edges run round a clean texel, from the clean ones within S of it; null where the paint is plain or runs no one way
    const run = f => {
      if (runs.has(f)) return runs.get(f);
      let a = 0, b = 0, c = 0, top = 0; const X = f % W, Y = (f - X) / W;
      for (let y = Y - S; y <= Y + S; y++) for (let x = X - S; x <= X + S; x++) if (clean(x, y) && clean(x + 1, y) && clean(x, y + 1)) { const o = C(x, y), r = C(x + 1, y), d = C(x, y + 1); let e = 0; for (let n = 0; n < 3; n++) { const gx = r[n] - o[n], gy = d[n] - o[n]; a += gx * gx; b += gx * gy; c += gy * gy; e += gx * gx + gy * gy; } top = Math.max(top, e); }
      const s = Math.hypot(a - c, 2 * b), t = top > 200 && a + c > 4 * top && s > 0.6 * (a + c) ?   // (an edge that crosses the place, not one that ends in its corner)
        Math.atan2(2 * b, a - c) / 2 + Math.PI / 2 : null;
      runs.set(f, t === null ? null : [Math.cos(t), Math.sin(t)]); return runs.get(f);
    };
    const along = (x, y, fx, fy) => {
      const t = run(fy * W + fx), dx = fx - x, dy = fy - y, l = Math.hypot(dx, dy); if (!t || !l) return null;
      const c = (t[0] * dx + t[1] * dy) / l; if (Math.abs(c) < 0.25) return null;
      for (let g = l / Math.abs(c), e = 0; e < 4; e++) { const X = Math.round(x + Math.sign(c) * t[0] * (g + e)), Y = Math.round(y + Math.sign(c) * t[1] * (g + e)); if (clean(X, Y)) return C(X, Y); }
      return null;
    };
    for (let i = 0; i < W * H; i++) {
      if (inner.d[i] === 0 || inner.from[i] < 0 || inner.d[i] > (m[i] ? D * 2.5 + 2 : R + D)) continue;
      const x = i % W, y = (i - x) / W, q = (y0 + y) * w + x0 + x; if (skip && skip((x0 + x + 0.5) / k, (y0 + y + 0.5) / k)) continue;
      const f = inner.from[i], fx = f % W, fy = (f - fx) / W, c = along(x, y, fx, fy) || C(fx, fy);
      const own = this.at(q); if (ground && !ground(own)) continue;
      if (m[i] && Math.max(...own.map((v, n) => Math.abs(v - c[n]))) <= least) continue;
      put.push([q, c]);
    }
    for (const [q, c] of put) this.set(q, ...c);
    return this;
  }
}

/** how far a place lies outside a rounded box (inside: less than nothing) */
export const rounded = (x, y, [x0, y0, x1, y1], r) => { const qx = Math.abs(x - (x0 + x1) / 2) - (x1 - x0) / 2 + r, qy = Math.abs(y - (y0 + y1) / 2) - (y1 - y0) / 2 + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; };
/** a map between metres on the body, x aft and y up, and texels: u = a x + b, v = c y + d */
export const place = ([a, b, c, d]) => ({ to: (x, y) => [a * x + b, c * y + d], from: (u, v) => [(u - b) / a, (v - d) / c], box: ([x0, y0, x1, y1]) => { const p = [a * x0 + b, a * x1 + b], q = [c * y0 + d, c * y1 + d]; return [Math.min(...p) - 1, Math.min(...q) - 1, Math.max(...p) + 1, Math.max(...q) + 1]; } });
/** whether a place lies in a closed outline, or in one of several with their holes */
export const within = (rings, x, y) => { let c = false; for (const p of rings) for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
