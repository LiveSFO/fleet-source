// LS-501, the 737s seen from near. What the library's six 737 hulls have wrong for every airline on them, mended where their models are made
// (tools/fleet-convert.mjs, after the fit and the controls), so that one geometry file still serves all of a hull's liveries and the airlines drawn
// on them by reverse.mjs stand on a sound hull. Findings F-105, F-122, F-123, F-125, F-126, F-130, F-131, F-143, F-148, F-151, F-155, F-183 and F-185
// (docs/knowledge/livery-findings.md); docs/FLEET.md, "LS-501". Everything here is in the library's frame: x aft, y up, z to port, in metres.
//
// The four older hulls (737-700, 737-800, its second one, 737-900) share their parts' names and the front of their body, corner for corner, x apart;
// so do the two MAX ones, which are another author's.
import { aftDoors, closed, frontDoor, outlines } from './door-737.mjs';
import { side } from './paint-max.mjs';
import { BLADES, PLAIN_TIPS } from './winglets-737.mjs';

/** plain materials, each in the finish of the library's own part it goes with, so that equal ones share a draw */
const FINISH = { metallicFactor: 0.15, roughnessFactor: 0.34 };
export const PLAIN = {
  // both engines' nozzles and plugs, as the left one's on the 737-800 (LS-486; N37274, N34222, N24729, N930WN)
  exhaust: { color: [0.214, 0.184, 0.141, 1], ...FINISH },
  // behind the reversers and in the wheel wells, as the 737-800's own backing
  dark: { color: [0.07, 0.08, 0.09, 1], ...FINISH },
  // the fin's front edge (as LS-413's), the inlets' lips and the wings' front edges
  bare: { color: [0.604, 0.624, 0.651, 1], ...FINISH }
};

/** the older hulls' parts by the material they take */
const NG_PARTS = [
  [/^(engcore|tailpipe)(\.\d+)?$/, 'exhaust'],       // F-125: the left nozzle brown, the right one pale, or both white
  [/^lreverserib_0(\.\d+)?$/, 'dark'],               // the inner sleeves, in the cowl's paint on three of the four
  [/^[lr]hww$/, 'dark'],                             // F-131
  [/^apuexht$/, 'exhaust'],                          // F-155: the exhaust's rim at the tail's end, pale grey where it is burnt metal (N37274, N823NN, N964NN and four more)
  [/^(slat[1-8]|r?h?oble|ible|iblerh|flap[1-4])$/, 'bare'],   // F-148: the left wing's front edge white, the right one's grey
  [/^engnose(\.002)?$/, 'bare']                      // F-148: the inlets' lips in white paint
];
/** parts that take another part's material, whatever it is on the hull: [parts, whose] */
const NG_LIKE = [
  // F-126: the posts between the cockpit's panes, a part of their own on the 737-800 (the other two's: fleet-convert.mjs, by the panes), in the
  // grey the library gave the exhaust at the tail, 180 of 255 (measured 178 to 186 on JA11AN, JA07AN and N37274); so are the inlets' inner walls, 188 before
  [/^windows\.frame$/, 'apuexht', true], [/^ductinner(\.\d+)?$/, 'apuexht'],
  // the right pylon and gear door of the 737-800, grey where the left ones are white
  [/^fwdpylon\.002$/, 'fwdpylon.001'], [/^rhgdouter$/, 'fwdpylon.001']
];
const APART = 'lower blade';
/** the two MAX hulls' parts in plain white, and what they take: a material of ours, or a texel (of 2048) of another part's picture, the same on every livery */
const MAX = new Set(['b38m', 'b39m']);
const WING_GREY = [300, 1310];
const MAX_PARTS = [
  { re: /^slat\.[LR][1-3]$/, name: 'bare' },                                            // F-148
  { re: /^slat\.box[LR]$/, whose: 'fuselage', at: WING_GREY, name: 'the wing\'s grey' },
  { re: /^aileron\.[LR][12]$/, whose: 'fuselage', at: WING_GREY, name: 'the wing\'s grey', on: 'b39m' },   // F-148: the MAX 9's four read the whole body picture, squeezed
  { re: /^n[12]\.chrome$/, whose: 'n1.exhaust', at: [825, 1280], name: 'the nozzle\'s brown' },   // F-125: a white ring between the nozzle and the plug
  { re: /^static-ports$/, name: 'bare', on: 'b39m' }           // F-130: a plate of bare metal (N17430, N17461, N967AK, N291BT); the 737-8's picture has its own
];
const NG = { b737: { kx: 1 }, b738: { kx: 1.0297 }, 'b738-current': { kx: 1.0293 }, b739: { kx: 1.032 } };   // (x of the wells, against the 737-700's)

/** a plain material of ours on every livery: its index in each one's list. Seen from either side, as all of the library's are: some of its parts' faces look inward, and with a one-sided one a piece of
 *  the left inlet's lip was gone on three of the hulls */
