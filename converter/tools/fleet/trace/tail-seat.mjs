// The dark grey field an Airbus A330's tailplane turns in, on the hull round its root: 3.2 m long, 1.9 m high, on every one photographed for LS-485
// (N860NW, N853NW, C-FDHU, C-GKUG, HB-JHG, HB-JHH), whatever the airline's paint. The outline is N860NW's, seen square from the left, laid round the
// place where the tailplane's leading edge leaves the hull: 56.21 m from the nose on the kit's A330-300, 56.46 on the library's. [Station, row] as the
// paint is drawn. Its top is flatter than the real one's, by a fifth on the library's hull, by more than half on the kit's, whose tail is lower.
import { field } from './sibling-ink.mjs';

const KIT = [[55.95, 190.2], [55.96, 182.7], [55.97, 169.9], [56.03, 159.7], [56.21, 151.7], [56.51, 142.4], [56.86, 136.1], [57.21, 132], [57.63, 133.2], [58.16, 141.9], [58.63, 153.6], [58.98, 167.2],
  [59.16, 187.2], [59.01, 193.3], [58.61, 201.8], [58.11, 212.2], [57.63, 220.3], [57.33, 223.8], [56.98, 225.2], [56.62, 222.8], [56.27, 216.1], [56.06, 207.7], [55.97, 199.6]];
const AT = {
  'a330-300': [KIT, [[56.37, 188], [56.39, 181.7], [56.4, 172.9], [56.46, 164.8], [56.65, 157.9], [56.97, 147.9], [57.34, 140.5], [57.71, 136], [58.16, 137.6], [58.72, 147], [59.21, 158.4], [59.58, 169.4],
    [59.77, 182.2], [59.62, 192.7], [59.2, 203.2], [58.67, 213], [58.16, 219.6], [57.84, 222.4], [57.47, 221.9], [57.09, 219], [56.72, 212.2], [56.49, 203.9], [56.4, 196.5]]],
  'a330-200': [KIT.map(([s, v]) => [s - 5.33, v]), [[51.34, 186.8], [51.35, 180.6], [51.36, 171.4], [51.42, 163.1], [51.6, 156], [51.9, 145.9], [52.25, 138.3], [52.6, 133.8], [53.03, 135.2], [53.56, 145.1], [54.04, 156.6], [54.39, 167.8],
    [54.57, 181], [54.41, 191.7], [54.02, 202.5], [53.51, 212.5], [53.03, 219.2], [52.72, 222], [52.37, 221.5], [52.01, 218.6], [51.66, 211.6], [51.44, 203.1], [51.36, 195.5]]]
};
const INK = [76, 79, 83];
/** the field as a layer of a body's drawing; `lib`: on the library's hull */
export const tailSeat = (kit, lib) => { const f = field([{ smooth: AT[kit][lib ? 1 : 0] }]); return (s, v) => (f(s, v) ? INK : null); };
