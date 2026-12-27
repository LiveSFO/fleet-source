// LS-501, F-145: the rear of the 737s' bodies, where the library's paint was torn or laid out otherwise than on the aircraft: American's flag behind the wing on both types, and
// on the 737-8 the crown under the fin, the cone, Southwest's three ribbons, what lay about of other hulls on Alaska's. Measured on photographs, named by registration
// in docs/pm/tasks/LS-501-737s-from-near.md. Places are texels of 2048, metres the hull's (x aft, y up, z to port).
import { corners } from './marks-737.mjs';
import { mixed } from './sheet.mjs';

/** a line of the skin, drawn darker over one of these paints: what it leaves of it; 1 where the place is the paint itself, or two paints mixed */
const darker = inks => c => { let r = 1, off = 5; for (const p of inks) { const k = (c[0] * p[0] + c[1] * p[1] + c[2] * p[2]) / (p[0] ** 2 + p[1] ** 2 + p[2] ** 2); if (k < 0.6 || k > 0.95) continue; const d = Math.hypot(c[0] - k * p[0], c[1] - k * p[1], c[2] - k * p[2]); if (d < off) { off = d; r = k; } } return r; };

/* ------------------------------------------------ bands across the crown: Alaska ------------------------------------------------ */

/**
 * The crown strip is plain white from nose to tail on Alaska's 737-800 and -900, and white along its middle on the 737-8, so that a white wedge parted the navy of the two
 * sides under the fin. The bands meet across: at each side's edge they lie where that side has them, between straight. `ground`: the paint ahead of them,
 * laid too where the strip has bands of its own.
 */
export function meet(s, glb, { strip, body, palette, from, to, inset, ground }) {
  s.fix(145);
  // the strip's edge corners with the same corner of a side strip: which side, x, and where the side's paint begins there
  const edge = { L: [], R: [] }, rows = { L: [], R: [] };
  for (const c of body) { if (c[4] < strip[0] || c[4] > strip[1] || c[0] < from - 3 || c[0] > to + 3) continue; const t = body.find(q => (q[4] < strip[0] || q[4] > strip[1]) && Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]) < 0.004); if (!t) continue; const k = c[2] > 0.02 ? 'L' : c[2] < -0.02 ? 'R' : null; if (k) { edge[k].push([c[0], t[3], t[4]]); rows[k].push([c[0], c[3], c[4]]); } }
  const on = (l, x) => { l.sort((a, b) => a[0] - b[0]); let i = 0; while (i < l.length - 2 && x > l[i + 1][0]) i++; const [a, b] = [l[i], l[i + 1]], f = (x - a[0]) / (b[0] - a[0] || 1); return [1, 2].map(k => a[k] + (b[k] - a[k]) * f); };
  const kind = c => { let best = 0, d = Infinity; palette.forEach((p, i) => { const e = Math.hypot(c[0] - p[0], c[1] - p[1], c[2] - p[2]); if (e < d) { d = e; best = i; } }); return best; };
  // (read a little way down each side, where the picture is clean, and again further down: each edge on from there to the joint)
  const along = (k, d) => { const seen = []; for (let x = from; x <= to; x += 0.01) { const [u, v] = on(edge[k], x); seen.push([x, kind(s.look(u, v + d))]); } return palette.map((_, i) => { if (!i) return -Infinity; let at = to; for (let n = seen.length - 1; n >= 0 && seen[n][1] >= i; n--) at = seen[n][0]; return at; }); };
  const side = {}; for (const k of ['L', 'R']) { const a = along(k, inset[k]), b = along(k, 2 * inset[k]); side[k] = a.map((x, i) => (i ? x + Math.max(-0.4, Math.min(0.4, x - b[i])) : x)); }
  const tone = palette.map((p, i) => { const l = []; for (const k of ['L', 'R']) for (let x = from; x <= to; x += 0.02) { const [u, v] = on(edge[k], x), c = s.look(u, v + inset[k]); if (x > side[k][i] + 0.06 && x < (side[k][i + 1] ?? Infinity) - 0.06 && kind(c) === i) l.push(c); } return l.length ? [0, 1, 2].map(k => l.map(c => c[k]).sort((a, b) => a - b)[l.length >> 1]) : p; });
  // (the strip runs along the body in one way, not everywhere at one pace)
  const pace = rows.L.map(q => [q[1], q[0]]).sort((a, b) => a[0] - b[0]), xOf = u => { let i = 0; while (i < pace.length - 2 && u > pace[i + 1][0]) i++; const [a, b] = [pace[i], pace[i + 1]]; return a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0] || 1); }, ends = [from, to].map(x => on(rows.L, x)[0]);
  s.lay([Math.min(...ends), strip[0], Math.max(...ends), strip[1]], (u, v) => {
    const x = xOf(u), a = on(rows.R, x)[1], b = on(rows.L, x)[1], t = Math.max(0, Math.min(1, (v - a) / (b - a))); if (v < Math.min(a, b) - 3 || v > Math.max(a, b) + 3) return null;
    let i = 0; for (let n = 1; n < palette.length; n++) if (x > side.R[n] + (side.L[n] - side.R[n]) * t) i = n;
    return i ? tone[i] : ground || null;
  });
  return `bands across at ${palette.map((_, i) => (i ? `${side.R[i].toFixed(2)}/${side.L[i].toFixed(2)}` : '')).slice(1).join(' ')}`;
}

