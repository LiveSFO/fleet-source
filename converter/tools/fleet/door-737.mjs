// LS-501, F-123: the right front door of the library's four older 737 hulls (737-700, 737-800, 737-900); F-143: their aft doors (aftDoors, at the end).
//
// The library has the front right door straight across from the
// left one and as wide, 1.0 m, with its window and handle level with the left door's. On six aircraft photographed from the right (N930WN, N24729,
// N37274, N34222, N37474; JA807X in LS-486) it is 0.25 m further forward, 0.73 m wide, its window and handle 0.1 m lower.
//
// The body has the same corners there on all four hulls, on three rings `rings` metres along: the door was cut into the mesh between the first two.
// The mesh is given back without it, seven rows of two faces between the rings, and those rows and the next ones forward read a place of the picture
// that nothing used (TILE), as fine as the doors' own places there: paint-737.mjs draws each airline's paint on it, with the door. The pane and the
// handle move onto the new door, the handle's hollow is drawn.
//
// The library's frame: x aft, y up, z to port, in metres; texels of a picture 2048 a side.

/** the rows' corners on each ring, from the crown side down to the sill */
const ROWS = [[2.153, 1.929, 1.656, 1.345, 1.007, 0.655, 0.303, -0.024], [1.999, 1.785, 1.525, 1.228, 0.906, 0.57, 0.235, -0.077], [1.747, 1.557, 1.326, 1.062, 0.776, 0.478, 0.18, -0.097]];
/** where the new tile's corner of the first ring and the topmost row lies in the picture */
export const TILE = [840, 684];
/**
 * per hull: the rings; the body's right side in the picture, u = strip[0] x + strip[1], v = strip[2] y + strip[3]; the old door's own place there,
 * likewise; the new door's front line
 */
export const DOOR_HULLS = {
  b737: { rings: [-11.2, -12.39, -13.63], strip: [-51.72, 1026.91, -50.26, 147.16], old: [-125.776, -1253.631, -122.222, 780.562], front: -12.39 },
  b738: { rings: [-14.04, -15.27, -16.54], strip: [-50.31, 990.3, -50.31, 145.5], old: [-123.424, -1578.215, -123.427, 781.826], front: -15.3 },
  'b738-current': { rings: [-14.06, -15.29, -16.56], strip: [-50.25, 990.3, -50.31, 145.5], old: [-123.27, -1578.216, -123.427, 781.826], front: -15.32 },
  b739: { rings: [-15.1, -16.33, -17.61], strip: [-50.24, 998.35, -50.39, 145.89], old: [-122.756, -1698.205, -123.121, 782.671], front: -16.36 }
};
/** the door, metres aft of its front line and up: the middle of its outline's band, its window's and its handle's middles */
export const DOOR = { width: 0.73, foot: 0.22, top: 1.8, window: [0.395, 1.28], handle: [0.465, 1.06] };
/** a place of the hull in the tile, texels of 2048 */
export const tileAt = (h, x, y) => [TILE[0] + h.old[0] * (x - h.rings[0]), TILE[1] + h.old[2] * (y - ROWS[0][0])];

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };

/** the outlines of a mesh's open edges, each its corners in the order the faces beside them go round; corners that lie on one another count as one */
export function outlines(m) {
  const name = new Map(), key = i => { const k = [0, 1, 2].map(q => Math.round(m.pos[3 * i + q] * 1e4)).join(); if (!name.has(k)) name.set(k, name.size); return name.get(k); }, open = new Map();
  for (let t = 0; t < m.idx.length; t += 3) for (let k = 0; k < 3; k++) { const i = m.idx[t + k], j = m.idx[t + (k + 1) % 3], a = key(i), b = key(j); if (a === b) continue; if (open.has(`${b} ${a}`)) open.delete(`${b} ${a}`); else open.set(`${a} ${b}`, [a, b, i]); }
  const next = new Map([...open.values()].map(e => [e[0], e])), out = [];
  while (next.size) { const l = []; for (let e = next.values().next().value; e; e = next.get(e[1])) { next.delete(e[0]); l.push(e[2]); } out.push(l); }
  return out;
}
/**
 * An outline on a smooth skin closed with faces of its own corners: of all the ways to part it the one whose faces stand squarest to the corners'
 * normals. @param {{ p: number[], n: number[] }[]} C the corners, one after another either way round @returns {number[][]} faces, turned to look out
 */
