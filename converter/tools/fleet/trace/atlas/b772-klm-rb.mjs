// LS-485: the doors' windows are pale blue on the library's 777s, and dark as the cabin's on every photograph (PH-BQA, PH-BQE; A7-BER).
import { klm, blue } from '../ink/klm.mjs';
import { solid } from '../sibling-ink.mjs';
import { stamp } from './stamp.mjs';
export const glass = '#18242f', solids = { glassehublot_surface: glass };
const mark = solid(klm.loops);
/**
 * KLM's crown and name on both sides of each engine, as its 777s and 787s have them. A place is `x`, the texels where the word starts and where it ends as it is read,
 * and `y`, the letters' foot and the cross's top: a side's sheet may lie mirrored in the picture, or upside down
 */
export function cowlMarks(atlas, places) {
  for (const { x: [xs, xe], y: [foot, top] } of places) stamp(atlas, 1024, [Math.min(xs, xe) - 1, Math.min(foot, top) - 1, Math.max(xs, xe) + 1, Math.max(foot, top) + 1],
    (x, y) => mark((x - xs) / (xe - xs) * klm.length, (y - foot) / (top - foot) * klm.height) && blue);
}
// (1.1 m wide, between the inlet's joint and the reverser's, the letters' foot 0.24 m under the axis: PH-BQA's left engine, both sides of its right one, PH-BQE's right)
const OUT = [676.4, 766], IN = [413.8, 503.4], ROWS = [256, 206.9], low = ROWS.map(v => v + 474.9), back = x => [x[1], x[0]];
/** @param {{ w: number, h: number, data: Uint8Array }} atlas the picture just painted, changed in place @param {number} index its number: the engine's is 8 */
export function restore(atlas, index) { if (index === 8) cowlMarks(atlas, [{ x: OUT, y: ROWS }, { x: back(OUT), y: low }, { x: IN, y: ROWS }, { x: back(IN), y: low }]); }