export function plain(liveries, name) {
  const { color, metallicFactor, roughnessFactor } = PLAIN[name];
  return liveries.map(L => {
    const known = L.json.materials.findIndex(m => m.name === `737 ${name}`);
    return known >= 0 ? known : L.json.materials.push({ name: `737 ${name}`, doubleSided: true, pbrMetallicRoughness: { baseColorFactor: color.slice(), metallicFactor, roughnessFactor } }) - 1;
  });
}
/** the material each livery has on a part's primitive */
const materialOf = (liveries, part, pr) => liveries.map(L => L.json.meshes[part.node.mesh].primitives[pr.j].material);
const dress = (liveries, part, pr, ids) => liveries.forEach((L, i) => { L.json.meshes[part.node.mesh].primitives[pr.j].material = ids[i]; });
/** the same material again under a mark of its own (fleet-convert.mjs matKey), so that what wears it is a mesh a livery can do without */
const apart = (liveries, ids, mark) => liveries.map((L, i) => { const m = L.json.materials[ids[i]]; return L.json.materials.push({ ...m, extras: { ...m.extras, apart: mark } }) - 1; });
/** a new part, standing still, with a mesh of its own in every livery's file */
function add(parts, liveries, name, mesh, ids) {
  const at = Math.max(...liveries.map(L => L.json.meshes.length));
  liveries.forEach((L, i) => { L.json.meshes[at] = { name, primitives: [{ material: ids[i] }] }; });
  const part = { node: { name, mesh: at }, mi: [], internal: false, prims: [{ j: 0, mat: ids[0], mesh }] };
  parts.push(part);
  return part;
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
/** flat faces, each a list of corners, turned to look `toward` a direction */
export function flats(faces) {
  const pos = [], nrm = [], idx = [];
  for (const { at, toward } of faces) {
    let n = unit(cross(sub(at[1], at[0]), sub(at[2], at[0]))), list = at;
    if (dot(n, toward) < 0) { n = n.map(v => -v); list = at.slice().reverse(); }
    const base = pos.length / 3;
    for (const p of list) { pos.push(...p); nrm.push(...n); }
    for (let i = 2; i < list.length; i++) idx.push(base, base + i - 1, base + i);
  }
  return { pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), uv: null, idx: Uint32Array.from(idx) };
}

/**
 * F-131. The fairing's two holes, each a main wheel's and its leg's, had a rim 25 cm deep and nothing behind it: one saw the inside of the body's
 * skin, its cabin windows among it. A dark plate over each rim, and dark walls behind the leg's slot. The same for the two small air inlets at the
 * fairing's front, white slivers on every airline's belly (and their own walls, white on three of the hulls, in the belly's paint on the fourth: `SCOOPS`). In the 737-700's metres, x by `kx`.
 */
const RIM = [[0.078, -1.21, 1.595], [-0.092, -1.218, 1.479], [-0.205, -1.229, 1.306], [-0.245, -1.243, 1.101], [-0.205, -1.256, 0.896], [-0.092, -1.268, 0.722], [0.078, -1.276, 0.606],
  [0.278, -1.278, 0.565], [0.478, -1.276, 0.606], [0.647, -1.268, 0.722], [0.76, -1.256, 0.896], [0.8, -1.243, 1.101], [0.76, -1.229, 1.306], [0.647, -1.218, 1.479], [0.478, -1.21, 1.595]];
const SLOT = [[-1.462, 1.595], [-1.369, 1.706], [-1.244, 1.787], [-0.836, 1.789]], BACK = [[-0.8, 1.72], [-1.11, 1.66], [-1.215, 1.56]];   // [y, z], the opening's edge and the wall behind it
const INLET = [[-5.514, -0.993, 1.1, -1.01, 1.074], [-5.481, -0.993, 1.105, -1.016, 1.069], [-5.295, -1.023, 1.117, -1.061, 1.058], [-5.208, -1.022, 1.146, -1.098, 1.027], [-5.133, -1.016, 1.187, -1.152, 0.965], [-5, -1.039, 1.188, -1.175, 0.966]];   // x; y, z of the opening's two edges
const SCOOPS = /^(fuselage\.001|rhnacascoop)$/;
function wells(kx) {
  const faces = [], c = [0.278, 1.09], mid = 0.278 * kx;
  for (const s of [1, -1]) {
    // (a plate 2 cm inside the inlet's skin and 1.5 cm wider than the opening on either side)
    const seat = INLET.map(([x, y0, z0, y1, z1]) => { const l = Math.hypot(y1 - y0, z1 - z0), a = (y1 - y0) / l, b = (z1 - z0) / l, at = (y, z, k) => [x * kx, y + k * 0.015 * a - 0.02 * b, s * (z + k * 0.015 * b + 0.02 * a)]; return [at(y0, z0, -1), at(y1, z1, 1)]; });
    for (let i = 1; i < seat.length; i++) faces.push({ at: [seat[i - 1][0], seat[i][0], seat[i][1], seat[i - 1][1]], toward: [0, -0.85, s * 0.52] });
    // (3 cm wider than the rim and 5 mm below its top, so nothing shows between the two)
    const roof = RIM.map(([x, y, z]) => { const d = Math.hypot(x - c[0], z - c[1]), k = 1 + 0.03 / d; return [(c[0] + (x - c[0]) * k) * kx, y - 0.005, s * (c[1] + (z - c[1]) * k)]; });
    for (let i = 0; i < roof.length; i++) faces.push({ at: [[mid, -1.248, s * c[1]], roof[i], roof[(i + 1) % roof.length]], toward: [0, -1, 0] });
    const [x0, x1] = [0.02 * kx, 0.536 * kx];
    for (let i = 1; i < BACK.length; i++) { const [a, b] = [BACK[i - 1], BACK[i]]; faces.push({ at: [[x0, a[0], s * a[1]], [x1, a[0], s * a[1]], [x1, b[0], s * b[1]], [x0, b[0], s * b[1]]], toward: [0, -0.3, s] }); }
    faces.push({ at: [[x0, BACK[0][0], s * BACK[0][1]], [x1, BACK[0][0], s * BACK[0][1]], [x1, SLOT[3][0], s * SLOT[3][1]], [x0, SLOT[3][0], s * SLOT[3][1]]], toward: [0, -1, 0] });
    for (const x of [0.078 * kx, 0.478 * kx]) faces.push({ at: [...SLOT, ...BACK].map(([y, z]) => [x, y, s * z]), toward: [mid - x, 0, 0] });
  }
  return faces;
}

