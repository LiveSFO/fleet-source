// @ts-check
/**
 * The underside of a distant livery as one clean shape (LS-519). A body picture is the fuselage unrolled: columns run from the nose to
 * the tail, rows once round it, the keel at both ends. Its lowest part came out of photographs taken from the side (a flank's shade as
 * paint) or out of the fleet library's models (aerials, lamps, wheels and door edges as paint), and whoever stands under an approach
 * sees just that part. Here it is drawn anew after a plan, a livery a plan (belly-plans.mjs): the belly's colour, how high the drawing
 * reaches, and the shapes that lie on it, each an outline and a colour. Never a photograph's pixels.
 *
 * All in a plan is on the picture at its full size, 2048 × 512, as [column, rows from the keel]: 256 rows are half way round, and both
 * sides are drawn alike but for `marks`. What's at or over the plan's `to` isn't touched, at any size, but for the boxes in `clear`.
 *
 *   import { mendBelly, hasBelly } from './belly.mjs';     // bake.mjs and trace/emit.mjs run it on every size they write
 *   node tools/fleet/belly.mjs --src <folders of <kit model>@<AL>-<L|M|S>-body.png> --files <the model files, data/fleet/m>
 *     --out <folder: bake/, trace/ and src/ go there> [--only=<AL or kit|AL,…>] [--index=<fleet-bakes.json>] [--to=<fleet-bakes.json>] [--dry]
 * A picture comes from --src where the one there encodes to the very file the index names; else that file is unpacked.
 *   node tools/fleet/belly.mjs --check --files <the model files> [--index=…] [--only=…]
 * says which of the index's pictures aren't drawn after their plans (a livery made again elsewhere and joined over a mended one).
 *   node tools/fleet/belly.mjs --join <rows.json> [--index=…] [--only=…]
 * puts pictures made earlier into an index that has moved on since, entry by entry: { "<kit>|<AL>": { "from": {L, M, S}, "to": {L, M, S} } },
 * each only where the entry still names the pictures in `from`, those it was drawn on.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { decodePNG, encodePNG } from './image.mjs';
import { PLANS, reaches } from './belly-plans.mjs';

/**
 * A point of an outline: column, rows from the keel, and 1 where the line has a corner there; elsewhere it runs on smoothly.
 * @typedef {number[]} Point
 * A shape: its colour ('belly': the belly's), its outline from one side of the keel round to the keel again (or closed on itself where it
 * doesn't reach the keel: `closed`), or a `line` of `w` rows' width, whose points may each give their own as a third number. `star`: the
 * starboard side's own outline or line, where the picture over the band has it elsewhere than port's; `only`: the one side it is drawn on,
 * port 0 or starboard 1 (a letter's foot or a door's sill that the drawing would cut).
 * @typedef {{ c: string, p?: Point[], line?: Point[], w?: number, star?: Point[], closed?: boolean, only?: number }} Shape
 * The height the drawing reaches: a row, or [column, row] from nose to tail; both sides, or each its own.
 * @typedef {number | number[][]} Reach
 * A plan: the belly's colour, which the fairing under the wing takes too; `to`, what's drawn goes that far; `fade`, over so many rows
 * under it what was there runs into what's drawn (a photograph's flank: a library picture's paint is flat and needs none), a number or by column; `base`, the
 * paint where no shape lies, if not the belly's; `marks`, shapes drawn once and not alike left and right: port's rows are over 0,
 * starboard's under it; `cowl` and `winglet`, those
 * parts' colour where the row had it from the old belly, or another tone of the same paint; `clear`, boxes [column, row, column, row] over
 * the belly painted `base`, or a colour of their own, on both sides: what's there of the model the picture was made on (another aircraft's
 * registration, another type's name, a smear by the fin); `keep`, boxes [column, row, column, row] within the reach whose writing goes over
 * onto the new paint, on both sides or, with a fifth number, port's (0) or starboard's (1): a type's name or a door's sill in a
 * photograph's shade. What's dark against the light of its own row in the box is ink, the shade isn't: under 0.78 of that light, or under a
 * sixth number where a shadow's edge runs through the writing.
 * @typedef {{ belly: string, to: Reach | { port: Reach, star: Reach }, fade?: Reach, base?: string, cowl?: string, winglet?: string, shapes?: Shape[], marks?: Shape[], clear?: (number | string)[][], keep?: number[][] }} Plan
 */

