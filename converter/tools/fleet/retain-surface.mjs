// Offline final pass over the converter's matched glTF pair. Keep the ordered
// nodes, motions, materials, and UV transforms of lite. Copy the compressed
// vertex/index streams as a unit so the UVs cannot drift relative to positions.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createHash } from 'node:crypto';

const ext = view => view.extensions.EXT_meshopt_compression;
const align = n => Math.ceil(n/4)*4;
export function retain(low, lowData, high, highData, selections) {
  const replace = new Set();
  for (const [i, name] of selections) {
    assert.deepEqual(low.meshes[i], high.meshes[i]);
    assert.deepEqual(low.nodes?.[i+1], high.nodes?.[i+1]);
    for (const p of low.meshes[i].primitives) {
      assert.equal(low.materials[p.material].name, name);
      assert.equal(high.materials[p.material].name, name);
      for (const j of [...Object.values(p.attributes), p.indices]) {
        const a = low.accessors[j], b = high.accessors[j];
        assert.equal(a.bufferView, b.bufferView);
        assert.equal(a.type, b.type);
        low.accessors[j] = structuredClone(b);
        replace.add(b.bufferView);
      }
    }
  }
  const chunks = [];
  let offset = 0, raw = 0;
  for (let i=0; i<low.bufferViews.length; i++) {
    const full = replace.has(i);
    const view = structuredClone((full ? high : low).bufferViews[i]);
    const stream = ext(view);
    assert.equal(stream.buffer, 0);
    assert.equal(view.buffer, 1);
    const bytes = (full ? highData : lowData).subarray(stream.byteOffset, stream.byteOffset + stream.byteLength);
    assert.equal(bytes.length, stream.byteLength);
    chunks.push(Buffer.alloc(align(offset)-offset), bytes);
    stream.byteOffset = align(offset);
    offset = stream.byteOffset + bytes.length;
    view.byteOffset = align(raw);
    raw = view.byteOffset + view.byteLength;
    low.bufferViews[i] = view;
  }
  low.buffers[0].byteLength = offset;
  low.buffers[1].byteLength = raw;
  return Buffer.concat(chunks);
}

export function update(plan) {
  const root = 'data/fleet/out', index = 'shared/fleet.json';
  const read = f => JSON.parse(fs.readFileSync(f));
  const ix = read(index), report = read(root+'/report.json');
  const put = (dir, suffix, data) => {
    const rel = dir+'/'+createHash('sha256').update(data).digest('hex').slice(0,16)+suffix;
    const f = root+'/'+rel;
    fs.writeFileSync(f, data);
    fs.writeFileSync(f+'.br', zlib.brotliCompressSync(data, {params:{[zlib.constants.BROTLI_PARAM_SIZE_HINT]:data.length}}));
    fs.writeFileSync(f+'.gz', zlib.gzipSync(data, {level:9}));
    return rel;
  };
  for (const [key, selections] of Object.entries(plan)) {
    const entry = ix.assets[key], low = read(root+'/'+entry.lite), high = read(root+'/'+entry.gltf);
    const data = g => fs.readFileSync(path.join(root, 'a', g.buffers[0].uri));
    const old = data(low), bin = retain(low, old, high, data(high), selections);
    assert.ok(bin.length < high.buffers[0].byteLength);
    low.buffers[0].uri = '../'+put('g','.bin',bin);
    entry.lite = put('a','.gltf',Buffer.from(JSON.stringify(low)));
    report.assets[key].lite = entry.lite;
    console.log(key, old.length, bin.length, entry.lite);
  }
  fs.writeFileSync(index,JSON.stringify(ix)+'\n');
  fs.writeFileSync(root+'/report.json',JSON.stringify(report,null,1)+'\n');
}
