// The A330neo template's replacement Trent 7000 nacelle shell is one mesh with its pylon fairing, in one material
// without texture coordinates (nacelle.mjs colours it as a whole): under Virgin's red nacelles the pylons came out red,
// and its aircraft have them white (G-VEII, G-VTOM; LS-333's second review). The page's loader (client/js/libload.js)
// reads one geometry file and each mesh's first primitive, each view whole, so the pylon goes into a mesh of its own:
// the shell's connected pieces (by shared corners: on each side the fan cowl's two and the pylon) split by distance from
// their engine's spin axis (a piece with any corner further out than `r` is the pylon: the fan cowl reaches 1.88 m, the
// pylon 2.24 m above it and down to 0.9 m behind it, over the exhaust), the two index lists re-encoded (meshopt) onto the end of a copy of
// the template's geometry file, the vertex data shared, a node beside the shell's in the pylon's own colour. The copy is
// the model's own geometry file, fetched with the model (on a selection, or at Ultra near the camera).
const COWL = { name: 'painted cowl', colour: [1, 1, 1, 1], texels: [145, 0, 1024, 954], metal: 0.1, rough: 0.28 };
/**
 * And by pair, other parts that come apart the same way, for a colour of their own. The library's 737-800 has the front edge of
 * its fin and dorsal in one mesh and one brown with the exhaust nozzles, a dark line down Qantas's tail, where VH-XZD's is white
 * and bare metal (LS-413, main's review). And its 777s have a metre of each cowl behind the inlet's lip, and the last half metre, in the lip's
 * polished metal, a grey band beside the paint, where PH-BQA's cowls are white and A7-BER's grey from the narrow lip on (LS-485): those faces by
 * their `texels`, a box of the engine's picture at 1024 a side that holds the cowl's skin on both, in the paint's own gloss (`metal`, `rough`).
 * A list comes apart one after the other: Solaseed's and Skymark's fins are bare along the front down to the bend, their dorsals painted to the tip,
 * so the faces of the edge that lie `ahead` of the bend's station take the fin's paint (LS-486; JA811X, JA73NA). And StarFlyer's left sharklet is black,
 * its right one white, where the library's two share their texels: the `port` one's faces read the picture `shift`ed, to where the pair's finisher has put
 * the black one (trace/atlas/a20n-sfj-rb.mjs). Its script is on the cowls' outer faces only, whose texels the other engine's inner face shares: the faces
 * `inboard` of the engines' middles, between so many metres from the centreline, take the cowl's `colour` without the picture (`plain`; JA29MC, JA27MC)
 * The 737-8's six cockpit panes stand in a frame that the library has modelled and given the glass's own dark material, one black band where JA738A has a
 * pale frame: the faces whose middle lies in none of the `round` loops, each [axis across, 0 the distance from the centreline or 2 the station, its corners
 * there and in height], are the frame's (LS-486); and the 737-700's likewise, in grey metal on JA11AN and JA07AN. And every 737 of the library's has the left engine's nozzle in brown metal and the right one's in a pale
 * grey: the right one's faces, which lie `inboard` of 5.6 m, take the left one's colour, as both are on JA811X and JA73NA (the other airlines' still differ, F-125).
 * On its 737-700 that nozzle is one white mesh with much else, so its faces go by a `box`, metres from the centreline, up and aft, as do those of the dorsal's
 * front edge, blue to the bend on AIRDO's (JA11AN; its left nozzle and the plugs, meshes of their own: trace/atlas/b737-ado-rb.mjs, `solids`)
 * @typedef {{ material: string, name: string, colour: number[], r?: number, ahead?: number, port?: boolean, inboard?: number[], box?: number[], inward?: number[], texels?: number[], shift?: number[], plain?: boolean, round?: [number, number[][]][], metal?: number, rough?: number, moves?: string }} Split
 * @type {Record<string, Split | Split[]>}
 */
const EDGE = { material: 'ac3dmat14.008_', name: 'fin edge', colour: [0.604, 0.624, 0.651, 1], r: 3 }, linear = hex => [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return +(v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).toFixed(4); });
const NOZZLE = [0.214, 0.184, 0.141, 1];
const dorsal = hex => [EDGE, { material: 'fin edge', name: 'dorsal edge', colour: [...linear(hex), 1], ahead: 32.4, metal: 0.1, rough: 0.28 },
  { material: 'ac3dmat14.001_', name: 'right nozzle', colour: NOZZLE, inboard: [4, 5.6] }];
