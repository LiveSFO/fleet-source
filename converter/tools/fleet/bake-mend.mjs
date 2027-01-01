// Two faults of the crowd's library-made liveries that come from how they are made: each is the library model's outermost
// surface unrolled without its wings (bake.mjs), so whatever stands a little past the skin lies on it as if it were paint.
//
// F-74, the 737 MAX (United's, Alaska's, Southwest's, American's, Aeromexico's, Copa's and Flair's: ten liveries): a flat
// grey box above the wing on both sides, over the feet of two or three windows. It is the end of the library's wheel bay,
// inside the wing's root; the detailed model's wing covers it, but our own model's wing sits lower. Drawn over with what
// stands to either side of it, row by row, and the windows' feet from the nearest whole window: that one's shape, each
// window's own colour. (Copa's 737-800 and MAX 8, baked from its MAX 9, have it erased by bake-siblings.json already.)
//
// F-75, Air China's 777-300ER: an olive patch under the tail cone on the left, and on the right the stripes that end in
// upright bars under the tail. Each side is whole where the other isn't, and the livery is the same on both: the patch
// takes the right side's texels, the bars the left's.
//
//   node tools/fleet/bake-mend.mjs --src <bake/src> --out <dir> [--only 'kit|AL,…'] [--index shared/fleet-bakes.json] [--to …]
// mends the stored pictures without a browser and writes their textures (basisu 2.50) and the index; bake.mjs calls
// mendBake itself, so a livery baked again keeps it.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { mendDeltaA221 } from './trace/profiles/DAL-BCS1.mjs';
import { execFileSync } from 'node:child_process';
import { mendDeltaA223 } from './trace/profiles/DAL-BCS3.mjs';
import { decodePNG, encodePNG, resize } from './image.mjs';

/** where the box lies on the kit's body canvas (2048 × 512, the left side's rows; the right side mirrors them): x0, y0, x1, y1 */
export const BAY_BOX = { 'b737-9': [994, 106, 1060, 142], 'b737-8': [979, 106, 1049, 142] };
/** boxes of one side taken from the other, by livery: the side mended, x0, v0, x1, v1 (v: rows up from the belly's centreline) */
export const MIRROR = { 'b777-300er|CCA': [['left', 1899, 9, 1986, 91], ['left', 1911, 92, 1986, 100], ['right', 1784, 0, 1878, 58], ['right', 1879, 0, 1970, 8], ['right', 1882, 90, 1910, 108]] };
const GREY = 128, PANES = [139, 157];   // the box's one grey; the rows the cabin windows stand in

/**
 * The box drawn over on both sides of a body picture, in place
 * @param {{ data: Uint8Array | Buffer, w: number, h: number }} img RGBA, 2048 × 512
 * @param {string} kit the kit model it is for
 * @returns {number} the texels drawn (0: this model has no such box, or none was found)
 */
