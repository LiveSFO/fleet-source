// Cabin windows where an airline's aircraft have them (LS-412, main's review). The library's A321neo, JetBlue's and American's
// both, has the older A321's window row: two panes a side fewer ahead of the wing, and the third door's gap 1.8 m further
// forward. Wizz Air's have 23 windows, two exits over the wing, 12 windows, that door and 14 windows (9H-WDL left, 9H-WNQ
// right), as the distant picture has them: windows went and a door jumped where the detailed model took over. The panes are
// glass that lights up at night, a mesh of their own in cut-outs of the skin, so paint can't stand in for them. Copies of them
// stand on the closed skin, 5 to 15 mm proud; those where no window belongs become plugs, a mesh of their own in the skin's
// colour. The model gets its own copy of the geometry file (as pylon.mjs does), and so does its lite twin.
// Qantas's A321XLRs (LS-413, main's review; VH-OGA, both sides) have none right behind the front door, then 22, the exits, 12, one in
// the sealed door behind the wing and 13. Aer Lingus's A321neos (LS-463: EI-LRH left, EI-XLV right) have the same.
import { paintMaterial } from './nacelle.mjs';
/**
 * By pair, in metres on the template: `copy`, the panes, both sides' or one's (a third entry of `z`, 'port' or 'right'), whose stations aft of the nose
 * lie in `z`, again at [inwards, up, aft] from there; `plug`, the stations of those closed, span by span, in `colour`; `out` (LS-485), the spans whose
 * panes are left out altogether: the library's 787s have theirs a centimetre proud of a closed skin, which the paint covers, so nothing
 * need stand in for them and no draw is added; `nudge` (LS-464), [from, to, metres aft]: the panes between two stations moved into their openings. A span may name one side, 'port' or 'right' (null for both), and one closed the colour of its
 * place where that isn't `colour`, a title's letter: [from, to, side, ink], or, where a letter's edge crosses it, the colour up to a station and
 * the one from there: [from, to, side, ink, station, ink]; a mesh more for each colour. `back` (LS-485): a plate in `colour` behind
 * every pane, that many metres larger each way, for a hull whose cut-outs are wider than its panes: the library's 777s leave a ring of 3 cm
 * round each, where its white lining shows, or the sky through the hull. A pane closed there gives way to its plate
 */
