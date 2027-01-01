// LS-514d. White JetBlue A321neos N2142J, N2151J, N4073J and N2180J.
// The library's PW1100G has test markings on both sides and a pale exhaust.
import { imageBytes } from './gltf.mjs';
import { decodePNG } from './image.mjs';

import { concat } from './geometry.mjs';

// On the ceo the two exhausts, ducts and tracks share white trim with
// the tail and cabin. Move only complete triangles to the turbine metal
// after simplification so the lite cabin and tail retain every vertex.
export function jetBlueExhaust(meshes, white, metal) {
  const from = meshes[white], to = meshes[metal];
  if (!from || !to || from.uv || to.uv) throw new Error('Unexpected JetBlue V2500 materials');
  const keep = [], move = [], sides = new Set();
  const inside = i => {
    const x = Math.abs(from.pos[3*i]), y = from.pos[3*i+1], z = from.pos[3*i+2];
    return x > 4.5 && x < 7 && y > .8 && y < 3.1 && z > 17.5 && z < 20.6;
  };
  for (let i=0; i<from.idx.length; i+=3) {
    const tri = from.idx.subarray(i,i+3);
    if (tri.every(inside)) {
      move.push(...tri);
      sides.add(from.pos[3*tri[0]] > 0);
    } else if (tri.some(inside)) throw new Error('V2500 triangle crosses engine boundary');
    else keep.push(...tri);
  }
  if (sides.size !== 2 || !keep.length) throw new Error('Missing V2500 exhaust or white trim');
  // Reorder expects no trailing vertices beyond the last referenced one.
  function subset(indices) {
    const ids = [...new Set(indices)], local = new Map(ids.map((v,i) => [v,i]));
    const copy = src => Float32Array.from({ length: 3*ids.length }, (_,i) => src[3*ids[Math.floor(i/3)] + i%3]);
    return { pos: copy(from.pos), nrm: copy(from.nrm), idx: Uint32Array.from(indices, v => local.get(v)), uv: null };
  }
  const result = meshes.slice();
  result[white] = subset(keep);
  result[metal] = concat([to, subset(move)]);
  return result;
}

const navy = [0,31,88];
function checkPW({w,h,data}) {
  if (w !== 512 || h !== 512 || data.length !== 4*w*h) throw new Error('Expected the 512 × 512 PW atlas');
}

export function jetBlueCore(png) {
  checkPW(png);
  const { w, data } = png;
  let changed = 0;
  // Same hot metal as the PAL PW repair. Retain shading and the dark duct.
  for (let y=231; y<320; y++) for (let x=158; x<278; x++) {
    const q = 4*(w*y+x), light = .3*data[q] + .59*data[q+1] + .11*data[q+2];
    if (light < 90 && x < 229) continue;
    const scale = Math.max(.86, Math.min(1.08, light / 196));
    [126,115,104].forEach((v,c) => { data[q+c] = Math.round(v*scale); });
    changed++;
  }
  // The two strakes share this patch of the mechanical sheet.
  for (let y=164; y<337; y++) for (let x=0; x<157; x++) {
    data.set(navy, 4*(w*y+x));
    changed++;
  }
  return changed;
}

// Upper strip = port outside and starboard inside. Lower = the reverse.
// Shift only the inner UVs to an unlettered patch after LOD simplification.
// Keep the shared Delta, Hawaiian and United geometry and paint budget.
export function jetBlueCowls(meshes, isCowl) {
  const moved = new Set();
  const copy = meshes.map((mesh, k) => {
    if (!isCowl(k)) return mesh;
    const uv = mesh.uv.slice();
    for (let i=0; i<uv.length; i+=2) {
      const u = uv[i]*512, v = uv[i+1]*512;
      const starboard = mesh.pos[3*(i/2)] > 0;
      if (u >= 320 && v < 224 && (v < 110) === starboard) {
        uv[i] = (u-248)/512;
        moved.add(starboard);
      }
    }
    return { ...mesh, uv };
  });
  if (moved.size !== 2) throw new Error('Missing JetBlue PW inner cowl faces');
  return copy;
}

export function jetBlueNacelles(png, ctx) {
  checkPW(png);
  const { w, data } = png;
  const { json, bin } = ctx.sister('a321/jetblue');
  const i = json.images.findIndex(im => im.name === 'JetBlue IAE cowls-color');
  if (i < 0) throw new Error('Missing JetBlue IAE lettering');
  const ink = decodePNG(imageBytes(json,bin,i));
  if (ink.w !== 1024 || ink.h !== 1024) throw new Error('IAE cowl atlas changed');
  for (let y=0; y<224; y++) for (let x=0; x<w; x++) {
    data.set(x < 32 ? [173,178,184] : navy, 4*(w*y+x));
  }
  // Preserve the ceo's 67 × 11 ink sample without resampling or "www.".
  // The visible side ends at x=462 on the upper row and x=354 below.
  for (const [left,top] of [[368,38],[381,155]]) {
    for (let y=0; y<11; y++) for (let x=y === 10 ? 0 : 1; x<67; x++) {
      const blue = ink.data[4*((443+y)*1024+95+x)+2];
      const alpha = Math.max(0, Math.min(1,(blue-21)/68));
      const q = 4*((top+y)*w+left+x);
      for (let c=0; c<3; c++) data[q+c] = Math.round(navy[c] + alpha*(249-navy[c]));
    }
  }
  return 224*w;
}