/**
 * F-185. Between the fin and the rudder the hulls are open, up to 3 cm wide, from the foot to the rudder's horn, and the sky drew a pale line down every coloured fin: a dark strip stands behind the slit, in
 * the middle of the fin's thickness, 0.2 m on into either; and the rudder's nose in it, two faces as long as the slit that caught the sky's light, goes dark with it.
 */
export function hinge(af, parts) {
  const [fin, rudder] = ['vstab', 'rudder'].map(n => { const p = parts.find(q => q.node.name === n); if (!p) throw new Error(`${af}: no ${n}`); return p.prims[0].mesh; }), nose = [], keep = [];
  // (an edge at a height: where the faces' sides cross it)
  const edge = (m, y, pick) => { let best = null; for (let t = 0; t < m.idx.length; t++) { const i = m.idx[t], j = m.idx[t % 3 === 2 ? t - 2 : t + 1], a = m.pos[3 * i + 1], b = m.pos[3 * j + 1]; if ((a - y) * (b - y) > 0 || a === b) continue; const x = m.pos[3 * i] + (m.pos[3 * j] - m.pos[3 * i]) * (y - a) / (b - a); best = best === null ? x : pick(best, x); } return best; };
  const at = [2.25, 5.5, 8.8].map(y => [edge(fin, y, Math.max), edge(rudder, y, Math.min), y]), wide = at.map(([a, b]) => b - a);
  if (wide.some(w => !(w > -0.03 && w < 0.06)) || Math.abs(at[1][0] - (at[0][0] + at[2][0]) / 2) > 0.05) throw new Error(`${af}: the rudder's hinge is not where it was (${wide.map(w => w.toFixed(3)).join(', ')} m)`);
  for (let i = 0; i < rudder.idx.length; i += 3) {
    const f = [0, 1, 2].map(j => rudder.idx[i + j]), p = f.map(v => [0, 1, 2].map(c => rudder.pos[3 * v + c])), u = p[1].map((c, k) => c - p[0][k]), v = p[2].map((c, k) => c - p[0][k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n);
    if (l > 0.6 && Math.abs(n[0]) > 0.9 * l) nose.push({ at: p, toward: [-1, 0, 0] }); else keep.push(...f);
  }
  if (nose.length !== 2) throw new Error(`${af}: ${nose.length} faces of the rudder's nose`);
  parts.find(q => q.node.name === 'rudder').prims[0].mesh = { ...rudder, idx: Uint32Array.from(keep) };
  const [[a0, b0, y0], , [a1, b1, y1]] = at;
  return { faces: [{ at: [[a0 - 0.2, y0, 0], [b0 + 0.2, y0, 0], [b1 + 0.2, y1, 0], [a1 - 0.2, y1, 0]], toward: [0, 0, 1] }, ...nose], wide: Math.max(...wide) };
}

/**
 * F-183. The cowl and the reverser's sleeve stand a little apart, and the pale rear end of the inlet's duct showed through as a line round a coloured engine: that last ring of faces, and on the first
 * 737-800 the disc at the front of the engine's core behind it, in dark parts of their own, one an engine, so that each moves with its engine (config.mjs, NG_ENGINE).
 */
export function gapRing(af, parts, liveries) {
  const ducts = parts.filter(p => /^ductinner(\.\d+)?$/.test(p.node.name || '')); let faces = 0;
  if (ducts.length !== 2) throw new Error(`${af}: ${ducts.length} inlet ducts`);
  // a part's faces that `takes` says, by their corners' stations and the part's first and last: out of it, into `to`
  const cut = (part, to, takes) => {
    let n = 0;
    for (const pr of part.prims) {
      const m = pr.mesh, keep = []; let first = Infinity, last = -Infinity; for (let i = 0; i < m.pos.length; i += 3) { first = Math.min(first, m.pos[i]); last = Math.max(last, m.pos[i]); }
      for (let t = 0; t < m.idx.length; t += 3) {
        const f = [m.idx[t], m.idx[t + 1], m.idx[t + 2]]; if (!takes(f.map(i => m.pos[3 * i]), first, last)) { keep.push(...f); continue; }
        n++; for (const i of f) { to.idx.push(to.pos.length / 3); for (let c = 0; c < 3; c++) { to.pos.push(m.pos[3 * i + c]); to.nrm.push(m.nrm[3 * i + c]); } }
      }
      pr.mesh = { ...m, idx: Uint32Array.from(keep) };
    }
    return n;
  };
  for (const duct of ducts) {
    const to = { pos: [], nrm: [], idx: [] }, suffix = duct.node.name.slice('ductinner'.length), core = parts.find(p => p.node.name === `engcore${suffix}`);
    const ring = cut(duct, to, (x, first, last) => (x[0] + x[1] + x[2]) / 3 >= last - 0.3), disc = core ? cut(core, to, (x, first) => x.every(v => v < first + 0.01)) : 0;
    if (ring !== 40 || disc !== (af === 'b738' ? 40 : 0)) throw new Error(`${af}: ${ring} faces in the last ring of ${duct.node.name}, ${disc} in the front of its core`);
    add(parts, liveries, `cowl gap${suffix}`, { pos: Float32Array.from(to.pos), nrm: Float32Array.from(to.nrm), uv: null, idx: Uint32Array.from(to.idx) }, plain(liveries, 'dark')); faces += ring + disc;
  }
  return faces;
}

/**
 * F-105. The fin's front edge is a part of its own, brown on the 737-800 and grey on the others. Bare metal from the bend up; along the dorsal fin
 * it takes the paint of the skin beside it, so each airline has its own colours to the tip.
 */
function finEdge(parts, liveries) {
  const part = parts.find(p => p.node.name === 'vstable'), skin = parts.find(p => p.node.name === 'vstab');
  if (!part || !skin || part.prims.length !== 1) throw new Error('737: the fin or its front edge is not where it was');
  const m = part.prims[0].mesh, s = skin.prims[0].mesh, low = [], high = [];
  for (let t = 0; t < m.idx.length; t += 3) { const f = [m.idx[t], m.idx[t + 1], m.idx[t + 2]]; (f.some(i => m.pos[3 * i + 1] < 3) ? low : high).push(...f); }
  if (!low.length || !high.length) throw new Error('737: no bend in the fin\'s front edge');
  // the skin's texture by place, one map a side: it is laid on flat from the side. (From its lower corners: by the rudder's gap some of the one
  // side's read the other's paint)
  const map = [1, -1].map(side => {
    const rows = []; for (let i = 0; i < s.pos.length / 3; i++) if (s.pos[3 * i + 2] * side > 0.02 && s.pos[3 * i + 1] < 4.3) rows.push([s.pos[3 * i], s.pos[3 * i + 1], s.uv[2 * i], s.uv[2 * i + 1]]);
    const fit = k => affine(rows.map(r => [r[0], r[1], r[2 + k]])), u = fit(0), v = fit(1), at = (x, y) => [u[0] * x + u[1] * y + u[2], v[0] * x + v[1] * y + v[2]];
    const off = Math.max(...rows.map(r => { const q = at(r[0], r[1]); return Math.hypot(q[0] - r[2], q[1] - r[3]) * 2048; }));
    if (!(off < 1)) throw new Error(`737: the fin's paint is not laid on flat (${off.toFixed(1)} texels off)`);
    return at;
  });
  const near = (x, y, side) => {   // the nearest point of the skin, and 4 cm on into it
    let best = Infinity, at = null;
    for (let t = 0; t < s.idx.length; t += 3) {
      const P = [0, 1, 2].map(k => { const i = s.idx[t + k]; return [s.pos[3 * i], s.pos[3 * i + 1], s.pos[3 * i + 2]]; });
      if (side * (P[0][2] + P[1][2] + P[2][2]) <= 0) continue;
      for (let k = 0; k < 3; k++) { const a = P[k], b = P[(k + 1) % 3], dx = b[0] - a[0], dy = b[1] - a[1], q = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))), p = [a[0] + q * dx, a[1] + q * dy], d = Math.hypot(p[0] - x, p[1] - y); if (d < best) { best = d; at = p; } }
    }
    const d = Math.max(best, 1e-6); return best < 1e-4 ? [at[0] + 0.04, at[1]] : [at[0] + (at[0] - x) / d * 0.04, at[1] + (at[1] - y) / d * 0.04];
  };
  const pick = list => { const pos = [], nrm = [], uv = [], idx = []; for (let t = 0; t < list.length; t += 3) { const side = list[t] !== undefined && m.pos[3 * list[t] + 2] + m.pos[3 * list[t + 1] + 2] + m.pos[3 * list[t + 2] + 2] < 0 ? -1 : 1;
    for (let k = 0; k < 3; k++) { const i = list[t + k]; idx.push(pos.length / 3); pos.push(m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]); nrm.push(m.nrm[3 * i], m.nrm[3 * i + 1], m.nrm[3 * i + 2]); uv.push(...map[side > 0 ? 0 : 1](...near(m.pos[3 * i], m.pos[3 * i + 1], side))); } }
    return { pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), uv: Float32Array.from(uv), idx: Uint32Array.from(idx) }; };
  part.prims[0].mesh = { ...m, idx: Uint32Array.from(high) };
  dress(liveries, part, part.prims[0], plain(liveries, 'bare'));
  add(parts, liveries, 'dorsal edge', pick(low), materialOf(liveries, skin, skin.prims[0]));
  return { bare: high.length / 3, dorsal: low.length / 3 };
}
/** z = a x + b y + c, by least squares */
function affine(rows) {
  const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], R = [0, 0, 0];
  for (const [x, y, z] of rows) { const v = [x, y, 1]; for (let i = 0; i < 3; i++) { R[i] += v[i] * z; for (let j = 0; j < 3; j++) M[i][j] += v[i] * v[j]; } }
  for (let i = 0; i < 3; i++) { let p = i; for (let j = i + 1; j < 3; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; [M[i], M[p]] = [M[p], M[i]]; [R[i], R[p]] = [R[p], R[i]];
    for (let j = 0; j < 3; j++) { if (j === i) continue; const f = M[j][i] / M[i][i]; for (let k = 0; k < 3; k++) M[j][k] -= f * M[i][k]; R[j] -= f * R[i]; } }
  return R.map((v, i) => v / M[i][i]);
}

