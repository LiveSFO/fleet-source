import airChina777 from './air-china-777-paint.json' with { type: 'json' };

// F-29. The library's Delta 757-200 paint (b752/delta, its 4096² atlas "DAL4") carries a 2010 promotional decal under
// the cockpit on both sides: Dalí's moustache in black with a grey shadow, "HIGH", "HIGH MUSEUM OF ART ATLANTA PRESENTS",
// "DALÍ" in red and "AUG 7 - JAN 9" (the High Museum's "Dalí: The Late Work", 7 Aug 2010 to 9 Jan 2011, on one Delta
// 757 that summer). Every Delta 757 wore it: the detailed model, the crowd's 757-200 baked from it, and LS-226's
// 757-300 sibling. Repaired on the converter's copy of the paint (config.mjs TEX_FIX; the library stays as it is): within
// a polygon round each side's decal, kept clear of the SkyTeam logo, the forward door and the navy belly, every texel
// that isn't the fuselage's white or its pale panel lines (243 against the white's 255; the decal's shadow is 188, its
// stroke and lettering darker or red), and two texels round it (their soft edges), filled from the white round them:
// a membrane, so a panel line under the lettering runs on through it.

// [x, y] in the atlas's 4096² pixels; the port side's fuselage strip runs nose left, the starboard's nose right
const DECAL = [
  [[84, 680], [318, 680], [318, 706], [400, 706], [400, 900], [84, 900]],
  [[3716, 3526], [3768, 3526], [3768, 3505], [4010, 3505], [4010, 3740], [3716, 3740]]
];

const inside = (poly, x, y) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};

/**
 * @param {{ w: number, h: number, data: Uint8Array }} png RGB or RGBA, changed in place
 * @returns {number} the texels repainted
 */
export function repairDelta757Decal({ w, h, data }) {
  const ch = data.length / (w * h), s = w / 4096, mask = new Uint8Array(w * h);
  for (const p of DECAL) {
    const poly = p.map(([x, y]) => [x * s, y * s]);
    const x0 = Math.floor(Math.min(...poly.map(q => q[0]))), x1 = Math.ceil(Math.max(...poly.map(q => q[0])));
    const y0 = Math.floor(Math.min(...poly.map(q => q[1]))), y1 = Math.ceil(Math.max(...poly.map(q => q[1])));
    const mark = new Uint8Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (!inside(poly, x + 0.5, y + 0.5)) continue;
      const k = ch * (y * w + x), r = data[k], g = data[k + 1], b = data[k + 2];
      if (Math.min(r, g, b) < 230 || Math.max(r, g, b) - Math.min(r, g, b) > 30) mark[y * w + x] = 1;
    }
    // two texels round each (the strokes' soft edges), within the polygon
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (!inside(poly, x + 0.5, y + 0.5)) continue;
      let on = false;
      for (let dy = -2; dy <= 2 && !on; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && xx < w && yy >= 0 && yy < h && mark[yy * w + xx]) { on = true; break; } }
      if (on) mask[y * w + x] = 1;
    }
  }
  const cells = []; for (let q = 0; q < w * h; q++) if (mask[q]) cells.push(q);
  // the membrane: from white, each texel the mean of its four neighbours, the unmasked ones fixed
  for (const q of cells) for (let c = 0; c < 3; c++) data[ch * q + c] = 255;
  const F = new Float32Array(cells.length * 3);
  for (let it = 0; it < 80; it++) {
    cells.forEach((q, i) => {
      const x = q % w, n = [x > 0 ? q - 1 : q + 1, x < w - 1 ? q + 1 : q - 1, q >= w ? q - w : q + w, q < w * (h - 1) ? q + w : q - w];
      for (let c = 0; c < 3; c++) F[3 * i + c] = (data[ch * n[0] + c] + data[ch * n[1] + c] + data[ch * n[2] + c] + data[ch * n[3] + c]) / 4;
    });
    cells.forEach((q, i) => { for (let c = 0; c < 3; c++) data[ch * q + c] = Math.round(F[3 * i + c]); });
  }
  return cells.length;
}

// Both UV strips run from nose to tail. The title reads left to right in world
// views, while the flag's hoist and the phoenix's head face the nose on both sides.
const AIR_CHINA_WHITE = [247, 248, 249];
const ink = (r, g, b) => Math.min(r, g, b) < 240;
const red = (r, g, b) => r - Math.min(g, b) > 5;

function clearMark(image, x0, y0, x1, y1, match) {
  let changed = 0;
  const { w, data } = image;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const offset = 4 * (y * w + x);
    if (!match(data[offset], data[offset + 1], data[offset + 2])) continue;
    data.set(AIR_CHINA_WHITE, offset);
    changed++;
  }
  return changed;
}

function paintMark({ w, data }, mark, left, top, rgb, mirror = false) {
  let changed = 0;
  for (const [row, runs] of mark.rows.entries()) for (let i = 0; i < runs.length; i += 3) {
    const [start, end, coverage] = runs.slice(i, i + 3);
    for (let x = start; x < end; x++) {
      const column = mirror ? mark.width - 1 - x : x;
      const offset = 4 * ((top + row) * w + left + column);
      for (let c = 0; c < 3; c++) data[offset + c] = Math.round((rgb[c] * coverage + data[offset + c] * (255 - coverage)) / 255);
      changed++;
    }
  }
  return changed;
}

function airChinaAtlas({ w, h }) {
  if (w !== 2048 || h !== 2048) throw new Error('Air China 777 paint expects its 2048 × 2048 source atlas');
}