const W0 = 2048, H0 = 512;
/** over that share a picture isn't drawn after its plan: the 117 made on 26 Dec have 0.8 % and less, the ones they took the place of 2.6 % and more */
export const UNDRAWN = 0.015;
const LIN = Float64Array.from({ length: 256 }, (_, v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
const srgb = (/** @type {number} */ x) => { const c = Math.max(0, Math.min(1, x)); return Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)); };
const linOf = (/** @type {string} */ hex) => [1, 3, 5].map(i => LIN[parseInt(hex.slice(i, i + 2), 16)]);

/**
 * A line through its points: smooth (centripetal Catmull-Rom) but at corners; where it ends at the keel it meets its own mirror image, so
 * the two sides close to one round shape. @param {Point[]} pts @param {boolean} [closed]
 * @returns {number[][]}
 */
export function through(pts, closed = false) {
  const n = pts.length, out = /** @type {number[][]} */ ([]), at = (/** @type {number} */ i) => pts[((i % n) + n) % n];
  const beside = (/** @type {number} */ i, /** @type {number} */ d) => {   // the point before (d -1) or after a stretch's end
    const p = at(i), q = at(i + d), o = at(i - d), corner = p[2] === 1;
    if (!corner && (closed || (i + d >= 0 && i + d < n))) return q;
    if (!corner && p[1] === 0) return [o[0], -o[1]];
    return [2 * p[0] - o[0], 2 * p[1] - o[1]];
  };
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const P = [beside(i, -1), at(i), at(i + 1), beside(i + 1, 1)], t = [0];
    for (let k = 1; k < 4; k++) t.push(t[k - 1] + Math.max(1e-4, Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]) ** 0.5));
    const steps = Math.max(1, Math.ceil(Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1]) / 2));
    for (let s = 0; s < steps; s++) {
      const u = t[1] + (t[2] - t[1]) * s / steps, mix = (/** @type {number[]} */ a, /** @type {number[]} */ b, /** @type {number} */ ta, /** @type {number} */ tb) => [0, 1].map(e => (a[e] * (tb - u) + b[e] * (u - ta)) / (tb - ta));
      const A = [0, 1, 2].map(k => mix(P[k], P[k + 1], t[k], t[k + 1])), B = [0, 1].map(k => mix(A[k], A[k + 1], t[k], t[k + 2]));
      out.push(mix(B[0], B[1], t[1], t[2]));
    }
  }
  if (!closed) out.push([pts[n - 1][0], pts[n - 1][1]]);
  return out;
}

/**
 * A line of a width as an outline: the width, or each given point's own (its third number), runs on evenly between them.
 * @param {number[][]} line @param {Point[]} pts the points it goes through @param {number} w
 */
function broad(line, pts, w) {
  const wide = pts.map(p => p[2] || w), at = /** @type {number[]} */ ([]); let k = 0, from = 0;
  for (let i = 0; i < line.length; i++) if (k + 1 < pts.length && (i === line.length - 1 || Math.hypot(line[i][0] - pts[k + 1][0], line[i][1] - pts[k + 1][1]) < 1e-6)) { for (let j = from; j <= i; j++) at[j] = wide[k] + (wide[k + 1] - wide[k]) * (j - from) / Math.max(1, i - from); from = i; k++; }
  const side = (/** @type {number} */ s) => line.map((p, i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, half = (at[i] || w) / 2;
    return [p[0] - s * dy / l * half, p[1] + s * dx / l * half];
  });
  return [...side(1), ...side(-1).reverse()];
}

/**
 * How much of each texel an outline covers, exactly along a row, by four lines to a row of the full size across it.
 * @param {number[][]} poly on the full size @param {number} w the picture's columns @param {number} rows @param {number} s its size against the full one
 */
export function cover(poly, w, rows, s) {
  const out = new Float32Array(w * rows), sub = Math.max(4, Math.round(4 / s)), n = poly.length;
  for (let j = 0; j < rows * sub; j++) {
    const y = (j + 0.5) / sub / s, X = /** @type {number[]} */ ([]);
    for (let i = 0; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n]; if ((a[1] <= y) !== (b[1] <= y)) X.push(((y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]) + a[0]) * s); }
    X.sort((a, b) => a - b); const row = Math.floor(j / sub) * w;
    for (let i = 0; i + 1 < X.length; i += 2) {
      const a = Math.max(0, X[i]), b = Math.min(w, X[i + 1]); if (b <= a) continue;
      for (let x = Math.floor(a); x < b; x++) out[row + x] += (Math.min(b, x + 1) - Math.max(a, x)) / sub;
    }
  }
  return out;
}

/**
 * How far each texel of a side is the plan's, from the keel up: 1 inside, 0 at and over its reach.
 * @param {Plan} plan @param {number} side 0 port, 1 starboard @param {number} w @param {number} s the picture's size against the full one
 */
