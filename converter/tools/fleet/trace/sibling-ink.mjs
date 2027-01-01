// LS-485: an airline's paint drawn on another of its types, from places measured on photographs of that type laid flat on the kit's
// body, and marks whose outlines were taken once (ink/*.json, ink-outline.mjs). Everything is a function of the station (metres from
// the nose), the row (depth from the belly's centre line, 0 to 256 at the crown) and the side, so the crowd's 2048 × 512 picture and a
// finer one for the detailed model are the same drawing.
import fs from 'node:fs';
import { flank } from './flank.mjs';
import { curve } from './body-ink.mjs';
import { inside, lin, enc } from './fin-ink.mjs';
import { onLibrary } from './library-places.mjs';

export const rgb = h => { const n = parseInt(h.replace('#', ''), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
export const inkOf = name => JSON.parse(fs.readFileSync(new URL(`./ink/${name}.json`, import.meta.url), 'utf8')).marks;
export const box = P => [Math.min(...P.map(p => p[0])), Math.max(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[1]))];
/** is a point inside a set of outlines: an outline within another is a hole */
export function solid(loops) {
  const L = loops.map(l => [l, box(l)]), B = box(loops.flat());
  return (x, y) => { if (x < B[0] || x > B[1] || y < B[2] || y > B[3]) return false; let n = 0; for (const [l, b] of L) if (x >= b[0] && x <= b[1] && y >= b[2] && y <= b[3] && inside(l, x, y)) n++; return n % 2 === 1; };
}
/** a field bounded by edges measured as [station, row]: each piece a list of points, `smooth` drawn through as a curve */
export const field = pieces => solid([pieces.flatMap(p => (p.smooth ? curve(p.smooth, 8) : p))]);
/** a smooth line through measured points [x, y], as a function of x, run on level past its ends */
export function through(P) {
  const C = curve(P, 10), x0 = C[0][0], x1 = C[C.length - 1][0];
  return x => { if (x <= x0) return C[0][1]; if (x >= x1) return C[C.length - 1][1]; let a = 0, b = C.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (C[m][0] <= x) a = m; else b = m; } const t = (x - C[a][0]) / (C[b][0] - C[a][0] || 1); return C[a][1] + t * (C[b][1] - C[a][1]); };
}

/**
 * The marks of one kit body. `mark(m, o)`: a mark's outlines (metres: x as read, y up the skin from its foot; or a `test` of its own) laid with its end
 * nearest the nose at station `s`, its foot level with row `row` there (or at height `y`), `length` and `height` metres where they
 * differ from its own; `side` 'port', 'right' or both; `lean` metres aft for each metre up. Read the same way round on either side.
 * `block(s, row)`: that place moved to the nearest corner of the crowd's picture's 4 × 4 blocks, as { s, y }: a block holds one hue only, so a flag's
 * red beside a blue body keeps its colour when its bands fill blocks of their own.
 */
export function marks(kit) {
  const B = flank(kit), fine = [];   // (fine: where thin strokes lie, so that every texel there is the mean of its points)
  const block = (s, row) => { const p = B.L / 512, q = Math.round(s / p) * p; return { s: q, y: B.y(q + 3 * p, Math.round(row / 4) * 4) }; };
  return { ...B, fine, block, mark(m, o) {
    const test = m.test || solid(m.loops), len = o.length || m.length, H = o.height || m.height, y0 = o.y ?? B.y(o.s + len / 2, o.row), kx = m.length / len, ky = m.height / H, s1 = o.s + len;
    fine.push([o.s, s1, y0, H, o.side]);
    return (s, v, right) => {
      if (s < o.s || s > s1 || (o.side && (o.side === 'right') !== right)) return null;
      const h = B.up(s, v, y0); if (h < -0.01 || h > H + 0.01) return null;
      const x = right ? s1 - s : s - o.s;
      return test((x - (o.lean || 0) * h) * kx, h * ky) ? o.ink : null;
    };
  },
  /** a plain box, its foot level at height `y`: [from, to] stations, `h` metres of skin */
  patch: o => { fine.push([o.s, o.s + o.w, o.y, o.h, o.side]); return (s, v, right) => { if (s < o.s || s > o.s + o.w || (o.side && (o.side === 'right') !== right)) return null; const h = B.up(s, v, o.y); return h >= 0 && h <= o.h ? (typeof o.ink === 'function' ? o.ink((right ? o.s + o.w - s : s - o.s) / o.w, h / o.h) : o.ink) : null; }; } };
}

/** the drawing itself: `paint(s, v, right)` at every texel, and where paints meet, and in the `fine` boxes, the mean of sixteen points, in light. `lib`: laid
 * where the library's airframe of the type (or the one `lib` names) has its doors and windows (library-places.mjs), for the detailed model */
