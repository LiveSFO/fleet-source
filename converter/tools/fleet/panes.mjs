// Cabin windows where an airline's aircraft have them (LS-412, main's review). The library's A321neo, JetBlue's and American's
// both, has the older A321's window row: two panes a side fewer ahead of the wing, and the third door's gap 1.8 m further
// forward. Wizz Air's have 23 windows, two exits over the wing, 12 windows, that door and 14 windows (9H-WDL left, 9H-WNQ
// right), as the distant picture has them: windows went and a door jumped where the detailed model took over. The panes are
// glass that lights up at night, a mesh of their own in cut-outs of the skin, so paint can't stand in for them. Copies of them
// stand on the closed skin, 5 to 15 mm proud; those where no window belongs become plugs, a mesh of their own in the skin's
// colour. The model gets its own copy of the geometry file (as pylon.mjs does), and so does its lite twin.
// Qantas's A321XLRs (LS-413, main's review; VH-OGA, both sides) have none right behind the front door, then 22, the exits, 12, one in
// the sealed door behind the wing and 13.
import { paintMaterial } from './nacelle.mjs';
/**
 * By pair, in metres on the template: `copy`, the panes, both sides', whose stations aft of the nose lie in `z`, again at
 * [inwards, up, aft] from there; `plug`, the stations of those closed, span by span, in `colour`
 */
export const PANES = {
  'A21N|WZZ': {
    copy: [{ z: [12.3, 13.4], by: [-0.005, 0.0025, 1.065] }, { z: [22.1, 23.6], by: [-0.015, 0.0025, 2.135] }, { z: [34.3, 34.8], by: [0.015, 0.0025, 0.5325] }],
    plug: [[26.3, 27.9]], colour: '#c6007e'
  },
  'A21N|QFA': {
    copy: [{ z: [12.3, 13.4], by: [-0.005, 0.0025, 1.065] }, { z: [22.1, 23.6], by: [-0.015, 0.0025, 2.135] }, { z: [25.7, 26.4], by: [-0.015, 0.0025, 0.867] }],
    plug: [[6, 6.4], [26.3, 27.9]], colour: '#f4f5f6'
  }
};
/**
 * @param {any} g the glTF (changed in place) @param {Buffer} bin its geometry file (buffers[0]) @param {any} MO meshopt()
 * @param {{ copy: { z: number[], by: number[] }[], plug: number[][], colour: string }} plan PANES' entry
 * @returns {{ bin: Buffer, added: number, plugged: number } | null} the new geometry file, the faces added and the plugs'; null
 *   where the model has no cabin panes of its own, or none at one of the plan's places
 */
export function placePanes(g, bin, MO, { copy, plug, colour }) {
  const nodeI = g.nodes.findIndex(n => 'mesh' in n && g.materials[g.meshes[n.mesh].primitives[0].material]?.extras?.cabin), node = g.nodes[nodeI];
  if (!node) return null;
  const prim = g.meshes[node.mesh].primitives[0], at = prim.attributes, [pa, na, ia] = [at.POSITION, at.NORMAL, prim.indices].map(i => g.accessors[i]);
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
  const plugs = faces.filter(f => plug.some(z => f.every(k => within(k, z)))), glass = faces.filter(f => !plugs.includes(f)), copies = [];
  for (const { z, by } of copy) {
    const own = new Map(), these = glass.filter(f => f.every(k => within(k, z)));   // (a corner and its copy)
    if (!these.length) return null;
    for (const k of new Set(these.flat())) {
      own.set(k, pos.length / w);
      const p = pos.slice(k * w, k * w + w), inwards = T[0] + S[0] * p[0] < 0 ? 1 : -1;
      [inwards * by[0], by[1], by[2]].forEach((d, i) => { p[i] += Math.round(d / S[i]); });
      pos.push(...p); nrm.push(...nrm.slice(k * m, k * m + m));
    }
    copies.push(...these.map(f => f.map(k => own.get(k))));
  }
  if (!plugs.length) return null;
  // the plugs: a mesh beside the panes', their corners shared, their faces a list of their own
  g.materials.push({ name: 'window plug', pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0.1, roughnessFactor: 0.28 }, doubleSided: true });
  paintMaterial(g, 'window plug', colour);
  g.bufferViews.push({ ...g.bufferViews[ia.bufferView], extensions: { EXT_meshopt_compression: { ...packed(ia) } } });
  g.accessors.push({ ...ia, bufferView: g.bufferViews.length - 1, count: plugs.length * 3 });
  g.meshes.push({ primitives: [{ attributes: { ...at }, indices: g.accessors.length - 1, material: g.materials.length - 1 }] });
  g.nodes.push({ ...node, mesh: g.meshes.length - 1 });
  const parent = g.nodes.find(n => (n.children || []).includes(nodeI));
  (parent ? parent.children : g.scenes[g.scene || 0].nodes).push(g.nodes.length - 1);
  // the file again, view by view (4-byte aligned), these four as they are now, and their places in the fallback buffer
  const bytesOf = a => new Uint8Array(a.buffer), list = f => bytesOf(Uint16Array.from(f.flat()));
  const now = new Map([[pa.bufferView, bytesOf(Int16Array.from(pos))], [na.bufferView, Uint8Array.from(nrm)], [ia.bufferView, list([...glass, ...copies])], [g.bufferViews.length - 1, list(plugs)]]);
  const parts = []; let size = 0, fsize = 0;
  g.bufferViews.forEach((v, i) => {
    const e = v.extensions.EXT_meshopt_compression, raw = now.get(i); let bytes = bin.subarray(e.byteOffset, e.byteOffset + e.byteLength);
    if (raw) { v.byteLength = raw.length; e.count = raw.length / e.byteStride; delete e.filter; bytes = Buffer.from(MO.MeshoptEncoder.encodeGltfBuffer(raw, e.count, e.byteStride, e.mode)); }
    e.byteOffset = size; e.byteLength = bytes.length; v.byteOffset = fsize; parts.push(bytes);
    size += bytes.length; fsize += Math.ceil(v.byteLength / 4) * 4;
    if (size % 4) { parts.push(Buffer.alloc(4 - size % 4)); size += 4 - size % 4; }
  });
  pa.count = na.count = pos.length / w; ia.count = 3 * (glass.length + copies.length);
  g.buffers[0].byteLength = size; g.buffers[1].byteLength = fsize;
  return { bin: Buffer.concat(parts), added: copies.length, plugged: plugs.length };
}