const AFT_737 = { copy: [{ z: [28.6, 29.2, 'port'], by: [0.022, 0, 0.51] }, { z: [28.2, 28.6, 'right'], by: [0.008, 0, 0.506] }, { z: [28.2, 28.6, 'right'], by: [0.04, 0, 1.016] }] };
export const PANES = {
  // RP-C4115 has 13 ahead of door 2, Delta's model has 14.
  'A321|CEB': { copy: [], plug: [[12.9,13.32]], colour: '#f6f7f7' },
  'A21N|CEB': {
    copy: [{ z: [12.3, 13.4], by: [-0.005, 0.0025, 1.065] }, { z: [22.1, 23.6], by: [-0.015, 0.0025, 2.135] }, { z: [34.3, 34.8], by: [0.015, 0.0025, 0.5325] }],
    plug: [[26.3, 27.9]], colour: '#f6f7f7'
  },
  // OYW / OYP have the overwing exits, with a silver panel at door three.
  'A21N|JST': {
    copy: [{ z: [12.3,13.4], by: [-0.005,0.0025,1.065] }, { z: [22.1,23.6], by: [-0.015,0.0025,2.135] }],
    plug: [[26.3,27.9]], colour: '#c9ccd1'
  },
  // 9M-AGG has one more pane than Avianca behind the exits. Copy
  // the last pane at 27.62 m one pitch aft, following the taper.
  'A20N|AXM': { copy: [{ z: [27.38, 27.86], by: [0.01, 0, 0.5334] }] },
  // AirAsia 9M-VAD, ACF exits and 14 panes aft of door three.
  'A21N|AXM': {
    copy: [{ z: [12.3, 13.4], by: [-0.005, 0.0025, 1.065] }, { z: [22.1, 23.6], by: [-0.015, 0.0025, 2.135] }, { z: [34.3, 34.8], by: [0.015, 0.0025, 0.5325] }],
    plug: [[26.3, 27.9]], colour: '#dc202b'
  },
  'A21N|WZZ': {
    copy: [{ z: [12.3, 13.4], by: [-0.005, 0.0025, 1.065] }, { z: [22.1, 23.6], by: [-0.015, 0.0025, 2.135] }, { z: [34.3, 34.8], by: [0.015, 0.0025, 0.5325] }],
    plug: [[26.3, 27.9]], colour: '#c6007e'
  },
  'A21N|QFA': {
    copy: [{ z: [12.3, 13.4], by: [-0.005, 0.0025, 1.065] }, { z: [22.1, 23.6], by: [-0.015, 0.0025, 2.135] }, { z: [25.7, 26.4], by: [-0.015, 0.0025, 0.867] }],
    plug: [[6, 6.4], [26.3, 27.9]], colour: '#f4f5f6'
  },
  'A21N|EIN': {
    copy: [{ z: [12.3, 13.4], by: [-0.005, 0.0025, 1.065] }, { z: [22.1, 23.6], by: [-0.015, 0.0025, 2.135] }, { z: [25.7, 26.4], by: [-0.015, 0.0025, 0.867] }],
    plug: [[6, 6.4], [26.3, 27.9]], colour: '#eef0f2'
  },
  // (LS-485: each airline's own rows, as its photographs have them; the stations are the library's, up to 0.8 m further back)
  'B789|ANA': { out: [[16.8, 17.2, 'port']] },
  'B789|DLH': { out: [[16.8, 17.2, 'port'], [20.5, 20.9], [48.1, 48.6]] },
  'B789|KLM': { out: [[8.1, 8.5], [19.9, 20.9], [47.5, 48.6, 'port'], [48.1, 48.6, 'right']] },
  'B788|BAW': { out: [[20.2, 20.6], [25.1, 25.55], [30.6, 31.1], [41.2, 42.3]] },
  'B788|UAL': { out: [[8, 9.1], [41.85, 42.3, 'port'], [41.2, 42.3, 'right']] },
  'B78X|BAW': { out: [[9.3, 9.7], [11.1, 12.2], [22.8, 25.13]] },
  // (on the library's 777s and A350 the panes fill cut-outs in the skin: KLM's blank frames, five a side and one more on the right; Qatar's
  // groups of windows behind its second door and its blank frames, four of them inside the title's letters; Air France's first window of the
  // forward cabin and last of the aft one, which the library hasn't got)
  'B772|KLM': { plug: [[8.3, 8.62], [15.29, 15.61], [15.82, 16.14, 'right'], [18.6, 18.9], [23.36, 23.68], [37.48, 37.8]], back: 0.045, colour: '#00a1e1' },
  // PAL’s two intermediate blanks split the second group into 11, 4 and 4 panes.
  // The donor panes start at 25.5325 and 44.84 m. Keep the adjacent
  // painted centres at 25.451 and 44.739 m outside those selections.
  'B77W|PAL': {
    plug: [[15.2, 16.18], [18.55, 18.92], [25.50, 25.85], [28.15, 28.52],
      [31.25, 31.7], [44.79, 45.7], [47.6, 47.98]],
    back: 0.045, colour: '#f0f1f3'
  },
  'B77W|QTR': {
    copy: [{ z: [29.1, 29.55], by: [-0.03, 0, -0.5375] }],
    plug: [
      [15.2, 15.65, 'port', '#611534'], [15.2, 15.65, 'right'], [18.55, 18.92, 'port', '#611534'], [18.55, 18.92, 'right'], [19.5, 19.98, 'port'], [19.5, 19.98, 'right', '#611534'],
      [20.1, 20.45, 'port', '#c4cccc', 20.235, '#611534'], [20.1, 20.45, 'right'], [25.45, 25.85], [28.15, 28.52], [41.55, 41.93], [44.23, 45.7], [47.6, 47.98]
    ], back: 0.045, colour: '#c4cccc'
  },
  'A359|PAL': { copy: [{ z: [8.5, 8.95], by: [0.058, 0, -0.65] }, { z: [50.3, 50.85], by: [0.028, 0, 0.655] }] },
  'A359|AFR': { copy: [{ z: [8.5, 8.95], by: [0.058, 0, -0.65] }, { z: [50.3, 50.85], by: [0.028, 0, 0.655] }] },
  // (LS-486: Solaseed Air's 737-800s have 42 windows on the left and 43 on the right, one and two more by the aft door than the library's; Skymark's one more ahead on the left)
  'B738|SNJ': AFT_737, 'B738|SKY': { copy: [{ z: [6.9, 7.2, 'port'], by: [0.001, 0, -0.508] }, ...AFT_737.copy] }
};
// (LS-415, TUI's: its 737-800s' windows as Skymark's; on its 787-9s one is closed off ahead of the second door and two ahead of the last, on its 787-8s one ahead of the last)
Object.assign(PANES, { 'B738|TOM': PANES['B738|SKY'], 'B789|TOM': { out: [[16.8, 17.2], [47.5, 48.6]] }, 'B788|TOM': { out: [[41.9, 42.3]] } });
// (LS-417, Jet2's: its silver 737-800s' windows as Skymark's; its A321neos' as Wizz Air's, but for 13 aft of the door behind the wing)
Object.assign(PANES, { 'B738|EXS': PANES['B738|SKY'], 'A21N|EXS': { copy: PANES['A21N|WZZ'].copy.slice(0, 2), plug: [[26.3, 27.9]], back: 0.045, colour: '#f0f1f3' } });
// (LS-464, Philippine Airlines': on both A321s none right behind the front door nor right ahead of the second, on the neos two more closed ahead of the third and one more on the left by the last: RP-C9914 and
// RP-C9928, RP-C9934 and RP-C9935. The skin's openings there close, FITTINGS below. And eight panes a side of JetBlue's hull lie 7 to 17 mm off their openings, whose edges cut into them: into their middles)
const NUDGE = [[11.516, 0.0125], [21.241, 0.01], [21.774, 0.0065], [23.904, -0.0115], [29.771, -0.0165], [32.969, -0.009], [33.502, -0.014], [34.566, -0.0115]].map(([z, by]) => [z - 0.2, z + 0.2, by]);
Object.assign(PANES, { 'A321|PAL': { nudge: NUDGE, out: [[6, 6.4], [12.9, 13.3]] },
  'A21N|PAL': { nudge: NUDGE, copy: [{ z: [34.3, 34.8, 'port'], by: [0.015, 0.0025, 0.5325] }], out: [[6, 6.4], [12.9, 13.3], [23.2, 24.15]] } });