/* ------------------------------------------------ American's flag behind the wing ------------------------------------------------ */

const FLAG = { upper: [217, 28, 14], lower: [179, 1, 13], body: [230, 230, 230] };
/**
 * Two stripes come round the body from the fin, orange-red over dark red, ahead of the door in a slant and ending in another a metre ahead of the exhaust
 * (N823NN, N964NN, N895NN; N321TG, N327VP); the library has three, 0.3 m lower, to the cone's end, on the 737-8 curling up over the crown. Each edge is
 * a line: its place, its slope, where along it the place is; the front and the rear one x by y, the others y by x.
 */
const STRIPES = {
  b738: { front: [10.5, 0.835, 0.88], rear: [17.01, 0.4, 1], top: [1.765, 0.02, 11.24], parting: [1.485, 0.016, 11], foot: [0.88, 0.0185, 10.5] },
  b38m: { front: [12.17, 0.875, 0.635], rear: [18.59, 0.35, 0.58], top: [1.535, 0, 0], parting: [1.245, 0, 0], foot: [0.64, -0.008, 12.2] }
};
/** the two stripes on a side's strip or a door's panel, with the skin's lines that stand there */
export function flag(s, af, map, box) {
  const e = STRIPES[af], on = ([v, k, o], q) => v + k * (q - o), was = s.standing(box), line = darker([FLAG.body, FLAG.upper, FLAG.lower]);
  s.fix(145).lay(box, (u, v) => {
    const [x, y] = map.from(u, v); if (!(x > on(e.front, y) && x < on(e.rear, y) && y > on(e.foot, x) && y < on(e.top, x))) return null;
    const r = line(was(u, v)); return (y > on(e.parting, x) ? FLAG.upper : FLAG.lower).map(q => q * r);
  });
}
/** the old ones, their pale rims and the bluish greys of another scheme round the cone: the body's silver with the skin's lines on it. `greys`: boxes of plain greys a shade darker than that */
export function unflag(s, box, greys = []) {
  s.fix(145);
  for (const b of greys) s.fill(s.among(b, c => Math.max(...c) - Math.min(...c) < 16 && Math.min(...c) > 206 && Math.min(...c) < 229), FLAG.body);
  const was = s.standing(box), line = darker([FLAG.upper, FLAG.lower]), gone = s.holds(s.among(box, c => c[0] - Math.max(c[1], c[2]) > 10 || (c[2] - c[0] > 4 && Math.min(...c) > 150), 1.8));
  s.lay(box, (u, v) => { if (!gone(u, v)) return null; const r = line(was(u, v)); return FLAG.body.map(q => q * r); });
}

/* ------------------------------------------------ the 737-8's crown and cone ------------------------------------------------ */

