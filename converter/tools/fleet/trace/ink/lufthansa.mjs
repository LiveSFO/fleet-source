// Lufthansa's marks for its other types (LS-485): the title and the crane are outlines off the library's Airbus A350-900, which wears the same paint of 2018.
// Metres; the crane as it stands on the port side, its head to the nose (it flies forward on both).
import { inkOf, solid } from '../sibling-ink.mjs';
const I = inkOf('lufthansa'), across = l => Math.max(...l.map(p => p[0])) - Math.min(...l.map(p => p[0]));
export const title = { ...I.title, loops: I.title.loops.filter(l => across(l) > 0.2).map(l => l.map(([x, y]) => [x, Math.max(0.02, y)])) };
export const navy = [19, 43, 85], white = [246, 247, 248];
// (the ring's outer edge, off the same picture: 3.654 across from x 0.141, 3.726 high; the bird within it, in shares of the ring)
const bird = I.crane.loops.filter(l => { const w = across(l); return w > 2.9 && w < 3.2; }).map(l => l.map(([x, y]) => [(x - 0.141) / 3.654, y / 3.726])), test = solid(bird);
/** the crane in its ring, in shares of the ring's box from its lower corner nearest the nose: `line` the ring's own width as a share */
export const crane = (x, y, line = 0.045) => { const r = Math.hypot(x - 0.5, y - 0.5); return (r <= 0.5 && r >= 0.5 - line) || (r < 0.47 && test(x, y)); };
export const german = (u, v) => (v > 2 / 3 ? [24, 24, 26] : v > 1 / 3 ? [214, 28, 32] : [250, 196, 30]);
export const orange = [246, 164, 32];
