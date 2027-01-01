// The cockpit's windows with the frame between them, from a sister of the template (LS-485). The library has one nose for all its A330s and
// glazes it two ways: the A330-200s have six panes in a painted frame, the A330-300 one dark band right round, which hides the white posts
// that a white A330-300 shows between its panes (HB-JHG, HB-JHH). The band is those same faces in one mesh, to a centimetre, so the
// sister's two meshes take its place, packed as they are, in the model's own copy of the geometry file (as panes.mjs does); a draw more.
/**
 * By pair: the sister model the panes and their frame come from, and how much lighter than its grey the frame is, to the hull's white (`own`, times its picture's red,
 * green and blue). Air Canada's band stays: the field round its windows is black, posts and all
 */
export const WINDSCREEN = {
  'A333|SWR': { from: 'a332-ge-aer-lingus', own: [247 / 215, 248 / 215, 247 / 215] },
  'A333|PAL': { from: 'a332-ge-aer-lingus', own: [240 / 215, 241 / 215, 243 / 215] },
  'A333|EIN': { from: 'a332-ge-aer-lingus', own: [238 / 215, 240 / 215, 242 / 215] }
};
const packed = v => v.extensions.EXT_meshopt_compression;
const glazed = x => x.nodes.filter(n => 'mesh' in n && /^windshield/.test(material(x, n).name)), prim = (x, n) => x.meshes[n.mesh].primitives[0], material = (x, n) => x.materials[prim(x, n).material];
const placed = n => JSON.stringify([n.translation, n.rotation, n.scale, n.matrix]);
/** the sister's frame: its node, and the place of its picture among the sister's images; null without one */
export function frameOf(d) {
  const node = glazed(d).find(n => !material(d, n).extras?.glaze), t = node && material(d, node).pbrMetallicRoughness.baseColorTexture;
  return t ? { node, image: d.textures[t.index].extensions.KHR_texture_basisu.source } : null;
}
/**
 * @param {any} g the glTF (changed in place) @param {Buffer} bin its geometry file @param {any} d the sister's glTF @param {Buffer} dbin its geometry file
 * @param {string} uri the frame's picture, as the glTF names its files
 * @returns {{ bin: Buffer, faces: number } | null} the new geometry file and the faces of the windscreen; null where either model isn't as described
 */
export function frameWindscreen(g, bin, d, dbin, uri) {
  const band = glazed(g), frame = frameOf(d), panes = glazed(d).find(n => material(d, n).extras?.glaze), count = (x, n) => x.accessors[prim(x, n).indices].count / 3;
  if (band.length !== 1 || !material(g, band[0]).extras?.glaze || !frame || !panes || [frame.node, panes].some(n => placed(n) !== placed(band[0]))) return null;
  if (count(g, band[0]) !== count(d, frame.node) + count(d, panes)) return null;
  const now = new Map(), bring = (i, at = g.accessors.push({}) - 1) => {   // (one accessor with its packed view, over the band's or added)
    const a = structuredClone(d.accessors[i]), v = structuredClone(d.bufferViews[a.bufferView]), e = packed(v), k = g.accessors[at].bufferView ?? g.bufferViews.push(null) - 1;
    now.set(k, dbin.subarray(e.byteOffset, e.byteOffset + e.byteLength)); g.bufferViews[k] = v; g.accessors[at] = { ...a, bufferView: k };
    return at;
  };
  const was = prim(g, band[0]), pane = prim(d, panes), post = prim(d, frame.node), look = structuredClone(material(d, frame.node));
  for (const k of Object.keys(was.attributes)) bring(pane.attributes[k], was.attributes[k]);
  bring(pane.indices, was.indices);
  look.pbrMetallicRoughness.baseColorTexture.index = g.textures.push({ ...structuredClone(d.textures[look.pbrMetallicRoughness.baseColorTexture.index]), extensions: { KHR_texture_basisu: { source: g.images.length } } }) - 1;
  g.images.push({ ...structuredClone(d.images[frame.image]), uri });
  g.meshes.push({ primitives: [{ ...structuredClone(post), attributes: Object.fromEntries(Object.entries(post.attributes).map(([k, i]) => [k, bring(i)])), indices: bring(post.indices), material: g.materials.push(look) - 1 }] });
  g.nodes.push({ ...structuredClone(frame.node), mesh: g.meshes.length - 1 });
  const parent = g.nodes.find(n => (n.children || []).includes(g.nodes.indexOf(band[0])));
  (parent ? parent.children : g.scenes[g.scene || 0].nodes).push(g.nodes.length - 1);
  // the file again, view by view (4-byte aligned), and their places in the fallback buffer
  const parts = []; let size = 0, fsize = 0;
  g.bufferViews.forEach((v, i) => {
    const e = packed(v), bytes = now.get(i) || bin.subarray(e.byteOffset, e.byteOffset + e.byteLength);
    e.byteOffset = size; v.byteOffset = fsize; parts.push(bytes); size += bytes.length; fsize += Math.ceil(v.byteLength / 4) * 4;
    if (size % 4) { parts.push(Buffer.alloc(4 - size % 4)); size += 4 - size % 4; }
  });
  g.buffers[0].byteLength = size; g.buffers[1].byteLength = fsize;
  return { bin: Buffer.concat(parts), faces: count(g, band[0]) + count(g, g.nodes[g.nodes.length - 1]) };
}
