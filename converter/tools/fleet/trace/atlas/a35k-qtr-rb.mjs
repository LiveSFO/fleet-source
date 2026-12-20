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

export async function fitUV(g,bytes) {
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
    if(z<=first || z>=last) continue;
    const right=xyz[4*i]*node.scale[0]+node.translation[0]>0;
    const u=(uv[2*i]*scale[0]+offset[0])*900, v=(uv[2*i+1]*scale[1]+offset[1])*900;
    if (!(right ? u>520 && u<755 && v<135 : u>390 && u<620 && v>275 && v<405)) continue;
    uv[2*i]=Math.round((column(z,right)/900-offset[0])/scale[0]);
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

function fitTitle(atlas,body) {
  const F=fusOf('a350-1000'), k=atlas.w/900;
  for (const right of [false,true]) {
    const cy=right ? 74.2 : 341.3;
    const a=column(first,right), b=column(last,right);
    for(let x=Math.ceil(Math.min(a,b)*k); x<Math.max(a,b)*k; x++) {
      const s=first+((x+.5)/k-a)*(last-first)/(b-a);
      const i=Math.floor(body.w*s/72.25);
      for(let y=Math.ceil((cy-42)*k); y<(cy+23)*k; y++) {
        const angle=F.saSide(s,(cy-(y+.5)/k)/18.77)/(2*Math.PI);
        const j=Math.floor((right ? 1-angle : angle)*body.h);
        const src=4*(j*body.w+i);
        atlas.data.set(body.data.subarray(src,src+3),4*(y*atlas.w+x));
      }
    }
  }
}
export function restore(atlas, index, body, fin) {
  if (index!==1) return;
  if (atlas.w!==2048 || atlas.h!==2048) throw new Error('unexpected A35K atlas');
  if (body) fitTitle(atlas,decodePNG(fs.readFileSync(body)));
  fitFin(atlas,fin);
}

// The library's swept leading edge cuts through the oryx's face. Fit the
// actual projected emblem into the fin, using the rudder edge as the datum.
function fitFin(atlas,fin) {
  const k=atlas.w/900, d=atlas.data;
  for (let y=Math.ceil(699*k); y<882*k; y++) {
    const t=y/k-708, edge=10+.46*t, lead=Math.min(255,68+1.18*t);
    for (let x=Math.floor((edge-4)*k); x<lead*k; x++) {
      const v=(8+t*1.48)/266, u=(443-t*.53-(x/k-edge)*1.73)/440;
      const p=4*(Math.floor(v*fin.h)*fin.w+Math.floor(u*fin.w));
      const a=v<0 || v>=1 || u<0 || u>=1 ? 0 : Math.max(0,Math.min(1,(fin.data[p]-fin.data[p+1]-10)/34));
      for (const xx of [x,Math.round(524.5*k)-x]) {
        const q=4*(y*atlas.w+xx);
        if (d[q+1]>222 || (x/k>lead-4 && d[q+1]<26 && d[q]<35)) continue;
        for (let c=0; c<3; c++) d[q+c]=Math.round([198,202,206][c]*(1-a)+[97,21,52][c]*a);
      }
    }
  }
}
