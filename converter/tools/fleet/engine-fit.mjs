// LS-486: a template's engines at another engine's size and in its place. Every A320 in the library has the V2500's long cowls and wingtip fences; StarFlyer's fly
// the CFM56-5B under short cowls and have sharklets. The library's A320neo is the same hull with sharklets and a short cowl, but the LEAP's: an eighth wider than
// the CFM56's and a third of a metre higher. So the engines' corners move, those of the pylon with them as far as the wing lets them.
import { refile } from './panes.mjs';
/**
 * By pair, in metres on the template: the engine's axis `x` from the centreline and at height `y`, its front edge `z`, each from → to; `size`, its breadth and height, and `long`, its length, against the
 * template's; `box`, [|x|, height, station] from → to, where its parts lie; `parts`, their materials; `pylon`: its `material`, its lower and its upper edge on the template (`foot` and `top`, [station, height]),
 * and three stations: up to the first the upper edge goes with the engine, from the second on it stays with the wing; the lower one goes along as far as the third, then less within two metres
 * @type {Record<string, { x: number, y: number[], z: number[], size: number, long: number, box: number[][], parts: string[], pylon: { material: string, foot: number[][], top: number[][], at: number[] } }>}
 */
export const ENGINES = {
  // (off JA25MC's right one and JA20MC's left one, their cameras fitted to the kit's body: 2.28 m wide, 3.3 long, its top 2.8 m up)
  'A320|SFJ': { x: 5.85, y: [2.004, 1.665], z: [11.268, 11.21], size: 0.88, long: 0.98, box: [[4.4, 7.3], [0.6, 3.4], [11, 16.6]], parts: ['AVA_surface', 'neo_surface', 'ac3dmat12_surface', 'DefaultWhite_surface'], 
    pylon: { material: 'Pylon_surface', foot: [[13.6, 3.2], [14.1, 3.1], [14.5, 2.9], [15.3, 2.74]], top: [[11.75, 3.22], [12.5, 3.34], [13.5, 3.42], [14.5, 3.5], [15, 3.4]], at: [12, 14.8, 15.6] } }
};
// LS-416. JA16JJ and JA21JJ have the same CFM56-5B and sharklets.
// Only Japan borrows the neo. Australian A320s retain the library V2500.
ENGINES['A320|JJP'] = ENGINES['A320|SFJ'];
const clamp = v => Math.min(1, Math.max(0, v));
/** where a corner of the engine goes, and one of its pylon @param {(typeof ENGINES)[string]} P @param {number[]} p metres */
export const engineAt = (P, [x, y, z]) => { const m = Math.sign(x) * P.x; return [m + (x - m) * P.size, P.y[1] + (y - P.y[0]) * P.size, P.z[1] + (z - P.z[0]) * P.long]; };
export function pylonAt(P, [x, y, z]) {
  const [foot, top] = [P.pylon.foot, P.pylon.top].map(E => { const i = E.findIndex(q => q[0] > z); if (i === 0) return E[0][1]; if (i < 0) return E.at(-1)[1]; const [[u, v], [r, s]] = [E[i - 1], E[i]]; return v + (s - v) * (z - u) / (r - u); });
  const [a, b, c] = P.pylon.at, along = clamp((b - z) / (b - a)), low = y <= foot ? 1 : clamp((top - y) / Math.max(1e-3, top - foot)), down = P.y[1] + (foot - P.y[0]) * P.size - foot;   // (what the engine's top goes down by)
  return [x, y + down * Math.max(along, along + (1 - along) * low * clamp((c + 2 - z) / 2)), z];
}
/** @param {any} g the glTF (changed in place) @param {Buffer} bin its geometry file @param {any} MO meshopt() @param {(typeof ENGINES)[string]} P ENGINES' entry
 *  @returns {{ bin: Buffer, corners: number, pylon: number } | null} the new geometry file and how many corners of the engines and of the pylons moved; null where the model hasn't got them */
export function fitEngines(g, bin, MO, P) {
  const now = new Map(), done = new Set(); let corners = 0, pylon = 0;
  for (const n of g.nodes) {
    if (!('mesh' in n)) continue;
    const prim = g.meshes[n.mesh].primitives[0], name = g.materials[prim.material]?.name, a = g.accessors[prim.attributes.POSITION], on = name === P.pylon.material; if (!on && !P.parts.includes(name)) continue;
    if (a.componentType !== 5122 || n.rotation) throw new Error('fitEngines: int16 positions without a rotation expected');
    if (done.has(a)) continue; done.add(a);
    const e = g.bufferViews[a.bufferView].extensions.EXT_meshopt_compression, raw = now.get(a.bufferView) || new Uint8Array(e.count * e.byteStride);
    if (!now.has(a.bufferView)) MO.MeshoptDecoder.decodeGltfBuffer(raw, e.count, e.byteStride, new Uint8Array(bin.buffer, bin.byteOffset + e.byteOffset, e.byteLength), e.mode, e.filter || 'NONE');
    const pos = new Int16Array(raw.buffer), w = e.byteStride / 2, off = (a.byteOffset || 0) / 2, T = n.translation || [0, 0, 0], S = n.scale || [1, 1, 1]; let moved = 0;
    for (let k = 0; k < a.count; k++) {
      const q = off + k * w, p = [0, 1, 2].map(i => T[i] + S[i] * pos[q + i]); if (!on && !P.box.every(([lo, hi], i) => { const v = i ? p[i] : Math.abs(p[0]); return v >= lo && v <= hi; })) continue;
      (on ? pylonAt : engineAt)(P, p).forEach((v, i) => { pos[q + i] = Math.round((v - T[i]) / S[i]); }); moved++;
    }
    if (!moved) continue; now.set(a.bufferView, raw); if (on) pylon += moved; else corners += moved;
    if (a.min) for (let i = 0; i < 3; i++) { a.min[i] = Infinity; a.max[i] = -Infinity; for (let k = 0; k < a.count; k++) { const v = pos[off + k * w + i]; a.min[i] = Math.min(a.min[i], v); a.max[i] = Math.max(a.max[i], v); } }
  }
  if (!corners || !pylon) return null;
  // (the fans turn about the axis where it is now)
  for (const m of g.extras?.livesfo?.motions || []) if (m.t === 's' && Math.abs(Math.abs(m.p[0]) - P.x) < 0.3) m.p = engineAt(P, m.p).map(v => +v.toFixed(4));
  return { bin: refile(g, bin, MO, now), corners, pylon };
}