export function band(plan, side, w, s) {
  const to = /** @type {any} */ (plan.to), reach = /** @type {Reach} */ (to.port !== undefined ? (side ? to.star : to.port) : to), at = Array.from({ length: w }, (_, x) => reaches(reach, (x + 0.5) / s));
  const rows = Math.min(H0 / 2 * s, Math.ceil(Math.max(...at) * s)), out = new Float32Array(w * rows), soft = Array.from({ length: w }, (_, x) => reaches(plan.fade || 0, (x + 0.5) / s) * s);
  for (let r = 0; r < rows; r++) for (let x = 0; x < w; x++) {
    const left = at[x] * s - r, t = soft[x] ? Math.max(0, Math.min(1, (left - 0.5) / soft[x])) : 0;
    out[r * w + x] = soft[x] ? t * t * (3 - 2 * t) : Math.max(0, Math.min(1, left));
  }
  return { rows, part: out };
}

/**
 * What's written in a box of a picture, as the light it takes of the paint under it (1: none), a texel three numbers; a row's own light is
 * what nine tenths of its texels are darker than, so the box is wider than its writing.
 * @param {{ w: number, h: number, data: Uint8Array }} img @param {number} side @param {number[]} box on the picture's own size @param {number} [under] the share of that light under which it's ink
 * @returns {Map<number, number[]>} by row × w + column
 */
export function ink({ w, h, data }, side, [x0, r0, x1, r1], under = 0.78) {
  const out = new Map(); for (let r = r0; r < r1; r++) {
    const at = (/** @type {number} */ x) => 4 * ((side ? h - 1 - r : r) * w + x), row = [0, 1, 2].map(k => Array.from({ length: x1 - x0 }, (_, i) => LIN[data[at(x0 + i) + k]]).sort((a, b) => a - b)[Math.floor((x1 - x0) * 0.9)]);
    for (let x = x0; x < x1; x++) { const t = row.map((l, k) => Math.min(1, LIN[data[at(x) + k]] / Math.max(1e-4, l))), dark = Math.max(0, Math.min(1, (under - (t[0] + t[1] + t[2]) / 3) / 0.25)); if (dark) out.set(r * w + x, t.map(v => 1 - dark * (1 - v))); }
  }
  return out;
}

/**
 * Draw a plan on a body picture of any size, in place. @param {{ w: number, h: number, data: Uint8Array }} img 4 bytes a texel @param {Plan} plan
 * @returns {number} the texels that changed
 */
export function drawBelly(img, plan) {
  const { w, h, data } = img, s = w / W0; if (h !== H0 * s) throw new Error(`a body picture is ${W0} × ${H0}, or a part of it: ${w} × ${h}`);
  const was = data.slice(); let n = 0; const base = linOf(plan.base || plan.belly);
  for (const [x0, r0, x1, r1, own] of /** @type {any[][]} */ (plan.clear || [])) for (let r = Math.floor(r0 * s); r < Math.ceil(r1 * s); r++) for (let x = Math.floor(x0 * s); x < Math.ceil(x1 * s); x++) {
    const t = (Math.min(x1 * s, x + 1) - Math.max(x0 * s, x)) * (Math.min(r1 * s, r + 1) - Math.max(r0 * s, r)), c = own ? linOf(own) : base;
    for (const y of [r, h - 1 - r]) for (let k = 0, q = 4 * (y * w + x); k < 3; k++) data[q + k] = srgb(LIN[data[q + k]] * (1 - t) + c[k] * t);
  }
  for (const side of [0, 1]) {
    const { rows, part } = band(plan, side, w, s), paint = [0, 1, 2].map(k => new Float32Array(w * rows).fill(base[k]));
    const lay = (/** @type {Shape} */ sh, /** @type {number} */ up) => {
      if (sh.only !== undefined && sh.only !== side) return;
      const own = side && sh.star, pts = own || sh.line || sh.p; if (!pts) throw new Error('a shape has no outline');
      const line = through(pts, sh.closed), a = cover((sh.line ? broad(line, pts, sh.w || 1) : line).map(p => [p[0], up * p[1]]), w, rows, s), c = linOf(sh.c === 'belly' ? plan.belly : sh.c);
      for (let k = 0; k < 3; k++) for (let i = 0; i < a.length; i++) if (a[i]) { const t = Math.min(1, a[i]); paint[k][i] = paint[k][i] * (1 - t) + c[k] * t; }
    };
    for (const sh of plan.shapes || []) lay(sh, 1);
    for (const sh of plan.marks || []) lay(sh, side ? -1 : 1);
    for (const [x0, r0, x1, r1, only, under] of plan.keep || []) if (only === undefined || only === side) for (const [i, t] of ink(img, side, [Math.floor(x0 * s), Math.floor(r0 * s), Math.ceil(x1 * s), Math.min(rows, Math.ceil(r1 * s))], under)) for (let k = 0; k < 3; k++) paint[k][i] *= t[k];
    for (let r = 0; r < rows; r++) for (let x = 0; x < w; x++) {
      const i = r * w + x, t = part[i]; if (!t) continue; const q = 4 * ((side ? h - 1 - r : r) * w + x);
      for (let k = 0; k < 3; k++) data[q + k] = srgb(t === 1 ? paint[k][i] : LIN[data[q + k]] * (1 - t) + paint[k][i] * t);
    }
  }
  for (let i = 0; i < data.length; i += 4) if (data[i] !== was[i] || data[i + 1] !== was[i + 1] || data[i + 2] !== was[i + 2]) n++;
  return n;
}

