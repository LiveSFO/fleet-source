// A library model's windows refitted to the airline's own aircraft (LS-452). A template's cabin is its first operator's, or
// a drawing's: our E195-E2 was built from the manufacturer's general figure, so its panes stand up to 0.4 m from where
// KLM's aircraft have theirs (0.7 m in the exits), its front doors 0.3 to 0.4 m too far forward, its flight deck's side
// windows a fifth too large, and its doors have panes KLM's haven't. A livery whose title, doors and white window frames are measured on photographs can't
// sit on that. The pair gets its own copy of the geometry (as plainparts.mjs and pylon.mjs do), full model and lite twin:
//  - the cabin's panes and their trims slid along the skin to the photographed stations and cut to the photographed size, the
//    trim showing behind and under the pane only, as the bright edge of the hole does; the panes in the doors out;
//  - the drawn door lines out, and the doors' handles (the livery paints its doors where they are); the aerials along the crown
//    to where the photographs have them, and the white dome behind the wing that the fleet has worn since 2024;
//  - the flight deck's glass cut anew to the photographed outlines, on the model's own skin;
//  - the airline's mark and the red line that marks the danger zone on the engines' cowls, which have no texture: some
//    hundreds of triangles laid on the cowl, in the mesh of the fin, whose picture has free patches for their colours.
// No draw call and no texture more than the template's, and some 10,000 triangles fewer. The template's own liveries keep
// the template's files. Everything is in the model's metres: x to starboard, y over the ground, z from the nose.
// A pair may ask for some of this only: StarFlyer's A320s (LS-486) keep the template's windows and glass; white aerials on a
// black crown show where they stand, so they go to the photographed places, and the A320neo gets the white satellite dome
// behind its wing, on a black seat. Aer Lingus's A320s, A321neos and A330-300s (LS-463) likewise: their aerials, and the dome that
// each of its A321neos and A330s has.
import { OUTLINES, LONG, HIGH } from './trace/klm-logo.mjs';

/** the aerials along StarFlyer's crowns: [the template's place, theirs], alike on JA20MC, JA25MC, JA28MC and JA29MC within 0.15 m */
const SFJ_AERIALS = { AVA_surface: [[5.839, 5.48], [21.695, 28.125], [24.364, 21.57]] };
/** and along Aer Lingus's, alike on EI-NSE, EI-DEO, EI-LRH and EI-XLV within 6 cm (the A321neos' 6.93 m further aft behind the wing) */
const EIN_AERIALS = [[5.839, 5.5], [24.364, 21.75], [21.695, 28.15]];
/** on JetBlue's A321s, which Philippine Airlines' stand on */
const PAL_AERIALS = [[7.299, 5.5], [31.885, 28.67], [27.288, 35.1]];
/**
 * By pair ("<type>|<airline>", reverse.mjs), each of them left out where the template is right:
 * - panes: the cabin's windows. `materials`: those of their round pieces, the glass and the trim, each with its width and height
 *   against the template's and how far aft and up it sits from the window's middle (m); `row`: the heights they lie between;
 *   `least`: a piece shorter than this (m along the body) is a door's or an exit's little pane and goes; `at`: where the
 *   others go, in order from the nose, both sides alike; `exits`: of these, the ones in the over-wing exits: [number, width
 *   and height against the others', up (m)]
 * - tint: a material's own colour on this airline's (sRGB)
 * - drop: materials whose parts go
 * - small: by material, single pieces no longer than 0.8 m, by the station of their middle: [where it is, where it
 *   goes, or null for out]. A piece that stays keeps its height over the crown
 * - hull, axis: without `glass`, the skin's material and the height its angles are taken round. The aerials are of this skin here,
 *   so it is measured without its pieces shorter than a metre
 * - dome: a smooth white dome on the crown, over a satellite aerial, in the material `on`: from station `from` to `to`, `half` its width at
 *   the widest and `high` over the crown at the highest, `widest` and `highest` how far along those are; `round`: how the width and the
 *   height fall off, each ahead and behind, and the height across; `rim`: how far up from the skin to the crown its edge stands; `seat`: the
 *   material of the strip under its edge where that isn't the dome's own, `foot` how wide it stands on the skin against the edge; `rough`: how dull its
 *   paint is, where the material is glossier (a dome's shows no glint in the sun)
 * - weld: by material, corners onto the skin's nearest where they miss it by less than this (m). One of the library's A320neo's cockpit glass misses the hull's
 *   opening by 6 mm: a slit through which a lit cabin window of the other side showed at night, a bright speck on a black nose
 * - shut: the skin's open end at the nose's tip is closed (1.5 by 2.7 cm, seen as a pale dot where the paint there is dark)
 * - glass: the flight deck's: its material; `lift`: how far off the skin (m); `skin`: the skin's material; `axis`: the height the outlines' angles are
 *   taken round; `outlines`: rings of [station, degrees from the keel], one side's; the other's are the same
 * - marks: on the outer face of the engines' cowls (`on` their material, `beyond` this |x|), `lift` m off it: `into`: the textured
 *   mesh that takes them, `size` its picture's; the word: `foot` the height of its foot, `fore` and `aft` its ends, `ink` the
 *   middle of its colour's patch on the picture (px; reverse.mjs ATLAS_FILL paints the patches); `line`: the red line, [station,
 *   height] from its top down, `wide` m, and its patch; `signs`: small flat shapes ahead of it, and theirs; `inner`: the line and
 *   the signs on the cowls' inner faces too, within these |x|
 */
