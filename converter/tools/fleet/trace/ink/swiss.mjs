// Swiss's marks for its other types (LS-485). The red is its 777-300ER's in the library, whose title is wider and stands over the second door; the letters
// here are corners and curves measured by eye on both sides of the A330-300 (HB-JHG, HB-JHH) laid flat, the mean of the two, within 4 cm of each. Metres, as read.
import { solid } from '../sibling-ink.mjs';
import { curve } from '../body-ink.mjs';
export const red = [228, 0, 5], tailRed = [219, 21, 31], white = [247, 248, 247];
const H = 2.23, over = 0.075;   // (the capitals' height, and how far the S runs past them above and below)
// one S from its lower left corner: its two ends, and the four curves between them
const S = [
  [[1.285, 1.725], [1.815, 1.735]],
  curve([[1.815, 1.735], [1.785, 1.89], [1.71, 2.04], [1.58, 2.17], [1.39, 2.275], [1.16, 2.33], [0.93, 2.335], [0.69, 2.29], [0.47, 2.195], [0.28, 2.05], [0.15, 1.88], [0.085, 1.68], [0.1, 1.49], [0.165, 1.35], [0.28, 1.23], [0.44, 1.135], [0.65, 1.07], [0.87, 1], [1.05, 0.93], [1.185, 0.855], [1.265, 0.76], [1.28, 0.66], [1.245, 0.54], [1.16, 0.455], [1.03, 0.405], [0.9, 0.39], [0.76, 0.43], [0.65, 0.525], [0.575, 0.65], [0.56, 0.7]], 6),
  [[0.56, 0.7], [0, 0.685]],
  curve([[0, 0.685], [0.035, 0.53], [0.11, 0.355], [0.245, 0.2], [0.44, 0.09], [0.66, 0.025], [0.9, 0], [1.17, 0.02], [1.42, 0.1], [1.62, 0.24], [1.76, 0.42], [1.825, 0.63], [1.82, 0.84], [1.745, 1.04], [1.62, 1.2], [1.44, 1.31], [1.18, 1.4], [0.9, 1.47], [0.745, 1.55], [0.645, 1.66], [0.64, 1.77], [0.69, 1.87], [0.79, 1.945], [0.93, 1.985], [1.1, 1.965], [1.21, 1.89], [1.27, 1.79], [1.285, 1.725]], 6)
].flat();
const W = [[0, H], [0.537, H], [0.897, 0.69], [1.34, H], [1.9, H], [2.27, 0.69], [2.713, H], [3.243, H], [2.61, 0], [2.023, 0], [1.607, 1.545], [1.16, 0], [0.577, 0]], I = [[0, 0], [0.55, 0], [0.55, H], [0, H]];
const at = (L, x, y = 0) => L.map(([a, b]) => [a + x, b + y]), LENGTH = 9.92, tall = Math.max(...S.map(p => p[1])) - Math.min(...S.map(p => p[1])), low = Math.min(...S.map(p => p[1]));
/** SWISS, from the foot of its S's, `over` below the W's and the I's */
export const title = { length: LENGTH, height: tall, test: solid([at(S, 0, -low), at(W, 1.92, over), at(I, 5.36, over), at(S, 6.13, -low), at(S, LENGTH - 1.825, -low)]) };
/** the white cross: `d` across and high, its arms `w` wide, about its middle */
export const cross = (d, w) => (x, y) => { const a = Math.abs(x), b = Math.abs(y); return (a < d / 2 && b < w / 2) || (b < d / 2 && a < w / 2); };