/**
 * How far a picture is from being drawn after its plan: the share of what's wholly the plan's that drawing it once more would change. It
 * looks at the mean of five texels by five, as the compression smears an edge within its block but keeps the block's light.
 * @param {{ w: number, h: number, data: Uint8Array }} img @param {Plan} plan @param {number} [levels]
 */
export function undrawn(img, plan, levels = 24) {
  const { w, h } = img, s = w / W0, now = { w, h, data: img.data.slice() }; drawBelly(now, { ...plan, clear: [], keep: [] }); let n = 0, off = 0;
  const kept = (/** @type {number} */ x, /** @type {number} */ r, /** @type {number} */ side) => (plan.keep || []).some(([x0, r0, x1, r1, only]) => (only === undefined || only === side) && x >= x0 * s - 3 && x <= x1 * s + 2 && r >= r0 * s - 3 && r <= r1 * s + 2);
  for (const side of [0, 1]) {
    const { rows, part } = band(plan, side, w, s);
    for (let r = 0; r < rows; r += 2) for (let x = 2; x < w - 2; x += 2) {
      if (part[r * w + x] < 1 || kept(x, r, side)) continue; const d = [0, 0, 0];
      for (let j = Math.max(0, r - 2); j <= r + 2; j++) for (let i = x - 2; i <= x + 2; i++) { const q = 4 * ((side ? h - 1 - j : j) * w + i); for (let k = 0; k < 3; k++) d[k] += now.data[q + k] - img.data[q + k]; }
      n++; if (Math.max(...d.map(Math.abs)) > levels * 5 * (Math.min(r, 2) + 3)) off++;
    }
  }
  return n ? off / n : 0;
}

/** @param {string} key "kit model|AL" */
export const hasBelly = key => !!PLANS[key];
/** a livery's own plan on its body picture, any size, in place: the texels changed, 0 where it has none @param {{ w: number, h: number, data: Uint8Array }} img @param {string} key */
export const mendBelly = (img, key) => (PLANS[key] ? drawBelly(img, PLANS[key]) : 0);

/** a livery's row takes its plan's flat colours: the fairing's, the belly's, and the engines' and winglets' where they had it too @param {{ belly?: string, cowl?: string, winglet?: string }} row @param {string} key */
export const paintRow = (row, key) => { const p = PLANS[key]; if (p) { row.belly = p.belly; if (p.cowl) row.cowl = p.cowl; if (p.winglet) row.winglet = p.winglet; } return row; };

