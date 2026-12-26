// LS-485: the 777's door windows dark, as KLM's; the white lining the library's 777-300ER has behind its cabin windows in Qatar's grey, where a bit of it
// shows beside a pane; and the oryx on each engine's outboard side (A7-BER, A7-BES, A7-BAM), where the library's Air France wears its winged horse.
import { glass } from './b772-klm-rb.mjs';
import { stamp } from './stamp.mjs';
import { oryx } from '../ink/qatar.mjs';
export const solids = { glassehublot_surface: glass, windowmix_surface: '#c4cccc' };
const WINE = [97, 21, 52], WHITE = [222, 226, 228], BAR = [158, 166, 174];
/** @param {{ w: number, h: number, data: Uint8Array }} atlas the picture just painted, changed in place @param {number} index its number: the engine's is 9 */
export function restore(atlas, index) {
  if (index !== 9) return;
  for (const v0 of [210, 685]) stamp(atlas, 1024, [716, v0 - 60, 872, v0 + 66], (x, y) => {   // (the left engine's, the right one's below it: mirror images, as the sheets are)
    const a = x - 790, b = y - v0;
    return oryx.ink(a, b) ? WINE : oryx.blaze(a, b) ? WHITE : oryx.bars.some(([r, h, from, to]) => a > from && a < to && Math.abs(b - r) < h / 2) && BAR;
  });
}