/** the crown's strip: its middle; the lap joints beside it, by u, as far from the middle; where the cone's bare metal begins */
const CROWN = { mid: 300.73, joint: [[940, 50.1], [1480, 50.1], [1515, 49.1], [1610, 45.8], [1739, 38.1]], metal: 1978 }, METAL = [118, 112, 106], MIRROR = 2043.26, DROP = 308.07;
const along = (l, q) => { let i = 0; while (i < l.length - 2 && q > l[i + 1][0]) i++; const [a, b] = [l[i], l[i + 1]]; return a[1] + (b[1] - a[1]) * (q - a[0]) / (b[0] - a[0]); };
/** a place of the left side's strip on the right one's */
const flip = b => [MIRROR - b[2], b[1] - DROP, MIRROR - b[0], b[3] - DROP], other = (port, u, v) => (port ? [u, v] : [MIRROR - u, v + DROP]);

/** the shade along the crown's two edges over the rear cabin, a streak 10 cm wide on all four, and the cone's end, white from above: the paint beside them, the metal of the cone */
function crown(s, ink) {
  for (const way of [-1, 1]) {
    const row = s.standing([1280, CROWN.mid - 60, 1720, CROWN.mid + 60]), box = [1290, way < 0 ? 238 : CROWN.mid + 36, 1700, way < 0 ? CROWN.mid - 36 : 363.5];
    s.lay(box, (u, v) => { const j = along(CROWN.joint, u), d = (v - CROWN.mid) * way; return d > j + 1.2 && d < j + 14 ? row(u, CROWN.mid + way * (j - 2.8)) : null; });
  }
  if (ink) s.fill(s.mask([1880, 252, CROWN.metal, 350], (u, v) => u > 1880 && u < CROWN.metal && v > 252 && v < 350), ink);
}
/** the last 0.65 m of the cone, on the crown, both sides and the belly: bare metal (N8939Q, N17430, N17461, N327VP), as the four pictures' own is, or nearly */
export function cone(s) { s.fix(145); for (const [u0, v0, u1, v1] of [[CROWN.metal, 278, 2016, 324], [CROWN.metal, 366, 2012, 424], [30, 56, MIRROR - CROWN.metal, 114], [CROWN.metal, 620, 2012, 640]]) s.fill(s.mask([u0, v0, u1, v1], (u, v) => u > u0 && u < u1 && v > v0 && v < v1), METAL); }

/** the bare arc ahead of the tailplane's root, where the tailplane's front edge runs up and down: how far a place of the left strip lies from its middle line, in its height */
const arc = (u, v) => (v > 377 && v < 409 ? Math.abs(Math.hypot(u - 1874.3, v - 393) - 58) : 99);

/**
 * What the 737-8's picture keeps on its crown of United's belly: its dark line round the fin's foot, and the grey behind it (N17430 and N17461 are white there); and crumbs
 * of it on the sides. `paint`: the paint by the new line, at a place of the left strip
 */
export function unitedRear(s, paint) {
  s.fix(145); crown(s, [255, 255, 255]);
  for (const port of [true, false]) for (const b of [[1940, 364, CROWN.metal, 402], [1812, 408.5, 1830, 414.5]]) s.lay(port ? b : flip(b), (u, v) => { const p = other(port, u, v); return arc(...p) > 4 ? paint(...p) : null; });
}
/** American's: the old flag, on the sides and what of it curls up on the crown, with a lilac grey behind the fin; and a square a shade darker than the rest */
const HIND = [1514, 363, CROWN.metal, 480];
export function americanRear(s) { s.fix(145); crown(s, FLAG.body); unflag(s, HIND); unflag(s, flip(HIND)); unflag(s, [1700, 246, CROWN.metal, 356], [[1808, 282, 1880, 326]]); }
export const americanFlag = (s, side) => { for (const port of [true, false]) flag(s, 'b38m', side('b38m', port), port ? HIND : flip(HIND)); };

/**
 * Alaska's: the navy behind the aft door, crossed by black smears, another hull's joints and paler patches, laid anew, height by height as it is ahead of the door; the bands across the
 * crown, white along its middle and ragged behind the fin (N813AK). The arc by the tailplane again, one for the two that lay side by side.
 */