export function closed(C) {
  const N = C.length, mid = unit([0, 1, 2].map(k => C.reduce((s, c) => s + c.n[k], 0))), round = C.reduce((s, c, i) => s + dot(cross(c.p, C[(i + 1) % N].p), mid), 0), out = round > 0 ? 1 : -1;
  const cost = (i, k, j) => { const [a, b, c] = [C[i], C[k], C[j]], f = cross(sub(b.p, a.p), sub(c.p, a.p)).map(v => out * v / 2), l = Math.hypot(...f); return dot(f, mid) > 1e-7 ? 3 * l - dot(f, a.n) - dot(f, b.n) - dot(f, c.n) + 2e-5 * (Math.hypot(...sub(a.p, b.p)) + Math.hypot(...sub(b.p, c.p)) + Math.hypot(...sub(c.p, a.p))) : 1; };
  const least = Array.from({ length: N }, () => new Float64Array(N)), by = Array.from({ length: N }, () => new Int16Array(N));
  for (let d = 2; d < N; d++) for (let i = 0; i + d < N; i++) { const j = i + d; let m = Infinity; for (let k = i + 1; k < j; k++) { const c = least[i][k] + least[k][j] + cost(i, k, j); if (c < m) { m = c; by[i][j] = k; } } least[i][j] = m; }
  const faces = [], part = (i, j) => { if (j - i < 2) return; const k = by[i][j]; faces.push(out > 0 ? [i, k, j] : [i, j, k]); part(i, k); part(k, j); };
  part(0, N - 1);
  return faces;
}
/** a skin's surface by place, x along the body and y up: the point, its normal and its face's */
export const surfaceOf = (C, faces) => (x, y) => {
  for (const f of faces) {
    const [a, b, c] = f.map(i => C[i]), D = (b.p[0] - a.p[0]) * (c.p[1] - a.p[1]) - (c.p[0] - a.p[0]) * (b.p[1] - a.p[1]);
    const v = ((x - a.p[0]) * (c.p[1] - a.p[1]) - (c.p[0] - a.p[0]) * (y - a.p[1])) / D, w = ((b.p[0] - a.p[0]) * (y - a.p[1]) - (x - a.p[0]) * (b.p[1] - a.p[1])) / D, u = 1 - v - w;
    if (u < -1e-6 || v < -1e-6 || w < -1e-6) continue;
    return { p: [x, y, u * a.p[2] + v * b.p[2] + w * c.p[2]], n: unit([0, 1, 2].map(i => u * a.n[i] + v * b.n[i] + w * c.n[i])), face: unit(cross(sub(b.p, a.p), sub(c.p, a.p))) };
  }
  throw new Error(`737: ${x}, ${y} is off the door's patch`);
};

/** the smooth patch of the body the front door was cut from: its corners as they are, ring by ring, and its faces */
function patch(skin, rings) {
  const corner = (x, y) => {
    for (const { mesh: m } of skin.prims) for (let i = 0; i < m.pos.length; i += 3) if (m.pos[i + 2] < -0.5 && Math.abs(m.pos[i] - x) < 0.02 && Math.abs(m.pos[i + 1] - y) < 0.006) return { p: [m.pos[i], m.pos[i + 1], m.pos[i + 2]], n: [m.nrm[i], m.nrm[i + 1], m.nrm[i + 2]] };
    throw new Error(`737: no corner of the body at ${x}, ${y}`);
  };
  const C = rings.flatMap((x, k) => ROWS[k].map(y => corner(x, y))), faces = [], n = ROWS[0].length;
  for (let k = 0; k < 2; k++) for (let r = 0; r + 1 < n; r++) {
    const [a, b, c, d] = [k * n + r, k * n + r + 1, (k + 1) * n + r, (k + 1) * n + r + 1];   // (rear upper, rear lower, front upper, front lower; the body's faces part along a to d)
    faces.push([a, d, c], [a, b, d]);
  }
  // turned to look out, to starboard
  for (const f of faces) { const [a, b, c] = f.map(q => C[q].p); if (cross(sub(b, a), sub(c, a))[2] > 0) f.reverse(); }
  return { C, faces };
}

