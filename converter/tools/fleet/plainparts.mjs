// Parts a library model paints one plain colour, with no texture coordinates, lying exactly on faces the livery paints
// (LS-384): the page draws both, and the plain one, drawn later, covers the paint. On the 747-8F template (Korean Air
// Cargo's, white where they lie) they are the forward lower cargo door, 28 faces in the part that also holds the cockpit's
// window frames, and the inner sides of the body and nose gears' doors, a part each. On Nippon Cargo's they stood as a white
// square across the red line on the right and as white doors on the blue belly. The model gets its own copy of the geometry
// file without them (as pylon.mjs does): the skin behind the cargo door has the livery already, and the doors' outer sides,
// two-sided, show it from both sides.
/** by template (its key in shared/fleet.json): the plain material, and the box of its faces that go (metres: across, up, aft of the nose) */
export const PLAIN_PARTS = { 'b748f-korean-air-cargo': { material: 'emit.001_surface', box: [1, 3.3, 2.5, 5, 11.8, 14.8] } };
/**
 * @param {any} g the glTF (changed in place) @param {Buffer} bin its geometry file (buffers[0]) @param {any} MO meshopt()
 * @param {{ material: string, box: number[] }} o the plain material, and the box ([x0, x1, y0, y1, z0, z1], metres) whose
 *   faces of it go
 * @returns {{ bin: Buffer, faces: number, parts: number } | null} the new geometry file, the faces and the parts dropped;
 *   null where the model has neither
 */
export function dropPlainParts(g, bin, MO, { material, box }) {
  const matOf = n => g.materials[g.meshes[n.mesh].primitives[0].material] || {}, plain = n => 'mesh' in n && matOf(n).name === material && !(matOf(n).pbrMetallicRoughness || {}).baseColorTexture;
  const posOf = n => g.accessors[g.meshes[n.mesh].primitives[0].attributes.POSITION], moved = n => JSON.stringify((n.extras && n.extras.m) || null);
  // the doors' inner sides: a plain part on the same motions and in the same bounds as a painted one
  const twin = n => plain(n) && n.extras && n.extras.internal && g.nodes.some(q => q !== n && 'mesh' in q && !plain(q) && (matOf(q).pbrMetallicRoughness || {}).baseColorTexture && moved(q) === moved(n) && ['min', 'max'].every(k => posOf(q)[k].every((v, i) => Math.abs(v - posOf(n)[k][i]) <= 1)));
  const gone = new Set(g.nodes.filter(twin));
  // the cargo door's faces: every corner in the box
  const decode = bv => {
    const e = g.bufferViews[bv].extensions.EXT_meshopt_compression, out = new Uint8Array(e.count * e.byteStride);
    MO.MeshoptDecoder.decodeGltfBuffer(out, e.count, e.byteStride, new Uint8Array(bin.buffer, bin.byteOffset + e.byteOffset, e.byteLength), e.mode, e.filter || 'NONE');
    return { out, e };
  };
  const parts = [bin], fb = g.buffers[1]; let size = bin.length, fsize = fb.byteLength, faces = 0;
  for (const n of g.nodes) {
    if (!plain(n) || gone.has(n) || (n.extras && n.extras.m)) continue;
    const prim = g.meshes[n.mesh].primitives[0], pa = posOf(n), ia = g.accessors[prim.indices];
    if (pa.componentType !== 5122) throw new Error(`dropPlainParts: positions of type ${pa.componentType}, int16 expected`);
    const P = decode(pa.bufferView), I = decode(ia.bufferView), pos = new Int16Array(P.out.buffer), st = P.e.byteStride / 2, I16 = I.e.byteStride === 2, idx = I16 ? new Uint16Array(I.out.buffer) : new Uint32Array(I.out.buffer);
    const T = n.translation || [0, 0, 0], S = n.scale || [1, 1, 1], inside = k => [0, 1, 2].every(i => { const v = T[i] + S[i] * pos[k * st + i]; return v >= box[2 * i] && v <= box[2 * i + 1]; });
    const keep = []; for (let t = 0; t < idx.length; t += 3) if (!(inside(idx[t]) && inside(idx[t + 1]) && inside(idx[t + 2]))) keep.push(idx[t], idx[t + 1], idx[t + 2]);
    if (keep.length === idx.length || !keep.length) continue;
    faces += (idx.length - keep.length) / 3;
    // the shorter index list on the end of the file, its own view (4-byte aligned), declared in the fallback buffer too
    const a = I16 ? Uint16Array.from(keep) : Uint32Array.from(keep), enc = MO.MeshoptEncoder.encodeGltfBuffer(new Uint8Array(a.buffer), a.length, I.e.byteStride, 'TRIANGLES');
    const pad = (4 - (size % 4)) % 4; if (pad) { parts.push(Buffer.alloc(pad)); size += pad; }
    const off = size; parts.push(Buffer.from(enc)); size += enc.length;
    fsize += (4 - (fsize % 4)) % 4; const foff = fsize; fsize += a.byteLength;
    g.bufferViews.push({ buffer: 1, byteOffset: foff, byteLength: a.byteLength, target: 34963, extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: off, byteLength: enc.length, byteStride: I.e.byteStride, count: a.length, mode: 'TRIANGLES' } } });
    g.accessors.push({ bufferView: g.bufferViews.length - 1, componentType: ia.componentType, count: a.length, type: 'SCALAR' });
    prim.indices = g.accessors.length - 1;
  }
  if (!gone.size && !faces) return null;
  g.buffers[0].byteLength = size; fb.byteLength = fsize;
  // the parts out of the scene: their nodes and meshes, the others' numbers closed up
  const nodeNo = new Map(), meshNo = new Map(), lost = new Set([...gone].map(n => n.mesh)), nodes = g.nodes.filter(n => !gone.has(n)), meshes = g.meshes.filter((m, i) => !lost.has(i) || nodes.some(n => n.mesh === i));
  g.nodes.forEach((n, i) => { if (!gone.has(n)) nodeNo.set(i, nodes.indexOf(n)); }); g.meshes.forEach((m, i) => { if (meshes.includes(m)) meshNo.set(i, meshes.indexOf(m)); });
  for (const n of nodes) { if ('mesh' in n) n.mesh = meshNo.get(n.mesh); if (n.children) n.children = n.children.filter(i => nodeNo.has(i)).map(i => nodeNo.get(i)); }
  for (const s of g.scenes || []) s.nodes = s.nodes.filter(i => nodeNo.has(i)).map(i => nodeNo.get(i));
  g.nodes = nodes; g.meshes = meshes;
  return { bin: Buffer.concat(parts), faces, parts: gone.size };
}
