// The A330neo template's replacement Trent 7000 nacelle shell is one mesh with its pylon fairing, in one material
// without texture coordinates (nacelle.mjs colours it as a whole): under Virgin's red nacelles the pylons came out red,
// and its aircraft have them white (G-VEII, G-VTOM; LS-333's second review). The page's loader (client/js/libload.js)
// reads one geometry file and each mesh's first primitive, each view whole, so the pylon goes into a mesh of its own:
// the shell's connected pieces (by shared corners: on each side the fan cowl's two and the pylon) split by distance from
// their engine's spin axis (a piece with any corner further out than `r` is the pylon: the fan cowl reaches 1.88 m, the
// pylon 2.24 m above it and down to 0.9 m behind it, over the exhaust), the two index lists re-encoded (meshopt) onto the end of a copy of
// the template's geometry file, the vertex data shared, a node beside the shell's in the pylon's own colour. The copy is
// the model's own geometry file, fetched with the model (on a selection, or at Ultra near the camera).
/**
 * And by pair, other parts that come apart the same way, for a colour of their own. The library's 737-800 has the front edge of
 * its fin and dorsal in one mesh and one brown with the exhaust nozzles, a dark line down Qantas's tail, where VH-XZD's is white
 * and bare metal (LS-413, main's review)
 * @type {Record<string, { material: string, name: string, colour: number[], r: number }>}
 */
export const SPLITS = { 'B738|QFA': { material: 'ac3dmat14.008_', name: 'fin edge', colour: [0.604, 0.624, 0.651, 1], r: 3 } };
/**
 * @param {any} g the glTF (changed in place) @param {Buffer} bin its geometry file (buffers[0]) @param {any} MO meshopt()
 * @returns {{ bin: Buffer, shell: number, pylon: number } | null} the new geometry file and the triangles each way; null
 *   where the model has no such shell
 */
export function splitPylon(g, bin, MO, { material = 'Trent 7000 painted nacelle', name = 'Trent 7000 pylon', colour = [0.89, 0.9, 0.89, 1], r = 2.0 } = {}) {
  const L = g.extras && g.extras.livesfo, spins = ((L && L.motions) || []).filter(m => m.t === 's' && m.p && Math.abs(m.p[0]) > 1.5).map(m => m.p);
  const nodeI = g.nodes.findIndex(n => 'mesh' in n && !(n.extras && n.extras.m) && (g.materials[g.meshes[n.mesh].primitives[0].material] || {}).name === material);
  if (nodeI < 0 || !spins.length) return null;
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
  const par = Int32Array.from({ length: pa.count }, (_, i) => i), find = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; };
  for (let t = 0; t < idx.length; t += 3) { const a = find(idx[t]); par[find(idx[t + 1])] = a; par[find(idx[t + 2])] = a; }
  const out = new Set(); for (let t = 0; t < idx.length; t++) if (far(idx[t])) out.add(find(idx[t]));
  const shell = [], pylon = [];
  for (let t = 0; t < idx.length; t += 3) (out.has(find(idx[t])) ? pylon : shell).push(idx[t], idx[t + 1], idx[t + 2]);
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
  const m = JSON.parse(JSON.stringify(g.materials[prim.material])); m.name = name; m.pbrMetallicRoughness.baseColorFactor = colour.slice();
  g.materials.push(m);
  g.meshes.push({ ...(g.meshes[node.mesh].name ? { name: g.meshes[node.mesh].name + ' pylon' } : {}), primitives: [{ attributes: { ...prim.attributes }, indices: pylonA, material: g.materials.length - 1 }] });
  g.nodes.push({ mesh: g.meshes.length - 1, ...(node.translation ? { translation: node.translation.slice() } : {}), ...(node.scale ? { scale: node.scale.slice() } : {}), ...(node.rotation ? { rotation: node.rotation.slice() } : {}) });
  const parent = g.nodes.find(n => (n.children || []).includes(nodeI));
  if (parent) parent.children.push(g.nodes.length - 1); else g.scenes[g.scene || 0].nodes.push(g.nodes.length - 1);
  return { bin: Buffer.concat(parts), shell: shell.length / 3, pylon: pylon.length / 3 };
}
