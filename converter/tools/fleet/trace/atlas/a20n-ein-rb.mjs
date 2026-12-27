// LS-463: what Aer Lingus's A320neo needs in the library's A320neo's pictures beyond the kit's paint. The sharklets: teal, a light strip along the leading edge that ends 14 cm
// under the tip, the wing's grey round the curve under a level line, and inside, at the foot, the fin's shamrock 0.57 m wide, its stem ahead on both (EI-LRH's and EI-NSD's outside,
// EI-NSD's and EI-NSE's inside). The two share their texels, which suits a mark that mirrors. The inlets' wall and the lips as Wizz Air's. The small signs low on the cowls, on
// either face of both engines (EI-LRH, EI-NSB, EI-NSE). The fin's fillet, where the body's paint and the fin's meet, in one piece. And Avianca's red and orange beside the paint's
// edges, which the picture's smaller copies would mix into the seams, away.
import { lip } from './a320-wzz-rb.mjs';
import { stamp } from './stamp.mjs';
import { teal, shamrockAt, footAt } from '../ink/aer-lingus.mjs';

const LIGHT = [208, 210, 213], WING = [160, 161, 163], METAL = [143, 149, 156], WHITE = [226, 229, 232], RED = [184, 56, 62], DARK = [38, 40, 48];
// the strip's inner edge, [row, column] at 1024 texels, and the row of the level line; the inner faces' picture is turned round
const FACES = [
  { box: [150, 385, 420, 590], strip: [[404.7, 344.3], [426.7, 325], [477, 285.3], [530, 243], [551, 227]], dir: 1, foot: 541 },
  { box: [630, 385, 890, 600], strip: [[416.2, 698.7], [436.9, 715.7], [488.6, 756], [543.3, 797.9], [565, 822]], dir: -1, foot: 555 }
];
const MARK = { fore: 21.843, foot: 4.838, size: 0.1686 };   // (the inner shamrock's box on the model: its forward end, its foot, and its scale against the fin's)
export function sharklets(atlas) {
  if (atlas.w !== 1024 || atlas.h !== 1024) throw new Error("a20n-ein-rb: the sharklets' picture has another size; place their panels again");
  for (const { box, strip, dir, foot } of FACES) stamp(atlas, 1024, box, (u, v) => {
    if (v >= foot) return WING;
    const i = Math.max(1, strip.findIndex(r => r[0] > v)), [a, b] = [strip[i - 1], strip[i]], edge = a[1] + (b[1] - a[1]) * (v - a[0]) / (b[0] - a[0]);
    if (v > strip[0][0] && (edge - u) * dir > 0) return LIGHT;
    return (dir < 0 && shamrockAt((31.3379 - 0.015889 * u + 0.00557 * v - MARK.fore) / MARK.size, (12.2673 - 0.013514 * v - MARK.foot) / MARK.size)) || teal;
  });
  stamp(atlas, 1024, [990, 765, 1024, 819], () => WING);   // (the curve's front, on the wing's own picture)
}