const NAVY = [[0, [16, 39, 80]], [0.22, [18, 44, 90]], [0.5, [14, 34, 70]], [1, [12, 30, 61]]], KEEL = [12, 30, 61];
export function alaskaRear(s, glb, palette) {
  s.fix(145); crown(s, null);
  const shade = t => { const q = Math.max(0, Math.min(1, t)); let i = 0; while (i < NAVY.length - 2 && q > NAVY[i + 1][0]) i++; const [a, b] = [NAVY[i], NAVY[i + 1]], f = (q - a[0]) / (b[0] - a[0]); return a[1].map((c, k) => c + (b[1][k] - c) * f); };
  for (const port of [true, false]) {
    const box = port ? [1700, 362, CROWN.metal, 534] : flip([1700, 362, CROWN.metal, 534]), { x0, y0, W, H, m } = s.cover(glb, glb.image, box, /^fuselage$/), out = Math.round(6 * s.k), dot = port ? [1714, 440, 3, 3] : [MIRROR - 1714, 440 - DROP, 3, 3], kept = s.grab([dot[0] - 4, dot[1] - 4, dot[0] + 4, dot[1] + 4]);
    for (let x = 0; x < W; x++) {
      let top = 0, foot = H - 1; while (top < H && !m[top * W + x]) top++; while (foot > top && !m[foot * W + x]) foot--; if (foot - top < 8) continue;
      const f = Math.min(1, (other(port, (x0 + x + 0.5) / s.k, 0)[0] - 1700) / 16);
      for (let y = Math.max(0, top - out); y <= Math.min(H - 1, foot + out); y++) { const i = (y0 + y) * s.w + x0 + x, c = shade((y - top) / (foot - top)), own = s.at(i); s.set(i, ...c.map((q, k) => own[k] + (q - own[k]) * f)); }
    }
    s.relay(kept, [{ round: dot }]);
  }
  s.fill(s.wider(s.cover(glb, glb.image, [1700, 580, CROWN.metal - 5, 680], /^fuselage$/), 5), KEEL);
  // (two marks of that hull ahead of the door, on the right)
  s.across(s.mask([375, 180, 391, 195], (u, v) => u > 375 && u < 391 && v > 180 && v < 190.6 + (u - 374) * 0.22), [1, 0]); s.across(s.mask([603, 200.5, 629, 216.5], (u, v) => u > 603 && u < 629 && v > 200.5 && v < 216.5), [0, 1]);
  const said = meet(s, glb, { strip: [236, 358], body: corners(glb, 'fuselage'), palette, from: 10.9, to: 20.32, inset: { L: 4, R: 4 }, ground: [231, 231, 231] });
  for (const port of [true, false]) { const b = [1808, 376, 1826, 410]; s.lay(port ? b : flip(b), (u, v) => { const d = arc(...other(port, u, v)); return d < 1.2 ? [208, 211, 220] : d < 1.8 ? [122, 130, 150] : null; }); }
  return `crown: ${said}`;
}

/* ------------------------------------------------ Southwest's ribbons ------------------------------------------------ */

/**
 * The three silver ribbons between blue, yellow, red and blue, each a line round the body: on the crown x by the distance from the middle (its place there, how it falls), on
 * the sides x by height, under the tail the distance from the middle by x. The 737-8's were broken at every joint, and the last one a row of steps down to the belly. They are 0.2 m
 * wide now all along, where the library has them; the last one's lower half as on N8826Q and N8939Q, measured against the door, the tailplane and the lower edge.
 */
