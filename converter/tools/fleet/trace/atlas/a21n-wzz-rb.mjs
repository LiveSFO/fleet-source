import { keel } from './a320-wzz-rb.mjs';

// (LS-412, main's review) The windscreen's centre post is thinner than a texel on JetBlue's body picture (image 3), so half of its
// faces take no paint and keep the template's pure white, a bright splinter in the neos' black cockpit field: those texels take
// the field's black. The two boxes are the post's halves, right and left.
const POST = [[1958, 570, 1988, 598], [58, 171, 88, 198]], BLACK = [24, 25, 29];
export function post({ w, h, data }) {
  if (w !== 2048 || h !== 2048) throw new Error("a21n-wzz-rb: the body's picture has another size; place the post's and the keel's boxes again");
  for (const [x0, y0, x1, y1] of POST) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const k = 4 * (y * w + x);
    if (data[k] === 255 && data[k + 1] === 255 && data[k + 2] === 255) data.set(BLACK, k);
  }
}

// The sharklets' pink, one flat colour in the tool, is on the real ones a panel (9H-WDL, 9H-WZU, G-WUKV, HA-LXU and 9H-WBA):
// light grey along the leading edge, a third of the chord at the foot, up to nine tenths of the height, and the wing's grey
// round the curve under a level line. The library's three sharklet models share one picture of it (1024 texels): per row the
// leading edge's column and the panel's, the outer faces' island on the left, the inner faces' on the right, turned round. The
// inner faces' web address stays out: both sharklets share the island, one would read back to front. (Qantas's red ones have the
// same panel; `level`, the row of that line, is its own: a21n-qfa-rb.mjs)
export const EDGE = {
  outer: [[409.5, 329.3, 338], [426.7, 313.9, 324], [477, 269.8, 284], [530, 224, 244], [551, 204, 228]],
  inner: [[419.5, 708.7, 701], [436.9, 723.9, 714], [488.6, 767.7, 754], [543.3, 813.1, 793.5], [565, 839.3, 815.5]]
};
const LIGHT = [208, 210, 213], WING = [160, 161, 163];
export function sharklet({ w, h, data }, level = EDGE.outer.at(-1)[0]) {
  if (w !== 1024 || h !== 1024) throw new Error("a21n-wzz-rb: the sharklets' picture has another size; place their panels again");
  const pink = k => data[k] > 120 && data[k + 1] < 90 && data[k + 2] < 170;
  const paint = (x, y, color, a) => { const k = 4 * (y * w + x); if (a > 0 && pink(k)) for (let c = 0; c < 3; c++) data[k + c] = Math.round(data[k + c] + (color[c] - data[k + c]) * Math.min(1, a)); };
  for (const [side, rows] of Object.entries(EDGE)) {
    const dir = side === 'outer' ? 1 : -1, [x0, x1] = side === 'outer' ? [150, 400] : [640, 890], foot = level + rows.at(-1)[0] - EDGE.outer.at(-1)[0];
    for (let y = Math.floor(rows[0][0]); y < 600; y++) for (let x = x0; x < x1; x++) {
      if (y >= foot) { paint(x, y, WING, 1); continue; }
      const i = Math.max(1, rows.findIndex(r => r[0] > y + 0.5)), [ya, , a] = rows[i - 1], [yb, , b] = rows[i], panel = a + (b - a) * (y + 0.5 - ya) / (yb - ya);
      paint(x, y, LIGHT, Math.min(1, y + 1 - rows[0][0]) * Math.min(1, Math.max(0, 0.5 + (panel - x - 0.5) * dir)));
    }
  }
  for (let y = 765; y < 815; y++) for (let x = 995; x < 1024; x++) paint(x, y, WING, 1);   // (the curve's front, on the wing's own picture)
}

// JetBlue's darkest navy beside the inlets' lips and under the cowls (image 5) escapes the tool's rule for "its airline's blue" and
// stood as black dashes on the lip: it takes the grey the nacelles have inside (reverse.mjs NACELLE_INSIDE).
const SCRAPS = [[20, 320, 62, 430], [608, 170, 1024, 450]], METAL = [143, 149, 156];
export function nacelle({ w, h, data }) {
  if (w !== 1024 || h !== 1024) throw new Error("a21n-wzz-rb: the nacelles' picture has another size; place the scraps' boxes again");
  for (const [x0, y0, x1, y1] of SCRAPS) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const k = 4 * (y * w + x);
    if (Math.max(data[k], data[k + 1], data[k + 2]) < 100) data.set(METAL, k);
  }
}

// The keel as the A320's (keel), on the A321s' body picture: white and pink, the port half first.
export const KEEL = [[500, 311, 772, 326, 700, 300], [772, 311, 800, 326, 800, 305], [1274, 711, 1310, 727, 1300, 705], [1244, 711, 1274, 727, 1244, 705]];

// F-231. Image 4 retains the donor's mechanical parts. Keep the airline's
// strakes on the left, the cone above and the fan below. The dark duct ends
// before the violet joint, which belongs to the outer metal even in shadow.
export function pwCore({ w, h, data }) {
  if (w !== 512 || h !== 512 || data.length !== 4 * w * h) throw new Error('Expected a 512 × 512 PW1100G sheet');
  for (let y = 232; y < 320; y++) for (let x = 159; x < 278; x++) {
    const i = 4 * (w * y + x), light = .3 * data[i] + .59 * data[i + 1] + .11 * data[i + 2];
    if (x < 229 && light < 90) continue;
    const shade = Math.max(.86, Math.min(1.08, light / 196));
    data[i] = Math.round(136 * shade);
    data[i + 1] = Math.round(128 * shade);
    data[i + 2] = Math.round(120 * shade);
  }
}

export function restore(atlas, index) {
  if (index === 4) pwCore(atlas);
  if (index === 6) sharklet(atlas);
  if (index === 5) nacelle(atlas);
  if (index === 3) { post(atlas); keel(atlas, KEEL); }
}