/** the geometry file again, view by view (4-byte aligned), those in `now` (a view's index → its bytes) as they are now, and their places in the fallback buffer */
export function refile(g, bin, MO, now) {
  const parts = []; let size = 0, fsize = 0;
  g.bufferViews.forEach((v, i) => {
    const e = v.extensions.EXT_meshopt_compression, raw = now.get(i); let bytes = bin.subarray(e.byteOffset, e.byteOffset + e.byteLength);
    if (raw) { v.byteLength = raw.length; e.count = raw.length / e.byteStride; delete e.filter; bytes = Buffer.from(MO.MeshoptEncoder.encodeGltfBuffer(raw, e.count, e.byteStride, e.mode)); }
    e.byteOffset = size; e.byteLength = bytes.length; v.byteOffset = fsize; parts.push(bytes);
    size += bytes.length; fsize += Math.ceil(v.byteLength / 4) * 4;
    if (size % 4) { parts.push(Buffer.alloc(4 - size % 4)); size += 4 - size % 4; }
  });
  g.buffers[0].byteLength = size; g.buffers[1].byteLength = fsize;
  return Buffer.concat(parts);
}
/**
 * And a door's small parts, its window and its handle, meshes of their own on the skin, moved to where the airline's aircraft have the door (LS-486): the
 * library's 737-800 has its right front door where the left one is, the real one stands 0.3 m ahead of that and lower, so its outline, drawn there, ran
 * through the window. By pair: the parts' `material`, the stations `z` between which they lie (and the side), how far they go, as a copy's `by`, and
 * `lean`, by how much less the skin leans inwards there, metres a metre up from their middle. What they leave behind, the window's hole and the handle's
 * recess, an entry without `by` closes: the skin's `material`, the heights `y` and stations `z` of the openings, and `away`, where in the skin's
 * picture, [from, down, to, down to] from 0 to 1, a recess's own faces lie, which go first. And an entry with `x`, metres from the centreline on either
 * side, takes the skin's own pieces out that lie wholly in its box: the library's 737-800s and its 737-700s have split scimitar winglets, Solaseed's,
 * Skymark's and AIRDO's the plain blended ones (JA811X, JA73NA, JA11AN), which are the same without the lower blade. And its 737-8 has a white plate over the
 * static ports, across Skymark's navy letters, where JA738A has a grey disc, which its paint has; and its aft doors' handles white with a sunk field round them,
 * 0.1 m off the ones JA738A's paint has on navy. Both parts have an opening of the hull's behind them, which closes when they go. An entry with `slip` moves
 * the places in the picture, as `away` gives them, of the skin's own small faces in its box: that 737-8's hinges on the left aft door read the picture 30
 * texels aft of where they are, inside the door, so on navy they cut its white outline twice (reverse.mjs leaves them out of the paint, SKIP_FACES)
 */