/** the inlets' wall and the linings of the holds and the wheel wells, on one patch of the body's picture: bare metal (a20n-wzz-rb.mjs) */
export function linings(atlas) { for (let y = 2; y < 95; y++) for (let x = 2; x < 421; x++) atlas.data.set(METAL, 4 * (y * atlas.w + x)); }
// the fin's foot on the body's pictures of the library's three, in the side view: the right face and the left one, their stations by column (the A321neo's 6.93 m on), both their heights by row
const FEET = [[[303, 935, 470, 1011], u => 39.5212 - 0.024323 * u], [[555, 935, 723, 1011], u => 14.5673 + 0.024319 * u]];   // (clear of the shamrock's foremost leaf)
/** the fillet ahead of the fin: white, the band and the teal by station and height, where the body's paint by its angle and the fin's by its height had met in pieces */
export function fillet(atlas, band) { for (const [box, z] of FEET) stamp(atlas, 1024, box, (u, v) => footAt(band, z(u), 32.7634 - 0.026731 * v)); }
/** the template's own paint beside the livery's edges gives way to the livery's nearest: `was` tells it, in `boxes` */
export function overgrow({ w, data }, boxes, was) {
  for (const [x0, y0, x1, y1] of boxes) {
    const W = x1 - x0, H = y1 - y0, from = new Int32Array(W * H).fill(-1), old = [], at = (x, y) => 4 * ((y + y0) * w + x + x0); let edge = [];
    for (let i = 0; i < W * H; i++) { const k = at(i % W, Math.floor(i / W)); if (was(data[k], data[k + 1], data[k + 2])) old.push(i); else { from[i] = i; edge.push(i); } }
    while (edge.length) { const next = []; for (const i of edge) { const x = i % W, y = (i - x) / W; for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) if (a >= 0 && b >= 0 && a < W && b < H && from[b * W + a] < 0) { from[b * W + a] = from[i]; next.push(b * W + a); } } edge = next; }
    const now = old.map(i => { const j = from[i], k = at(j % W, Math.floor(j / W)); return j < 0 ? null : [data[k], data[k + 1], data[k + 2]]; }); old.forEach((i, n) => { if (now[n]) data.set(now[n], at(i % W, Math.floor(i / W))); });
  }
}
// (Avianca's: the crown and the keel beside the tail, on both flanks; round the cowls; round the fins)
const OLD = [[1600, 130, 1940, 180], [1150, 335, 1720, 460], [120, 480, 380, 525], [330, 690, 900, 796], [60, 795, 455, 1026], [1595, 795, 1986, 1026], [205, 1545, 760, 2046], [1110, 1545, 1850, 2046]], avianca = (r, g, b) => (r > 90 && g < 45 && b < 60) || (r > 215 && g < 170 && b < 100);

/** the cowls' signs, both faces of the picture: `faces` [box, station by u and v, height by u and v] at 1024 texels, `at` the lip's station and the engine's height, `ink` the colour by metres behind and over them */
export function signs(atlas, faces, [z0, y0], ink) {
  for (const [box, z, y] of faces) stamp(atlas, 1024, box, (u, v) => ink(z[0] * u + z[1] * v + z[2] - z0, y[0] * u + y[1] * v + y[2] - y0));
}
const within = (x, a, b) => x > a && x < b;
/** the LEAP's: a plate, the sign against walking there, the red line and the arrow away from the inlet, a filler's disc and its label */
export function leap(d, h) {
  if (within(d, 0.58, 0.697) && within(h, -0.585, -0.44)) return WHITE;
  const x = d - 0.911, y = h + 0.53, r = Math.hypot(x, y); if (r < 0.08) return r > 0.066 ? RED : (Math.abs(x) < 0.021 && within(y, -0.052, 0.022)) || Math.hypot(x, y - 0.036) < 0.013 ? DARK : WHITE;
  if (within(h, -0.745, -0.255) && Math.abs(d - 1.034) < 0.012) return RED;
  if (within(d, 1.067, 1.202) && within(h, -0.565, -0.46)) return Math.hypot(d - 1.112, h + 0.512) < 0.03 ? RED : WHITE;
  if (Math.hypot(d - 1.09, h) < 0.038) return [150, 160, 168];
  return within(d, 1.05, 1.128) && within(h, -0.112, -0.066) ? WHITE : null;
}
const COWLS = [[[36, 420, 120, 500], [0.016706, 0.000428, 10.78], [0.000292, -0.024431, 13.0728]], [[904, 420, 988, 500], [-0.016768, 0.000427, 27.9389], [-0.000293, -0.024406, 13.3658]]];

export function restore(atlas, index) {
  if (index === 5) sharklets(atlas);
  if (index !== 3) return;
  if (atlas.w !== 2048 || atlas.h !== 2048) throw new Error("a20n-ein-rb: the body's picture has another size; place the inlets' patch, the lips and the signs again");
  overgrow(atlas, OLD, avianca); linings(atlas); fillet(atlas, 'neo');
  lip(atlas, [[22, 35, 38, 59], [2027, 2011, 2007, 1987]], [806, 1010], [822, 980]);
  signs(atlas, COWLS, [11.15, 2.004], leap);
}