/**
 * The small rooms behind the MAX's doors show through the hairline round each door. Each of their faces reads the door's edge it lies nearest to, where every airline has its outline, and only that edge: so it takes no room in the
 * picture. That matters to an airline drawn on this hull (reverse.mjs), which paints whatever a face reads: a room's wall with a place of its own there lay over the skin's, and TUI's title, crown and doors came out in shards.
 * @param {any} m a mesh in the library's frame @param {{ box: number[], to: (x: number, y: number) => number[] }[]} doors the left one and the right one: their front, foot, rear and top, and the map to the picture @returns {any} the mesh with its places
 */
export function edged(m, doors) {
  const pos = [], nrm = [], uv = [], idx = [], known = new Map(), held = (v, a, b) => Math.max(a, Math.min(b, v));
  for (let f = 0; f < m.idx.length; f += 3) {
    const T = [0, 1, 2].map(k => m.idx[f + k]), [x, y, z] = [0, 1, 2].map(c => T.reduce((n, i) => n + m.pos[3 * i + c], 0) / 3), left = z > 0, { box: [x0, y0, x1, y1], to } = doors[left ? 0 : 1];
    const far = [x - x0, y - y0, x - x1, y - y1].map(Math.abs), side = far.indexOf(Math.min(...far));
    for (const i of T) {
      const k = `${i},${left},${side}`;
      if (!known.has(k)) { known.set(k, pos.length / 3); for (let c = 0; c < 3; c++) { pos.push(m.pos[3 * i + c]); nrm.push(m.nrm[3 * i + c]); } uv.push(...to(side === 0 ? x0 : side === 2 ? x1 : held(m.pos[3 * i], x0, x1), side === 1 ? y0 : side === 3 ? y1 : held(m.pos[3 * i + 1], y0, y1))); }
      idx.push(known.get(k));
    }
  }
  return { ...m, pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), uv: Float32Array.from(uv), idx: Uint32Array.from(idx) };
}