const DOOR_737 = [{ material: 'Cabin door window', z: [5.1, 5.3, 'right'], by: [-0.0445, -0.185, -0.307], lean: 0.18 }, { material: 'ac3dmat13.003_', z: [4.9, 5.5, 'right'], by: [-0.027, -0.095, -0.222], lean: 0.17 },
  { material: 'AAL_', y: [3.6, 4.2], z: [4.9, 5.55, 'right'], away: [0.107, 0.575, 0.146, 0.593] }];
// (the 737-700's hull is the 737-800's shorter one, its door's parts 14 cm further forward)
const DOOR_700 = [{ material: 'Door glazing_cabin', y: [3.9, 4.2], z: [4.95, 5.2, 'right'], by: [-0.0475, -0.185, -0.249], lean: 0.18 }, { material: 'ac3dmat13.003_surface', z: [4.8, 5.35, 'right'], by: [-0.033, -0.095, -0.17], lean: 0.17 },
  { material: 'UAL-2019_surface.001', y: [3.6, 4.2], z: [4.75, 5.4, 'right'], away: [0.107, 0.575, 0.146, 0.593] }];
const LOWER_BLADE = material => ({ material, x: [16.8, 18.2], y: [2.8, 3.83], z: [20, 26] });
export const FITTINGS = { 'B738|SNJ': [...DOOR_737, LOWER_BLADE('AAL_')], 'B738|SKY': [...DOOR_737, LOWER_BLADE('AAL_')], 'B737|ADO': [...DOOR_700, LOWER_BLADE('UAL-2019_surface.001')],
  'B38M|SKY': [{ material: 'DefaultWhite_surface', x: [1.7, 1.95], y: [2.8, 3.3], z: [6.95, 7.35] }, { material: '737-9_surface', y: [2.85, 3.28], z: [6.98, 7.33] },
    { material: 'DefaultWhite_surface', x: [1.5, 1.7], y: [3.6, 3.85], z: [31.55, 32.2] }, { material: '737-9_surface', y: [3.6, 3.85], z: [31.5, 32.2] },
    { material: '737-9_surface', y: [3.4, 4.1], z: [31.37, 31.64, 'port'], away: [1683 / 2048, 408 / 2048, 1695 / 2048, 440 / 2048], slip: [-30 / 2048, 0] }],
  // (LS-463: the library's A320 has the V2500's probe on its cowls, pale on Aer Lingus's teal, whose CFM56s have none; and the A321neo's front aerial lies on the texels of its title, the "in" of
  // "Lingus": it reads the white 1.6 m behind the shamrock instead)
  'A320|EIN': [{ material: 'ac3dmat1_surface', x: [4.7, 6.85], y: [1.4, 1.6], z: [11.85, 12.06] }],
  'A21N|EIN': [{ material: 'AAL_surface', y: [5.9, 6.4], z: [7.05, 7.55], away: [460 / 2048, 153 / 2048, 522 / 2048, 178 / 2048], slip: [150 / 2048, 0] }] };
// (TUI's two are drawn on LS-501's mended hulls, whose doors, hinges, ports, holes and bars are right: the 737-800 needs nothing moved, nor does Jet2's (LS-417), on the MAX only the aft doors' handles go, as on Skymark's: its paint has them)
Object.assign(FITTINGS, { 'B38M|TOM': FITTINGS['B38M|SKY'].slice(2, 4) });
// (LS-464: on Philippine Airlines' A321s the windows PANES leaves out are closed in the skin itself: flat plugs behind their openings showed a dark gap from ahead. And two aerials ahead of the wing read the
// texels of the title, black patches on white: they read white ones behind it)
const SHUT = (...spans) => spans.map(z => ({ material: 'jetBlue_surface', y: [4.3, 4.8], z })), AERIALS = [
  { material: 'jetBlue_surface', y: [5.9, 6.4], z: [7.05, 7.55], away: [464 / 2048, 155 / 2048, 520 / 2048, 177 / 2048], slip: [88 / 2048, 0] },
  { material: 'jetBlue_surface', y: [1.6, 2.1], z: [9.95, 10.5], away: [361 / 2048, 170 / 2048, 396 / 2048, 181 / 2048], slip: [200 / 2048, 0] }];