/** the part that lies on one side of the body, by name; its middle, out along the body's normal there, and two axes on the skin */
const middle = m => { let lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < m.pos.length; i++) { lo[i % 3] = Math.min(lo[i % 3], m.pos[i]); hi[i % 3] = Math.max(hi[i % 3], m.pos[i]); } return lo.map((v, k) => (v + hi[k]) / 2); };
function frame(n) { const aft = unit(sub([1, 0, 0], n.map(v => v * n[0]))), up = cross(n, aft); return { n, aft, up: up[1] < 0 ? up.map(v => -v) : up }; }
/** a small part, a pane or a handle, moved to another place of the skin: laid on its surface corner by corner, `out` metres off it, with so much of its own `relief`; `side` 1 to port, -1 to starboard */
function lay(m, side, surface, [x, y], out, relief) {
  const c = middle(m), old = frame(unit([0, 1, 2].map(k => { let s = 0; for (let i = k; i < m.nrm.length; i += 3) if (side * m.nrm[i - k + 2] > 0) s += m.nrm[i]; return s; }))), on = surface(x, y), now = frame(on.n);
  let low = Infinity; for (let i = 0; i < m.pos.length; i += 3) low = Math.min(low, dot(sub([m.pos[i], m.pos[i + 1], m.pos[i + 2]], c), old.n));
  const P = new Float32Array(m.pos.length), N = new Float32Array(m.nrm.length);
  for (let i = 0; i < m.pos.length; i += 3) {
    const d = sub([m.pos[i], m.pos[i + 1], m.pos[i + 2]], c), a = dot(d, old.aft), u = dot(d, old.up), r = (dot(d, old.n) - low) * relief + out;
    const q = [0, 1, 2].map(k => on.p[k] + a * now.aft[k] + u * now.up[k]), s = surface(q[0], q[1]);
    for (let k = 0; k < 3; k++) P[i + k] = s.p[k] + r * s.n[k];
    const n = [m.nrm[i], m.nrm[i + 1], m.nrm[i + 2]], t = [dot(n, old.aft), dot(n, old.up), dot(n, old.n)];
    const w = unit([0, 1, 2].map(k => t[0] * now.aft[k] + t[1] * now.up[k] + t[2] * now.n[k])); for (let k = 0; k < 3; k++) N[i + k] = w[k];
  }
  return { ...m, pos: P, nrm: N };
}
/** a mesh of its own from a skin's corners, each with its texel `t` */
const skinOf = (C, faces) => ({ pos: Float32Array.from(C.flatMap(c => c.p)), nrm: Float32Array.from(C.flatMap(c => c.n)), uv: Float32Array.from(C.flatMap(c => c.t)), idx: Uint32Array.from(faces.flat()) });
/**
 * A hem round a panel, 15 mm on under the skin beside it and 3 mm below it, in the paint of the panel's edge: the library's panels and the body are laid
 * down in steps of their own when a model is packed, and the sky showed through their seams as a row of dots.
 */
export function hemmed(m) {
  const pos = [...m.pos], nrm = [...m.nrm], uv = [...m.uv], idx = [...m.idx], at = (l, i) => [l[3 * i], l[3 * i + 1], l[3 * i + 2]];
  for (const l of outlines(m)) {
    const n = l.length, first = pos.length / 3, out = i => unit(cross(sub(at(m.pos, l[(i + 1) % n]), at(m.pos, l[i])), at(m.nrm, l[i])));
    l.forEach((v, i) => { const [a, b, k, p] = [out((i + n - 1) % n), out(i), at(m.nrm, v), at(m.pos, v)], o = unit([a[0] + b[0], a[1] + b[1], a[2] + b[2]]); for (let q = 0; q < 3; q++) pos.push(p[q] + 0.015 * o[q] - 0.003 * k[q]); nrm.push(...k); uv.push(m.uv[2 * v], m.uv[2 * v + 1]); });
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; idx.push(first + i, first + j, l[j], first + i, l[j], l[i]); }
  }
  return { ...m, pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), uv: Float32Array.from(uv), idx: Uint32Array.from(idx) };
}
const partOf = (af, parts) => n => { const l = parts.filter(p => p.node.name === n); if (l.length !== 1) throw new Error(`${af}: ${l.length} parts named ${n}`); if (l[0].mi.length) throw new Error(`${af}: ${n} moves`); return l[0]; };