/**
 * The two MAX hulls. Their doors stand where the photographs have them; what was wrong is colour: plain white parts (MAX_PARTS), a black bar beside
 * the static port that no aircraft has, on the 737-8 a second plate beside the painted one, the cockpit's frame in the glass's black though every airline's picture has it in grey at its own
 * coordinates (F-126), and the inside of the doors' frames, white through the hairlines round each door: it takes the doors' edge (`edged`).
 */
function mendMax(af, parts, liveries) {
  const notes = [], named = n => { const p = parts.find(q => q.node.name === n); if (!p) throw new Error(`${af}: no ${n}`); return p; };
  for (const { re, name, whose, at, on: only } of MAX_PARTS) {
    if (only && only !== af) continue;
    const on = parts.filter(p => re.test(p.node.name || ''));
    if (!on.length) throw new Error(`${af}: no part for ${name} (${re})`);
    const ids = whose ? materialOf(liveries, named(whose), named(whose).prims[0]) : plain(liveries, name);
    for (const p of on) for (const pr of p.prims) {
      dress(liveries, p, pr, ids);
      if (at) { const uv = new Float32Array(pr.mesh.pos.length / 3 * 2); for (let i = 0; i < uv.length; i += 2) { uv[i] = at[0] / 2048; uv[i + 1] = at[1] / 2048; } pr.mesh = { ...pr.mesh, uv }; }
    }
    notes.push(`${on.length} parts ${name}`);
  }
  named('Plane').prims = [];
  const skin = materialOf(liveries, named('fuselage'), named('fuselage').prims[0]);
  for (const [inside, port, starboard] of [['interior.fwd', 'door.FLO', 'door.FRO'], ['interior.aft', 'door.ALO', 'door.ARO']]) {
    const doors = [port, starboard].map(n => { const m = named(n).prims[0].mesh, C = Array.from({ length: m.pos.length / 3 }, (_, i) => [m.pos[3 * i], m.pos[3 * i + 1], m.uv[2 * i], m.uv[2 * i + 1]]), rows = [2, 3].map(k => affine(C.map(c => [c[0], c[1], c[k]])));
      return { box: [Math.min, Math.max].flatMap(e => [0, 1].map(k => e(...C.map(c => c[k])))), to: (x, y) => rows.map(r => r[0] * x + r[1] * y + r[2]) }; });
    for (const pr of named(inside).prims) { pr.mesh = edged(pr.mesh, doors); dress(liveries, named(inside), pr, skin); }
  }
  notes.push('the bar beside the static port gone, the doors\' inner frames in the doors\' edge');
  // F-130: the left aft door's hinges read the picture 30 texels behind the place they stand at, where the door's outline was: two light specks on dark paint. The other three doors' read their own
  { const own = side(af, true); let far = 0;
    for (const pr of named('hinge.ALO').prims) {
      const { pos } = pr.mesh, uv = pr.mesh.uv.slice();
      for (let i = 0; i < pos.length / 3; i++) { const d = own.to(pos[3 * i], pos[3 * i + 1]); if (Math.abs(uv[2 * i + 1] * 2048 - d[1]) > 1) throw new Error(`${af}: hinge.ALO stands elsewhere`); far = Math.max(far, Math.abs(uv[2 * i] * 2048 - d[0])); uv[2 * i] = d[0] / 2048; }
      pr.mesh = { ...pr.mesh, uv };
    }
    if (far < 20) throw new Error(`${af}: hinge.ALO reads its own place already`);
    notes.push('the left aft door\'s hinges read their own place'); }
  // (the left main leg's door: five of its narrow faces had a corner at the picture's own, so each of them read a strip across the whole of it)
  let stray = 0;
  for (const pr of named('mlg.coverL2').prims) {
    const { pos } = pr.mesh, uv = pr.mesh.uv.slice(), n = uv.length / 2, lost = i => uv[2 * i] < 0.01 && (uv[2 * i + 1] < 0.01 || uv[2 * i + 1] > 0.99), good = Array.from({ length: n }, (_, i) => i).filter(i => !lost(i));
    for (let i = 0; i < n; i++) if (lost(i)) { stray++; const far = j => Math.hypot(...[0, 1, 2].map(c => pos[3 * i + c] - pos[3 * j + c])), j = good.reduce((a, b) => (far(b) < far(a) ? b : a)); uv[2 * i] = pr.mesh.uv[2 * j]; uv[2 * i + 1] = pr.mesh.uv[2 * j + 1]; }
    pr.mesh = { ...pr.mesh, uv };
  }
  if (!stray) throw new Error(`${af}: no stray corner on the left main leg's door`);
  notes.push(`${stray} stray corners of the left main leg's door`);
  // F-148: at the chevrons the nozzle's inner skin lay on the outer one, face on face, and the two fought (seen from behind as a noise of green and paint): 12 mm in
  for (const n of ['n1.panel', 'n2.panel']) for (const pr of named(n).prims) {
    const pos = pr.mesh.pos.slice(), mid = [1, 2].map(k => { let lo = Infinity, hi = -Infinity; for (let i = k; i < pos.length; i += 3) { lo = Math.min(lo, pos[i]); hi = Math.max(hi, pos[i]); } return (lo + hi) / 2; });
    for (let i = 0; i < pos.length; i += 3) { const y = pos[i + 1] - mid[0], z = pos[i + 2] - mid[1], k = 0.012 / (Math.hypot(y, z) || 1); pos[i + 1] -= y * k; pos[i + 2] -= z * k; }
    pr.mesh = { ...pr.mesh, pos };
  }
  notes.push('the nozzles\' inner skins 12 mm in');
  // F-151: each cowl has a round hole of 14 cm in either side, half a metre behind the lip, where the aircraft wear the round sign that keeps people away (N8826Q, N327VP,
  // N321TG, N813AK, N967AK, N291BT, N17461, N17430): closed with the ring's own corners, so that they read the cowl's picture, which has the sign there (paint-max.mjs)
  let rings = 0;
  for (const n of ['n1.cowl', 'n2.cowl']) for (const pr of named(n).prims) {
    const m = pr.mesh, idx = [...m.idx], P = i => ({ p: [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]], n: [m.nrm[3 * i], m.nrm[3 * i + 1], m.nrm[3 * i + 2]] });
    for (const l of outlines(m)) if (l.length > 20 && l.every(i => m.pos[3 * i] > -4.2 && m.pos[3 * i] < -3.95)) { rings++; idx.push(...closed(l.map(P)).flatMap(f => f.map(q => l[q]))); }
    pr.mesh = { ...m, idx: Uint32Array.from(idx) };
  }
  if (rings !== 4) throw new Error(`${af}: ${rings} round holes in the cowls`);
  notes.push('the cowls\' four round holes closed');
  // F-130: the 737-8's picture is the older hulls', with the static ports' plate below the second window, as N321TG, N327VP, N8826Q, N8939Q and N813AK have it; the library's own, a part, stood 0.45 m ahead of it as a second one:
  // out, and the skin closed over its opening (its picture has a hole there, made good in paint-max.mjs)
  if (af === 'b38m') {
    named('static-ports').prims = []; let holes = 0;
    for (const pr of named('fuselage').prims) {
      const m = pr.mesh, idx = [...m.idx], P = i => ({ p: [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]], n: [m.nrm[3 * i], m.nrm[3 * i + 1], m.nrm[3 * i + 2]] });
      for (const l of outlines(m)) if (l.length > 20 && l.every(i => m.pos[3 * i] > -11.05 && m.pos[3 * i] < -10.7 && m.pos[3 * i + 1] > 0.05 && m.pos[3 * i + 1] < 0.45)) { holes++; idx.push(...closed(l.map(P)).flatMap(f => f.map(q => l[q]))); }
      pr.mesh = { ...m, idx: Uint32Array.from(idx) };
    }
    if (holes !== 2) throw new Error(`${af}: ${holes} openings behind the static ports`);
    notes.push('one plate over the static ports a side, the painted one');
  }
  // F-172: and two through the belly's sides under the wings' front edges, where one looked at the inside of the crown (no hole on N917AK from below, nor on G-TUMH)
  let through = 0;
  for (const pr of named('belly').prims) {
    const m = pr.mesh, idx = [...m.idx], P = i => ({ p: [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]], n: [m.nrm[3 * i], m.nrm[3 * i + 1], m.nrm[3 * i + 2]] });
    for (const l of outlines(m)) if (l.length > 20 && l.every(i => m.pos[3 * i] > -3.6 && m.pos[3 * i] < -3.3 && m.pos[3 * i + 1] > -1.1 && m.pos[3 * i + 1] < -0.85)) { through++; idx.push(...closed(l.map(P)).flatMap(f => f.map(q => l[q]))); }
    pr.mesh = { ...m, idx: Uint32Array.from(idx) };
  }
  if (through !== 2) throw new Error(`${af}: ${through} round holes in the belly`);
  notes.push('the belly\'s two closed');
  // F-144: the forward cargo door is cut into long faces of the right side with its corners up to 7 cm out in the picture, so that a letter that crosses them had a step at each row
  // of corners (Alaska's title): where the paint's own map has them
  { const map = side(af, false); let n = 0;
    for (const pr of named('fuselage').prims) {
      const { pos } = pr.mesh, uv = pr.mesh.uv.slice();
      for (let i = 0; i < pos.length / 3; i++) { const [x, y, z] = [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]], d = map.to(x, y); if (z < -0.7 && y > -1.5 && y < 0.2 && x > (af === 'b38m' ? -10.4 : -12) && x < (af === 'b38m' ? -5 : -6.6) && Math.abs(uv[2 * i + 1] * 2048 - d[1]) < 1.5 && Math.abs(uv[2 * i] * 2048 - d[0]) < 5) { if (Math.abs(uv[2 * i] * 2048 - d[0]) > 0.5) n++; uv[2 * i] = d[0] / 2048; } }
      pr.mesh = { ...pr.mesh, uv };
    }
    if (n < 8) throw new Error(`${af}: only ${n} corners of the forward cargo door`); notes.push(`${n} corners of the forward cargo door where the paint has them`); }
  notes.push(`${bareWheels(af, parts)} parts of the main legs seen with the gear up too`);
  return { frame: skin, without: () => false, notes };
}