PANES['A21N|CCA'] = PANES['A21N|EIN'];
FITTINGS['A21N|CCA'] = FITTINGS['A21N|EIN'];
Object.assign(FITTINGS, { 'A321|PAL': [...SHUT([6, 6.4], [12.9, 13.3]), ...AERIALS], 'A21N|PAL': [...SHUT([6, 6.4], [12.9, 13.3], [23.2, 23.7], [23.7, 24.15]), ...AERIALS] });
/** @param {any} g the glTF (changed in place) @param {Buffer} bin @param {any} MO meshopt() @param {{ material: string, z: any[], y?: number[], x?: number[], by?: number[], lean?: number, away?: number[], slip?: number[] }[]} plan
 *  @returns {{ bin: Buffer, corners: number, closed: number, gone: number } | null} the new geometry file, the corners moved, the openings closed and the faces taken out; null where a part, an opening or a face isn't there */
export function moveFittings(g, bin, MO, plan) {
  const now = new Map(); let corners = 0, closed = 0, gone = 0;
  const bytes = a => {
    const view = g.accessors[a].bufferView, e = g.bufferViews[view].extensions.EXT_meshopt_compression, raw = now.get(view) || new Uint8Array(e.count * e.byteStride);
    if (!now.has(view)) MO.MeshoptDecoder.decodeGltfBuffer(raw, e.count, e.byteStride, new Uint8Array(bin.buffer, bin.byteOffset + e.byteOffset, e.byteLength), e.mode, e.filter || 'NONE');
    return { a: g.accessors[a], view, raw, w: e.byteStride / 2, off: (g.accessors[a].byteOffset || 0) / 2 };
  };
  for (const { material, z: [z0, z1, side], y: [y0, y1] = [-Infinity, Infinity], x: [x0, x1] = [0, Infinity], by, lean = 0, away, slip } of plan) {
    const node = g.nodes.find(n => 'mesh' in n && !n.extras?.m && g.materials[g.meshes[n.mesh].primitives[0].material]?.name === material); if (!node) return null;
    const prim = g.meshes[node.mesh].primitives[0], { a, view, raw, w, off } = bytes(prim.attributes.POSITION), pos = new Int16Array(raw.buffer), T = node.translation || [0, 0, 0], S = node.scale || [1, 1, 1];
    if (a.componentType !== 5122) throw new Error('moveFittings: int16 positions expected');
    const place = k => [0, 1, 2].map(i => T[i] + S[i] * pos[off + k * w + i]), there = k => { const [x, y, z] = place(k); return z >= z0 && z <= z1 && y >= y0 && y <= y1 && Math.abs(x) >= x0 && Math.abs(x) <= x1 && (!side || side === (x < 0 ? 'port' : 'right')); };
    if (by) {
      const these = [...Array(a.count).keys()].filter(there); if (!these.length) return null;
      const ys = these.map(k => place(k)[1]), middle = (Math.min(...ys) + Math.max(...ys)) / 2;
      these.forEach((k, n) => {
        const p = off + k * w, inwards = place(k)[0] < 0 ? 1 : -1;
        [inwards * (by[0] - lean * (ys[n] - middle)), by[1], by[2]].forEach((d, i) => { pos[p + i] += Math.round(d / S[i]); });
        if (a.min) for (let i = 0; i < 3; i++) { a.min[i] = Math.min(a.min[i], pos[p + i]); a.max[i] = Math.max(a.max[i], pos[p + i]); }
      });
      now.set(view, raw); corners += these.length; continue;
    }
    const ix = bytes(prim.indices), I = new Uint16Array(ix.raw.buffer), uv = away && bytes(prim.attributes.TEXCOORD_0), U = uv && new Uint16Array(uv.raw.buffer), tf = away && g.materials[prim.material].pbrMetallicRoughness.baseColorTexture.extensions?.KHR_texture_transform || {};
    if (ix.a.componentType !== 5123 || ix.a.count !== I.length || g.accessors.some(q => q !== ix.a && q.bufferView === ix.view)) throw new Error('moveFittings: uint16 indices in a view of their own expected');
    const on = k => [0, 1].map(i => U[uv.off + k * uv.w + i] * (tf.scale || [1, 1])[i] + (tf.offset || [0, 0])[i]), inPicture = k => { const [u, v] = on(k); return u >= away[0] && u <= away[2] && v >= away[1] && v <= away[3]; };
    let faces = []; for (let t = 0; t < I.length; t += 3) faces.push([I[t], I[t + 1], I[t + 2]]);
    if (slip) {
      const its = new Set(faces.filter(f => f.every(k => there(k) && inPicture(k))).flat()); if (!its.size) return null;
      if (faces.some(f => f.some(k => its.has(k)) && !f.every(k => its.has(k)))) throw new Error('moveFittings: faces that share a corner with ones that stay');
      for (const k of its) for (const i of [0, 1]) U[uv.off + k * uv.w + i] += Math.round(slip[i] / (tf.scale || [1, 1])[i]);
      now.set(uv.view, uv.raw); corners += its.size; continue;
    }
    if (away) faces = faces.filter(f => !f.every(k => there(k) && inPicture(k)));
    // the openings' rims: edges in the box that one face has and no other; round each the other way, a fan from its first corner
    const key = k => pos.slice(off + k * w, off + k * w + 3).join(), all = new Set(), rim = new Map();
    if (x1 < Infinity) {   // (the pieces, corners at one place taken as one; one with a corner outside the box stays whole)
      const up = new Map(), top = c => { while (up.get(c) !== c) c = up.get(c); return c; }, out = new Set();
      for (const f of faces) { const c = f.map(key); for (const q of c) if (!up.has(q)) up.set(q, q); up.set(top(c[1]), top(c[0])); up.set(top(c[2]), top(c[0])); }
      for (const f of faces) for (const k of f) if (!there(k)) out.add(top(key(k)));
      const left = faces.filter(f => out.has(top(key(f[0])))); if (left.length === faces.length) return null;
      gone += faces.length - left.length; ix.a.count = left.length * 3; now.set(ix.view, new Uint8Array(new Uint16Array(left.flat()).buffer)); continue;
    }
    for (const f of faces) f.forEach((k, j) => all.add(`${key(k)}|${key(f[(j + 1) % 3])}`));
    for (const f of faces) f.forEach((k, j) => { const b = f[(j + 1) % 3]; if (there(k) && there(b) && key(k) !== key(b) && !all.has(`${key(b)}|${key(k)}`)) rim.set(key(b), { corner: b, next: key(k) }); });
    if (!rim.size) return null;
    while (rim.size) {
      const loop = []; let at = rim.keys().next().value; while (rim.has(at)) { const { corner, next } = rim.get(at); loop.push(corner); rim.delete(at); at = next; }
      if (at !== key(loop[0]) || loop.length < 3) throw new Error('moveFittings: an opening in the skin that does not close');
      for (let i = 1; i + 1 < loop.length; i++) faces.push([loop[0], loop[i], loop[i + 1]]);
      closed++;
    }
    const raw2 = new Uint8Array(new Uint16Array(faces.flat()).buffer); ix.a.count = faces.length * 3; now.set(ix.view, raw2);
  }
  return { bin: refile(g, bin, MO, now), corners, closed, gone };
}
/**
 * @param {any} g the glTF (changed in place) @param {Buffer} bin its geometry file (buffers[0]) @param {any} MO meshopt()
 * @param {{ copy?: { z: any[], by: number[] }[], plug?: number[][], out?: any[][], nudge?: number[][], back?: number, colour?: string }} plan PANES' entry
 * @returns {{ bin: Buffer, added: number, plugged: number, gone: number, plates: number, backs: number, meshes: number } | null} the new geometry file, the faces
 *   added, the plugs' and those left out, the plates set behind panes and their faces, the meshes (so draws) added; null where the model has no cabin panes of its own,
 *   or none at one of the plan's places
 */