export function mendBayBox(img, kit) {
  const box = BAY_BOX[kit], { data: D, w: W, h: H } = img; if (!box) return 0;
  if (W !== 2048 || H !== 512) throw new Error('mendBayBox: a body picture is 2048 × 512, not ' + W + ' × ' + H);
  let drawn = 0;
  for (const right of [false, true]) {
    const at = (x, v) => 4 * ((right ? H - 1 - v : v) * W + x), get = (x, v) => { const k = at(x, v); return [D[k], D[k + 1], D[k + 2]]; };
    const x0 = box[0] - 3, x1 = box[2] + 3, v0 = box[1] - 3, v1 = box[3] + 3, bw = x1 - x0 + 1, bh = v1 - v0 + 1;
    // the box's own texels: its one grey, and one texel round them (its softened edge)
    const own = new Uint8Array(bw * bh), out = new Uint8Array(bw * bh); let n = 0;
    for (let v = v0 + 1; v < v1; v++) for (let x = x0 + 1; x < x1; x++) { const c = get(x, v); if (c.every(q => Math.abs(q - GREY) <= 2)) { own[(v - v0) * bw + x - x0] = 1; n++; } }
    if (n < 1500) continue;   // (no box on this side)
    for (let j = 0; j < own.length; j++) if (own[j]) for (const d of [-bw - 1, -bw, -bw + 1, -1, 0, 1, bw - 1, bw, bw + 1]) out[j + d] = 1;
    const covered = (x, v) => x >= x0 && x <= x1 && v >= v0 && v <= v1 && out[(v - v0) * bw + x - x0] === 1;

    // the paint, and the windows either side: runs along the middle of the window row that aren't the paint
    const med = L => L.sort((a, b) => a - b)[L.length >> 1], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const mid = (PANES[0] + PANES[1]) >> 1, near = []; for (let v = 120; v <= 134; v++) for (const x of [x0 - 12, x0 - 8, x0 - 4, x1 + 4, x1 + 8, x1 + 12]) near.push(get(x, v));
    const paint = [0, 1, 2].map(ch => med(near.map(c => c[ch]))), panes = [];
    for (let x = x0 - 70; x <= x1 + 70; x++) {
      if (dist(get(x, mid), paint) < 30) continue;
      const a = x; while (x <= x1 + 70 && dist(get(x, mid), paint) >= 30) x++;
      if (x - a < 8 || x - a > 20) continue;
      let s = 0, m = 0; for (let q = a - 2; q <= x + 1; q++) { const t = Math.min(1, dist(get(q, mid), paint) / 60); s += t * q; m += t; }
      panes.push({ c: s / m, a, b: x - 1 });
    }
    const cut = p => { for (let x = p.a - 2; x <= p.b + 2; x++) for (let v = PANES[0] - 3; v <= v1; v++) if (covered(x, v)) return true; return false; };
    const whole = panes.filter(p => !cut(p)), edge = x => panes.some(p => x >= p.a - 4 && x <= p.b + 4);
    if (!whole.length) throw new Error('mendBayBox: no whole window beside the box (' + kit + ')');
    // each row's paint: at the two ends of what is covered in it (two texels clear); along the windows, the row's own middle
    // colour between them (a title's letters left out: American's ends just ahead of the box)
    const ends = (x, v, dx) => { while (covered(x, v)) x += dx; x += dx; const c = [0, 0, 0]; for (let i = 0; i < 3; i++) get(x + i * dx, v).forEach((q, ch) => { c[ch] += q / 3; }); return [x + dx, c]; };
    const bare = new Map(), between = v => { if (!bare.has(v)) { const L = []; for (let x = x0 - 70; x <= x1 + 70; x++) if (!covered(x, v) && !edge(x) && dist(get(x, v), paint) < 40) L.push(get(x, v)); bare.set(v, [0, 1, 2].map(ch => med(L.map(q => q[ch])))); } return bare.get(v); };
    // a window's foot, from the nearest whole window: how much of a texel is window there, by its place from the centre
    const share = (p, dx, v) => { const f = p.c + dx, i = Math.floor(f), t = f - i, e = between(v), pane = get(Math.round(p.c), mid - 2), d = [0, 1, 2].map(ch => pane[ch] - e[ch]), n2 = Math.max(1, d.reduce((q, u) => q + u * u, 0));
      const s = [i, i + 1].map(x => { const c = get(x, v); return Math.max(0, Math.min(1, d.reduce((q, u, ch) => q + u * (c[ch] - e[ch]), 0) / n2)); }); return s[0] * (1 - t) + s[1] * t; };
    const now = [];
    for (let v = v0; v <= v1; v++) for (let x = x0; x <= x1; x++) {
      if (!covered(x, v)) continue;
      let c = between(v);
      if (v < PANES[0] - 3) { const [xa, a] = ends(x, v, -1), [xb, b] = ends(x, v, 1), t = (x - xa) / (xb - xa); c = a.map((q, ch) => q * (1 - t) + b[ch] * t); }
      const p = v >= PANES[0] - 3 ? panes.find(q => x >= q.a - 2 && x <= q.b + 2) : null;
      if (p) {
        const like = whole.reduce((q, z) => (Math.abs(z.c - p.c) < Math.abs(q.c - p.c) ? z : q)), s = share(like, x - p.c, v);
        // (the window's own colour: its first rows clear of the box, across its middle)
        const cols = []; for (let q = Math.round(p.c) - 3; q <= Math.round(p.c) + 3; q++) { let u = v; while (covered(q, u)) u++; cols.push(get(q, u + 1)); }
        const pane = [0, 1, 2].map(ch => med(cols.map(q => q[ch]))); c = c.map((q, ch) => q * (1 - s) + pane[ch] * s);
      }
      now.push([at(x, v), c]);
    }
    for (const [k, c] of now) for (let ch = 0; ch < 3; ch++) D[k + ch] = Math.max(0, Math.min(255, Math.round(c[ch])));
    drawn += now.length;
  }
  return drawn;
}

// LS-477a. The tail opening and stabilizer sockets project white onto
// Breeze's navy cone. At the keel, missing skin samples hold the stripe
// at a fixed width for 62 rows on one side. Continue both edges from the
// first intact rows to the measured underside, symmetric about the seam.
function mendBreeze({ w, h, data }) {
  if (w !== 2048 || h !== 512) throw new Error('mendBreeze expects the 2048 × 512 body map');
  const navy = [20, 57, 133], pale = [218, 239, 252];
  let n = 0;
  for (let y = 0; y < h; y++) {
    const row = Math.min(y, h - 1 - y);
    // The kit fin starts a little farther forward than the detailed one.
    // From the edges on each shoulder at row 175, converge on its root
    // at columns 1646–1751. The upper aft door reaches column 1617.
    // Keep its outline until the first column the band can reach. Row 255 is the centre of the crown.
    const starboard = y >= h / 2;
    const t = ((row + 0.5) / 76) ** 2;
    const u = ((255.5 - row) / 80) ** 2;
    const front = 1646 - (starboard ? 26 : 28) * u;
    const rear = 1751 - (starboard ? 21 : 24) * u;
    for (let x = row < 76 ? 1460 : row >= 175 ? 1618 : 1800; x < w; x++) {
      const stripe = row < 76 ? x >= 1541 - 9 * t && x <= 1557 + 64 * t
        : row >= 175 && x >= front && x <= rear;
      const ink = stripe ? pale : navy;
      const i = 4 * (y * w + x);
      if (data[i] === ink[0] && data[i+1] === ink[1] && data[i+2] === ink[2]) continue;
      data.set(ink, i);
      n++;
    }
  }
  return n;
}