/**
 * F-219. On the first 737-800 the reversers' inner skin has other corners than the outer one, and at the rear end it stood up to 12 mm through it: a saw-toothed black line round every cowl's edge. Its last
 * ring of corners goes 14 mm in; 4 cm ahead of the end it lies inside already. (On the other three hulls the two end on the same corners.)
 */
export function tuck(af, parts) {
  if (af !== 'b738') return 0;
  const inner = parts.filter(p => /^lreverserib_0(\.\d+)?$/.test(p.node.name || '')); let moved = 0;
  if (inner.length !== 2) throw new Error(`${af}: ${inner.length} inner skins of the reversers`);
  for (const p of inner) for (const pr of p.prims) {
    const pos = pr.mesh.pos.slice(); let last = -Infinity; for (let i = 0; i < pos.length; i += 3) last = Math.max(last, pos[i]);
    const ring = []; for (let i = 0; i < pos.length; i += 3) if (pos[i] > last - 0.01) ring.push(i);
    const mid = [1, 2].map(c => { const v = ring.map(i => pos[i + c]); return (Math.min(...v) + Math.max(...v)) / 2; });
    for (const i of ring) { const d = [pos[i + 1] - mid[0], pos[i + 2] - mid[1]], k = 0.014 / Math.hypot(...d); pos[i + 1] -= d[0] * k; pos[i + 2] -= d[1] * k; moved++; }
    pr.mesh = { ...pr.mesh, pos };
  }
  return moved;
}