export const REFIT = {
  // (the dome: fitted to its outline on three photographs, JA29MC's left side (2025), JA28MC's right (2023) and JA28MC's left from behind (2024;
  // LS-486's card names them): within 3 cm of all three, 5 cm at the edge in the last)
  'A20N|SFJ': {
    hull: 'AVA_surface', axis: 4, small: SFJ_AERIALS, weld: { glass_cockpit: 0.01 }, tint: { DefaultWhite_surface: [238, 239, 241] },
    dome: { on: 'DefaultWhite_surface', seat: 'ac3dmat12_surface', from: 24.59, to: 27.23, half: 0.91, high: 0.375, widest: 0.486, highest: 0.309, round: [[0.628, 1.361], [0.779, 0.754], 0.588], rim: 0.775, foot: 0.96, rough: 0.6 }
  },
  'A320|SFJ': { hull: 'AVA_surface', axis: 4, small: SFJ_AERIALS, weld: { glass_cockpit: 0.01 } },
  'A20N|EIN': { hull: 'AVA_surface', axis: 4, small: { AVA_surface: EIN_AERIALS }, weld: { glass_cockpit: 0.01 } },
  'A320|EIN': { hull: 'AAL_surface', axis: 4, small: { AAL_surface: EIN_AERIALS }, weld: { glass_cockpit: 0.01 } },
  // (the dome: fitted to its outline on EI-LRH's left side and EI-XLV's right, tools/fleet/trace/credits/EIN-A21N.json: within 2 cm of both, 4 cm at its aft end)
  'A21N|EIN': {
    hull: 'AAL_surface', axis: 4, small: { AAL_surface: [[7.299, 5.5], [31.885, 28.69], [27.288, 35.13]] }, weld: { AAL_cockpit: 0.01 }, tint: { DefaultWhite_surface: [238, 240, 242] },
    dome: { on: 'DefaultWhite_surface', seat: 'ac3dmat12_surface', from: 31.87, to: 34.22, half: 0.67, high: 0.372, widest: 0.2, highest: 0.465, round: [[0.22, 0.3], [0.4, 1.52], 0.8], rim: 0.19, foot: 0.98, rough: 0.6 }
  },
  // Philippine Airlines' (LS-464): the aerials within 8 cm of where Aer Lingus's stand, on RP-C9934, RP-C9930, RP-C9935 and RP-C9903 and on RP-C8614 and RP-C8604. The neos' dome: fitted to its outline
  // on RP-C9934's left side and on RP-C9935's and RP-C9930's right ones (tools/fleet/trace/credits/PAL-A21N.json), within 3 cm but at its steep front; the A321ceos and the A320s have none
  'A321|PAL': { hull: 'jetBlue_surface', axis: 4, small: { jetBlue_surface: PAL_AERIALS } },
  'A21N|PAL': {
    hull: 'jetBlue_surface', axis: 4, small: { jetBlue_surface: PAL_AERIALS }, tint: { DefaultWhite_surface: [238, 240, 242] },
    dome: { on: 'DefaultWhite_surface', seat: 'DoorInterior.002_surface', from: 31.55, to: 34.14, half: 0.51, high: 0.362, widest: 0.405, highest: 0.388, round: [[0.68, 0.66], [0.58, 0.93], 0.34], rim: 0.17, foot: 0.96, rough: 0.6 }
  },
  'A320|PAL': { hull: 'AAL_surface', axis: 4, small: { AAL_surface: EIN_AERIALS }, weld: { glass_cockpit: 0.01 } },
  // (the dome: fitted to its outline on EI-FNG's left side, twice, and EI-FNH's right, tools/fleet/trace/credits/EIN-A333.json: within 5 cm; the front aerial to where all three have it. A third,
  // smaller one 46.8 m from the nose is left out: the library's A330 has two)
  // RP-C8786 has no Aer Lingus satellite dome.
  'A333|PAL': {
    hull: '323_blank_surface', axis: 5.33, small: { 'pw_extra_surface.001': [[8.616, 9.4]] }, tint: { ac3dmat1_surface: [240, 241, 243] }
  },
  'A333|EIN': {
    hull: '323_blank_surface', axis: 5.33, small: { 'pw_extra_surface.001': [[8.616, 9.4]] }, tint: { ac3dmat1_surface: [238, 240, 242] },
    dome: { on: 'ac3dmat1_surface', seat: 'ac3dmat0_surface', from: 43.12, to: 45.63, half: 0.67, high: 0.394, widest: 0.552, highest: 0.329, round: [[1.264, 2.5], [0.974, 0.993], 0.8], rim: 0.1, foot: 0.96, rough: 0.6 }
  },
  'E295|KLM': {
    // (PH-NXA's port side and PH-NXE's starboard one agree within 2 cm; trace/profiles/KLM-E295.mjs names the photographs)
    panes: {
      materials: { 'Smoked passenger glazing': [0.773, 0.831, -0.02, 0.02], 'Window trim': [0.8, 0.845, 0, 0.003] }, row: [3.6, 4.7], least: 0.33, exits: [[12, 1, 0.94, 0.012], [13, 1, 0.94, 0.012]],
      at: [6.56, 7.37, 8.17, 8.97, 9.78, 10.58, 11.53, 12.36, 13.18, 13.99, 14.8, 15.61, 16.625, 17.625, 18.55, 19.42, 20.27, 21.07, 21.86, 22.65, 23.45, 24.25, 25.06, 26.24, 27.05, 27.87, 28.7, 29.52, 30.33, 31.13, 31.93]
    },
    drop: ['Door perimeter'],
    small: {   // (the doors' and exits' handles and a probe under the flight deck; the aerials, three of them on the real crown)
      'Machined and painted steel': [[4.43, null], [4.88, null], [16.85, null], [17.87, null], [33.43, null]], 'Polished leading edge': [[2.41, null]],
      'Gloss painted composite': [[6.28, null], [12, 9.84], [23.99, 28.8], [27.26, 33.06]]
    }, tint: { 'Window trim': [206, 214, 220] }, shut: true,
    // (on every roof that shows in a photograph since November 2024; its outline on PH-NXT's left side (Charles, CC BY 2.0) and PH-NXW's from
    // ahead and above (VynedJ, CC BY 4.0) both within a pixel, 2 to 3 cm)
    dome: { on: 'Gloss painted composite', from: 25.23, to: 27.69, half: 0.725, high: 0.39, widest: 0.36, highest: 0.36, round: [[0.5, 1.12], [0.9, 1.29], 0.6], rim: 0.48 },
    glass: {
      material: 'Smoked flight deck glazing', skin: 'Fuselage paint', lift: 0.013, axis: 3.6,
      outlines: [
        [[1.64, 173.6], [1.665, 164.3], [1.715, 154.3], [1.785, 142.7], [1.87, 133.9], [1.975, 127.2], [2.09, 121.5], [2.2, 117.2], [2.262, 115.6], [2.285, 115.8], [2.31, 116.8], [2.36, 120.4], [2.44, 127.1], [2.52, 134.2], [2.6, 141.1], [2.638, 144.7], [2.642, 146], [2.63, 147.5], [2.56, 153.8], [2.51, 160.8], [2.475, 168.5], [2.455, 176.3]],
        [[2.735, 139.7], [2.765, 139.9], [2.85, 137.7], [2.95, 135.2], [3.06, 132.9], [3.15, 131.4], [3.19, 130.5], [3.208, 129.1], [3.212, 123.9], [3.21, 117.3], [3.2, 109.6], [3.19, 107.9], [3.165, 107.1], [3.12, 107.1], [3, 107.8], [2.85, 109], [2.7, 110.8], [2.57, 112.4], [2.495, 114.7], [2.478, 116], [2.478, 118.3], [2.505, 123], [2.59, 130.3], [2.68, 136.9]]
      ]
    },
    marks: {
      on: 'Gloss painted composite', beyond: 5.2, inner: [3.2, 4.84], into: 'Tail paint and markings', size: [2048, 512], lift: 0.008, foot: 1.828, fore: 14.542, aft: 15.284, ink: [80, 80],
      line: { at: [[14.607, 1.79], [14.594, 1.63], [14.585, 1.45], [14.571, 1.27], [14.555, 1.09], [14.54, 0.955]], wide: 0.032, ink: [144, 80] },
      signs: { rings: [[[14.375, 1.6], [14.468, 1.562], [14.468, 1.639]], [[14.265, 1.6], [14.29, 1.56], [14.332, 1.56], [14.315, 1.6], [14.332, 1.64], [14.29, 1.64]]], ink: [208, 80] }
    }
  }
};

