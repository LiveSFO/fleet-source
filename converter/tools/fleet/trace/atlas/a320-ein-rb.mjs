// LS-463: Aer Lingus's A320 on the library's, whose hull with wingtip fences has the V2500 where the real ones fly the CFM56. The nozzle, the fan and the strip between the cowls' halves in
// bare metal, the strakes the cowls' teal, the lips clean, as Wizz Air's; the holds' and wheel wells' linings and the fin's fillet as the A320neo's; and the small signs low on the cowls as on EI-DEJ and EI-GAM, half a metre further aft than the neo's.
import { lip } from './a320-wzz-rb.mjs';
import { signs, linings, fillet } from './a20n-ein-rb.mjs';
import { colors } from '../ink/aer-lingus.mjs';

export const solids = { ac3dmat1_surface: '#7d7b78', Material_surface: colors.cowl };
const RED = [184, 62, 58], PALE = [204, 208, 212], DARK = [38, 40, 48], within = (x, a, b) => x > a && x < b;
function cfm(d, h) {
  const x = d - 1.43, y = h + 0.54, r = Math.hypot(x, y); if (r < 0.064) return r > 0.05 ? RED : Math.hypot(x, y - 0.01) < 0.026 ? DARK : null;
  if (within(d, 1.518, 1.544) && within(h, -0.8, -0.49)) return RED;
  if (Math.hypot(d - 1.62, h + 0.573) < 0.055 && d < 1.64) return within(h, -0.583, -0.563) || h > -0.54 || h < -0.606 ? RED : PALE;
  if (within(d, 1.64, 1.72) && Math.abs(h + 0.573) < 0.017) return DARK;
  if (within(d, 1.715, 1.768) && Math.abs(h + 0.573) < 0.05 * (d - 1.69) / 0.078) return RED;
  return within(d, 1.86, 1.99) && within(h, -0.65, -0.55) ? [112, 146, 164] : null;
}
const COWLS = [[[60, 440, 150, 500], [0.021411, 0, 10.8219], [0, -0.021409, 11.669]], [[874, 440, 964, 500], [-0.02141, 0, 32.7404], [0, -0.021409, 11.6699]]];

export function restore(atlas, index) {
  if (index !== 3) return;
  if (atlas.w !== 2048 || atlas.h !== 2048) throw new Error("a320-ein-rb: the picture of the body and the cowls has another size; place the lips and the signs again");
  linings(atlas); fillet(atlas, 'ceo');
  lip(atlas, [[20, 44, 44, 52], [2028, 2002, 2002, 1995]], [808, 1013], [826, 984]);
  signs(atlas, COWLS, [11.04, 1.935], cfm);
}
