// LS-415: what TUI's aircraft have on their engines and winglets, on the library's four airframes: TUI.COM on the engines' outboard faces and the smile on the
// 737s' winglets, both the right way round from either side (trace/ink/tui.mjs has where they were taken).
import { onFace, stamp } from './stamp.mjs';
import { web, smile, navy, sky, white } from '../ink/tui.mjs';

/** TUI.COM on one engine's outboard face: stamp.mjs's onFace, `y` the words' middle's height
 * @param {{ w: number, h: number, data: Uint8Array }} atlas @param {number} size @param {{ charts: number[][], near: number, y: number, long: number, right?: boolean }} place */
export function words(atlas, size, place) {
  const k = web.length / place.long; onFace(atlas, size, place, [-0.6 / k, 0.6 / k], (x, h) => web.test(x * k, h * k + 0.5) && navy);
}
/** the smile on a blade whose front and rear edges are two lines, `front` and `rear` (stations by height): its left end as one looks `from` of the chord behind the front
 *  edge, `wide` across, its foot at height `foot`; `right`: the nose is to the right */
export function onBlade({ front, rear, from, foot, wide, right }) {
  const y = foot + 0.46 * wide, at = front(y) + from * (rear(y) - front(y));
  return (z, h) => smile((right ? at - z : z - at) / wide, (h - foot) / wide);
}
/** an edge between two colours drawn again as the straight line it is, where the redraw spoils it. A place each: [x0, y0, x1, y1, a column, the edge's row there, rows down a
 *  column], in a picture 2,048 texels wide. At the very tip of the nose the body's rows run together on the library's chart and came out as pale blue stripes, on both 737s: the sky blue's
 *  edge goes straight on over it on every photograph, white below and ahead (`above` and `below` unless named) */
export function edge(atlas, places, above = sky, below = white) {
  for (const [x0, y0, x1, y1, u, v, fall] of places) stamp(atlas, 2048, [x0, y0, x1, y1], (x, y) => (y < v + (x - u) * fall ? above : below));
}
