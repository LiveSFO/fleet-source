// LS-464: Philippine Airlines' A320 on American's, whose hull with wingtip fences has the V2500 where the real ones fly the CFM56: its nozzle, fan and the strip between the cowls' halves in bare metal, the lips clean, as Wizz Air's.
import { lip } from './a320-wzz-rb.mjs';
import { colors } from '../ink/philippine-airlines.mjs';
import { finFoot } from './pal-parts.mjs';

export const solids = { ac3dmat1_surface: '#7d7b78', Material_surface: colors.cowl };
export function restore(atlas, index) {
  if (index !== 3) return;
  if (atlas.w !== 2048 || atlas.h !== 2048) throw new Error('a320-pal-rb: the picture of the body and the cowls has another size; place the lips again');
  finFoot(atlas);
  lip(atlas, [[20, 44, 44, 52], [2028, 2002, 2002, 1995]], [808, 1013], [826, 984]);
}
