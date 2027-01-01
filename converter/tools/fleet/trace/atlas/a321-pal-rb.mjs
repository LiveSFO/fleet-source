// LS-464: Philippine Airlines' A321 on JetBlue's: the sharklets, and the engines as Wizz Air's: their nozzles, fans and the strip between the cowls' halves bare metal, the lips clean of JetBlue's blue.
import { lip } from './a320-wzz-rb.mjs';
import { colors } from '../ink/philippine-airlines.mjs';
import { sharklets, wingRoot, finFoot } from './pal-parts.mjs';

export const solids = { ac3dmat1_surface: '#7d7b78', Material_surface: colors.cowl };
export const also = [1];   // (the wings' picture, which the redraw leaves alone)
export function restore(atlas, index) {
  if (index === 1) wingRoot(atlas);
  if (index === 3) finFoot(atlas);
  if (index === 6) sharklets(atlas);
  if (index !== 4) return;
  if (atlas.w !== 1024 || atlas.h !== 1024) throw new Error("a321-pal-rb: the lips' picture has another size; place them again");
  lip(atlas, [[10, 19, 19, 26], [1014, 1004, 1004, 997]], [401, 508], [414, 489]);
}