/**
 * A library-made livery's body picture mended, in place
 * @param {{ data: Uint8Array | Buffer, w: number, h: number }} img RGBA, 2048 × 512
 * @param {string} key the livery ("kit model|airline")
 * @returns {number} the texels drawn (0: nothing to mend)
 */
import { mendAirCanada } from './trace/profiles/ACA-BCS3.mjs';
export function mendBake(img, key) {
  if (key === 'a220-300|ACA') return mendAirCanada(img);
  if (key === 'a220-300|DAL') return mendDeltaA223(img);
  if (key === 'a220-100|DAL') return mendDeltaA221(img);
  if (key === 'a220-300|MXY') return mendBreeze(img);
  let n = mendBayBox(img, key.split('|')[0]); if (!MIRROR[key]) return n;
  const { data: D, w: W, h: H } = img, was = D.slice(); if (W !== 2048 || H !== 512) throw new Error('mendBake: a body picture is 2048 × 512, not ' + W + ' × ' + H);
  for (const [side, x0, v0, x1, v1] of MIRROR[key]) for (let v = v0; v <= v1; v++) for (let x = x0; x <= x1; x++) {
    const [to, from] = side === 'left' ? [v, H - 1 - v] : [H - 1 - v, v]; for (let c = 0; c < 3; c++) D[4 * (to * W + x) + c] = was[4 * (from * W + x) + c]; n++;
  }
  return n;
}
/** whether a livery has anything to mend @param {string} key */
export const hasMend = key => key === 'a220-300|ACA' || key === 'a220-100|DAL' || key === 'a220-300|DAL' || key === 'a220-300|MXY' || !!(BAY_BOX[key.split('|')[0]] || MIRROR[key]);

/* ------------------------------------------------------------------------------------------------------------------ */
/* the stored pictures mended, their textures made again (no browser)                                                   */
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const args = process.argv.slice(2), opt = (k, d) => (args.includes('--' + k) ? args[args.indexOf('--' + k) + 1] : d);
  const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
  const SRC = path.resolve(opt('src', path.join(ROOT, 'data/fleet/bake/src'))), OUT = path.resolve(opt('out', path.join(ROOT, 'data/fleet/out'))), IDX = path.resolve(opt('index', path.join(ROOT, 'shared/fleet-bakes.json')));
  const text = fs.readFileSync(IDX, 'utf8'), index = JSON.parse(text), only = opt('only', ''), tmp = path.join(OUT, 'tmp'), dry = args.includes('--dry');
  fs.mkdirSync(path.join(OUT, 'bake'), { recursive: true }); fs.mkdirSync(path.join(OUT, 'src'), { recursive: true }); fs.mkdirSync(tmp, { recursive: true });
  for (const [key, e] of Object.entries(index.liveries)) {
    if (!hasMend(key) || e.traced || e.sibling || (only && !only.split(',').includes(key))) continue;
    const img = decodePNG(fs.readFileSync(path.join(SRC, e.srcPng.body))), n = mendBake(img, key); if (!n) { console.log(`${key}: nothing to mend`); continue; }
    fs.writeFileSync(path.join(OUT, 'src', e.srcPng.body), encodePNG(img)); const kb = {};
    if (!dry) for (const [size, [w, h]] of Object.entries(index.sizes)) {
      const png = path.join(tmp, `${key.replace('|', '@')}-${size}.png`), k2 = png.replace(/png$/, 'ktx2');
      fs.writeFileSync(png, encodePNG(resize(img, w, h)));
      execFileSync('basisu', ['-ktx2', '-mipmap', '-y_flip', '-comp_level', '2', '-q', String(index.q), '-file', png, '-output_file', k2], { stdio: 'ignore' });
      const b = fs.readFileSync(k2), name = crypto.createHash('sha256').update(b).digest('hex').slice(0, 16) + '.ktx2';
      fs.writeFileSync(path.join(OUT, 'bake', name), b); e[size].body = 'bake/' + name; kb[size] = b.length; fs.rmSync(png); fs.rmSync(k2);
    }
    console.log(`${key}: ${n} texels drawn${dry ? '' : ', bytes ' + JSON.stringify(kb)}`);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  if (!dry) fs.writeFileSync(opt('to', IDX), JSON.stringify(index, null, 1) + (text.endsWith('\n') ? '\n' : ''));
}