const N = { 5120: Int8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array };
/** a glTF's parts as arrays in metres: { node, material, pos, nor, uv, idx } */
export function read(g, bin, MO) {
  const memo = new Map(), view = i => {
    if (!memo.has(i)) {
      const e = g.bufferViews[i].extensions.EXT_meshopt_compression, out = new Uint8Array(e.count * e.byteStride);
      MO.MeshoptDecoder.decodeGltfBuffer(out, e.count, e.byteStride, new Uint8Array(bin.buffer, bin.byteOffset + e.byteOffset, e.byteLength), e.mode, e.filter || 'NONE');
      memo.set(i, { out, stride: e.byteStride });
    }
    return memo.get(i);
  };
  const array = (acc, n) => { const a = g.accessors[acc], { out, stride } = view(a.bufferView), T = N[a.componentType], raw = new T(out.buffer), st = stride / T.BYTES_PER_ELEMENT; return Float64Array.from({ length: a.count * n }, (_, k) => raw[Math.floor(k / n) * st + (k % n)]); };
  return g.nodes.filter(n => 'mesh' in n).map(node => {
    const p = g.meshes[node.mesh].primitives[0], T = node.translation || [0, 0, 0], S = node.scale || [1, 1, 1], uv = p.attributes.TEXCOORD_0;
    return { node, prim: p, material: g.materials[p.material].name, still: !(node.extras && node.extras.m), pos: array(p.attributes.POSITION, 3).map((v, k) => T[k % 3] + S[k % 3] * v), nor: array(p.attributes.NORMAL, 3).map(v => Math.max(-1, v / 127)), uv: uv === undefined ? null : array(uv, 2), idx: Array.from(array(p.indices, 1)) };
  });
}
/** the skin's half section at a station: lines [[x, y], [x, y]] of one side (`side` −1 port, 1 starboard) */
function sections({ pos, idx }) {
  const cells = new Map();
  for (let t = 0; t < idx.length; t += 3) { const z = [0, 1, 2].map(j => pos[3 * idx[t + j] + 2]); for (let k = Math.floor(Math.min(...z) * 10); k <= Math.floor(Math.max(...z) * 10); k++) (cells.get(k) || cells.set(k, []).get(k)).push(t); }
  return (z, side) => {
    const out = [];
    for (const t of cells.get(Math.floor(z * 10)) || []) {
      const v = [0, 1, 2].map(j => pos.subarray(3 * idx[t + j], 3 * idx[t + j] + 3)), q = [];
      for (let e = 0; e < 3; e++) { const a = v[e], b = v[(e + 1) % 3]; if ((a[2] <= z) !== (b[2] <= z)) { const k = (z - a[2]) / (b[2] - a[2]); q.push([a[0] + k * (b[0] - a[0]), a[1] + k * (b[1] - a[1])]); } }
      if (q.length === 2 && ((q[0][0] + q[1][0]) * side >= 0 || q[0][0] * q[1][0] < 0)) out.push(q);   // (a face over the middle line is both sides': the library's A330 has one along its crown)
    }
    return out;
  };
}
/** the skin seen from an axis at the height `axis`: (station, degrees from the keel, side) → [x, y] */
export const skinFrom = (cut, axis) => (z, deg, side) => {
  const a = deg * Math.PI / 180, dx = side * Math.sin(a), dy = -Math.cos(a); let best = null;
  for (const [[ax, ay], [bx, by]] of cut(z, side)) {
    const ex = bx - ax, ey = by - ay, d = dx * ey - dy * ex; if (Math.abs(d) < 1e-9) continue;
    const r = (ax * ey - (ay - axis) * ex) / d, k = (ax * dy - (ay - axis) * dx) / d; if (r > 0 && k >= -1e-3 && k <= 1.001 && (!best || r > best)) best = r;
  }
  return best && [best * dx, axis + best * dy];
};
/** the skin's |x| at a station and a height */
const halfAt = cut => (z, y, side) => { let best = NaN; for (const [a, b] of cut(z, side)) if ((a[1] <= y) !== (b[1] <= y)) { const x = Math.abs(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); if (!(best >= x)) best = x; } return best; };