const SFJ = [{ material: 'texneo_surface', name: 'port sharklet', colour: [1, 1, 1, 1], port: true, shift: [0, 205 / 1024] },
  { material: 'AVA_surface', name: 'cowl inboard', colour: [...linear('#eeeff1'), 1], inboard: [3, 5.75], texels: [26, 402, 998, 508], plain: true }];
export const SPLITS = {
  // LS-563. On the Delta template both CFM56 exhausts share the white of the fin tip.
  'A321|CCA': { material: 'DefaultWhite_surface', name: 'CFM56 exhaust', colour: [...linear('#777a80'), 1], box: [4, 7.5, 0, 3.6, 16.5, 21], metal: 0.25, rough: 0.4 },
  'A20N|SFJ': SFJ, 'A320|SFJ': SFJ,
  'B737|ADO': [{ material: 'ac3dmat1_surface', name: 'right nozzle', colour: NOZZLE, box: [4.1, 5.5, 0.7, 2.03, 12.3, 14.83], metal: 0.15, rough: 0.32 },
    { material: 'ac3dmat14.001_surface', name: 'dorsal edge', colour: [...linear('#8fd2f4'), 1], box: [0, 0.2, 5.1, 6.62, 21.6, 26.9] },
    {
      material: 'ac3dmat13_cockpit', name: 'cockpit frame', colour: [...linear('#b8b7b8'), 1], metal: 0.1, rough: 0.32,
      round: [[0, [[0.71, 4.01], [0.055, 4.01], [0.055, 3.726], [0.74, 3.715]]], [2, [[2.53, 3.995], [2.51, 4.004], [2.25, 4.012], [2.225, 4.005], [1.985, 3.706], [2.005, 3.695], [2.305, 3.572], [2.338, 3.568], [2.362, 3.58], [2.535, 3.973]]],
        [2, [[3.045, 4.02], [3.007, 4.03], [2.68, 4.022], [2.658, 4.01], [2.487, 3.638], [2.487, 3.6], [2.52, 3.595], [2.972, 3.74], [3.01, 3.77], [3.045, 3.806], [3.052, 3.998]]]]
    }],
  'B738|QFA': EDGE, 'B738|SNJ': dorsal('#bede3c'), 'B738|SKY': dorsal('#383c78'),
  'B38M|SKY': {
    material: '737-9_cockpit', name: 'cockpit frame', colour: [...linear('#cfcfcc'), 1], metal: 0.1, rough: 0.32,
    round: [[0, [[0.725, 4.107], [0.07, 4.107], [0.07, 3.785], [0.782, 3.785]]], [2, [[2.59, 4.107], [2.27, 4.095], [1.998, 3.783], [2.002, 3.76], [2.388, 3.633], [2.422, 3.65], [2.603, 4.078]]],
      [2, [[2.728, 4.113], [2.675, 4.08], [2.505, 3.692], [2.53, 3.65], [3.008, 3.795], [3.093, 3.843], [3.107, 3.87], [3.107, 4.1], [3.098, 4.115], [3.07, 4.125]]]]
  },
  'B772|KLM': { material: 'AFR8LAT_chrome', ...COWL }, 'B77W|QTR': { material: 'AFR8_chrome', ...COWL },
  'B77W|PAL': { material: 'AFR8_chrome', ...COWL }
};
// (LS-415: TUI's address is on its engines' outboard faces only, whose texels the 737-800's inboard faces share, those of the reversers' sleeves too: they take the cowl's plain
// paint. `moves`: the first of the meshes that move with that part and has such faces, so each of the two sleeves by an entry of its own. The rest of its 737s, the fin's front edge, the
// nozzles, the tail pipe and the cockpit's frame, is right on LS-501's hulls. Its 787s' tail cones are dark bare metal (G-TUIN, G-TUIO, G-TUIB, G-TUIC), white chrome in the library; and the plates in which a
// 787's tailplane turns wear the body's paint, navy above it and sky blue below, not the tailplane's white: both halves of them read the same texels)
const TUI_INBOARD = { material: 'DAL_', name: 'cowl inboard', colour: [...linear('#f0f1f3'), 1], plain: true, box: [3.6, 4.84, 0.4, 2.5, 13.4, 17.2], texels: [150, 350, 430, 620] };
SPLITS['B738|TOM'] = [TUI_INBOARD, { ...TUI_INBOARD, name: 'left sleeve inboard', moves: 'reversers' }, { ...TUI_INBOARD, name: 'right sleeve inboard', moves: 'reversers' }];
const stern = (chrome, hull, z, down) => [{ material: chrome, name: 'tail cone', colour: [...linear('#8f8b86'), 1], metal: 0.85, rough: 0.35, box: [0, 0.8, 5.4 - down, 6.9 - down, z + 4.8, z + 6.6] },
  ...[['above', '#2a3858', 6.05, 6.6], ['below', '#50a6e6', 5.35, 5.8]].map(([where, hex, low, high]) => ({ material: hull, name: `tailplane plate ${where}`, colour: [...linear(hex), 1], plain: true, box: [1.05, 1.65, low - down, high - down, z, z + 2.2], texels: [800, 600, 915, 770] }))];