const RIBBON = [204, 204, 204], RIBBONS = [
  { ahead: [48, 76, 178], near: 0.32, crown: [10.53, 0.22], sides: [[2.07, 10.27], [1.6, 9.78], [1.15, 9.27], [0.55, 8.26], [0, 7.4], [-0.5, 6.555], [-1.1, 5.55]], foot: -0.95 },
  { ahead: [255, 191, 39], near: 0.34, crown: [14.19, 0.235], sides: [[2.07, 13.95], [1.75, 13.6], [1.45, 13.05], [1, 11.99], [0.4, 10.5], [-0.2, 9.05], [-0.65, 7.97], [-1.1, 6.86]], foot: -0.95 },
  { ahead: [213, 21, 46], near: 0.55, crown: [17.88, 0.694], sides: [[2.06, 17.5], [1.6, 17.16], [1.31, 16.87], [1, 16.5], [0.65, 16], [0.32, 15.46], [0, 14.9], [-0.29, 14.38], [-0.55, 13.87], [-0.73, 13.48]], under: [[11.53, 0], [11.6, 0.13], [11.75, 0.26], [12, 0.38], [12.28, 0.47], [12.6, 0.545], [13, 0.625], [13.4, 0.7]] }
], LAST = [48, 76, 178];
/** a smooth curve through points, by their first coordinate: the natural cubic spline */
export function through(points) {
  const P = points.slice().sort((a, b) => a[0] - b[0]), n = P.length, h = P.slice(1).map((p, i) => p[0] - P[i][0]), d = P.slice(1).map((p, i) => (p[1] - P[i][1]) / h[i]), M = new Array(n).fill(0), c = new Array(n).fill(0), e = new Array(n).fill(0);
  for (let i = 1; i < n - 1; i++) { const m = 2 * (h[i - 1] + h[i]) - h[i - 1] * c[i - 1]; c[i] = h[i] / m; e[i] = (6 * (d[i] - d[i - 1]) - h[i - 1] * e[i - 1]) / m; }
  for (let i = n - 2; i > 0; i--) M[i] = e[i] - c[i] * M[i + 1];
  return q => { let i = 0; while (i < n - 2 && q > P[i + 1][0]) i++; const t = q - P[i][0]; return P[i][1] + t * (d[i] - h[i] * (2 * M[i] + M[i + 1]) / 6 + t * (M[i] / 2 + t * (M[i + 1] - M[i]) / (6 * h[i]))); };
}
/** how far a place lies from a line of points on the body, ahead of it (x smaller) less than nothing */
export function offLine(l, x, y, z) {
  let d = Infinity, w = 0;
  for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], t = Math.max(0, Math.min(1, ((x - a[0]) * e[0] + (y - a[1]) * e[1] + (z - a[2]) * e[2]) / (e[0] ** 2 + e[1] ** 2 + e[2] ** 2 || 1))), q = [x - a[0] - t * e[0], y - a[1] - t * e[1], z - a[2] - t * e[2]], n = q[0] ** 2 + q[1] ** 2 + q[2] ** 2; if (n < d) { d = n; w = q[0]; } }
  return Math.sqrt(d) * Math.sign(w || 1);
}
export function southwestRear(s, glb) {
  s.fix(145); crown(s, null);
  s.fill(s.mask([1930, 262, CROWN.metal, 340], (u, v) => u > 1930 && u < CROWN.metal && v > 262 && v < 340), LAST);
  // the ghost of a number above the registration, half on the crown
  for (const b of [[1626, 362, 1666, 379.5], flip([1626, 362, 1666, 379.5]), [1626, 344, 1666, 357], [1626, 245, 1666, 257]]) s.fill(s.among(b, c => c[2] > 50 && c[0] < 246, 1.4), RIBBONS[1].ahead);
  // the strips with the place on the body of each of their texels
  const strips = [['crown', [1380, 236, CROWN.metal, 366]], ['left', [1150, 362, CROWN.metal, 536]], ['right', flip([1150, 362, CROWN.metal, 536])], ['belly', [1480, 580, CROWN.metal, 682]]].map(([name, box]) => ({ name, ...s.places(glb, glb.image, box, /^(fuselage|apu\.cover)$/) }));
  // the ribbons' middle lines as points on the body, one after another from the crown to the belly, on either side; the picture's own grain smoothed out of them
  const find = (name, ok) => { const { W, H, p } = strips.find(q => q.name === name); let best = null, d = Infinity; for (let i = 0; i < W * H; i++) { if (Number.isNaN(p[3 * i])) continue; const e = ok(p[3 * i], p[3 * i + 1], p[3 * i + 2]); if (e < d) { d = e; best = i; } } return d < 0.03 ** 2 ? [p[3 * best], p[3 * best + 1], p[3 * best + 2]] : null; };
  const smooth = l => l.map((q, i) => { const r = Math.min(5, i, l.length - 1 - i), a = l.slice(i - r, i + r + 1); return [0, 1, 2].map(k => a.reduce((n, p, j) => n + p[k] * (r + 1 - Math.abs(j - r)), 0) / (r + 1) ** 2); });
  const lines = RIBBONS.map(r => [1, -1].map(way => {
    const out = [], put = q => { if (q) out.push(q); }, on = through(r.sides), under = r.under && through(r.under), wall = way > 0 ? 'left' : 'right';
    for (let z = 0; z < 1.3; z += 0.03) { const x = r.crown[0] - r.crown[1] * z * z; put(find('crown', (a, b, c) => (a - x) ** 2 + (c - way * z) ** 2)); }
    for (let y = r.sides[0][0]; y >= r.sides.at(-1)[0]; y -= 0.03) { const x = on(y); put(find(wall, (a, b) => (a - x) ** 2 + (b - y) ** 2)); }
    if (under) for (let x = r.under.at(-1)[0]; x >= r.under[0][0]; x -= 0.03) { const z = way * Math.max(0, under(x)); put(find('belly', (a, b, c) => (a - x) ** 2 + (c - z) ** 2)); }
    return smooth(out);
  }));
  const inks = RIBBONS.map(r => r.ahead).concat([LAST]), line = darker([...inks, RIBBON]), texel = 1 / (46.5 * s.k), half = 0.1, share = q => Math.max(0, Math.min(1, 0.5 + q / texel));
  // (what stands in the ribbons' way: the drain under the tail, the white arc by the tailplane, the last letter of the right side's registration)
  const drain = [1676, 641, 1695, 660], letter = [514, 81, 591, 105], within = ([a, b, c, d], u, v) => u > a && u < c && v > b && v < d;
  const spans = lines.map(q => { const x = q.flat().map(p => p[0]); return [Math.min(...x), Math.max(...x)]; });
  for (const { name, x0, y0, W, H, p } of strips) for (let i = 0; i < W * H; i++) {
    const [x, y, z] = [p[3 * i], p[3 * i + 1], p[3 * i + 2]]; if (Number.isNaN(x)) continue;
    const u = (x0 + i % W + 0.5) / s.k, v = (y0 + Math.floor(i / W) + 0.5) / s.k, sidewise = name === 'left' || name === 'right';
    if (name === 'belly' ? within(drain, u, v) : sidewise && (arc(...other(name === 'left', u, v)) < 2.6 || (name === 'right' && within(letter, u, v)))) continue;
    let n = -1, d = 0; for (let k = 0; k < RIBBONS.length && n < 0; k++) { const r = RIBBONS[k], near = name === 'belly' ? 2.6 : r.near; if ((name === 'belly' && !r.under) || (r.foot !== undefined && y < r.foot) || x < spans[k][0] - near || x > spans[k][1] + near) continue; d = offLine(lines[k][z >= 0 ? 0 : 1], x, y, z); if (Math.abs(d) < near) n = k; }
    if (n < 0) continue;
    const at = (y0 + Math.floor(i / W)) * s.w + x0 + i % W, c = s.at(at); if (Math.max(...c) < 70) continue;   // (a port)
    const a = share(-d - half), b = share(d - half), r = line(c); s.set(at, ...mixed([[inks[n], a], [inks[n + 1], b], [RIBBON, 1 - a - b]]).map(q => q * r));
  }
  // and the aircraft's number, by the aft door's upper front corner on both sides (N8826Q, N8939Q): the registration's own figures, 0.49 m wide and 0.13 tall
  const FIGURES = { u: 556.4, v: 90.4, half: [22.4, 8.2] }, NUMBER = { x: 13.17, y: 1.955, wide: 0.535, tall: 0.4 }, ink = (u, v) => Math.max(0, Math.min(1, (235 - s.look(u, v)[0]) / 170));
  for (const [name, reads] of [['left', 1], ['right', -1]]) {
    const { x0, y0, W, H, p } = strips.find(q => q.name === name), k = [46.785 / NUMBER.wide, 46.455 / NUMBER.tall], step = 0.25 / s.k;
    for (let i = 0; i < W * H; i++) {
      const u = FIGURES.u + reads * (p[3 * i] - NUMBER.x) * k[0], v = FIGURES.v - (p[3 * i + 1] - NUMBER.y) * k[1]; if (!(Math.abs(u - FIGURES.u) < FIGURES.half[0] && Math.abs(v - FIGURES.v) < FIGURES.half[1])) continue;
      let t = 0; for (const a of [-step, step]) for (const b of [-step, step]) t += ink(u + a / NUMBER.wide, v + b / NUMBER.tall) / 4;
      if (t > 0.02) s.set((y0 + Math.floor(i / W)) * s.w + x0 + i % W, ...mixed([[RIBBONS[1].ahead, 1 - t], [LAST, t]]));
    }
  }
}