/** a mesh's connected pieces (corners at one place are one): lists of triangles' first indices */
function pieces({ pos, idx }) {
  const at = new Map(), up = Array.from({ length: pos.length / 3 }, (_, i) => { const k = `${pos[3 * i].toFixed(4)},${pos[3 * i + 1].toFixed(4)},${pos[3 * i + 2].toFixed(4)}`; if (!at.has(k)) at.set(k, i); return at.get(k); });
  const find = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let t = 0; t < idx.length; t += 3) { const a = find(idx[t]); up[find(idx[t + 1])] = a; up[find(idx[t + 2])] = a; }
  const out = new Map(); for (let t = 0; t < idx.length; t += 3) { const k = find(idx[t]); (out.get(k) || out.set(k, []).get(k)).push(t); }
  return [...out.values()];
}
/** a piece's corners and its box, [z0, z1, y0, y1], and its middle's x */
const boxOf = (part, tris) => {
  const v = new Set(tris.flatMap(t => [part.idx[t], part.idx[t + 1], part.idx[t + 2]])), box = [9e9, -9e9, 9e9, -9e9, 0];
  for (const i of v) { const [x, y, z] = part.pos.subarray(3 * i, 3 * i + 3); box[0] = Math.min(box[0], z); box[1] = Math.max(box[1], z); box[2] = Math.min(box[2], y); box[3] = Math.max(box[3], y); box[4] += x / v.size; }
  return { v, box };
};
/** a mesh without its pieces shorter than a metre (aerials) */
const long = p => ({ pos: p.pos, idx: pieces(p).filter(tris => { const { box } = boxOf(p, tris); return box[1] - box[0] >= 1; }).flatMap(tris => tris.flatMap(t => [p.idx[t], p.idx[t + 1], p.idx[t + 2]])) });
const keepOnly = (part, tris) => { part.idx = tris.flatMap(t => [part.idx[t], part.idx[t + 1], part.idx[t + 2]]); };

/** the cabin's panes and trims to their stations; returns how many went and the furthest a pane moved */
function slide(part, o, half) {
  const [y0, y1] = o.row, [wide, high, aft, up] = o.materials[part.material], keep = [], rows = { '-1': [], 1: [] }; let gone = 0, most = 0;
  for (const tris of pieces(part)) {
    const { v, box } = boxOf(part, tris);
    if (box[2] < y0 || box[3] > y1) { keep.push(...tris); continue; }   // (not in the windows' row: the trims' other pieces, lamps under the body)
    if (box[1] - box[0] < o.least) { gone++; continue; }
    keep.push(...tris); rows[Math.sign(box[4])].push({ v, z: (box[0] + box[1]) / 2, y: (box[2] + box[3]) / 2 });
  }
  for (const side of [-1, 1]) {
    const row = rows[side].sort((a, b) => a.z - b.z); if (row.length !== o.at.length) throw new Error(`refit: ${part.material} has ${row.length} panes on one side, ${o.at.length} stations`);
    row.forEach((p, n) => {
      const [, w, h, rise] = o.exits.find(e => e[0] === n) || [n, 1, 1, 0]; most = Math.max(most, Math.abs(o.at[n] - p.z));
      for (const i of p.v) { const q = part.pos.subarray(3 * i, 3 * i + 3), z = o.at[n] + aft + (q[2] - p.z) * w * wide, y = p.y + rise + up + (q[1] - p.y) * h * high, was = half(q[2], q[1], side), now = half(z, y, side); if (!(was > 0 && now > 0)) throw new Error('refit: a pane off the skin'); q[0] += side * (now - was); q[1] = y; q[2] = z; }
    });
  }
  keepOnly(part, keep); return { gone, most };
}

/** single small pieces out, or along the crown; returns how many it found and whether the part changed */
function tidy(part, list, crown) {
  const keep = []; let found = 0;
  for (const tris of pieces(part)) {
    const { v, box } = boxOf(part, tris), z = (box[0] + box[1]) / 2, [, to] = (box[1] - box[0] < 0.8 && box[2] > 3 && list.find(q => Math.abs(q[0] - z) < 0.03)) || [];
    if (to !== undefined) found++; if (to === null) continue;
    keep.push(...tris); if (to) { const up = crown(to) - crown(z); for (const i of v) { part.pos[3 * i + 1] += up; part.pos[3 * i + 2] += to - z; } }
  }
  if (found) keepOnly(part, keep); return found;
}

/** a part's corners onto the skin's nearest where they miss it by less than `within` (m); returns how many moved */
function weld(part, skin, within) {
  const used = [...new Set(skin.idx)]; let moved = 0;
  for (let i = 0; i < part.pos.length; i += 3) {
    let best = within, at = -1; for (const k of used) { const d = Math.hypot(skin.pos[3 * k] - part.pos[i], skin.pos[3 * k + 1] - part.pos[i + 1], skin.pos[3 * k + 2] - part.pos[i + 2]); if (d < best) { best = d; at = k; } }
    if (at >= 0 && best > 1e-4) { part.pos.set(skin.pos.subarray(3 * at, 3 * at + 3), i); moved++; }
  }
  return moved;
}