export function placePanes(g, bin, MO, plan) {
  plan = donorPanePlan(g, plan);
  // (a template may keep its doors' small windows in a mesh of their own, ahead of the cabin's, as the library's 737-800s do: the first with panes at every place of the plan)
  for (const i of [...g.nodes.keys()].filter(i => 'mesh' in g.nodes[i] && g.materials[g.meshes[g.nodes[i].mesh].primitives[0].material]?.extras?.cabin)) { const r = placeOn(i, g, bin, MO, plan); if (r) return r; }
  return null;
}
/** the same on one mesh of panes, `nodeI`'s; nothing is changed where the answer is null */
function placeOn(nodeI, g, bin, MO, { copy = [], plug = [], out = [], nudge = [], back = 0, colour }) {
  const node = g.nodes[nodeI], prim = g.meshes[node.mesh].primitives[0], at = prim.attributes, [pa, na, ia] = [at.POSITION, at.NORMAL, prim.indices].map(i => g.accessors[i]);
  if (pa.componentType !== 5122 || ia.componentType !== 5123 || Object.keys(at).length !== 2) throw new Error('placePanes: panes of int16 positions, normals and uint16 indices expected, without a texture');
  const packed = a => g.bufferViews[a.bufferView].extensions.EXT_meshopt_compression;
  const decode = a => {
    const e = packed(a), out = new Uint8Array(e.count * e.byteStride);
    MO.MeshoptDecoder.decodeGltfBuffer(out, e.count, e.byteStride, new Uint8Array(bin.buffer, bin.byteOffset + e.byteOffset, e.byteLength), e.mode, e.filter || 'NONE');
    return out;
  };
  const pos = [...new Int16Array(decode(pa).buffer)], nrm = [...decode(na)], idx = new Uint16Array(decode(ia).buffer), w = packed(pa).byteStride / 2, m = packed(na).byteStride;
  const T = node.translation || [0, 0, 0], S = node.scale || [1, 1, 1], within = (k, [z0, z1]) => { const z = T[2] + S[2] * pos[k * w + 2]; return z >= z0 && z <= z1; };
  const faces = []; for (let t = 0; t < idx.length; t += 3) faces.push([...idx.subarray(t, t + 3)]);
  const moved = nudge.flatMap(([z0, z1, by]) => [...Array(pa.count).keys()].filter(k => within(k, [z0, z1])).map(k => [k * w + 2, Math.round(by / S[2])])); for (const [k, d] of moved) pos[k] += d;
  const side = k => (T[0] + S[0] * pos[k * w] < 0 ? 'port' : 'right'), lies = (f, [z0, z1, on]) => f.every(k => within(k, [z0, z1])) && (!on || side(f[0]) === on);
  if (out.some(o => !faces.some(f => lies(f, o)))) return null;
  const plugs = faces.filter(f => plug.some(o => lies(f, o))), gone = new Set(faces.filter(f => out.some(o => lies(f, o))));
  const glass = faces.filter(f => !plugs.includes(f) && !gone.has(f)), copies = [];
  for (const { z, by } of copy) {
    const own = new Map(), these = glass.filter(f => lies(f, z));   // (a corner and its copy)
    if (!these.length) return null;
    for (const k of new Set(these.flat())) {
      own.set(k, pos.length / w);
      const p = pos.slice(k * w, k * w + w), inwards = T[0] + S[0] * p[0] < 0 ? 1 : -1;
      [inwards * by[0], by[1], by[2]].forEach((d, i) => { p[i] += Math.round(d / S[i]); });
      pos.push(...p); nrm.push(...nrm.slice(k * m, k * m + m));
    }
    copies.push(...these.map(f => f.map(k => own.get(k))));
  }
  if (plug.length ? !plugs.length : !gone.size && !copies.length) return null;
  // the plates: a pane is the faces that share a corner's place, a cabin window one of 0.15 to 0.35 m by 0.3 to 0.45 on a flank (not a door's, nor
  // the few the library keeps inside); its plate is flat, a centimetre behind the pane's deepest corner, a closed one's at that depth
  const plates = [], inks = new Map(), paint = (ink, fs) => (inks.get(ink) || inks.set(ink, []).get(ink)).push(...fs), planOf = f => plug.find(o => lies(f, o)) || [];
  if (back) {
    const place = k => pos.slice(k * w, k * w + 3).join(), root = new Map(), find = a => { while (root.get(a) !== a) a = root.get(a); return a; }, panes = new Map(), shut = new Set(plugs);
    for (const f of faces) { const q = f.map(place); for (const a of q) if (!root.has(a)) root.set(a, a); root.set(find(q[1]), find(q[0])); root.set(find(q[2]), find(q[0])); }
    for (const f of faces) if (!gone.has(f)) { const r = find(place(f[0])); (panes.get(r) || panes.set(r, []).get(r)).push(f); }
    for (const fs of panes.values()) {
      const P = [...new Set(fs.flat())].map(k => [0, 1, 2].map(i => T[i] + S[i] * pos[k * w + i])), span = i => [Math.min(...P.map(p => p[i])), Math.max(...P.map(p => p[i]))], [z0, z1] = span(2), [y0, y1] = span(1);
      if (z1 - z0 < 0.15 || z1 - z0 > 0.35 || y1 - y0 < 0.3 || y1 - y0 > 0.45 || Math.abs(P[0][0]) < 1) continue;
      const lo = P.reduce((a, b) => (b[1] < a[1] ? b : a)), hi = P.reduce((a, b) => (b[1] > a[1] ? b : a)), l = Math.hypot(hi[0] - lo[0], hi[1] - lo[1]), up = [(hi[0] - lo[0]) / l, (hi[1] - lo[1]) / l], o = P[0][0] > 0 ? [up[1], -up[0]] : [-up[1], up[0]];
      const deep = Math.min(...P.map(p => p[0] * o[0] + p[1] * o[1])) - (shut.has(fs[0]) ? 0 : 0.01), t = P.map(p => p[0] * up[0] + p[1] * up[1]), t0 = Math.min(...t) - back, t1 = Math.max(...t) + back, first = pos.length / w;
      const [, , , ink = colour, cut, aft] = shut.has(fs[0]) ? planOf(fs[0]) : [], parts = cut ? [[z0 - back, cut, ink], [cut, z1 + back, aft]] : [[z0 - back, z1 + back, ink]];
      parts.forEach(([za, zb, own], j) => {
        for (const [a, z] of [[t0, za], [t0, zb], [t1, zb], [t1, za]]) {
          const p = [o[0] * deep + up[0] * a, o[1] * deep + up[1] * a, z].map((v, i) => Math.round((v - T[i]) / S[i]));
          pos.push(...p, ...Array(w - 3).fill(0)); nrm.push(Math.round(127 * o[0]) & 255, Math.round(127 * o[1]) & 255, ...Array(m - 2).fill(0));
        }
        const k = first + 4 * j; paint(own, P[0][0] > 0 ? [[k, k + 2, k + 1], [k, k + 3, k + 2]] : [[k, k + 1, k + 2], [k, k + 2, k + 3]]);   // (turned outwards: a face seen from behind is lit from behind)
      });
      plates.push(fs[0]);
    }
    if (!plates.length) return null;
  } else for (const f of plugs) paint(planOf(f)[3] || colour, [f]);
  // the plugs: a mesh a colour beside the panes', their corners shared, their faces a list of their own
  const lists = new Map();
  for (const [ink, closed] of inks) {
    const name = 'window plug' + (lists.size ? ` ${lists.size + 1}` : '');
    g.materials.push({ name, pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0.1, roughnessFactor: 0.28 }, doubleSided: true });
    paintMaterial(g, name, ink);
    lists.set(g.bufferViews.length, closed); g.bufferViews.push({ ...g.bufferViews[ia.bufferView], extensions: { EXT_meshopt_compression: { ...packed(ia) } } });
    g.accessors.push({ ...ia, bufferView: g.bufferViews.length - 1, count: closed.length * 3 });
    g.meshes.push({ primitives: [{ attributes: { ...at }, indices: g.accessors.length - 1, material: g.materials.length - 1 }] });
    g.nodes.push({ ...node, mesh: g.meshes.length - 1 });
    const parent = g.nodes.find(n => (n.children || []).includes(nodeI));
    (parent ? parent.children : g.scenes[g.scene || 0].nodes).push(g.nodes.length - 1);
  }
  const bytesOf = a => new Uint8Array(a.buffer), list = f => bytesOf(Uint16Array.from(f.flat()));
  const file = refile(g, bin, MO, new Map([[ia.bufferView, list([...glass, ...copies])], ...(copies.length || inks.size || moved.length ? [[pa.bufferView, bytesOf(Int16Array.from(pos))], [na.bufferView, Uint8Array.from(nrm)]] : []), ...[...lists].map(([i, closed]) => [i, list(closed)])]));
  pa.count = na.count = pos.length / w; ia.count = 3 * (glass.length + copies.length);
  return { bin: file, added: copies.length, plugged: plugs.length, gone: gone.size, plates: plates.length, backs: back ? [...inks.values()].flat().length : 0, meshes: inks.size };
}

// LS-514c. LS-464's PAL plan corrects the same offsets on older
// donors. Keep its airline-specific copies and closures in both cases.
export function donorPanePlan(g, plan) {
  if (!g.extras?.livesfo?.jetBluePanes || !plan.nudge) return plan;
  const { nudge, ...layout } = plan;
  return layout;
}