export function drawBody(kit, w, h, ink, { fine = [], SS = 4, lib = false } = {}) {
  const at = (lib && onLibrary(lib === true ? kit : lib)) || { s: s => s, lib: s => s, v: v => v }, paint = (s, v, right) => ink(at.s(s), at.v(v), right);
  const B = flank(kit), L = B.L, out = { w, h, data: new Uint8Array(w * h * 4) }, half = h / 2, ds = L / w, dv = 256 / half, same = (a, b) => a === b || (a[0] === b[0] && a[1] === b[1] && a[2] === b[2]);
  for (const right of [false, true]) {
    const flat = new Array(w * half);
    for (let i = 0; i < w; i++) for (let j = 0; j < half; j++) flat[j * w + i] = paint((i + 0.5) * ds, (j + 0.5) * dv, right);
    const close = new Uint8Array(w * half);
    for (const [s0, s1, y0, H, side] of fine) if (!side || (side === 'right') === right) for (let i = Math.max(0, Math.floor(at.lib(s0) / ds)); i <= Math.min(w - 1, Math.ceil(at.lib(s1) / ds)); i++) {
      const s = at.s((i + 0.5) * ds), r = B.row(s, y0) - dv; for (let j = 0; j < half; j++) { const v = at.v((j + 0.5) * dv); if (v < r) continue; if (B.up(s, v - dv, y0) >= H) break; close[j * w + i] = 1; }
    }
    for (let i = 0; i < w; i++) for (let j = 0; j < half; j++) {
      let c = flat[j * w + i], edge = close[j * w + i] > 0;
      for (let n = Math.max(0, j - 1); n <= Math.min(half - 1, j + 1); n++) for (let m = Math.max(0, i - 1); m <= Math.min(w - 1, i + 1); m++) edge ||= !same(flat[n * w + m], c);
      if (edge) {
        const t = [0, 0, 0];
        for (let m = 0; m < SS; m++) for (let n = 0; n < SS; n++) paint((i + (m + 0.5) / SS) * ds, (j + (n + 0.5) / SS) * dv, right).forEach((x, k) => { t[k] += lin(x); });
        c = t.map(x => enc(x / SS / SS));
      }
      const q = 4 * ((right ? h - 1 - j : j) * w + i); for (let k = 0; k < 3; k++) out.data[q + k] = Math.round(c[k]); out.data[q + 3] = 255;
    }
  }
  return out;
}
/** paints one over another: the first that has a colour there */
export const layers = list => (s, v, right) => { for (const f of list) { const c = f(s, v, right); if (c) return c; } return null; };
export const mix = (a, b, t) => a.map((v, i) => enc(lin(v) + (lin(b[i]) - lin(v)) * Math.max(0, Math.min(1, t))));

const run = (from, to, n) => Array.from({ length: n }, (_, i) => +(from + (to - from) * i / (n - 1)).toFixed(3));
/** window stations: [first, last, how many] for each run between doors, or a single station */
export const rows = (...R) => R.flatMap(r => (Array.isArray(r) ? run(...r) : [r]));
const lum = c => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
/**
 * Doors, exits and windows over a paint. Optional door `lean` is metres aft per metre up the skin. `doors`: { s, w, y, h } the outline's box (station and height of its foot), `side`, `r` its corner,
 * `pane` the middle of its own window as a share of its width from the nose (null: none), `paneH` that window's height over the row's,
 * `line` its width, `ink` a colour of its own; `panes`: [{ at, y, w, h, side }]. An outline is `dark` on pale paint and `pale` on dark paint. A pane's `rim` shows on dark paint only (darker than `rimOn`, 0.3 of white's light). `glass: false`: the
 * same drawing without a window, for the library's bodies, which have panes of their own (a door's window or a run of panes that is `painted` stays: the
 * library's has none there); `glass: 'lights'`: the cabin's windows by themselves, white on black, for a library body whose painted windows are lit through a
 * picture of them. `rims`: frames alone, as panes with a `rim`, round the openings a library body has for its own windows (`glass: false`; LS-486). A pane's `ink`: its
 * glass in that one colour, as the library's panes beside it look, in place of a reflection.
 */