export function repairAirChina777Body(image) {
  airChinaAtlas(image);
  let changed = 0;
  for (const y of [0, 257]) {
    changed += clearMark(image, 990, 23 + y, 1569, 82 + y, ink);
    changed += paintMark(image, airChina777.title, 1000, 23 + y, [24, 26, 30], y === 0);
    for (let row = 35 + y; row < 65 + y; row++) for (let x = 430; x < 478; x++) {
      image.data.set([222, 41, 16], 4 * (row * image.w + x));
    }
    changed += 48 * 30 + paintMark(image, airChina777.stars, 430, 35 + y, [255, 224, 31]);
  }
  return changed;
}

export function repairAirChina777Join(image) {
  airChinaAtlas(image);
  return [0, 257].reduce((n, y) => n + clearMark(image, 671, 23 + y, 713, 82 + y, ink), 0);
}

export function repairAirChina777Fin(image) {
  airChinaAtlas(image);
  const cleaned = clearMark(image, 1470, 590, 1820, 1000, red) + clearMark(image, 1470, 1380, 1820, 1760, red);
  // The stock emblems run into the swept leading edge, most visibly on starboard.
  // Align the complete emblem with the real aircraft's mid-height fin station.
  return cleaned + [0, 756].reduce((n, y) =>
    n + paintMark(image, airChina777.phoenix, 1474, 750 + y, [213, 17, 39]), 0);
}

// LS-411 (its review). The library's Ryanair 737-800 paint (b738/ryanair, its 2048² sheet "RYR") against two photographs
// of the real fin, one a side (EI-IJS and EI-EBZ by kitmasterbloke, Commons, CC BY 4.0; measured, not copied): the harp
// stands 0.55 m too high on the fin, a tenth too small, and leans 16 degrees back, its wing short of the rudder's
// trailing edge. The sheet's own harp is moved to where both photographs have it: MAP is the affine map, fitted to the two
// together, that lays it on theirs (three texels of 170 out at worst). The right side's harp is the left one's mirrored
// about x = 2067 and three texels lower; the fin's two islands mirror about 2059.5. And the lower blades of the winglets
// (the split scimitars' and the MAX's), yellow on the aircraft (G-RUKE, the same photographer), lie on a blank part of the
// sheet, so they drew white: their four islands take the line's yellow. And the right side's Irish flag: the sheet has
// green first on both sides, but there the aircraft wears it with orange at the letters and green ahead (EI-EBZ; EI-IJK by
// Oscaracton, CC BY 4.0), so its columns change places.
const RYANAIR = { navy: [27, 45, 93], gold: [219, 163, 35], harp: [98, 1735, 262, 1955], MAP: [1.233, 0.283, -551, -0.293, 0.874, 302.7], to: [50, 1770, 280, 1995],
  blades: [[540, 1443, 662, 1598], [1493, 1426, 1621, 1578], [1355, 1548, 1491, 1715], [634, 1546, 769, 1711]], flag: [602, 63, 625, 78] };   // [x0, y0, x1, y1]
export function repairRyanair737({ w, h, data }) {
  if (w !== 2048 || h !== 2048) throw new Error('Ryanair 737-800 paint expects its 2048 × 2048 source atlas');
  const ch = data.length / (w * h), src = data.slice(), { navy, gold, harp, MAP: [a, b, e, c, d, f], to, blades, flag } = RYANAIR, det = a * d - b * c;
  const put = (x, y, col, t) => { const k = ch * (y * w + x); for (let i = 0; i < 3; i++) data[k + i] = Math.round(data[k + i] + (col[i] - data[k + i]) * t); };
  // how much of a texel of the left side's harp is yellow, and between texels
  const part = (x, y) => { const k = ch * (y * w + x); return x < harp[0] || x > harp[2] || y < harp[1] || y > harp[3] || src[k + 2] > 110 ? 0 : Math.max(0, Math.min(1, (src[k] - navy[0]) / (gold[0] - navy[0]))); };
  const between = (x, y) => { const i = Math.floor(x - 0.5), j = Math.floor(y - 0.5), u = x - 0.5 - i, v = y - 0.5 - j; return (part(i, j) * (1 - u) + part(i + 1, j) * u) * (1 - v) + (part(i, j + 1) * (1 - u) + part(i + 1, j + 1) * u) * v; };
  let changed = 0;
  for (const right of [false, true]) {
    for (let y = harp[1]; y <= harp[3]; y++) for (let x = harp[0]; x <= harp[2]; x++) if (part(x, y) > 0) { put(right ? 2067 - x : x, right ? y + 3 : y, navy, 1); changed++; }
    for (let y = to[1]; y < to[3]; y++) for (let x = to[0]; x < to[2]; x++) {
      let n = 0;
      for (const dx of [1, 3, 5, 7]) for (const dy of [1, 3, 5, 7]) { const X = x + dx / 8 - e, Y = y + dy / 8 - f; n += between((d * X - b * Y) / det, (a * Y - c * X) / det); }
      if (n > 0) { put(right ? 2059 - x : x, y, gold, n / 16); changed++; }
    }
  }
  for (const [x0, y0, x1, y1] of blades) for (let y = y0 - 3; y <= y1 + 3; y++) for (let x = x0 - 3; x <= x1 + 3; x++) { put(x, y, gold, 1); changed++; }
  for (let y = flag[1]; y <= flag[3]; y++) for (let x = flag[0]; x <= flag[2]; x++) { const k = ch * (y * w + flag[0] + flag[2] - x); put(x, y, [src[k], src[k + 1], src[k + 2]], 1); changed++; }
  return changed;
}