SPLITS['B789|TOM'] = stern('Chrome.001_chrome', '787-9_surface.001', 55.6, 0); SPLITS['B788|TOM'] = stern('Chrome.003_chrome', '787-8_surface', 49.55, 0.1);
// (LS-417: and Jet2's, lettered on the outboard faces too, red on the silver 737-800 and blue on the A321neo; the rest of its 737-800 is right on LS-501's hull. The A321neo's fan ducts have the outer
// skin's own texels on their walls, so from behind the letters stood in them mirrored: the faces that look `inward`, at the axis so many metres from the centreline and up, or along it, are the bare
// liner's grey of the other neos' ducts. And its bare lips, white in the library's picture, a strip at either end of the cowls', in its own chrome, as its MAX's are)
const CHROME = { colour: [1, 1, 1, 1], plain: true, metal: 0.85, rough: 0.2425 };
const sleeves = (part, word = 'inboard') => [part, { ...part, name: `left sleeve ${word}`, moves: 'reversers' }, { ...part, name: `right sleeve ${word}`, moves: 'reversers' }];
SPLITS['B738|EXS'] = sleeves({ material: 'DAL_', name: 'cowl inboard', colour: [...linear('#dd2d31'), 1], plain: true, box: [3.6, 4.84, 0.4, 2.5, 13.4, 17.2], texels: [150, 350, 430, 620] });
SPLITS['A21N|EXS'] = [...sleeves({ material: 'AAL_surface', name: 'duct', colour: [...linear('#8f959c'), 1], plain: true, inward: [5.85, 2.006], box: [4.5, 7.2, 0.6, 3.4, 16.5, 19.1] }, 'duct'),
  ...sleeves({ material: 'AAL_surface', name: 'cowl inboard', colour: [...linear('#3e74c8'), 1], inboard: [3, 5.78], texels: [26, 402, 998, 508], plain: true }),
  ...[[13, 26], [994, 1011]].map(([from, to]) => ({ ...CHROME, material: 'AAL_surface', name: 'engine lips', box: [4.4, 7.3, 0.6, 3.4, 15.5, 15.95], texels: [from, 398, to, 512] }))];
// (LS-464, Philippine Airlines': the neo's fan ducts dark behind its white cowls, RP-C9935's, where the walls read the cowls' own texels, and its lips in chrome; and on the A320 and the A321 the inside of the
// reverser, seen through the slot between its sleeve and the cowl, is one piece with the nozzle, whose metal drew a dark line there: the cowl's white, RP-C9914)
const NEO = 'PW_PurePower_1100G_surface jetblue-nacelles', barrel = (fore, aft) => ({ material: 'ac3dmat1_surface', name: 'reverser barrel', colour: [...linear('#f0f1f3'), 1], metal: 0.1, rough: 0.28, box: [5.2, 6.42, 0.85, 2.85, fore, aft] });
SPLITS['A21N|PAL'] = [...sleeves({ material: NEO, name: 'duct', colour: [...linear('#5b5f65'), 1], plain: true, inward: [5.85, 2.006], box: [4.5, 7.2, 0.6, 3.4, 16.5, 19.2] }, 'duct'),
  { ...CHROME, material: NEO, name: 'engine lips', box: [4.4, 7.3, 0.6, 3.4, 15.5, 15.95], texels: [18, 10, 48, 440] }];
SPLITS['A321|PAL'] = barrel(17.55, 19.66); SPLITS['A320|PAL'] = barrel(13.28, 15.375);
/**
 * @param {any} g the glTF (changed in place) @param {Buffer} bin its geometry file (buffers[0]) @param {any} MO meshopt()
 * @returns {{ bin: Buffer, shell: number, pylon: number } | null} the new geometry file and the triangles each way; null
 *   where the model has no such shell
 */
