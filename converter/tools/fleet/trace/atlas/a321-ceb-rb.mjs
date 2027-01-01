// Delta's CFM56 map has its sharklets on image 4 and an untextured intake.
import { sharklet, roots } from './cebu.mjs';
import { KEEL } from './a21n-wzz-rb.mjs';
import { keel } from './a320-wzz-rb.mjs';
export const solids={ IntakeInterior_surface:'#737980' };
export function restore(atlas,index) {
  if(index===3) { keel(atlas,KEEL); roots(atlas); }
  if(index===4) sharklet(atlas);
}
