// LS-477e. The two A223 engines have identical UVs. Give each a
// half-height strip on the same sheet so neither address reads backwards.
import { readFileSync } from 'node:fs';
import { decodePNG } from '../../image.mjs';
import { fusOf } from '../kitgeo.mjs';
import { meshopt } from '../../gltf.mjs';
import { repairA223Tyres } from '../../decal-paint.mjs';
import { address, belly, navy, panes, white } from '../profiles/JBU-BCS3.mjs';
import assert from 'node:assert/strict';

export const nativeGlass=true;
export const fitLite=true;
export const cowlUV=(u,v,right,inner=false)=>[inner?90:u,v*.48+(right?760:8)];

export async function fitUV(g,bytes) {
  const {MeshoptEncoder:E,MeshoptDecoder:D}=await meshopt();
  const ext=v=>v.extensions.EXT_meshopt_compression;
  const changes=new Map(), counts=[0,0];
  for (const mesh of g.meshes) for (const p of mesh.primitives) {
    const mat=g.materials[p.material];
    if(mat.name!=='engines-delta_surface.001') continue;
    const {offset,scale}=mat.pbrMetallicRoughness.baseColorTexture.extensions.KHR_texture_transform;
    const view=k=>ext(g.bufferViews[g.accessors[p.attributes[k]].bufferView]);
    function read(a,Type,stride) {
      assert.equal(a.byteStride,stride);
      const raw=new Uint8Array(a.count*stride);
      D.decodeGltfBuffer(raw,a.count,stride,bytes.subarray(a.byteOffset,a.byteOffset+a.byteLength),a.mode);
      return new Type(raw.buffer);
    }
    const target=view('TEXCOORD_0');
    const xyz=read(view('POSITION'),Int16Array,8), uv=read(target,Uint16Array,4);
    const [x0,,,step]=g.extras.livesfo.grid;
    for(let i=0;i<target.count;i++) {
      // Both barrel halves share the same UVs. Keep the inner wall
      // on the plain margin. They meet far above and below the text.
      const x=xyz[4*i]*step+x0, right=x>0;
      const u=(uv[2*i]*scale[0]+offset[0])*4096;
      const v=(uv[2*i+1]*scale[1]+offset[1])*4096;
      assert.ok(v>=15 && v<=1489,'A223 cowl sheet changed');
      const [a,b]=cowlUV(u,v,right,Math.abs(x)<5.62);
      uv[2*i]=Math.round((a/4096-offset[0])/scale[0]);
      uv[2*i+1]=Math.round((b/4096-offset[1])/scale[1]);
      counts[+right]++;
    }
    changes.set(target,E.encodeGltfBuffer(new Uint8Array(uv.buffer),target.count,4,'ATTRIBUTES'));
  }
  assert.ok(counts.every(n=>n>40),'both engines must be present');
  let off=0;
  const chunks=[];
  for(const v of g.bufferViews) {
    const a=ext(v), b=changes.get(a) || bytes.subarray(a.byteOffset,a.byteOffset+a.byteLength);
    const pad=(4-off%4)%4;
    chunks.push(Buffer.alloc(pad),b);
    a.byteOffset=off+pad;
    a.byteLength=b.length;
    off+=pad+b.length;
  }
  g.buffers[0].byteLength=off;
  return Buffer.concat(chunks);
}

// The generic reverse projection fills gaps around the library glass
// from nearby texels. On this title that spreads white into the strokes.
// Both native islands are planar. Sample the same continuous artwork
// through the pane holes, leaving the transparent window mesh alone.
function restoreBody({w,h,data},body) {
  const F=fusOf('a220-300');
  for (const right of [false,true]) {
    const ux=right?2052.46:2039.24, k=right?-103.423:103.343;
    const vy=right?546.601:16.657, r=right?104.851:104.77;
    for(let col=0;col<w;col++) {
      const s=19.363+((col+.5)*4096/w-ux)/k;
      // The cylindrical projection crosses the wrap at the keel.
      // Continue the same paint through the seam on both islands.
      for(let row=Math.floor((vy+307)*h/4096);row<(vy+440)*h/4096;row++) {
        const y=2.13-((row+.5)*4096/h-vy)/r;
        if(belly(s,y)) data.set(navy,4*(row*w+col));
      }
      if(s<6.14 || s>12.78) continue;
      const dx=Math.max(0,Math.min(...panes.map(p=>Math.abs(p-s)))-.044);
      for(let row=Math.floor(vy*h/4096);row<(vy+300)*h/4096;row++){
        const y=2.13-((row+.5)*4096/h-vy)/r;
        if(y<-.56 || y>1.63) continue;
        const v=F.saSide(s,y)/(2*Math.PI);
        const i=4*(Math.floor((right?1-v:v)*body.h)*body.w+Math.floor(s*body.w/38.694));
        // Leave a narrow metal rim where the panes cut through ink.
        const d=Math.hypot(dx,Math.max(0,Math.abs(y-.63)-.106));
        const rim=d>.092 && d<.135 && body.data[i]<80;
        data.set(rim?[172,181,195]:body.data.subarray(i,i+3),4*(row*w+col));
      }
    }
  }
}

export function restore({w,h,data},i,body) {
  if(i===0 && body) restoreBody({w,h,data},typeof body==='string'?decodePNG(readFileSync(body)):body);
  const channels=data.length/(w*h);
  if(i===3) repairA223Tyres({w,h,data});   // (the gear's sheet: LS-477f's rubber, as on Delta's, Breeze's and Air Canada's)
  if(i===2) {
    // The engine mounts share this isolated island above the stripe.
    // N3189J and N3162J both have pale pylons, including the aft half.
    const pylon=[220,223,227];
    for(let y=Math.floor(3508*h/4096);y<3775*h/4096;y++)
      for(let x=Math.floor(850*w/4096);x<2852*w/4096;x++)
        data.set(pylon,(y*w+x)*channels);
    return;
  }
  for(let y=0;y<h;y++) {
    const v=(y+.5)*4096/h;
    if(i===0 && (v<1712 || v>2039)) continue;
    if(i===3 && (v<1100 || v>1440)) continue;
    if(i===1 && v>1500) break;
    for(let x=0;x<w;x++) {
      const u=(x+.5)*4096/w;
      let color=navy;
      // The two wing fairing islands have different vertical scales.
      // Library y = -3.505 m is 1.375 m below the cabin axis.
      if(i===3 && v<(u<2140?1285:1292)) color=white;
      if(i===0) {
        const a=Math.max(u,5956.83-u), q=(2037-v)/310;
        if(a<2870+q*455 || a>3292+q*240) continue;
      } else if(i===1) {
        if(u>1920) break;
        const right=v>=744;
        const dx=(right?1720-u:u-200)/4.9;
        const dy=((v-(right?760:8))/.48-751)/4.9+24;
        if(address(dx,dy)) color=white;
      }
      data.set(color,(y*w+x)*channels);
    }
  }
}
