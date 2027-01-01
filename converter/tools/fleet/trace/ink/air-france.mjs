// Air France's marks (LS-485). The letters, the slash and the winged seahorse stand as on F-HUVB's right side (1 Feb 2026, CC0), laid flat on the
// kit's A350-900: the straight ones drawn through the corners measured there, the curved ones its outlines (air-france.json). Metres, x as read.
import { inkOf } from '../sibling-ink.mjs';
const I = inkOf('air-france'), H = 1.467;
const A = [[[0, 0], [0.42, 0], [0.565, 0.33], [1.385, 0.33], [1.585, 0], [2.097, 0], [1.19, H], [0.81, H]], [[0.735, 0.63], [1.215, 0.63], [0.965, 1.09]]];
const bar = [[[0, 0], [0.425, 0], [0.425, H], [0, H]]];
const F = [[[0, 0], [0.425, 0], [0.425, 0.48], [1.415, 0.48], [1.415, 0.79], [0.425, 0.79], [0.425, 1.17], [1.444, 1.17], [1.444, H], [0, H]]];
const N = [[[0, 0], [0.36, 0], [0.36, 0.89], [1.39, 0], [1.697, 0], [1.697, H], [1.335, H], [1.335, 0.62], [0.325, H], [0, H]]];
const E = [[[0, 0], [1.5, 0], [1.5, 0.315], [0.425, 0.315], [0.425, 0.59], [1.5, 0.59], [1.5, 0.895], [0.425, 0.895], [0.425, 1.165], [1.52, 1.165], [1.52, H], [0, H]]];
const at = (loops, x) => loops.map(l => l.map(([a, b]) => [a + x, b]));
/** the title's letters, and the red slash after them (its foot level with theirs) */
export const airfrance = { length: 16.23, height: 1.52, loops: [...at(A, 0), ...at(bar, 2.24), ...at(I.R.loops, 3.07), ...at(F, 5.07), ...at(I.R.loops, 6.78), ...at(A, 8.65), ...at(N, 10.8), ...at(I.C.loops.map(l => l.map(([x, y]) => [x, y - 0.026])), 12.67), ...at(E, 14.7)] };
export const slash = { length: 2.42, height: 1.61, loops: [[[0, 0], [0.16, 0.06], [0.3, 0.14], [0.45, 0.27], [0.64, 0.49], [1.46, 1.61], [2.42, 1.61], [1.56, 0.34], [1.45, 0.22], [1.33, 0.12], [1.22, 0.06], [1.11, 0.015], [1.0, 0]]] };
export const SLASH = 16.66;   // metres from the title's start
export const type350 = I.type;
/** the seahorse, facing forward on either side */
const flip = m => ({ ...m, loops: m.loops.map(l => l.map(([x, y]) => [m.length - x, y])) });
export const horse = { right: I.horse, port: flip(I.horse) };
export const navy = [6, 14, 56], blue = [0, 30, 84], red = [246, 2, 10], white = [250, 250, 251], gold = [226, 178, 60];