export function splitPylon(g, bin, MO, { material = 'Trent 7000 painted nacelle', name = 'Trent 7000 pylon', colour = [0.89, 0.9, 0.89, 1], r = 2.0, ahead, port, inboard, box, inward, texels, shift, plain, round, metal, rough, moves } = {}, mesh = -1) {
  const L = g.extras && g.extras.livesfo, spins = ((L && L.motions) || []).filter(m => m.t === 's' && m.p && Math.abs(m.p[0]) > 1.5).map(m => m.p);
  if (moves && mesh < 0) {   // (each such mesh in turn, until one has the faces)
    for (const [i, n] of g.nodes.entries()) if ('mesh' in n && ((n.extras && n.extras.m) || []).some(k => L.motions[k].c === moves) && g.materials[g.meshes[n.mesh].primitives[0].material].name === material) { const res = splitPylon(g, bin, MO, arguments[3], i); if (res) return res; }
    return null;
  }
  const nodeI = mesh >= 0 ? mesh : g.nodes.findIndex(n => 'mesh' in n && !(n.extras && n.extras.m) && (g.materials[g.meshes[n.mesh].primitives[0].material] || {}).name === material);
  const byPlace = !!(texels || ahead || port || inboard || box || round);
  if (nodeI < 0 || (!spins.length && !byPlace)) return null;
  const node = g.nodes[nodeI], prim = g.meshes[node.mesh].primitives[0], pa = g.accessors[prim.attributes.POSITION], ia = g.accessors[prim.indices];
  const decode = bv => {
    const e = g.bufferViews[bv].extensions.EXT_meshopt_compression, out = new Uint8Array(e.count * e.byteStride);
    MO.MeshoptDecoder.decodeGltfBuffer(out, e.count, e.byteStride, new Uint8Array(bin.buffer, bin.byteOffset + e.byteOffset, e.byteLength), e.mode, e.filter || 'NONE');
    return { out, e };
  };
  const P = decode(pa.bufferView), I = decode(ia.bufferView);
  if (pa.componentType !== 5122) throw new Error(`splitPylon: positions of type ${pa.componentType}, int16 expected`);
  const pos = new Int16Array(P.out.buffer), st = P.e.byteStride / 2, I16 = I.e.byteStride === 2, idx = I16 ? new Uint16Array(I.out.buffer) : new Uint32Array(I.out.buffer);
  const T = node.translation || [0, 0, 0], S = node.scale || [1, 1, 1];
  const far = k => { const x = T[0] + S[0] * pos[k * st], y = T[1] + S[1] * pos[k * st + 1], a = spins.reduce((b, s) => (Math.abs(s[0] - x) < Math.abs(b[0] - x) ? s : b), spins[0]); return Math.hypot(x - a[0], y - a[1]) > r; };
  const inBox = texels && (() => {
    const ua = g.accessors[prim.attributes.TEXCOORD_0], U = decode(ua.bufferView), uv = new Uint16Array(U.out.buffer), us = U.e.byteStride / 2, tf = g.materials[prim.material].pbrMetallicRoughness.baseColorTexture?.extensions?.KHR_texture_transform || {}, [sx, sy] = tf.scale || [1, 1], [ox, oy] = tf.offset || [0, 0], n = ua.normalized ? 65535 : 1;
    if (ua.componentType !== 5123) throw new Error(`splitPylon: texture coordinates of type ${ua.componentType}, uint16 expected`);
    return k => { const [x, y] = [uv[k * us] / n * sx + ox, uv[k * us + 1] / n * sy + oy].map(v => 1024 * (v - Math.floor(v))); return x >= texels[0] && y >= texels[1] && x <= texels[2] && y <= texels[3]; };
  })();
  const par = Int32Array.from({ length: pa.count }, (_, i) => i), find = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; };
  for (let t = 0; t < idx.length; t += 3) { const a = find(idx[t]); par[find(idx[t + 1])] = a; par[find(idx[t + 2])] = a; }
  const out = new Set(); if (!byPlace) for (let t = 0; t < idx.length; t++) if (far(idx[t])) out.add(find(idx[t]));
  const at = (k, i) => T[i] + S[i] * pos[k * st + i], shell = [], pylon = [];
  const here = k => (!texels || inBox(k)) && (!ahead || at(k, 2) < ahead) && (!port || at(k, 0) < 0) && (!inboard || Math.abs(at(k, 0)) > inboard[0] && Math.abs(at(k, 0)) < inboard[1])
    && (!box || [Math.abs(at(k, 0)), at(k, 1), at(k, 2)].every((v, i) => v >= box[2 * i] && v <= box[2 * i + 1]));
  // (a face of a pane: its middle in one of the loops)
  const inside = t => { const m = [0, 1, 2].map(i => (at(idx[t], i) + at(idx[t + 1], i) + at(idx[t + 2], i)) / 3); return round.some(([i, loop]) => loop.reduce((on, [a, b], j) => { const [c, d] = loop.at(j - 1), u = i ? m[i] : Math.abs(m[0]); return (b > m[1]) !== (d > m[1]) && u < (c - a) * (m[1] - b) / (d - b) + a ? !on : on; }, false)); };
  // (a face of a duct's wall: it looks at the engine's axis, or along it)
  const toAxis = t => { const p = [0, 1, 2].map(j => [0, 1, 2].map(i => at(idx[t + j], i))), a = p[1].map((v, i) => v - p[0][i]), b = p[2].map((v, i) => v - p[0][i]), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], x = (p[0][0] + p[1][0] + p[2][0]) / 3, r = [x - Math.sign(x) * inward[0], (p[0][1] + p[1][1] + p[2][1]) / 3 - inward[1]]; return n[0] * r[0] + n[1] * r[1] < 0.2 * Math.hypot(...n) * Math.hypot(...r); };
  for (let t = 0; t < idx.length; t += 3) ((byPlace ? [0, 1, 2].every(j => here(idx[t + j])) && !(round && inside(t)) && !(inward && !toAxis(t)) : out.has(find(idx[t]))) ? pylon : shell).push(idx[t], idx[t + 1], idx[t + 2]);
  if (!pylon.length) return null;
  // the two index lists on the end of the file, each its own view (4-byte aligned), declared in the fallback buffer too
  const parts = [bin], fb = g.buffers[1];
  let size = bin.length, fsize = fb.byteLength;
  const view = list => {
    const a = I16 ? Uint16Array.from(list) : Uint32Array.from(list), enc = MO.MeshoptEncoder.encodeGltfBuffer(new Uint8Array(a.buffer), a.length, I.e.byteStride, 'TRIANGLES');
    const pad = (4 - (size % 4)) % 4; if (pad) { parts.push(Buffer.alloc(pad)); size += pad; }
    const off = size; parts.push(Buffer.from(enc)); size += enc.length;
    const fpad = (4 - (fsize % 4)) % 4; fsize += fpad; const foff = fsize; fsize += a.byteLength;
    g.bufferViews.push({ buffer: 1, byteOffset: foff, byteLength: a.byteLength, target: 34963, extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: off, byteLength: enc.length, byteStride: I.e.byteStride, count: a.length, mode: 'TRIANGLES' } } });
    g.accessors.push({ bufferView: g.bufferViews.length - 1, componentType: ia.componentType, count: a.length, type: 'SCALAR' });
    return g.accessors.length - 1;
  };
  const shellA = view(shell), pylonA = view(pylon);
  g.buffers[0].byteLength = size; fb.byteLength = fsize;
  prim.indices = shellA;
  const m = JSON.parse(JSON.stringify(g.materials[prim.material])); m.name = name; m.pbrMetallicRoughness.baseColorFactor = colour.slice(); if (metal !== undefined) m.pbrMetallicRoughness.metallicFactor = metal; if (rough !== undefined) m.pbrMetallicRoughness.roughnessFactor = rough;
  if (plain) delete m.pbrMetallicRoughness.baseColorTexture;
  if (round && m.extras) delete m.extras.glaze;
  if (shift) { const tf = m.pbrMetallicRoughness.baseColorTexture.extensions.KHR_texture_transform; tf.offset = (tf.offset || [0, 0]).map((v, i) => +(v + shift[i]).toFixed(6)); }
  g.materials.push(m);
  g.meshes.push({ ...(g.meshes[node.mesh].name ? { name: g.meshes[node.mesh].name + ' pylon' } : {}), primitives: [{ attributes: { ...prim.attributes }, indices: pylonA, material: g.materials.length - 1 }] });
  g.nodes.push({ mesh: g.meshes.length - 1, ...(node.translation ? { translation: node.translation.slice() } : {}), ...(node.scale ? { scale: node.scale.slice() } : {}), ...(node.rotation ? { rotation: node.rotation.slice() } : {}), ...(moves ? { extras: structuredClone(node.extras) } : {}) });
  const parent = g.nodes.find(n => (n.children || []).includes(nodeI));
  if (parent) parent.children.push(g.nodes.length - 1); else g.scenes[g.scene || 0].nodes.push(g.nodes.length - 1);
  return { bin: Buffer.concat(parts), shell: shell.length / 3, pylon: pylon.length / 3 };
}