/** the skin's open end at the nose's tip closed with a fan over its ring (`more`: the skin's own corners stay as they are); returns how many faces that took */
function shut(part) {
  const at = new Map(); for (const i of new Set(part.idx)) if (part.pos[3 * i + 2] < 1e-4) at.set(`${part.pos[3 * i].toFixed(4)},${part.pos[3 * i + 1].toFixed(4)}`, i);
  const ring = [...at.values()], mid = c => ring.reduce((s, i) => s + part.pos[3 * i + c], 0) / ring.length, [mx, my] = [mid(0), mid(1)], turn = i => Math.atan2(part.pos[3 * i + 1] - my, part.pos[3 * i] - mx);
  ring.sort((a, b) => turn(a) - turn(b)); const fan = []; for (let i = 1; i + 1 < ring.length; i++) fan.push(ring[0], ring[i + 1], ring[i]);   // (facing ahead, down the z axis)
  part.more = fan; return fan.length / 3;
}

/** the skin's height over a station and an |x| */
const roofAt = cut => (z, x) => { let best = NaN; for (const [a, b] of cut(z, 1)) if ((a[0] <= x) !== (b[0] <= x)) { const y = a[1] + (x - a[0]) / (b[0] - a[0]) * (b[1] - a[1]); if (!(best >= y)) best = y; } return best; };
/** a dome on the crown: a net from end to end and rim to rim, and a strip from its rim in under it down to the skin (in the part `seat`); returns its faces */
function dome(part, o, over, rows, cols, seat = part) {
  const roof = (z, x) => over(z, Math.max(1e-6, x));   // (off the middle line by a hair: the halves of a skin meet there)
  const along = Array.from({ length: rows + 1 }, (_, i) => (1 - Math.cos(Math.PI * i / rows)) / 2), fall = (t, top, [ahead, behind]) => (t < top ? (1 - ((top - t) / top) ** 2) ** ahead : (1 - ((t - top) / (1 - top)) ** 2) ** behind), foot = o.foot || 0.88, faces = () => (part.idx.length + (seat === part ? 0 : seat.idx.length)) / 3, was = faces();
  const ribs = along.map(t => { const z = o.from + (o.to - o.from) * t, w = o.half * fall(t, o.widest, o.round[0]), crown = roof(z, 0), skin = roof(z, w); return { z, w, rim: skin + o.rim * (crown - skin), top: crown + o.high * fall(t, o.highest, o.round[1]) }; });
  const net = (into, points, out) => {   // (rows of points; a corner's normal is its faces' mean, turned the way `out` says)
    const at = points.map(row => row.map(p => { const key = p.map(v => v.toFixed(5)).join(); return { p, key }; })), sum = new Map(), faces = [];
    for (let i = 0; i + 1 < at.length; i++) for (let j = 0; j + 1 < at[i].length; j++) for (const f of [[at[i][j], at[i + 1][j], at[i][j + 1]], [at[i][j + 1], at[i + 1][j], at[i + 1][j + 1]]]) {
      const [a, b, c] = f.map(q => q.p), u = b.map((v, k) => v - a[k]), w = c.map((v, k) => v - a[k]); let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; if (Math.hypot(...n) < 1e-9) continue;
      if (n.reduce((s, v, k) => s + v * out(a)[k], 0) < 0) n = n.map(v => -v); faces.push(f); for (const q of f) { const m = sum.get(q.key) || sum.set(q.key, [0, 0, 0]).get(q.key); n.forEach((v, k) => { m[k] += v; }); }
    }
    const seen = new Map(), pos = [], nor = [], first = into.pos.length / 3, idx = faces.flat().map(q => { if (!seen.has(q.key)) { const n = sum.get(q.key), m = Math.hypot(...n); seen.set(q.key, first + pos.length / 3); pos.push(...q.p); nor.push(...n.map(v => v / m)); } return seen.get(q.key); }), from = into.idx.length;
    into.pos = Float64Array.from([...into.pos, ...pos]); into.nor = Float64Array.from([...into.nor, ...nor]); into.idx = [...into.idx, ...idx]; wind(into, from);
  };
  net(part, ribs.map(r => Array.from({ length: cols + 1 }, (_, j) => { const v = Math.sin(Math.PI * (j / cols - 0.5)); return [v * r.w, r.rim + (r.top - r.rim) * Math.max(0, 1 - v * v) ** o.round[2], r.z]; })), () => [0, 1, 0]);
  for (const side of [-1, 1]) net(seat, ribs.map(r => [[side * r.w, r.rim, r.z], [side * r.w * foot, roof(r.z, r.w * foot) - 0.01, r.z]]), () => [side, -1, 0]);
  return faces() - was;
}