/** @param {string} af @param {any[]} parts the converter's parts, changed in place @returns {string} what it did */
export function frontDoor(af, parts) {
  const h = DOOR_HULLS[af], named = partOf(af, parts), skin = named('fuselage'), door = named('doorRF'), pane = named('doorRFWindowPane'), handle = named('dorrhfront.005'), n = ROWS[0].length;
  const { C, faces } = patch(skin, h.rings), surface = surfaceOf(C, faces);
  // the body's own faces inside the patch go
  const [xA, xB, xC] = h.rings, edge = (r, x) => { const k = x > xB ? 0 : 1, a = C[k * n + r].p, b = C[(k + 1) * n + r].p; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); }, last = n - 1;
  let gone = 0;
  for (const pr of skin.prims) {
    const m = pr.mesh, keep = [];
    for (let t = 0; t < m.idx.length; t += 3) {
      const f = [m.idx[t], m.idx[t + 1], m.idx[t + 2]];
      const inside = f.every(i => { const [x, y, z] = [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]]; return z < -0.5 && x < xA + 0.02 && x > xC - 0.02 && y < edge(0, x) + 0.004 && y > edge(last, x) - 0.004; });
      if (inside) gone++; else keep.push(...f);
    }
    pr.mesh = { ...m, idx: Uint32Array.from(keep) };
  }
  if (gone < 40) throw new Error(`${af}: only ${gone} faces of the body round the right front door`);
  // and come back whole, reading the tile
  // (the panel's own primitive, on the body's picture, carries them; the handle's hollow, the other one on two of the hulls, goes)
  const own = door.prims.find(pr => pr.mesh.idx.length / 3 < 100) || door.prims[0], was = door.prims.reduce((s, pr) => s + pr.mesh.idx.length / 3, 0);
  own.mesh = hemmed(skinOf(C.map(c => ({ ...c, t: tileAt(h, c.p[0], c.p[1]).map(v => v / 2048) })), faces));
  door.prims = [own];
  // the pane, laid on the new place's surface corner by corner, 5 mm out; the handle turned to it, its relief a third, on the drawn hollow
  const at = ([dx, y]) => [h.front + dx, y];
  pane.prims[0].mesh = lay(pane.prims[0].mesh, -1, surface, at(DOOR.window), 0.005, 0);
  handle.prims[0].mesh = lay(handle.prims[0].mesh, -1, surface, at(DOOR.handle), 0.003, 0.35);
  return `the right front door ${(h.front - (h.rings[0] + 0)).toFixed(2)} m from the first ring: ${gone} faces of the body and ${was} of the door made ${faces.length}`;
}

/**
 * The aft doors, metres aft of their front line and up: the middle of the outline's band, the middles of the window and of the handle. Measured on N964NN (left)
 * and N823NN (right) with a camera fitted to each photograph by the cabin windows, the fin's tip and the body's outline; the library has them 1.6 m tall
 * from a sill 0.15 m lower, the window 0.14 and the handle 0.23 m too low. The right one is the shorter by its opening, 1.65 m for 1.83 (N8826Q, N8939Q; Boeing's D6-58325).
 */
export const AFT_DOOR = { width: 0.75, foot: 0.21, top: { left: 2.04, right: 1.86 }, window: [0.375, 1.265], handle: [0.45, 1.04] };
/**
 * F-143. The panels of the aft doors, which close the holes the library cut into the body for them: made anew from their outlines, whole, without the
 * window's and the handle's hollows; the pane and the handle laid on them where the aircraft have them. The outline above a panel's top is on the body
 * itself: paint-737.mjs draws it on both. @returns {string} what it did
 */
export function aftDoors(af, parts) {
  const named = partOf(af, parts), said = [];
  for (const [name, glass, bar, side] of [['doorLR', 'doorLRWindowPane', 'Circle.006', 1], ['doorRR', 'doorRRWindowPane', 'doorrhrear', -1]]) {
    const door = named(name), pane = named(glass).prims[0], handle = named(bar).prims[0], tall = m => l => { const y = l.map(i => m.pos[3 * i + 1]); return Math.max(...y) - Math.min(...y) > 1.5; };
    const own = door.prims.find(pr => outlines(pr.mesh).some(tall(pr.mesh))), was = door.prims.reduce((s, pr) => s + pr.mesh.idx.length / 3, 0);
    if (!own) throw new Error(`${af}: ${name} has no outline of its own`);
    const m = own.mesh, C = outlines(m).find(tall(m)).map(i => ({ p: [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]], n: [m.nrm[3 * i], m.nrm[3 * i + 1], m.nrm[3 * i + 2]], t: [m.uv[2 * i], m.uv[2 * i + 1]] })), faces = closed(C), surface = surfaceOf(C, faces);
    own.mesh = hemmed(skinOf(C, faces)); door.prims = [own];
    const front = middle(pane.mesh)[0] - AFT_DOOR.window[0], at = ([dx, y]) => [front + dx, y];   // (the window stays where it was along the body)
    pane.mesh = lay(pane.mesh, side, surface, at(AFT_DOOR.window), 0.005, 0); handle.mesh = lay(handle.mesh, side, surface, at(AFT_DOOR.handle), 0.003, 0.35);
    said.push(`${was} faces made ${faces.length}`);
  }
  return `the aft doors, ${said.join(' and ')}`;
}
