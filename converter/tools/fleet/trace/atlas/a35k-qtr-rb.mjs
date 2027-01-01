import { meshopt } from '../../gltf.mjs';
import { decodePNG } from '../../image.mjs';
import { fusOf } from '../kitgeo.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';

// In the -1000 template the forward and aft sections overlap by 71.5
// texels on a 900-wide reference. Use the two door jambs as anchors.
// The X transform is shared by the mesh UVs and inverse paint lookup.
const first=7.6, last=22.9;
export function column(z,right) {
  const start=right ? 888.635-18.81*first : 250.883+18.834*first;
  const end=right ? 960.275-18.819*last : 179.348+18.833*last;
  return start+(end-start)*(z-first)/(last-first);
}

export function fitUV(g,bytes) {
  return remap(g,bytes,(z,right,u,v)=>{
    if(z<=first || z>=last) return null;
    if (!(right ? u>520 && u<755 && v<135 : u>390 && u<620 && v>275 && v<405)) return null;
    return column(z,right);
  });
}

// LS-548 also needs a second chart behind the wing on the same donor.
export async function remap(g,bytes,mapColumn) {
  const {MeshoptEncoder:E, MeshoptDecoder:D}=await meshopt();
  const node=g.nodes.find(n=>n.mesh===4), p=g.meshes[4].primitives[0];
  const mat=g.materials[p.material];
  assert.equal(mat.name,'a350xwb_surface');
  const {offset,scale}=mat.pbrMetallicRoughness.baseColorTexture.extensions.KHR_texture_transform;
  const ext=view=>view.extensions.EXT_meshopt_compression;
  const view=k=>g.bufferViews[g.accessors[p.attributes[k]].bufferView];
  function read(k,Type,stride) {
    const a=ext(view(k));
    assert.equal(a.byteStride,stride);
    const raw=new Uint8Array(a.count*stride);
    D.decodeGltfBuffer(raw,a.count,stride,bytes.subarray(a.byteOffset,a.byteOffset+a.byteLength),a.mode);
    return new Type(raw.buffer);
  }
  const xyz=read('POSITION',Int16Array,8), uv=read('TEXCOORD_0',Uint16Array,4);
  let counts=[0,0];
  for (let i=0;i<uv.length/2;i++) {
    const z=xyz[4*i+2]*node.scale[2]+node.translation[2];
    const right=xyz[4*i]*node.scale[0]+node.translation[0]>0;
    const u=(uv[2*i]*scale[0]+offset[0])*900, v=(uv[2*i+1]*scale[1]+offset[1])*900;
    const next=mapColumn(z,right,u,v);
    if(next==null) continue;
    uv[2*i]=Math.round((next/900-offset[0])/scale[0]);
    counts[+right]++;
  }
  assert.ok(counts.every(n=>n>200),'A35K fuselage layout changed');
  const target=ext(view('TEXCOORD_0'));
  const replacement=E.encodeGltfBuffer(new Uint8Array(uv.buffer),target.count,4,'ATTRIBUTES');
  const chunks=[];
  let off=0;
  for (const v of g.bufferViews) {
    const a=ext(v);
    const b=a===target ? replacement : bytes.subarray(a.byteOffset,a.byteOffset+a.byteLength);
    const pad=(4-off%4)%4;
    chunks.push(Buffer.alloc(pad),b);
    a.byteOffset=off+pad;
    a.byteLength=b.length;
    off+=pad+b.length;
  }
  g.buffers[0].byteLength=off;
  return Buffer.concat(chunks);
}

function fitTitle(atlas,body,{above,lift=0}) {
  const F=fusOf('a350-1000'), k=atlas.w/900;
  for (const right of [false,true]) {
    const cy=right ? 74.2 : 341.3;
    const a=column(first,right), b=column(last,right);
    for(let x=Math.ceil(Math.min(a,b)*k); x<Math.max(a,b)*k; x++) {
      const s=first+((x+.5)/k-a)*(last-first)/(b-a);
      const i=Math.floor(body.w*s/72.25);
      for(let y=Math.ceil((cy-above)*k); y<(cy+23)*k; y++) {
        // Stop in the white gap above the windows. Keep both door jambs fixed.
        const row=y+.5+(s>8 && s<18.5 && y<(cy-13)*k ? lift : 0);
        const angle=F.saSide(s,(cy-row/k)/18.77)/(2*Math.PI);
        const j=Math.floor((right ? 1-angle : angle)*body.h);
        const src=4*(j*body.w+i);
        atlas.data.set(body.data.subarray(src,src+3),4*(y*atlas.w+x));
      }
    }
  }
}
// (The fin was fitted here by hand as well, while reverse.mjs laid it by a leading edge that an aerial had tilted. It lays
// it by the fin's own edge now: FIN_LINE, F-66 and F-68.)
export function restoreTitle(atlas, index, body, fit) {
  if (index!==1) return;
  if (atlas.w!==2048 || atlas.h!==2048) throw new Error('unexpected A35K atlas');
  if (body) fitTitle(atlas,decodePNG(fs.readFileSync(body)),fit);
}

export function restore(atlas, index, body) {
  restoreTitle(atlas, index, body, {above:42});
}