/** where a ring of points crosses a level: its least and greatest station there */
const across = (ring, a) => { const z = []; for (let i = 0; i < ring.length; i++) { const [p, q] = [ring[i], ring[(i + 1) % ring.length]]; if ((p[1] <= a) !== (q[1] <= a)) z.push(p[0] + (a - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); } return [Math.min(...z), Math.max(...z)]; };
/** the flight deck's panes anew: nets on the skin, `rows` by `cols` cells each, both sides */
function glaze(part, o, skin, rows, cols) {
  const pos = [], nor = [], idx = [];
  for (const side of [-1, 1]) for (const ring of o.outlines) {
    const lo = Math.min(...ring.map(p => p[1])), hi = Math.max(...ring.map(p => p[1])), first = pos.length / 3;
    const spot = (z, a) => { const p = skin(z, a, side); if (!p) throw new Error(`refit: no skin at ${z}, ${a}`); return [p[0], p[1], z]; };
    for (let r = 0; r <= rows; r++) {
      const a = lo + (hi - lo) * Math.min(0.9985, Math.max(0.0015, (1 - Math.cos(Math.PI * r / rows)) / 2)), [z0, z1] = across(ring, a);
      for (let c = 0; c <= cols; c++) {
        const z = z0 + (z1 - z0) * c / cols, p = spot(z, a), u = [0, 1, 2].map(k => spot(z + 0.03, a)[k] - spot(z - 0.03, a)[k]), w = [0, 1, 2].map(k => spot(z, Math.min(179.5, a + 2))[k] - spot(z, a - 2)[k]);
        let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const m = Math.hypot(...n) * Math.sign(n[0] * p[0] + n[1] * (p[1] - o.axis) || 1); n = n.map(v => v / m);
        pos.push(...p.map((v, k) => v + o.lift * n[k])); nor.push(...n);
      }
    }
    const at = (r, c) => first + r * (cols + 1) + c;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const [a, b, d, e] = [at(r, c), at(r, c + 1), at(r + 1, c), at(r + 1, c + 1)]; idx.push(...(side > 0 ? [a, d, b, b, d, e] : [a, b, d, b, e, d])); }
  }
  Object.assign(part, { pos: Float64Array.from(pos), nor: Float64Array.from(nor), idx }); wind(part);
}
/** triangles wound so that their normals point the way their corners' do */
function wind(part, from = 0) {
  const { pos, nor, idx } = part;
  for (let t = from; t < idx.length; t += 3) {
    const [a, b, c] = [0, 1, 2].map(j => pos.subarray(3 * idx[t + j], 3 * idx[t + j] + 3)), u = [0, 1, 2].map(k => b[k] - a[k]), w = [0, 1, 2].map(k => c[k] - a[k]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    if ([0, 1, 2].reduce((s, k) => s + n[k] * nor[3 * idx[t] + k], 0) < 0) { const x = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = x; }
  }
}

const area = P => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
/** an outline cut into triangles (its ears, one after another) */
export function ears(ring) {
  const P = area(ring) > 0 ? ring.slice() : ring.slice().reverse(), out = [], turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (let guard = 0; P.length > 3 && guard < 5000; guard++) {
    const i = P.findIndex((b, k) => { const a = P[(k + P.length - 1) % P.length], c = P[(k + 1) % P.length]; return turn(a, b, c) > 1e-9 && !P.some(p => p !== a && p !== b && p !== c && turn(a, b, p) >= 0 && turn(b, c, p) >= 0 && turn(c, a, p) >= 0); });
    if (i < 0) break; out.push([P[(i + P.length - 1) % P.length], P[i], P[(i + 1) % P.length]]); P.splice(i, 1);
  }
  out.push(P); return out;
}
/** a polygon kept inside a triangle (both counter-clockwise) */
function clip(P, T) {
  for (let e = 0; e < 3 && P.length; e++) {
    const [ax, ay] = T[e], [bx, by] = T[(e + 1) % 3], d = p => (bx - ax) * (p[1] - ay) - (by - ay) * (p[0] - ax), out = [];
    P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = d(p), b = d(q); if (a >= 0) out.push(p); if ((a >= 0) !== (b >= 0)) { const k = a / (a - b); out.push([p[0] + k * (q[0] - p[0]), p[1] + k * (q[1] - p[1])]); } }); P = out;
  }
  return P;
}
/** shapes laid on a face of a cowl: `shapes` are [outline in (station, height), patch]; `within` the face's |x|, `face` 1 the outer one, -1 the inner */
function lay(into, cowls, side, shapes, within, lift, uvOf, face = 1) {
  const { pos, nor, uv, idx } = into, add = { pos: Array.from(pos), nor: Array.from(nor), uv: Array.from(uv) }, was = idx.length;
  const T = cowls.flatMap(c => { const out = []; for (let t = 0; t < c.idx.length; t += 3) { const i = [c.idx[t], c.idx[t + 1], c.idx[t + 2]]; if (i.every(k => c.pos[3 * k] * side > within[0] && c.pos[3 * k] * side < within[1] && c.nor[3 * k] * side * face > 0.12)) out.push(i.map(k => ({ p: c.pos.subarray(3 * k, 3 * k + 3), n: c.nor.subarray(3 * k, 3 * k + 3) }))); } return out; });
  for (const [ring, patch] of shapes) for (const ear of ears(ring)) for (const t of T) {
    const flat = t.map(v => [v.p[2], v.p[1]]), F = area(flat) > 0 ? t : [t[0], t[2], t[1]], f = F.map(v => [v.p[2], v.p[1]]), A = 2 * area(f); if (Math.abs(A) < 1e-9) continue;
    const Q = clip(ear, f); if (Q.length < 3 || Math.abs(area(Q)) < 1e-7) continue;
    const first = add.pos.length / 3;
    for (const [z, y] of Q) {
      const k = [0, 1, 2].map(e => { const a = f[(e + 1) % 3], b = f[(e + 2) % 3]; return ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (z - a[0])) / A; }), mix = key => [0, 1, 2].map(c => F.reduce((s, v, e) => s + k[e] * v[key][c], 0)), n = mix('n'), m = Math.hypot(...n), p = mix('p');
      add.pos.push(...p.map((v, c) => v + lift * n[c] / m)); add.nor.push(...n.map(v => v / m)); add.uv.push(...uvOf(patch));
    }
    for (let i = 1; i + 1 < Q.length; i++) idx.push(first, first + i, first + i + 1);
  }
  into.pos = Float64Array.from(add.pos); into.nor = Float64Array.from(add.nor); into.uv = Float64Array.from(add.uv); wind(into, was); return (idx.length - was) / 3;
}

