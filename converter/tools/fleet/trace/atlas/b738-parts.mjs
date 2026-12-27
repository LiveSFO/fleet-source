// LS-486: what the 737-800s of Solaseed and Skymark and AIRDO's 737-700 need in the library's paint image (image 2, 2048 a side) beyond the kit's paint: the marks on their winglets,
// the bare front edge all three have, and the bend at the blade's foot (../../winglets-737.mjs). (The lower blade, the template's alone, goes: panes.mjs, LOWER_BLADE.)
import { stamp } from './stamp.mjs';
import { blades, feet } from '../../winglets-737.mjs';
export { edge, line } from '../../winglets-737.mjs';
const on = atlas => { if (atlas.w !== 2048 || atlas.h !== 2048) throw new Error(`the 737's paint image is ${atlas.w} × ${atlas.h}, not 2048 × 2048`); return (box, inkAt) => stamp(atlas, 2048, box, inkAt); };
/** the upper blades' faces @param {{ w: number, h: number, data: Uint8Array }} atlas @param {(p: { z: number, y: number, across: number, inner: boolean }) => number[] | null | false | undefined} inkAt */
export const winglets = (atlas, inkAt) => blades(on(atlas), inkAt);
/** the bends at their feet @param {{ w: number, h: number, data: Uint8Array }} atlas @param {(p: { x: number, row: number, inner: boolean }) => number[]} inkAt */
export const bends = (atlas, inkAt) => feet(on(atlas), inkAt);
/** the right front door's rear edge, drawn on across the window's hole and the handle's recess that panes.mjs's FITTINGS close: the template has no skin there to paint. A stretch of
 *  rows takes the clean one above it @param {{ w: number, h: number, data: Uint8Array }} atlas */
export function door(atlas) {
  if (atlas.w !== 2048) throw new Error(`the 737-800's paint image is ${atlas.w} wide, not 2048`);
  for (const [from, rows, x0, x1] of [[598, [600, 622], 206, 250], [628, [630, 656], 206, 260]]) for (let y = rows[0]; y <= rows[1]; y++) atlas.data.copyWithin(4 * (y * 2048 + x0), 4 * (from * 2048 + x0), 4 * (from * 2048 + x1));
}