export function cabin(kit, o, base, { glass = true } = {}) {
  const B = flank(kit), items = [], G = [38, 48, 63], shine = [65, 81, 99], line = o.line ?? 0.045, pale = o.pale || [240, 241, 243], dark = o.dark || [95, 102, 112];
  for (const right of [false, true]) {
    const on = q => !q.side || (q.side === 'right') === right;
    for (const d of (o.doors || []).filter(on)) {
      const drift = d.lean ? d.lean * (d.tall ?? d.h) : 0;
      const a = d.s + Math.min(0, drift) - 0.1, b = d.s + d.w + Math.max(0, drift) + 0.1;
      items.push({ right, a, b, d, foot: d.y });
      if (!(glass || d.painted) || d.pane === null) continue;
      const centre = d.s + d.w * (d.pane ?? 0.8), y = d.paneY ?? o.panes[0].y;
      const s = d.lean ? centre + d.lean * B.up(centre, B.row(centre, y), d.y) : centre;
      items.push({ right, door: true, a, b, pane: { s, y, w: d.paneW ?? 0.17, h: d.paneH ?? 0.42, r: 0.08, rim: d.rim, on: 0.3 } });
    }
    for (const p of o.panes.filter(on)) if (glass || p.painted) for (const s of p.at) items.push({ right, a: s - p.w / 2 - 0.05, b: s + p.w / 2 + 0.05, pane: { s, y: p.y, w: p.w, h: p.h, r: p.r ?? 0.11, rim: p.rim, on: p.rimOn ?? 0.3, ink: p.ink } });
    for (const p of ((glass === false && o.rims) || []).filter(on)) for (const s of p.at) items.push({ right, a: s - p.w / 2 - 0.05, b: s + p.w / 2 + 0.05, pane: { s, y: p.y, w: p.w, h: p.h, r: p.r ?? 0.11, rim: p.rim, on: p.rimOn ?? 0.3, open: true } });
  }
  const bucket = [false, true].map(right => { const m = new Map(); for (const q of items) if (q.right === right) for (let k = Math.floor(q.a * 10); k <= Math.floor(q.b * 10); k++) { if (!m.has(k)) m.set(k, []); m.get(k).push(q); } return m; });
  if (glass === 'lights') for (const m of bucket) for (const [k, L] of m) m.set(k, L.filter(q => q.pane && !q.door));
  const rect = (x, y, w, h, r) => { const a = Math.abs(x) - w / 2 + r, b = Math.abs(y) - h / 2 + r; return Math.hypot(Math.max(0, a), Math.max(0, b)) + Math.min(0, Math.max(a, b)) - r; };
  if (glass === 'lights') return (s, v, right) => { for (const { pane: p } of bucket[+right].get(Math.floor(s * 10)) || []) if (rect(s - p.s, B.up(s, v, p.y), p.w, p.h, p.r) <= 0) return [255, 255, 255]; return [0, 0, 0]; };
  return (s, v, right) => {
    const near = bucket[+right].get(Math.floor(s * 10)); let under = base(s, v, right); if (!near) return under;
    for (const q of near) {
      if (q.pane) { const p = q.pane, h = B.up(s, v, p.y), t = rect(s - p.s, h, p.w, p.h, p.r); if (t <= 0 && !p.open) return p.ink || (h > p.h * 0.06 && h < p.h * 0.38 && Math.abs(s - p.s) < p.w / 2 - 0.03 ? shine : G); if (p.rim && t < 0.03 && lum(under) < p.on) return p.rim; continue; }
      const d = q.d, h = B.up(s, v, d.y), H = d.tall ?? d.h, x = s - d.s - d.w / 2 - (d.lean || 0) * h, t = rect(x, h - H / 2, d.w, H, d.r ?? 0.14);
      const ink = d.ink || (lum(under) < 0.5 ? pale : dark);
      if (Math.abs(t) < (d.line ?? line) / 2) return ink;
      if (d.sill && h < 0 && h > -d.sill && Math.abs(x) < d.w / 2) return d.sillInk || [140, 140, 142];
      if (d.handle !== false && Math.abs(x + d.w * 0.12) < 0.1 && Math.abs(h - H * 0.42) < 0.022) return mix(under, ink, 0.6);
    }
    return under;
  };
}
/** a line drawn with a round pen: `lines` of points (x, h), `width` metres */
export const pen = (lines, width) => { const S = lines.flatMap(l => l.slice(1).map((b, i) => [l[i], b])), B = box(lines.flat()), r = width / 2;
  return (x, y) => { if (x < B[0] - r || x > B[1] + r || y < B[2] - r || y > B[3] + r) return false; for (const [[a, b], [c, d]] of S) { const dx = c - a, dy = d - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1))); if (Math.hypot(x - a - t * dx, y - b - t * dy) <= r) return true; } return false; }; };
/** a closed outline of pieces: one of up to three points as they stand, a longer one drawn through as a curve; a mark's strokes and corners by hand */
export const outline = (...pieces) => pieces.flatMap(p => (p.length > 3 ? curve(p, 6) : p));