/** the airline's mark, the red line and its signs on the engines' cowls; returns their faces */
function brand(g, parts, cowls, M, touched) {
  const into = parts.find(p => p.material === M.into), tf = g.materials[into.prim.material].pbrMetallicRoughness.baseColorTexture.extensions.KHR_texture_transform, k = (M.aft - M.fore) / LONG;
  let marks = 0; const uvOf = patch => [0, 1].map(c => (patch[c] / M.size[c] - tf.offset[c]) / tf.scale[c]);
  for (const side of [-1, 1]) {
    // (the word goes up along the cowl, which leans in above its middle: a height there is less than the way up to it)
    const face = cowls.map(sections), z = (M.fore + M.aft) / 2, out = y => Math.max(...face.map(c => halfAt(c)(z, y, side)).filter(x => x > 0)), way = [[0, M.foot]];
    for (let y = M.foot; way.at(-1)[0] < k * HIGH; y += 0.01) way.push([way.at(-1)[0] + Math.hypot(0.01, out(y + 0.01) - out(y)), y + 0.01]);
    const climb = d => { const i = Math.max(1, way.findIndex(w => w[0] >= d)), [a, b] = [way[i - 1], way[i]]; return a[1] + (d - a[0]) / (b[0] - a[0]) * (b[1] - a[1]); };
    const word = OUTLINES.map(P => [P.map(([x, y]) => [side < 0 ? M.fore + k * x : M.aft - k * x, climb(k * y)]), M.ink]), h = M.line.wide / 2;
    const line = M.line.at.slice(1).map((q, i) => { const p = M.line.at[i]; return [[[q[0] - h, q[1]], [q[0] + h, q[1]], [p[0] + h, p[1]], [p[0] - h, p[1]]], M.line.ink]; });
    const danger = [...line, ...M.signs.rings.map(P => [P, M.signs.ink])]; marks += lay(into, cowls, side, [...word, ...danger], [M.beyond, Infinity], M.lift, uvOf);
    if (M.inner) marks += lay(into, cowls, side, danger, M.inner, M.lift, uvOf, -1);
  }
  touched.add(into); return marks;
}

/**
 * @param {any} g the glTF (changed in place) @param {Buffer} bin its geometry file (buffers[0]) @param {any} MO meshopt()
 * @param {any} o the pair's entry in REFIT @param {{ g: any, bin: Buffer }} full the full model, whose skin and cowls both twins are laid on
 * @param {boolean} [lite] the lite twin: coarser glass
 * @returns {{ bin: Buffer, parts: number, faces: number, gone: number, most: number, marks: number }} the new geometry file; the parts and
 *   the faces it has fewer; the panes left out, the furthest one moved (m), the marks' faces
 */
export function refit(g, bin, MO, o, full, lite = false) {
  const parts = read(g, bin, MO), solid = full.g === g ? parts : read(full.g, full.bin, MO), skin = solid.find(p => p.material === (o.hull || o.glass.skin) && (!o.hull || p.still)), cut = sections(o.hull ? long(skin) : skin), axis = o.axis || o.glass.axis, before = parts.reduce((s, p) => s + p.idx.length / 3, 0), touched = new Set();
  let gone = 0, most = 0, marks = 0; const half = halfAt(cut);
  // (the skin and the cowls as they were: the twin that is the full model itself is changed below)
  const cowls = o.marks ? solid.filter(p => p.material === o.marks.on && p.still).map(p => ({ pos: p.pos.slice(), nor: p.nor.slice(), idx: p.idx.slice() })) : [];
  if (o.panes) for (const p of parts) if (o.panes.materials[p.material] && p.still) { const r = slide(p, o.panes, half); gone += r.gone; most = Math.max(most, r.most); touched.add(p); }
  const crown = z => skinFrom(cut, axis)(z, 179.9, 1)[1];
  for (const [name, list] of Object.entries(o.small || {})) { let found = 0; for (const p of parts) if (p.material === name && p.still) { const n = tidy(p, list, crown); if (n) touched.add(p); found += n; } if (!found && !lite) throw new Error(`refit: none of ${name}'s small pieces found`); }
  for (const [name, within] of Object.entries(o.weld || {})) { const own = parts.find(p => p.material === o.hull && p.still); let n = 0; for (const p of parts) if (p.material === name && p.still) { const k = weld(p, own, within); if (k) touched.add(p); n += k; } if (!n && !lite) throw new Error(`refit: ${name} misses no corner of the skin`); }
  if (o.shut) { if (!shut(parts.find(p => p.material === o.glass.skin && p.still)) && !lite) throw new Error('refit: no open end at the nose'); }
  if (o.dome) { const [on, seat] = [o.dome.on, o.dome.seat || o.dome.on].map(m => parts.find(p => p.material === m && p.still)); dome(on, o.dome, roofAt(cut), lite ? 10 : 24, lite ? 8 : 18, seat); touched.add(on); touched.add(seat); if (o.dome.rough) g.materials[on.prim.material].pbrMetallicRoughness.roughnessFactor = o.dome.rough; }
  if (o.glass) { const deck = parts.find(p => p.material === o.glass.material); glaze(deck, o.glass, skinFrom(cut, axis), lite ? 8 : 20, lite ? 3 : 8); touched.add(deck); }
  if (o.marks) marks = brand(g, parts, cowls, o.marks, touched);
  const lost = parts.filter(p => o.drop && o.drop.includes(p.material)); if (o.drop && !lost.length) throw new Error('refit: nothing to drop');
  for (const [name, rgb] of Object.entries(o.tint || {})) for (const m of g.materials.filter(x => x.name === name)) m.pbrMetallicRoughness.baseColorFactor = [...rgb.map(v => +((v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)).toFixed(4)), 1];
  // (a part that shares a changed one's corners, as a split leaves it, gets a set of its own: else the whole of the old one would stay for it)
  const shared = new Set([...touched].flatMap(p => Object.values(p.prim.attributes))); for (const p of parts) if (Object.values(p.prim.attributes).some(a => shared.has(a))) touched.add(p);
  const out = write(g, bin, MO, parts, touched, lost), left = g.nodes.reduce((s, n) => s + ('mesh' in n ? g.accessors[g.meshes[n.mesh].primitives[0].indices].count / 3 : 0), 0);
  return { bin: out, parts: lost.length, faces: before - left, gone, most, marks };
}

