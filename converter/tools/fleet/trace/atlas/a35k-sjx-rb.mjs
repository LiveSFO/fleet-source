// LS-548. The -1000 atlas overlaps again behind the wing. The donor's
// gap at 51–54 m falls in "1000". The first join cuts the forward title.
// Use the same transformation to place the mesh and to sample the bare
// paint. Height and the doors at the boundaries stay where they were.
import fs from 'node:fs';
import { decodePNG } from '../../image.mjs';
import { fusOf } from '../kitgeo.mjs';
import { remap } from './a35k-qtr-rb.mjs';

const sections = [
  // First and last station, then [height origin, first x, last x] on
  // port and starboard, in units of 1/900 of the atlas width.
  [7.6, 32.4, [341.3,394.02,789.54], [74.2,745.68,350.54]],
  [43.5, 58.65, [495.14,401.39,627.14], [204.65,741.32,515.45]]
];

export const fitLite=true;
export function fitUV(g, bytes) {
  return remap(g, bytes, (s,right,u,v) => {
    for (const [l,r,...faces] of sections) {
      if(s<=l || s>=r) continue;
      const [cy,a,b] = faces[+right];
      if(Math.abs(v-cy)>63 || u<Math.min(a,b)-2 || u>Math.max(a,b)+2) continue;
      return a+(b-a)*(s-l)/(r-l);
    }
    return null;
  });
}

export function restore(atlas,index,file) {
  if(index!==1) return;
  const body=decodePNG(fs.readFileSync(file)), F=fusOf('a350-1000'), k=atlas.w/900;
  for(const [l,r,...faces] of sections) for(const [side,[cy,a,b]] of faces.entries()) {
    for(let x=Math.round(Math.min(a,b)*k);x<Math.round(Math.max(a,b)*k);x++) {
      const s=l+((x+0.5)/k-a)*(r-l)/(b-a);
      const i=Math.floor(body.w*s/72.25);
      for(let y=Math.round((cy-44)*k);y<Math.round((cy+29)*k);y++) {
        const angle=F.saSide(s,(cy-(y+0.5)/k)/18.77)/(2*Math.PI);
        const j=Math.floor((side?1-angle:angle)*body.h);
        const src=4*(j*body.w+i);
        atlas.data.set(body.data.subarray(src,src+3),4*(y*atlas.w+x));
      }
    }
  }
}
