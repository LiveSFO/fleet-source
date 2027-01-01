// LS-514b. JetBlue's white A320s with the V2500. N834JB, N599JB,
// N659JB and N656JB at Boston, 2025. Use the library's A321 lettering
// without the old prefix. The two halves of each engine share the skin.
import assert from 'node:assert/strict';
import { readGLB } from './gltf.mjs';
import { decodePNG } from './image.mjs';
import { refile } from './panes.mjs';

export function addressSource(file) {
  const {json, bin} = readGLB(file);
  const image = json.images.find(i => i.name === 'JetBlue IAE cowls-color');
  assert.equal(image?.mimeType, 'image/png');
  const v = json.bufferViews[image.bufferView];
  const im = decodePNG(bin.subarray(v.byteOffset, v.byteOffset + v.byteLength));
  assert.equal(im.w, 1024);
  assert.equal(im.h, 1024);
  // Recover the tinted lettering as in LS-514's jetBlueIAE.
  for (let y = 443; y <= 453; y++) for (let x = 80; x < 147; x++) {
    const b = im.data[4 * (1024*y + x+15) + 2];
    im.data[4 * (1024*y + x)] = x === 80 && y < 453 ? 0 : Math.round(255 * Math.max(0, Math.min(1, (b-21)/68)));
  }
  return im;
}

// 46.7 pixels per metre along the cowl. The paint crosses the break
// at 13.30 m. Its back half must travel with the translating sleeve.
export function paintAddress(skin, ink) {
  assert.equal(skin.w, 1024);
  assert.equal(skin.h, 1024);
  for (const x0 of [62, 868]) for (let x = 0; x < 94; x++) for (let y = 0; y < 14; y++) {
    const u = Math.max(0, (x + 0.5) * 67/94 - 0.5), v = Math.max(0, (y + 0.5) * 11/14 - 0.5);
    const a = Math.floor(u), b = Math.floor(v);
    const pixel = (i,j) => ink.data[4 * (1024 * (443 + Math.min(j,10)) + 80 + Math.min(i,66))];
    const line = j => pixel(a,j) + (u-a)*(pixel(a+1,j)-pixel(a,j));
    const t = Math.min(1, (line(b) + (v-b)*(line(b+1)-line(b))) / 226);
    const p = 4 * ((428+y) * 1024 + x0+x);
    for (let c=0; c<3; c++) skin.data[p+c] = Math.round(skin.data[p+c] * (1-t) + 249*t);
  }
}

// On each inside face sample the blank navy below the writing. Keep
// the original lip and the entire outer face, including the top seam.
export function innerV(x,y,z,u,v) {
  if (Math.abs(x)<4.5 || Math.abs(x)>7 || y>3.15 || z<11.85 || z>15.4 ||
      (x<0)===(u<512) || Math.min(u,1024-u)>215) return v;
  return 460 + (v-452)*0.2;
}

export const engineMetal = (x,y,z) => Math.abs(x)>4.5 && Math.abs(x)<7 &&
  y>0.8 && y<3.05 && z>=13.29 && z<16.27;