/** the glTF and its geometry file with the changed parts, without the lost ones and what only they used */
function write(g, bin, MO, parts, touched, lost) {
  const E = MO.MeshoptEncoder, chunks = [], views = [], accessors = [], moved = new Map(); let size = 0, plain = 0;
  const put = (body, e, target) => {
    const pad = (4 - (size % 4)) % 4; if (pad) { chunks.push(Buffer.alloc(pad)); size += pad; } plain += (4 - (plain % 4)) % 4;
    const length = e.count * e.byteStride; views.push({ buffer: 1, byteOffset: plain, byteLength: length, ...(e.mode === 'ATTRIBUTES' ? { byteStride: e.byteStride } : {}), ...(target ? { target } : {}), extensions: { EXT_meshopt_compression: { ...e, buffer: 0, byteOffset: size, byteLength: body.length } } });
    chunks.push(Buffer.from(body)); size += body.length; plain += length; return views.length - 1;
  };
  const same = a => { if (!moved.has(a)) { const x = g.accessors[a], v = g.bufferViews[x.bufferView], e = v.extensions.EXT_meshopt_compression; const n = put(bin.subarray(e.byteOffset, e.byteOffset + e.byteLength), { ...e }, v.target); accessors.push({ ...x, bufferView: n }); moved.set(a, accessors.length - 1); } return moved.get(a); };
  const fresh = (raw, x, stride, mode, more = {}) => { const bytes = new Uint8Array(raw.buffer), count = bytes.length / stride; accessors.push({ ...x, bufferView: put(E.encodeGltfBuffer(bytes, count, stride, mode), { count, byteStride: stride, mode }, mode === 'TRIANGLES' ? 34963 : 34962), count, ...more }); return accessors.length - 1; };
  const nodes = [], meshes = [], number = new Map();
  for (const node of g.nodes) {
    if (!('mesh' in node)) { number.set(node, nodes.push(node) - 1); continue; }
    const p = parts.find(q => q.node === node); if (lost.includes(p)) continue;
    const mesh = g.meshes[node.mesh], prim = mesh.primitives[0], at = prim.attributes;
    if (touched.has(p)) {
      // the corners still used, in the order the triangles meet them, on the model's own grid (2.5 mm here); a sliver that
      // the grid leaves without an area goes
      const seat = new Map(), T = node.translation || [0, 0, 0], S = node.scale || [1, 1, 1], order = [], grid = i => [0, 1, 2].map(c => Math.round((p.pos[3 * i + c] - T[c]) / S[c])), kept = [];
      for (let t = 0; t < p.idx.length; t += 3) { const v = p.idx.slice(t, t + 3), [a, b, c] = v.map(grid), u = b.map((x, k) => x - a[k]), w = c.map((x, k) => x - a[k]); if (u[1] * w[2] !== u[2] * w[1] || u[2] * w[0] !== u[0] * w[2] || u[0] * w[1] !== u[1] * w[0]) kept.push(...v); }
      const idx = Uint16Array.from(kept, i => { if (!seat.has(i)) { seat.set(i, order.length); order.push(i); } return seat.get(i); });
      if (order.length > 65535) throw new Error('refit: too many corners for one part');
      const pos = new Int16Array(4 * order.length), nor = new Int8Array(4 * order.length), uv = p.uv && new Uint16Array(2 * order.length), min = [32767, 32767, 32767], max = [-32768, -32768, -32768];
      order.forEach((i, n) => { const at3 = grid(i); for (let c = 0; c < 3; c++) { const v = at3[c]; pos[4 * n + c] = v; min[c] = Math.min(min[c], v); max[c] = Math.max(max[c], v); nor[4 * n + c] = Math.round(127 * Math.max(-1, Math.min(1, p.nor[3 * i + c]))); } if (uv) { uv[2 * n] = Math.round(p.uv[2 * i]); uv[2 * n + 1] = Math.round(p.uv[2 * i + 1]); } });
      const A = g.accessors;
      prim.attributes = { POSITION: fresh(pos, A[at.POSITION], 8, 'ATTRIBUTES', { min, max }), NORMAL: fresh(nor, A[at.NORMAL], 4, 'ATTRIBUTES'), ...(uv ? { TEXCOORD_0: fresh(uv, A[at.TEXCOORD_0], 4, 'ATTRIBUTES') } : {}) };
      prim.indices = fresh(idx, { componentType: 5123, type: 'SCALAR' }, 2, 'TRIANGLES');
    } else {
      prim.attributes = Object.fromEntries(Object.entries(at).map(([key, a]) => [key, same(a)]));
      prim.indices = p.more ? fresh(Uint16Array.from([...p.idx, ...p.more]), { componentType: 5123, type: 'SCALAR' }, 2, 'TRIANGLES') : same(prim.indices);
    }
    node.mesh = meshes.push(mesh) - 1; number.set(node, nodes.push(node) - 1);
  }
  for (const n of nodes) if (n.children) n.children = n.children.map(i => number.get(g.nodes[i])).filter(i => i !== undefined);
  for (const s of g.scenes || []) s.nodes = s.nodes.map(i => number.get(g.nodes[i])).filter(i => i !== undefined);
  Object.assign(g, { nodes, meshes, accessors, bufferViews: views }); g.buffers[0].byteLength = size; g.buffers[1].byteLength = plain;
  return Buffer.concat(chunks);
}
