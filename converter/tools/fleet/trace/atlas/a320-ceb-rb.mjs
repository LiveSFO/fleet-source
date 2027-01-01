// Same V2500 template and inlet coordinates as Wizz Air, white shell.
import { restore as inlet } from './a320-wzz-rb.mjs';
import { roots } from './cebu.mjs';
export function restore(atlas,index) {
  if(index===3) { inlet(atlas,index); roots(atlas); }
}
export const solids={ ac3dmat1_surface:'#7d7b78', Material_surface:'#f6f7f7' };