/**
 * F-218. The second 737-800 has the cockpit's panes twice, face on face, the inner ones in the cabin's glass, which the page lights: by night a triangle of either side pane shone as a cabin window does.
 */
export function onePane(af, parts) {
  const inner = parts.filter(p => p.node.name === 'windows.int');
  if (inner.length !== (af === 'b738-current' ? 1 : 0)) throw new Error(`${af}: ${inner.length} parts of inner panes in the cockpit`);
  for (const p of inner) p.prims = [];
  return inner.length;
}

/**
 * F-220. A 737's main wheels fly bare: no door closes over them, and from below each shows with its hub. The library's list of what goes once the gear is up has both main legs whole on every hull but the
 * first 737-800, so the wells were two empty rounds, and the distant model's wheels (client/js/stowed.js) would have gone where the near one takes over. The main legs come off the list, wheels, struts and the
 * doors on them, which close the legs' way in (the MAX's by F-221); the nose leg stays on it, behind its own doors.
 */
export function bareWheels(af, parts) {
  const along = p => { let lo = Infinity, hi = -Infinity; for (const { mesh } of p.prims) for (let i = 0; i < mesh.pos.length; i += 3) { lo = Math.min(lo, mesh.pos[i]); hi = Math.max(hi, mesh.pos[i]); } return (lo + hi) / 2; };
  const legs = parts.filter(p => p.internal && along(p) > -6), wheels = legs.filter(p => /^(Tires(\.002)?|mlg\.tire[LR])$/.test(p.node.name || '')).length;
  if (af === 'b738' ? legs.length : wheels !== 2) throw new Error(`${af}: ${wheels} main wheels among the ${legs.length} parts of the main legs that go once the gear is up`);
  for (const p of legs) p.internal = false;
  return legs.length;
}