const sha = (/** @type {Buffer} */ b) => crypto.createHash('sha256').update(b).digest('hex').slice(0, 16) + '.ktx2';
/** @param {string} png @returns {Buffer} the picture as the site serves it (bake.mjs, emit.mjs) */
export function packed(png) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'livesfo-belly-'));
  try { const o = path.join(d, 'x.ktx2'); execFileSync('basisu', ['-ktx2', '-mipmap', '-y_flip', '-comp_level', '2', '-q', '255', '-file', png, '-output_file', o], { stdio: 'ignore' }); return fs.readFileSync(o); }
  finally { fs.rmSync(d, { recursive: true, force: true }); }
}
/** a served body picture the way up its PNG had: the keel's port side first @param {string} file */
export function unpackedUp(file) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'livesfo-belly-'));
  try {
    execFileSync('basisu', ['-unpack', '-no_ktx', '-format_only', '0', '-file', path.resolve(file)], { cwd: d, stdio: 'ignore' });
    const f = fs.readdirSync(d).find(x => /_unpacked_rgb_.*_level_0_/.test(x)); if (!f) throw new Error('nothing unpacked from ' + file);
    const a = decodePNG(fs.readFileSync(path.join(d, f))), row = a.w * 4, up = new Uint8Array(a.data.length);
    for (let y = 0; y < a.h; y++) up.set(a.data.subarray(y * row, (y + 1) * row), (a.h - 1 - y) * row);
    return { w: a.w, h: a.h, data: up };
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), opt = (/** @type {string} */ k, /** @type {string} */ d) => { const a = args.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : args.includes('--' + k) ? args[args.indexOf('--' + k) + 1] : d; };
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), dry = args.includes('--dry');
  const SRC = opt('src', path.join(ROOT, 'data/fleet/bake/png')).split(','), FILES = opt('files', path.join(ROOT, 'data/fleet/m')).split(','), OUT = path.resolve(opt('out', path.join(ROOT, 'data/fleet/out'))), IDX = path.resolve(opt('index', path.join(ROOT, 'shared/fleet-bakes.json')));
  const index = JSON.parse(fs.readFileSync(IDX, 'utf8')), only = opt('only', '').split(',').filter(Boolean); let done = 0;
  const wanted = (/** @type {string} */ key) => !only.length || only.includes(key) || only.includes(key.split('|')[1]), SIZES = ['L', 'M', 'S'];
  const rows = opt('join', ''); if (rows) {
    const say = []; for (const [key, { from, to }] of Object.entries(JSON.parse(fs.readFileSync(path.resolve(rows), 'utf8')))) {
      const e = index.liveries[key], has = (/** @type {Record<string, string>} */ r) => !!e && SIZES.every(z => e[z].body === r[z]); if (!wanted(key)) continue;
      if (!has(from) && !has(to)) { say.push(`${key}: left as it is, ${e ? 'made again since: ' + SIZES.filter(z => e[z].body !== from[z]).join(' ') : 'not in the index'}`); continue; }
      for (const z of SIZES) e[z].body = to[z]; paintRow(e, key); done++;
    }
    fs.writeFileSync(path.resolve(opt('to', IDX)), JSON.stringify(index, null, 1)); console.log([...say, `${done} liveries joined`].join('\n')); process.exit(say.length ? 1 : 0);
  }
  if (args.includes('--check')) {
    const bad = []; for (const key of Object.keys(PLANS)) {
      const e = index.liveries[key]; if (!wanted(key)) continue; done++;
      const f = e && FILES.map(d => path.join(d, e.M.body)).find(f => fs.existsSync(f)), t = f ? undrawn(unpackedUp(f), PLANS[key]) : 1, row = e && JSON.stringify(paintRow({ ...e }, key)) === JSON.stringify(e);
      if (t > UNDRAWN || !row) bad.push(`${key}: ${!e ? 'not in the index' : !f ? 'no file ' + e.M.body : `${(100 * t).toFixed(1)} % of its underside isn't the plan's${row ? '' : ', nor its row'}`}`);
    }
    console.log([...bad, `${done - bad.length} of ${done} liveries wear their plans' undersides`].join('\n')); process.exit(bad.length ? 1 : 0);
  }
  fs.mkdirSync(path.join(OUT, 'src'), { recursive: true });
  for (const [key, e] of Object.entries(index.liveries)) {
    if (!hasBelly(key) || !wanted(key)) continue;
    const stem = key.replace('|', '@'), say = [];
    for (const size of SIZES) {
      const was = e[size].body, name = path.basename(was), png = SRC.map(d => path.join(d, `${stem}-${size}-body.png`)).find(f => fs.existsSync(f) && sha(packed(f)) === name);
      const served = FILES.map(d => path.join(d, was)).find(f => fs.existsSync(f)); if (!png && !served) throw new Error(`${key}: no picture ${was}`);
      const img = png ? decodePNG(fs.readFileSync(png)) : unpackedUp(/** @type {string} */ (served)), n = mendBelly(img, key), to = path.join(OUT, 'src', `${stem}-${size}-body.png`);
      fs.writeFileSync(to, encodePNG(img)); if (dry) { say.push(`${size} ${n}`); continue; }
      const b = packed(to), file = path.dirname(was) + '/' + sha(b); fs.mkdirSync(path.join(OUT, path.dirname(was)), { recursive: true }); fs.writeFileSync(path.join(OUT, file), b); e[size].body = file;
      say.push(`${size} ${n} texels${png ? '' : ' (unpacked)'}, ${b.length} bytes${served ? ` (${(100 * b.length / fs.statSync(served).size - 100).toFixed(1)} %)` : ''}`);
    }
    paintRow(e, key); done++; console.log(`${key}: ${say.join('; ')}`);
  }
  if (!dry) fs.writeFileSync(path.resolve(opt('to', IDX)), JSON.stringify(index, null, 1));
  console.log(`${done} liveries`);
}
