// (LS-412, main's review) The library's V2500 has its nozzle, its fan and the strip between the cowls' halves in one untextured
// white, its strakes in a light grey: bare metal and the cowl's pink on 9H-WZU and HA-LXU.
export const solids = { ac3dmat1_surface: '#7d7b78', Material_surface: '#c6007e' };

// An inlet's lip is bare metal, a strip at each edge of the cowls' picture. The faces that share its texels ran the cowl's pink
// onto it (and JetBlue's own blue stands there on the A321's), which showed as pink spots inside the lip and as a sawtooth at its
// rear edge. Each strip, [its front column, the last clean column at the first and at the last clean row, its last column], takes
// the metal of its clean rows and columns, the nearest one's.
export function lip({ w, data }, strips, [y0, y1], [clean0, clean1]) {
  const was = data.slice();
  for (const [front, c0, c1, last] of strips) for (let y = y0, dir = Math.sign(last - front); y < y1; y++) {
    const row = Math.min(clean1, Math.max(clean0, y)), col = Math.round(c0 + (c1 - c0) * (row - clean0) / (clean1 - clean0));
    for (let x = front; x !== last + dir; x += dir) {
      const from = 4 * (row * w + ((x - col) * dir > 0 ? col : x));
      for (let c = 0; c < 3; c++) data[4 * (y * w + x) + c] = was[from + c];
    }
  }
}

// The keel, seen from below: its faces lie in a strip of their own on the body's picture, a few texel rows on each side, where
// the pink's front edge came out as a comb of thin lines and, on the A321s, two claws 0.2 m long; a patch that no part shows
// spilled over the strip's edge too, three blue and pink dashes on the white 1.8 m ahead. Each box takes the colour of one clean
// texel beside it, so the edge runs straight across at one station, 12.6 m aft of the nose on the A320s and 16.8 m on the A321s.
export function keel({ w, data }, boxes) {
  for (const [x0, y0, x1, y1, x, y] of boxes) for (let v = y0, k = 4 * (y * w + x), c = data.slice(k, k + 3); v < y1; v++) for (let u = x0; u < x1; u++) data.set(c, 4 * (v * w + u));
}
export const KEEL = [
  [560, 419, 679, 433, 620, 410], [679, 423, 700, 433, 700, 412],   // (the port half, white and pink)
  [1371, 764, 1400, 782, 1390, 755], [1369, 768, 1371, 782, 1390, 755], [1344, 768, 1369, 782, 1344, 762],
  [1267, 415, 1271, 417, 1275, 417]   // (a pink tick in the indigo, 23.6 m aft)
];

// The inlet and wingtip geometry is shared. The keel boxes are specific to Wizz.
export function hardware(atlas, index) {
  if (index !== 3) return;
  if (atlas.w !== 2048 || atlas.h !== 2048) throw new Error("a320-wzz-rb: the picture of the body and the cowls has another size; place the lips and the keel's boxes again");
  lip(atlas, [[20, 44, 44, 52], [2028, 2002, 2002, 1995]], [808, 1013], [826, 984]);
}

export function restore(atlas, index) {
  hardware(atlas, index);
  if (index === 3) {
    keel(atlas, KEEL);
  }
}