/**
 * @param {string} af the airframe @param {any[]} parts the converter's parts, changed in place @param {any[]} liveries
 * @returns {{ frame: number[], without: (selector: string, material: any) => boolean, notes: string[] } | null} the material round the cockpit's
 *   panes, per livery; whether a livery does without what wears a material; null for any other aircraft
 */
export function mendHull(af, parts, liveries) {
  if (MAX.has(af)) return mendMax(af, parts, liveries);
  const h = NG[af], notes = [];
  if (!h) return null;
  const like = (re, name, ids, some) => {
    const on = parts.filter(p => re.test(p.node.name || ''));
    if (!on.length && !some) throw new Error(`${af}: no part for ${name} (${re})`);
    for (const p of on) for (const pr of p.prims) dress(liveries, p, pr, ids);
    if (on.length) notes.push(`${on.length} parts ${name}`);
  };
  const worn = name => { const p = parts.find(q => q.node.name === name); if (!p) throw new Error(`${af}: no ${name}`); return materialOf(liveries, p, p.prims[0]); };
  const own = new Map(NG_LIKE.map(([, whose]) => [whose, worn(whose)]));   // (as the library has them, before anything is dressed anew)
  for (const [re, name] of NG_PARTS) like(re, name, plain(liveries, name));
  for (const [re, whose, some] of NG_LIKE) like(re, `as ${whose} was`, own.get(whose), some);
  const blades = parts.filter(p => BLADES.test(p.node.name || ''));
  if (blades.length !== 2 || blades.some(p => p.prims.length !== 1)) throw new Error(`${af}: the winglets' lower blades are not where they were`);
  { const ids = apart(liveries, materialOf(liveries, blades[0], blades[0].prims[0]), APART); for (const p of blades) dress(liveries, p, p.prims[0], ids); }
  const edge = finEdge(parts, liveries); notes.push(`the fin's edge ${edge.bare} faces bare, ${edge.dorsal} in the dorsal's paint`);
  like(SCOOPS, 'dark (the air inlets)', plain(liveries, 'dark'));
  const slit = hinge(af, parts), pocket = add(parts, liveries, 'wheel wells', flats([...wells(h.kx), ...slit.faces]), plain(liveries, 'dark'));
  notes.push(`wheel wells, the strip behind the rudder's hinge (${(100 * slit.wide).toFixed(1)} cm open) and the rudder's nose ${pocket.prims[0].mesh.idx.length / 3} faces`, `${gapRing(af, parts, liveries)} faces behind the cowls' gaps dark`);
  notes.push(frontDoor(af, parts), aftDoors(af, parts));
  // F-159: the 737-800's cabin glass a pale grey-blue: as dark as its three sisters'
  for (const L of liveries) for (const m of L.json.materials) if (af === 'b738' && m.name === 'window_window') Object.assign(m.pbrMetallicRoughness, { baseColorFactor: [0.009, 0.018, 0.028, 1], roughnessFactor: 0.24, metallicFactor: 0.12 });
  if (onePane(af, parts)) notes.push('the cockpit\'s second panes out');
  { const n = tuck(af, parts); if (n) notes.push(`${n} corners of the reversers' inner skins 14 mm in`); }
  { const n = bareWheels(af, parts); if (n) notes.push(`${n} parts of the main legs seen with the gear up too`); }
  return { frame: own.get('apuexht'), without: (selector, m) => m.extras?.apart === APART && PLAIN_TIPS.has(selector), notes };
}