// Reassign the two fixed exhausts and the ducts exposed in reverse
// from the white trim to the existing metal of the engine core.
// Repartition complete triangles, keeping original vertices, normals,
// transforms, animation groups, index count and draw count.
export function finishEngines(g, bin, mo) {
  const edits = new Map(), oct = [];
  const acc = id => g.accessors[id];
  function read(id, stride) {
    const a = acc(id), c = g.bufferViews[a.bufferView].extensions.EXT_meshopt_compression;
    assert.equal(c.byteStride, stride);
    assert.equal(c.count, a.count);
    assert.ok(!a.byteOffset);
    const data = new Uint8Array(c.count * stride);
    // Keep packed normals packed, restoring the octahedral filter after refile.
    mo.MeshoptDecoder.decodeGltfBuffer(data, c.count, stride, bin.subarray(c.byteOffset, c.byteOffset+c.byteLength), c.mode);
    return data;
  }
  const position = (n,pos,i) => n.scale.map((s,j) => n.translation[j] + s*pos[4*i+j]);
  let white, metal, mapped = 0;
  for (const n of g.nodes.filter(n => n.mesh != null)) for (const p of g.meshes[n.mesh].primitives) {
    const mat = g.materials[p.material];
    if (!n.extras?.m && mat.name === 'ac3dmat1_surface') white = { n, p };
    if (!n.extras?.m && mat.name === 'ac3dmat12_surface') metal = { n, p };
    if (mat.name !== 'AAL_surface') continue;
    const {POSITION, TEXCOORD_0} = p.attributes;
    const pos = new Int16Array(read(POSITION,8).buffer), data = read(TEXCOORD_0,4), uv = new Uint16Array(data.buffer);
    const {offset,scale} = mat.pbrMetallicRoughness.baseColorTexture.extensions.KHR_texture_transform;
    let changed = false;
    for (let i=0; i<uv.length; i+=2) {
      const [x,y,z] = position(n,pos,i/2);
      const u = (offset[0]+scale[0]*uv[i])*1024, v = (offset[1]+scale[1]*uv[i+1])*1024;
      const target = innerV(x,y,z,u,v);
      if (target === v) continue;
      uv[i+1] = Math.round((target/1024 - offset[1])/scale[1]);
      changed = true;
    }
    if (changed) { edits.set(acc(TEXCOORD_0).bufferView,data); mapped++; }
  }
  assert.equal(mapped,3,'expected a fixed skin and two sleeves');
  assert.ok(white && metal);
  assert.deepEqual(white.n.scale,metal.n.scale);
  assert.deepEqual(white.n.translation,metal.n.translation);
  const from = white.p, to = metal.p;
  const pos = new Int16Array(read(from.attributes.POSITION,8).buffer);
  const old = new Uint16Array(read(from.indices,2).buffer);
  const moved = [], kept = [], remap = [];
  const base = acc(to.attributes.POSITION).count;
  for (let i=0; i<pos.length/4; i++) {
    if (engineMetal(...position(white.n,pos,i))) remap.push(base + moved.push(i)-1);
    else remap.push(kept.push(i)-1);
  }
  const stay = [], join = [...new Uint16Array(read(to.indices,2).buffer)];
  for (let i=0; i<old.length; i+=3) {
    const tri = [remap[old[i]],remap[old[i+1]],remap[old[i+2]]];
    const move = engineMetal(...position(white.n,pos,old[i]));
    for (let j=1;j<3;j++) assert.equal(engineMetal(...position(white.n,pos,old[i+j])),move);
    (move ? join : stay).push(...tri);
  }
  assert.ok(moved.length && kept.length && stay.length);
  function set(id, raw, count) {
    const a = acc(id);
    edits.set(a.bufferView,raw);
    a.count = count;
    if (a.type === 'VEC3' && a.componentType === 5122) {
      const points = new Int16Array(raw.buffer);
      for (let j=0;j<3;j++) {
        const values = points.filter((_,i) => i%4===j);
        a.min[j] = Math.min(...values);
        a.max[j] = Math.max(...values);
      }
    }
  }
  for (const [attr,stride] of [['POSITION',8],['NORMAL',4]]) {
    const a = from.attributes[attr], b = to.attributes[attr];
    const src = read(a,stride), dst = read(b,stride);
    const gather = (list,prefix=new Uint8Array()) => {
      const out = new Uint8Array(prefix.length + list.length*stride);
      out.set(prefix);
      list.forEach((idx,j)=>out.set(src.subarray(idx*stride,(idx+1)*stride),prefix.length+j*stride));
      return out;
    };
    if (attr==='NORMAL') for (const id of [a,b]) {
      const c = g.bufferViews[acc(id).bufferView].extensions.EXT_meshopt_compression;
      assert.equal(c.filter,'OCTAHEDRAL');
      oct.push(c);
    }
    set(a,gather(kept),kept.length);
    set(b,gather(moved,dst),base+moved.length);
  }
  for (const [id,list] of [[from.indices,stay],[to.indices,join]]) {
    assert.equal(acc(id).componentType,5123);
    set(id,new Uint8Array(Uint16Array.from(list).buffer),list.length);
  }
  const out = refile(g,bin,mo,edits);
  for (const c of oct) c.filter = 'OCTAHEDRAL';
  return out;
}
