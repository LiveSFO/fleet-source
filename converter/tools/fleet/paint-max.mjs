// LS-501: the paint of the library's two MAX hulls, the 737-8 (b38m) and the 737-9 (b39m), beside what their geometry needs (hull-737.mjs). Both lay their body out alike,
// on one picture each. The 737-9's are clean flat drawings; the 737-8's four were carried over from the airlines' older 737s, which left them torn: doors a quarter of a
// metre aft of where the model has them, titles cut off at the crown or crossed by doors, windows of the over-wing exits drawn as drops, the underside aft unpainted, a
// white line round every island. Places are texels of 2048, metres are the hull's (x aft, y up).
import { accessor, imageBytes } from './gltf.mjs';
import { decodePNG } from './image.mjs';
import { Sheet, mixed, place, rounded } from './sheet.mjs';
import { FRAME, LOOK, dotCom, drawDoor, ensign, flagged, flat, inside, marked, navy, notes, red, retitle, scarlet } from './marks-737.mjs';
import { alaskaRear, americanFlag, americanRear, cone, southwestRear, unitedRear } from './tails-737.mjs';

/** the pictures' places in the files (the 737-9's body and engines have the same name) */
export const MASK = 0, BODY = 1, ENGINE = 9, COWLS = 10, TIPS = 14;

/**
 * The strips of the body's sides: u by x, straight from bend to bend (it doesn't depend on y above the wing's root), v by y; the right side is the
 * left one's mirror image. `ahead`, `aft`: texels a metre before the first bend and behind the last one. Checked at eight heights against the mesh.
 */
const DOWN = -46.455, LEFT = 466.4, RIGHT = 158.33, MIRROR = 2043.26;
const HULL = {
  b38m: { bends: [[-10.71, 392.4], [-4.72, 681.8], [9.084, 1406], [11.618, 1523.9], [11.985, 1570.9], [12.602, 1618.9], [13.27, 1650]], ahead: 46.522, aft: 46.517, front: -13.483, rear: 13.444 },
  b39m: { bends: [[-12.29, 392.4], [-6.3, 681.8], [9.084, 1406]], ahead: 46.522, aft: 46.514, front: -15.06, rear: 14.5 }
};
/** one side's map between metres and texels @param {string} af @param {boolean} port */
export function side(af, port) {
  const { bends: B, ahead, aft } = HULL[af], run = B.slice(1).map((b, i) => (b[1] - B[i][1]) / (b[0] - B[i][0])), v0 = port ? LEFT : RIGHT, turn = u => (port ? u : MIRROR - u);
  const u = x => { if (x <= B[0][0]) return B[0][1] + (x - B[0][0]) * ahead; for (let i = 1; i < B.length; i++) if (x <= B[i][0]) return B[i - 1][1] + (x - B[i - 1][0]) * run[i - 1]; const b = B.at(-1); return b[1] + (x - b[0]) * aft; };
  const x = q => { if (q <= B[0][1]) return B[0][0] + (q - B[0][1]) / ahead; for (let i = 1; i < B.length; i++) if (q <= B[i][1]) return B[i - 1][0] + (q - B[i - 1][1]) / run[i - 1]; const b = B.at(-1); return b[0] + (q - b[1]) / aft; };
  const to = (X, Y) => [turn(u(X)), DOWN * Y + v0], from = (U, V) => [x(turn(U)), (V - v0) / DOWN];
  return { to, from, box: ([x0, y0, x1, y1]) => { const [a, b] = [to(x0, y0), to(x1, y1)]; return [Math.min(a[0], b[0]) - 1, Math.min(a[1], b[1]) - 1, Math.max(a[0], b[0]) + 1, Math.max(a[1], b[1]) + 1]; } };
}
/** the texels of a picture that is nothing but ground: the grey the library's painters left between the islands, with its hard white rim */
const flip = b => [MIRROR - b[2], b[1] - 308.07, MIRROR - b[0], b[3] - 308.07];

/* ------------------------------------------------ doors ------------------------------------------------ */

/** the doors as the photographs have them, in metres aft of their front line and up; the same on both hulls (ten front doors, eight aft ones) */
const DOORS = [
  { name: 'FLO', port: true, width: 0.873, top: 1.82, window: [0.447, 1.26], handle: [0.445, 0.9035], hinges: [1.25, 0.68], cradle: true },
  { name: 'FRO', port: false, width: 0.74, top: 1.62, window: [0.395, 1.11], handle: [0.395, 0.9035], hinges: [1.25, 0.68] },
  { name: 'ALO', port: true, aft: true, width: 0.776, top: 1.82, window: [0.43, 1.12], handle: [0.38, 0.9035], hinges: [1.21, 0.62] },
  { name: 'ARO', port: false, aft: true, width: 0.776, top: 1.65, window: [0.43, 1.12], handle: [0.38, 0.9035], hinges: [1.21, 0.62] }
];
/** what an airline's MAX has otherwise than its older 737s: the cradle under the left front door, light where the flat plates are dark (N813AK, N8826Q); the lever in the handle's hollow */
const CRADLE = { southwest: [214, 214, 210], united: [172, 170, 166], alaska: [150, 152, 160], american: [128, 126, 122] }, LEVER = { southwest: [138, 140, 148], united: [212, 214, 220], alaska: [206, 208, 214], american: [212, 214, 218] };

/**
 * What the library drew of each door, to be lifted: the outline (a rounded box, its radius, half its width), and boxes of the hinges, the bar the handle's own mesh reads, the sill
 * and the outline of a hinge cover no aircraft has; and the placards that move with the door: [box, 'window' or 'handle'], with where that was (the window's 0.175 m under
 * its placard, as on the older hulls: this one shows none). The right doors' own where they differ.
 */
const OLD = {
  b38m: {
    FLO: { ring: [273.6, 393.2, 316.7, 468.5], r: 5.5, half: 2.9, boxes: [[253, 383, 283, 461], [283, 398.5, 308, 438], [267, 462.8, 325.2, 475.2], [300, 382.5, 304, 386], [298, 461, 305.5, 467.5]], was: { window: [294.5, 410.1], handle: [293.7, 421.5] }, marks: [[[287, 398.5, 302, 405.5], 'window'], [[287, 426.6, 302, 438], 'handle']] },
    FRO: { ring: [1724.9, 84, 1768.9, 161], r: 5.5, half: 2.9, boxes: [[1721.5, 87, 1742, 120], [1734, 90, 1772, 130.5], [1760, 93, 1786.5, 153], [1718, 154.8, 1776.5, 167], [1772, 72, 1781, 80]], was: { window: [1748.8, 102], handle: [1749.6, 113.4] }, marks: [[[1741, 90.4, 1756, 97.4], 'window'], [[1741, 118.5, 1756, 130], 'handle']] },
    ALO: { ring: [1657.9, 393.8, 1700.9, 474], r: 5.5, half: 3, boxes: [[1646, 403, 1666.5, 465], [1662, 409, 1692.5, 454.5], [1650.5, 468.2, 1708, 480.3], [1688.5, 380.5, 1696, 387.5], [1689.5, 461, 1694.5, 467]], was: { window: [1679.5, 421.1], handle: [1679.2, 435.5] }, marks: [[[1672, 410, 1687, 416.5], 'window'], [[1672, 440.5, 1687, 454], 'handle']] },
    ARO: { ring: [341.4, 85, 384.8, 166.4], r: 5.5, half: 3, boxes: [[357, 87.5, 371, 91.5], [349.5, 101, 380.5, 146], [376, 94.5, 396.5, 158], [335, 160.8, 392.7, 172.4], [378.5, 156.8, 415.5, 161.3], [380, 72.5, 388, 79.5]], was: { window: [363.8, 113], handle: [364, 127.4] }, marks: [[[356.3, 101.9, 371.3, 108.4], 'window'], [[356.3, 132.4, 371.3, 146], 'handle']] }
  },
  b39m: {
    FLO: { ring: [264.2, 381.9, 303.3, 465.6], r: 6, half: 1.7, boxes: [[257.3, 392.8, 266.5, 450], [258, 405.3, 271, 411], [258, 433, 271, 437.2], [279, 402.5, 289.5, 413], [257.3, 459, 310, 473]], was: {}, marks: [] },
    FRO: { ring: [1740, 73.9, 1779.1, 157.5], r: 6, half: 1.7, boxes: [[1772.5, 97, 1785, 103], [1772.5, 125, 1785, 129.2], [1777, 84.8, 1786, 142], [1753.5, 94, 1764.6, 105], [1745.5, 112, 1773, 121], [1733, 151, 1786, 165]], was: {}, marks: [] },
    ALO: { ring: [1658.8, 382.1, 1693.4, 465.7], r: 6, half: 1.7, boxes: [[1653.2, 408.5, 1665.5, 411.8], [1653.2, 436, 1665.5, 439.2], [1651.6, 393.3, 1659, 450], [1672.3, 408.2, 1683.5, 419.4]], was: {}, marks: [] },
    ARO: { ring: [349.7, 74, 384.4, 157.6], r: 6, half: 1.7, boxes: [[377.8, 100.3, 389.8, 103.8], [377.8, 127.8, 389.8, 131], [383.5, 85.2, 391.4, 142.2], [359.4, 100.1, 370.6, 111.3]], was: {}, marks: [] }
  }
};
/** how far the bands beside the aft doors fall aft, texels down for one aft along the strip, by hull and airline */
const FALL = { 'b38m/southwest': -0.6, 'b38m/united': -0.25, 'b38m/american': 0, 'b38m/alaska': 0, 'b39m/alaska': -1.1, 'b39m/united': -0.22 };

/** the lower point of American's mark, which the old door's outline cut off: on to where its two edges meet, each row in its own red */
function eagleTip(s) { const row = s.standing([1705, 128, 1716, 146]); s.lay([1712, 131, 1730, 146], (u, v) => (v < 143.2 && u < 1726.6 - (143.2 - v) * 0.819 ? row(1711, Math.min(v, 142.2)) : GREY)); }

/** F-123, F-143. The doors lifted and drawn again where the model has them, as the photographs do */
function doors(s, af, livery) {
  const said = [];
  for (const d of DOORS) {
    const map = side(af, d.port), old = OLD[af][d.name], front = d.aft ? HULL[af].rear : HULL[af].front, fall = d.aft ? FALL[`${af}/${livery}`] * (d.port ? 1 : -1) : 0, look = { ...LOOK[livery], ...(d.aft ? LOOK[livery].aft : {}) };
    s.fix(d.name === 'FRO' ? 123 : 143);
    if (d.cradle) look.sill = CRADLE[livery];
    const marks = look.notes ? [] : old.marks, kept = marks.map(([b]) => s.grab(b)), all = [old.ring, ...old.boxes, ...old.marks.map(q => q[0])], box = [0, 1, 2, 3].map(i => (i < 2 ? Math.min : Math.max)(...all.map(b => b[i]))), on = old.boxes.concat(old.marks.map(q => q[0])).map(inside);
    const lift = s.mask([box[0] - 4, box[1] - 4, box[2] + 4, box[3] + 4], (u, v) => Math.abs(rounded(u, v, old.ring, old.r)) < old.half || on.some(f => f(u, v)));
    if (d.aft && af === 'b38m' && livery === 'united') unitedUnder(s, lift, d.port);
    else if (af === 'b38m' && livery === 'alaska') { const e = d.aft ? 1 : 5, all = [box[0] - (d.port ? 5 : e), box[1] - 5, box[2] + (d.port ? e : 5), box[3] + 5]; s.across(s.mask(all, inside(all)), [1, 0]); }   // (an inner frame's shadows, a brighter panel: the whole place, up to the port behind the aft doors)
    else s.across(lift, [1, fall]);
    if (d.name === 'FRO' && af === 'b38m' && livery === 'american') eagleTip(s);
    const ground = marks.map(([b]) => s.grab(b)), D = { ...d, front, foot: 0, glass: true, lever: LEVER[livery] };
    said.push(`${d.name}: joints ${[0.33, 1.34].map(y => s.jointBy(map, D, y)).join(' and ')}`);
    drawDoor(s, map, D, look); if (look.notes) notes(s, map, D, 0.52, !d.port);
    marks.forEach(([, by], i) => { const p = map.to(front + d[by][0], d[by][1]); s.carry(kept[i], ground[i], p[0] - old.was[by][0], p[1] - old.was[by][1], 6, livery === 'southwest' ? undefined : livery === 'alaska' && d.aft ? (c => Math.min(...c) > 90 || red(c)) : red); });
  }
  return said;
}

/* ------------------------------------------------ windows and over-wing exits ------------------------------------------------ */

/** F-143. The 737-8's two over-wing exits, in the cabin's own mask: 0.13 m further forward and 0.08 m further aft, so that the four gaps round them are 0.54, 0.94 and 0.60 m as on N8826Q, N17461, N327VP and N321TG */
const EXITS = [{ was: 868.25, by: -7 }, { was: 906.75, by: 4 }], ROW = [424.5, 116.4];
/** @param {Sheet} s the mask */
export function moveExits(s) {
  s.fix(143);
  const put = []; for (const { was, by } of EXITS) for (const port of [true, false]) { const c = port ? was : MIRROR - was - 0.75, v = port ? ROW[0] : ROW[1], b = [c - 9, v - 10.5, c + 9, v + 10.5]; put.push([s.grab(b), port ? by : -by]); s.fill(s.mask(b, inside(b)), [0, 0, 0]); }
  for (const [g, by] of put) { const d = Math.round(by * s.k); for (let y = 0; y < g.H; y++) for (let x = 0; x < g.W; x++) { const q = 3 * (y * g.W + x); if (g.c[q] > 0) s.set((g.y0 + y) * s.w + g.x0 + x + d, g.c[q], g.c[q + 1], g.c[q + 2]); } }
}
/** the cabin's mask of a model, asked by place, 0 to 1 @param {{ json: any, bin: Buffer }} glb */
const maskOf = ({ json, bin }) => { const im = decodePNG(imageBytes(json, bin, MASK)), k = im.w / 2048, ch = im.data.length / im.w / im.h; return (u, v) => im.data[(Math.min(im.h - 1, Math.floor(v * k)) * im.w + Math.min(im.w - 1, Math.floor(u * k))) * ch] / 255; };
/** the windows' own flat paint on a picture: the middle of what lies under the mask on the sides' strips */
const glass = (s, on) => { const l = []; for (const v of ROW) for (let u = 340; u < 1700; u += 0.5) if (on(u, v) === 1) l.push(s.look(u, v)); return [0, 1, 2].map(k => l.map(c => c[k]).sort((a, b) => a - b)[l.length >> 1]); };
/** the windows of a stretch of the row, laid on top of what has been painted there */
function panes(s, on, ink, u0, u1, v) { s.lay([u0, v - 11, u1, v + 11], (u, q) => { const a = on(u, q); return a > 0 ? [...ink, a] : null; }); }
/** F-159. The 737-8's cabin windows: their glass as dark on every airline's as on United's in the library, a pale grey-blue on the rest, and the frames (marks-737.mjs) @returns {number} how many */
function cabin(s, on) {
  s.fix(159); let n = 0; const [kx, ky] = [46.785, 46.455];
  for (const [port, v] of [[true, ROW[0]], [false, ROW[1]]]) {
    const m = side('b38m', port), [u0, u1] = [m.to(-13.2, 0)[0], m.to(11.6, 0)[0]].sort((a, b) => a - b), edge = (d, u) => { let q = 0; while (q < 12 && on(u, v + d * q) > 0.5) q += 0.25; return v + d * (q - 0.125); };
    for (let u = u0, a = null; u < u1; u += 0.25) {
      const lit = on(u, v) > 0.5; if (lit && a === null) a = u; if (lit || a === null) continue;
      const b = [a - 0.125, 0, u - 0.125, 0], mid = (b[0] + b[2]) / 2; a = null; if (Math.abs((b[2] - b[0]) / kx - FRAME.open[0]) > 0.06) continue;
      b[1] = edge(-1, mid); b[3] = edge(1, mid); n++;
      s.lay(b.map((q, i) => q + (i < 2 ? -3 : 3)), (p, q) => (rounded((p - mid) / kx, (q - b[1]) / ky, [(b[0] - mid) / kx, 0, (b[2] - mid) / kx, (b[3] - b[1]) / ky], FRAME.round) < FRAME.wide ? FRAME.ink : null));
    }
    panes(s, on, [24, 36, 47], u0, u1, v);
  }
  if (n !== 82) throw new Error(`737-8: ${n} windows for 82`); return n;
}
/** F-143. The exits' windows, drawn as drops on all four, lifted, and the dotted lines some copying left by the wing's root */
function liftExits(s) {
  s.fix(143);
  for (const { was } of EXITS) for (const port of [true, false]) { const c = port ? was : MIRROR - was - 0.75, v = port ? ROW[0] : ROW[1], b = [c - 11, v - 12, c + 11, v + 19]; s.heal(s.mask(b, inside(b)), 500); }
  for (const b of [[880, 148, 1022, 176], [1190, 148, 1312, 205], [1028, 456, 1165, 485]]) s.specks(b);
}
/** F-143. The exits' outlines, which none of the four had, over a title that runs across them as on N17364, and the row's windows on top of what has been painted there */
function exits(s, livery, on, ink) {
  s.fix(143);
  const look = { southwest: [255, 255, 255], american: [255, 255, 255], united: [214, 215, 221], alaska: [200, 201, 208] }[livery];
  for (const port of [true, false]) {
    const map = side('b38m', port), u = [map.to(-1.75, 0)[0], map.to(0, 0)[0]].sort((a, b) => a - b);
    for (const x of [-1.3, -0.36]) s.lay(map.box([x - 0.36, 0.2, x + 0.36, 1.36]), (u, q) => { const [X, Y] = map.from(u, q); return Math.abs(rounded(X, Y, [x - 0.305, 0.26, x + 0.305, 1.3], 0.13)) < 0.0225 ? look : null; });
    panes(s, on, ink, u[0], u[1], port ? ROW[0] : ROW[1]);
  }
}

/* ------------------------------------------------ the underside aft, the tail cone, the islands' rims ------------------------------------------------ */

const white = c => Math.min(...c) > 250, ground = c => Math.max(...c) - Math.min(...c) < 3 && Math.max(...c) < 56;
const AFT = { right: [30, 56, 420, 226], left: [1700, 362, 2012, 534], belly: [1690, 586, 2012, 676] };
/** F-145. The body behind the wing's box was never painted on its underside: white from below on all four. It takes the paint next to it; the last 0.65 m of the cone is bare metal (N8939Q, N17430, N17461, N327VP) */
function aft(s, livery) {
  s.fix(145);
  const cover = [239.2, 120.7, 260.8, 135.3];   // the APU's own small door, left out on the right side
  const bare = Object.entries(AFT).map(([k, b]) => [k, b, s.flood(b, k === 'right' ? [[45, 82], [100, 100], [200, 140]] : k === 'left' ? [[1990, 392], [1950, 410], [1850, 440]] : [[1800, 612], [1800, 645], [1990, 630], [1760, 630]], white)]);
  if (livery === 'united') unitedAft(s, bare);
  else {
    const ink = { southwest: [48, 76, 178], american: [230, 230, 230], alaska: [16, 33, 68] }[livery];
    for (const [, , m] of bare) s.fill(s.wider(m, 1.5), ink);
    if (livery === 'alaska') for (const b of [[80, 63, 131, 87], [188, 116, 218, 137.5], [172, 62, 208, 90], [233, 62, 251, 108], [1929, 374, 1964, 399], [1847, 371, 1884, 401], [286, 168, 304, 190], [1701, 620, 1770, 672], [1876, 616, 1982, 646]]) s.fill(s.among(b, c => !ground(c) && (Math.max(...c) - Math.min(...c) < 26 || Math.max(...c) < 20 || Math.max(...c) > 120), 1.5), ink);
    if (livery === 'american') { s.fill(s.among([1872, 612, 1992, 648], c => !ground(c)), ink); for (const b of [[1807.6, 418, 1862, 456], [1940, 364, 1974, 386], flip([1940, 364, 1974, 386])]) s.fill(s.among(b, c => Math.min(...c) > 150 && Math.max(...c) - Math.min(...c) < 30), ink); }   // (and bluish greys of another scheme under the flag's end)
  }
  if (livery === 'united') s.lay(cover, (u, v) => byLine(MIRROR - u, v + 308.07));
  else if (livery !== 'southwest') s.across(s.mask(cover, inside(cover)), [1, 0.3]);
  // (the grey band between Southwest's red and blue had a step where that door lies: straight on through it)
  else s.lay([238.6, 98.5, 270, 134.6], (u, v) => (u > 238.6 + (v - 104.7) * 0.933 ? [213, 21, 46] : u > 238.6 + (v - 111.5) * 1.06 ? [204, 204, 204] : [48, 76, 178]));
  cone(s);
}
/** United's: the belly's grey under its dark line, and the line itself, torn on both sides of the 737-8, as on N17430 and N17461 */
const LINE = [[1600, 476.5, 14], [1640, 470.5, 10.8], [1670, 464, 11.9], [1700, 456, 12.9], [1740, 444.5, 12], [1800, 428.5, 10], [1900, 401.5, 7.5], [1972, 380, 6]], UNITED = { line: [4, 30, 66], belly: [211, 211, 208] };
/** half the line's width: it grows thinner aft of the door */
const thick = u => 2.7 - 0.7 * Math.max(0, Math.min(1, (u - 1650) / 80));
/** the paint by that line: white, the line, white, grey; places as on the left side */
const byLine = (u, v) => { const [c, g] = onLine(u), d = v - c; return Math.abs(d) < thick(u) ? UNITED.line : d > g ? UNITED.belly : WHITE; };
/** the paint under an aft door: the lifted marks' places, and all along the line there, which isn't the same on both sides of the library's */
function unitedUnder(s, { x0, y0, W, H, m }, port) {
  const at = (u, v) => (port ? [u, v] : [MIRROR - u, v + 308.07]), a = port ? [1640, 383, 1708, 486] : flip([1640, 383, 1708, 486]), lifted = (u, v) => { const x = Math.floor(u * s.k) - x0, y = Math.floor(v * s.k) - y0; return x >= 0 && y >= 0 && x < W && y < H && m[y * W + x]; };
  s.lay([Math.min(a[0], x0 / s.k), Math.min(a[1], y0 / s.k), Math.max(a[2], (x0 + W) / s.k), Math.max(a[3], (y0 + H) / s.k)], (u, v) => { const p = at(u, v), [c, g] = onLine(p[0]); return lifted(u, v) || (p[0] > 1640 && p[0] < 1708 && p[1] < c + g + 3) ? byLine(...p) : null; });
}
const onLine = u => { let i = 1; while (i < LINE.length - 1 && u > LINE[i][0]) i++; const [a, b] = [LINE[i - 1], LINE[i]], f = (u - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; };
function unitedAft(s, bare) {
  const blueish = c => c[2] - c[0] > 6;
  for (const port of [true, false]) {
    const b = port ? [1690, 362, 1981, 500] : flip([1690, 362, 1981, 500]), at = (u, v) => (port ? [u, v] : [MIRROR - u, v + 308.07]), below = (u, v) => { const p = at(u, v), [c, g] = onLine(p[0]); return p[1] > c + g; };
    // (above the line white, where the library's grey reached higher; the light arc ahead of the stabilizer and the ports stay)
    const old = c => Math.max(...c.map((q, i) => Math.abs(q - UNITED.belly[i]))) < 9, marks = [[1808, 372, 1828, 414], [1790, 376, 1803, 404], [1709.5, 435, 1718, 445]].map(inside), arc = (u, v) => marks.some(f => f(...at(u, v)));
    s.fill(s.among(b, (c, u, v) => (blueish(c) || old(c) || at(u, v)[0] > 1832) && !below(u, v) && !arc(u, v), 1), WHITE);
    s.fill(s.among(b, (c, u, v) => (Math.min(...c) > 217 || blueish(c)) && below(u, v), 0), UNITED.belly);
    s.lay(b, (u, v) => { const p = at(u, v), [c, g] = onLine(p[0]); return p[0] > 1690 && p[0] < 1979 && p[1] > c - 10 && p[1] < c + g + 1 ? byLine(...p) : null; });
  }
  s.fill(s.wider(bare.find(q => q[0] === 'belly')[2], 1.5), UNITED.belly); s.fill(s.among([1874, 616, 1984, 646], c => !ground(c)), UNITED.belly);
}

/**
 * F-126. The old windscreen's seal, white and black, which the 737-8's painters left along the lower and the rear edge of the cockpit's cut-out, beside the frame
 * the mended hull has there: the body's paint goes on up to it. By airline, what is not that paint
 */
const SEAL = { southwest: c => Math.abs(c[0] - 48) + Math.abs(c[1] - 76) + Math.abs(c[2] - 178) > 60, united: c => Math.min(...c) < 200, american: c => Math.min(...c) > 240 || Math.min(...c) < 190, alaska: c => Math.min(...c) > 236 || Math.min(...c) < 206 || Math.max(...c) - Math.min(...c) > 8 };
function seal(s, glb, livery) {
  s.fix(126);
  for (const box of [[134, 401, 203.5, 437], flip([134, 401, 203.5, 437])]) s.borrow(s.among(box, SEAL[livery], 0.8), s.cover(glb, glb.image, [box[0] - 14, box[1] - 14, box[2] + 14, box[3] + 14]), 1);
}

/** F-145. A red and a bluish smear of another paint under the left cockpit window of Alaska's 737-8, red along the nose's edge, and the ghost of a mark on its right side */
function alaskaNose(s, glb) {
  s.fix(145);
  const light = c => Math.min(...c) > 90;
  for (const [box, is, by] of [[[60, 424, 172, 452], c => light(c) && c[0] - Math.min(c[1], c[2]) > 4, 2], [[112, 418, 156, 435], c => light(c) && c[2] - c[0] > 3, 1.5]]) s.borrow(s.among(box, is, by), s.cover(glb, glb.image, [box[0] - 14, box[1] - 14, box[2] + 14, box[3] + 14]));
  const ghost = [1886.5, 122.5, 1900.5, 135.5]; s.heal(s.mask(ghost, inside(ghost)), 300);
}

/** F-145. A dark smear behind the wing's root on both sides of Alaska's 737-8, another hull's wheel: the body's grey goes on over it, row by row; the plate by the flap's end stays */
function alaskaRoot(s) {
  s.fix(145);
  for (const port of [true, false]) {
    const b = port ? [1048, 500, 1117.5, 537.5] : flip([1048, 500, 1117.5, 537.5]), u = port ? [1119, 1121, 1123] : [1119, 1121, 1123].map(q => MIRROR - q), last = port ? 531 : 222.9, m = s.among(b, c => Math.min(...c) < 150, 2);
    for (let y = 0; y < m.H; y++) {
      const v = Math.min(last, (m.y0 + y + 0.5) / s.k), row = u.map(q => s.look(q, v)).sort((p, q) => p[0] - q[0])[1];
      for (let x = 0; x < m.W; x++) { const i = (m.y0 + y) * s.w + m.x0 + x, c = s.at(i); if (m.m[y * m.W + x] && !(c[2] - c[0] > 12 && c[0] > 150)) s.set(i, ...row); }
    }
  }
  // (its lower end, on the belly's strip under the left wheel: each row from the paint ahead of it to the paint behind it, down to the white line at the strip's edge; `rims` takes it on from there)
  const line = u => 703.6 - Math.max(0, u - 1082) * 0.125, [x0, y0, x1, y1] = s.box([1078, 691, 1110, 703]), ground = (us, v) => us.map(u => s.look(u, v)).sort((p, q) => p[0] - q[0])[1];
  for (let y = y0; y < y1; y++) {
    const v = (y + 0.5) / s.k, a = ground([1074.5, 1075.5, 1076.5], Math.min(v, 702)), b = ground([1110.5, 1111.5, 1112.5], Math.min(v, 698.4));
    for (let x = x0; x < x1; x++) { const u = (x + 0.5) / s.k, t = Math.max(0, Math.min(1, (u - 1076) / 35.5)), row = a.map((p, i) => p + (b[i] - p) * t), i = y * s.w + x; if (v < line(u) - 0.4 && s.at(i)[1] < row[1] - 3) s.set(i, ...row); }
  }
  // (and a pale square, 0.73 by 0.35 m, ahead of the same wheel's well, in this livery's picture alone of the four: each row the same way)
  const [from, to] = [974, 1011.5]; s.lay([from, 675.5, to, 696.5], (u, v) => { const p = ground([971, 972, 973], v), q = ground([1012.5, 1013.5, 1014.5], v), t = (u - from) / (to - from); return p.map((c, i) => c + (q[i] - c) * t); });
}
/**
 * F-145. The bands under Alaska's 737-8 lay straight across the belly, a metre and more ahead of where the sides' reach its edges. The blue and the
 * navy come forward under the body in a curve from side to side, as on N813AK and N917AK; its foremost place, on the middle line, is the library's.
 */
const UNDER = { mid: 630.2, half: 40, blue: [35, 94, 150], navy: [12, 30, 61], grey: [132, 131, 132], front: { left: [1267, 2.4], right: [1240, 4], at: 1216 }, rear: { left: [1348, 3], right: [1300, 5], at: 1260 } };
function alaskaBelly(s) {
  s.fix(145);
  const { mid, half, blue, navy, grey, front, rear } = UNDER, edge = ({ left, right, at }, v) => { const t = Math.max(-1, Math.min(1, (v - mid) / half)), [u, p] = t < 0 ? left : right; return at + (u - at) * Math.abs(t) ** p; };   // (the strip's upper edge is the left one)
  s.lay([1210, mid - half - 2.5, 1356, mid + half + 2.5], (u, v) => (u < edge(front, v) ? grey : u < edge(rear, v) ? blue : navy));
}

/**
 * F-145. The stripes under Southwest's 737-8 met the sides' up to 0.25 m out of step, which the white line along the joint half hid (F-149). They run
 * straight from the sides' to a point on the middle line, as on N250WN and N448WN; the point is the library's: [there, on the left, on the right, the paint from there on].
 */
const STRIPES = [[1161.5, 1193.2, 1192, [204, 204, 204]], [1174, 1209.3, 1208.5, [255, 191, 39]], [1222.5, 1246, 1247, [204, 204, 204]], [1234.5, 1273.5, 1274.5, [213, 21, 46]]];
function southwestBelly(s) {
  s.fix(145); const { mid, half } = UNDER;
  s.lay([1150, mid - half - 12, 1290, mid + half + 12], (u, v) => { const t = Math.abs(v - mid) / half; let ink = [48, 76, 178]; for (const e of STRIPES) if (u > e[0] + (e[v < mid ? 1 : 2] - e[0]) * t) ink = e[3]; return ink; });
}

/**
 * F-148. The library's 737-8 has white nose gear doors with a red bar on every airline, as American's and United's are. Southwest's are its blue, the bar white
 * (N8826Q, N8939Q; the aircraft's number between them is one aircraft's and not drawn), their outline as fine as the body's other joints.
 */
function southwestGear(s) {
  s.fix(148); const [x0, y0, x1, y1] = s.box([154, 609, 252, 652]), blue = [48, 76, 178];
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = y * s.w + x, c = s.at(i), bar = Math.max(0, Math.min(1, (c[0] - (c[1] + c[2]) / 2) / 200)); if (c[0] < 60) continue;
    s.set(i, ...(Math.max(...c) - Math.min(...c) < 8 && c[0] < 236 ? [44, 69, 162] : mixed([[[255, 255, 255], bar], [blue, 1 - bar]])));
  }
}

/**
 * F-221. The door beside each main wheel, which closes the way in for its leg, reads the 737-8's picture where the way in is cut out of the belly's: white on every airline, a white plate on Southwest's blue belly.
 * It takes the paint of the belly beside it, row by row, as on N8978G and N8826Q: United's line runs on over it. The 737-9's pictures have it right. [where a door reads, the belly beside it]
 */
const LEG_DOORS = [[[1024.3, 508.4, 1051.6, 541], 1021.5], [[1024.3, 556, 1051.6, 568], 1021.5], [[991.4, 200.3, 1018.7, 231.5], 1021.5], [[1024.3, 692, 1051.6, 704], 1021.5]];
function legDoors(s) {
  s.fix(221);
  for (const [[x0, y0, x1, y1], from] of LEG_DOORS) { const box = [x0 - 1.5, y0 - 1, x1 + 1.5, y1 + 1], was = s.standing(box), beside = s.standing([from - 1, box[1], from + 1, box[3]]); s.lay(box, (u, v) => (Math.min(...was(u, v)) > 250 ? beside(from, v) : null)); }
}

/** the cockpit's frame, a drawing of its own that the library's glass doesn't read and hull-737.mjs does */
const cockpit = (u, v) => u > 602 && u < 1446 && v > 755 && v < 958;
/**
 * F-130. Where the 737-8's second plate over the static ports stood (hull-737.mjs closes the skin there) its picture has a black hole: painted over from either side, along the foot of the
 * title where one runs into it, Southwest's: [box, how far the foot falls a texel]. Alaska's lie under its title, whose old one goes with them.
 */
const PLATES = [[[377.3, 446.9, 391.2, 463.6], 0.15], [[1652, 138.9, 1666.2, 155.6], -0.1]];
function plates(s, livery) { s.fix(130); for (const [b, falls] of PLATES) s.across(s.mask(b, inside(b), 0), [1, livery === 'southwest' ? falls : 0]); }
/** F-149. The 737-8's painters left a white line round every island, the 737-9's let the ground stand right against Alaska's: the paint goes on over both, and some way out */
function rims(s, glb, af) {
  s.fix(149);
  const boxes = []; for (let v = 0; v < 2048; v += 256) for (let u = 0; u < 2048; u += 512) boxes.push([u, v]);
  for (const [u, v] of boxes) {
    const pad = 10, tile = [Math.max(0, u - pad), Math.max(0, v - pad), Math.min(2048, u + 512 + pad), Math.min(2048, v + 256 + pad)], cover = s.cover(glb, glb.image, tile);
    s.rims(cover, af === 'b38m' ? { depth: 1.6, reach: 6, least: 16, skip: (u, v) => cockpit(u, v) || PLATES.some(([b]) => inside(b)(u, v)) } : { depth: 0.6, reach: 6, least: 255, skip: cockpit });
  }
}

/* ------------------------------------------------ titles ------------------------------------------------ */

/** F-144. The old titles of two of the 737-8's ran on over the crown's edge: what stands there of them, on the crown's strip and in the last rows of the sides' */
function crownEnds(s, livery) { const ink = { united: WHITE, american: GREY }[livery]; if (!ink) return; s.fix(144); for (const b of [[384, 236, 935, 264], [384, 340, 935, 374], [1108, 48, 1666, 66]]) s.fill(s.among(b, (c, u) => (c[2] - c[0] > 9 || Math.max(...c) < 120) && (livery !== 'american' || u > 440 && u < 1590), 1.2), ink); }

/** the skin's two level lines and its upright one along the forward body of the 737-8 */
const LINES = {
  L: { high: { along: 'u', at: [[360, 403.6], [396, 404], [412, 404.4], [1010, 404.5]] }, low: { along: 'u', at: 450.55, to: 820 }, up: { along: 'v', at: 819.5 } },
  R: { high: { along: 'u', at: [[1060, 96.2], [1632, 96.2], [1650, 95.8], [1680, 95.6]] }, low: { along: 'u', at: 143.1, from: 1223 }, up: { along: 'v', at: 1223 } }
};
const WHITE = [255, 255, 255], GREY = [230, 230, 230], neutral = c => Math.max(...c) - Math.min(...c) < 14, notBlue = c => c[2] - c[0] < 14, all = () => true;
/** the windows of a stretch of the 737-8's rows on both sides */
const rows = (s, on, ink, x0, x1) => { for (const port of [true, false]) { const m = side('b38m', port), u = [m.to(x0, 0)[0], m.to(x1, 0)[0]].sort((a, b) => a - b); panes(s, on, ink, u[0], u[1], port ? ROW[0] : ROW[1]); } };
/** F-144. The 737-8's titles: `between`, what goes between lifting the old one and laying the new; `over`, the exits, for they show through United's */
const TITLES = {
  // cut off at the crown's edge and 1.6 m tall for 1.15 (N37354, N17364)
  united(s, on, ink, between, over) {
    const { L, R } = LINES;
    retitle(s, 'united', [
      { map: side('b38m', true), was: [391.5, 370.8, 880, 449.4], pad: [12, 0], is: (c, u, v) => marked(c) && !(u < 392 && v > 446), at: [-10.72, -1, 1.644, 0.494], lines: [{ ...L.high, ref: 712 }, { ...L.low, ref: 712 }, { ...L.up, ref: 385 }], ports: [[600, 451.4, 5.2, 5.2], [886, 448.2, 4.8, 4.8]], again: [{ box: [398, 442, 413, 449.6], is: notBlue }], corners: [[441, 445, -1]] },
      { map: side('b38m', false), was: [1164.5, 62.8, 1653, 141.8], pad: [12, 0], at: [-1, -10.72, 1.644, 0.494], lines: [{ ...R.high, ref: 1410 }, { ...R.up, ref: 80 }], ports: [[1155.8, 140.8, 4.6, 4.6]], again: [{ box: [1629, 137, 1646, 142], is: notBlue }], corners: [[1600, 137.4, 1]] }
    ], { ground: WHITE, ink: [0, 51, 160], after: between, over: () => { over(); rows(s, on, ink, -11.2, -0.8); } });
  },
  // cut off at the crown's edge, blue with a halo, 10.1 m by 1.7 for 8.36 by 1.44 (N321TG, N327VP); the grey is flat there, so the place is painted over whole
  american(s, on, ink, between, over) {
    const { L, R } = LINES, port = s.grab([1149, 135, 1162.5, 147]), dark = c => neutral(c) && c[0] < 222;
    retitle(s, 'american', [
      { map: side('b38m', true), was: [417, 371, 928, 453.2], at: [-10.05, -1.69, 1.654, 0.214], lines: [{ ...L.high, ref: 940 }, { ...L.low, ref: 397 }, { ...L.up, like: { ...L.high, ref: 940 } }], again: [{ box: [593, 446, 609, 453], is: dark }] },
      { map: side('b38m', false), was: [1116, 62.8, 1627, 146.8], at: [-1.83, -10.19, 1.654, 0.214], lines: [{ ...R.high, ref: 1100 }, { ...R.low, like: { ...R.high, ref: 1100 } }, { ...R.up, like: { ...R.high, ref: 1100 } }], again: [{ box: [1149, 135, 1162.5, 147], is: dark }] }
    ], { is: all, pad: [3, 0], ground: GREY, ink: [70, 88, 106], after: between, over: () => { s.carry(port, flat(port, GREY), 285.5, 3.5, 6); over(); rows(s, on, ink, -10.8, -1.6); } });
  },
  // narrower and lower than the aircraft's by an eighth, under the front doors on both sides, torn at the forward cargo door (N813AK; its shape as on N917AK, N967AK)
  alaska(s, on, ink, between, over) {
    const { L, R } = LINES, dark = c => Math.max(...c) - Math.min(...c) > 9 || Math.min(...c) < 130, low = q => ({ ...q, to: undefined, from: undefined });
    retitle(s, 'alaska', [
      { map: side('b38m', true), was: [300.5, 396, 690.5, 512.8], is: (c, u, v) => dark(c) && !(u < 304 && v < 440), at: [-12.5, -4.74, 1.454, -0.806], lines: [{ ...L.high, ref: 705, from: 360 }, { ...low(L.low), ref: 705 }, { along: 'v', at: 359.25, ref: 380 }], ports: [[575.9, 457.3, 4.4, 4.4], [601, 451.4, 3.2, 3.2], [405.6, 456.3, 4.6, 6.6]], off: [[369.6, 462.4, 4.6, 6.6]], brackets: [[367, 441, 378, 451], [435, 441, 446, 451], [367, 463, 378, 473], [435, 463, 446, 473], [352, 486, 364, 513]] },
      { map: side('b38m', false), was: [1382.5, 91, 1765, 205.6], is: (c, u, v) => dark(c) && !(u > 1738 && v < 131) && !(v > 192 && (Math.abs(u - 1517) < 16 || Math.abs(u - 1609) < 14)), at: [-4.72, -12.49, 1.454, -0.806], lines: [{ ...R.high, ref: 1375 }, { ...low(R.low), ref: 1375 }, { along: 'v', at: 1684.1, ref: 75 }], ports: [[1442.8, 143.7, 3.2, 3.2], [1467.7, 145.6, 3.4, 3.4], [1638.3, 149, 4.6, 6.6]], off: [[1672.8, 150.2, 4.6, 6.6]], brackets: [[1598, 133, 1609, 143], [1666, 133, 1677, 143], [1598, 156, 1609, 166], [1666, 156, 1677, 166], [1680, 181, 1692, 207]] }
    ], { after: () => { for (const [b, u0] of [[[1669, 180, 1702, 206.5], 1704], [[597, 498, 622, 512.9], 625]]) { const row = s.standing([u0 - 2, b[1] - 2, u0 + 2, b[3] + 2]); s.lay(b, (u, v) => row(u0, v)); } between(); }, over: () => { cargoLine(s, [1492.25, 173.6, 1540.4, 240], 6, 0.5, 208, c => (navy(c) ? [142, 146, 154] : null)); over(); rows(s, on, ink, -12.8, -4.4); } });
  }
};
/** the forward cargo door's outline where the title runs over it */
function cargoLine(s, at, r, half, foot, inkOf) { const box = [at[0] - 2, at[1] - 2, at[2] + 2, foot], was = s.standing(box); s.lay(box, (u, v) => (v < foot && Math.abs(rounded(u, v, at, r)) < half ? inkOf(was(u, v)) : null)); }
/** F-144. The 737-9's: 8.6 m by 2.7 where the aircraft have 7.95 by 2.26, and too far forward (N917AK, N967AK; N291BT) */
function alaska39(s, between) {
  const cargo = [1567.05, 178.25, 1624.05, 240];
  s.fix(143).shift([303.5, 392, 327, 413], [3.5, 0], c => c[2] - c[0] > 5);   // ("Welcome aboard." stands clear of the door's outline)
  s.fix(144); s.fill(s.mask([1564, 175, 1627, 207.8], (u, v) => v < 207.7 && Math.abs(rounded(u, v, cargo, 5.5)) < 1), WHITE);
  // (a window every 25 texels, each with its ring and its own shade)
  const pane = first => (c, u, v) => { const q = first + 25 * Math.round((u - first) / 25); return rounded(u, v, [q - 7.45, (v < 300 ? 117.4 : 425.6) - 9.3, q + 7.45, (v < 300 ? 117.4 : 425.6) + 9.3], 4.6) < 0; };
  retitle(s, 'alaska', [
    { map: side('b39m', true), was: [313, 388, 725, 514.8], is: (c, u, v) => marked(c) && !(u < 340 && v < 412) && !(u < 331 && v < 440), at: [-13.6, -5.65, 1.454, -0.806], lines: [{ along: 'u', at: 407.55, ref: 750, from: 321.5 }, { along: 'u', at: 444.05, ref: 750, from: 321.5 }, { along: 'u', at: 490.25, ref: 750 }, { along: 'v', at: 321.55, ref: 430, from: 413 }, { along: 'v', at: 575.05, ref: 515.6 }], brackets: [[316, 504, 322, 516.2]], again: [{ box: [329, 415, 747, 436], is: pane(337.5) }] },
    { map: side('b39m', false), was: [1318, 79, 1730, 206.4], is: (c, u, v) => marked(c), at: [-5.26, -13.21, 1.454, -0.806], lines: [{ along: 'u', at: 99.25, ref: 1296 }, { along: 'u', at: 135.75, ref: 1296 }, { along: 'u', at: 182.05, ref: 1312 }, { along: 'v', at: 1468.05, ref: 72 }, { along: 'v', at: 1721.55, ref: 72 }], brackets: [[1721.5, 196, 1727, 208]], again: [{ box: [1296, 107, 1714, 128], is: pane(1705.7) }] }
  ], { pad: [3, 1], ground: WHITE, after: between, over: () => cargoLine(s, cargo, 5.5, 0.25, 207.9, c => c.map(q => q * 0.698)) });
}

/* ------------------------------------------------ cowls ------------------------------------------------ */

/** the cowls' faces on the engines' picture: metres to texels, flat from the side */
const COWL = { n1: { out: [142.9, 776.8, -143.5, 31.5], in: [142.9, 776.8, 142.6, 986.3] }, n2: { out: [-142.9, 1270.2, -143, 35.2], in: [-142.9, 1270.2, 143, 988] } };
/** F-148. What the cowls' inner sides show between and behind the chevrons is primer green on three of the six: the dark grey of a duct (N813AK, N17430) */
const duct = s => { s.fix(148); for (const b of [[980, 1692, 1088, 1916], [1262, 1508, 1868, 2006]]) s.fill(s.among(b, c => c[1] - c[2] > 40), [74, 75, 77]); };
/** F-170, found on TUI's (LS-415). A steel-blue ring round the fan, a stripe in the library's picture of the LEAP: black as the case on both sides of it (N917AK, N8978G) */
const fan = s => { s.fix(170); s.fill(s.among([368, 1560, 420, 1982], c => c[2] - c[0] > 20, 1), [0, 0, 0]); };
/**
 * F-151. The round sign on either side of a cowl that keeps people away from the inlet, 14 cm across, where hull-737.mjs closed the library's holes: on the 737-9's pictures and not on
 * the 737-8's, whose aircraft all wear it (N8826Q, N8939Q, N327VP, N321TG, N813AK, N37354). Each: its middle here, its middle there
 */
const SIGNS = [[[195.2, 735.2], [192.4, 735]], [[197.1, 259.2], [192.7, 258.9]], [[1850.9, 736.5], [1850.5, 736.5]], [[1850.5, 262.5], [1850.5, 262.5]]];
function signs(s, glb) {
  s.fix(151); const { json, bin } = glb.sister('b39m/united'), from = new Sheet(decodePNG(imageBytes(json, bin, ENGINE)));
  for (const [[u, v], [a, b]] of SIGNS) s.lay([u - 11, v - 11, u + 11, v + 11], (U, V) => (Math.hypot(U - u, V - v) < 10 ? from.look(U - u + a, V - v + b) : null));
}
/** F-144, F-146. "Southwest.com" on both sides of both cowls, as on twelve of fourteen of the airline's (N8826Q, N8939Q); and the cowls in the body's blue, a shade duller before */
function southwestCowls(s, glb) {
  s.fix(146); for (let i = 0; i < s.w * s.h; i++) { const c = s.at(i); s.set(i, c[0], Math.min(255, c[1] * 76 / 69), Math.min(255, c[2] * 178 / 155)); }
  s.fix(144); for (const [m, port] of [[COWL.n1.out, true], [COWL.n1.in, false], [COWL.n2.out, false], [COWL.n2.in, true]]) dotCom(s, place(m), port ? [-4.48, -1.45, -1.02, -1.36] : [-1.45, -4.48, -1.02, -1.36], [[255, 191, 39], [213, 21, 46], [48, 76, 178]]);
  signs(s, glb);
}
/** F-148. The airline's band and light grey underside, on the 737-9's cowls and not on the 737-8's, which wears them too (N813AK): the same places in both pictures */
function alaskaCowls(s, glb) {
  s.fix(148);
  const { json, bin } = glb.sister('b39m/alaska'), from = decodePNG(imageBytes(json, bin, ENGINE)), ch = from.data.length / from.w / from.h; if (from.w !== s.w) throw new Error('737-8: the two engine pictures differ in size');
  for (const b of [[131, 30, 640, 992], [1410, 30, 1917, 992]]) { const [x0, y0, x1, y1] = s.box(b); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const o = (y * from.w + x) * ch; s.set(y * s.w + x, from.data[o], from.data[o + 1], from.data[o + 2]); } }
  cowlRims(s, glb.sister('b39m/alaska')); duct(s); fan(s);
}
/** F-149. The paint cut off at the chevrons' very edge: some way on */
const cowlRims = (s, glb) => { const was = s.now; s.fix(149); for (const b of [[48, 24, 640, 996], [1410, 24, 1996, 996]]) s.rims(s.cover(glb, ENGINE, b, /^n[12]\.(cowl|reverser|opening)$/), { depth: 0.6, reach: 5, least: 255 }); s.fix(was); };

/* ------------------------------------------------ winglets ------------------------------------------------ */

/** the winglets' four faces, laid on flat from the side: u by x, v by y */
const FACES = [[93.03, 19.1], [-93.04, 786.56], [-93.03, 2023.96], [93.03, 1256.47]], UP = [-92.92, 2039.01];
/**
 * F-147. The bands, each by its upper edge: the share of the height it stands at by the share of the chord, from the front edge to the rear one; measured
 * on N8939Q (Duncan Kirk, CC BY 4.0) and N813AK (4300streetcar, CC BY 4.0) and looked at on N8826Q, N8960L, N917AK, N967AK and N291BT, both faces alike.
 */
const BANDS = {
  southwest: { foot: 1.05, tip: 3.01, bands: [
    [[255, 191, 39], null],
    [[255, 255, 255], [[-0.01, 0.015], [0.126, 0.071], [0.255, 0.148], [0.34, 0.236], [0.428, 0.338], [0.489, 0.464], [0.566, 0.601], [0.647, 0.756], [0.747, 0.884], [0.978, 1.004]]],
    [[213, 21, 46], [[0.009, 0], [0.151, 0.056], [0.285, 0.131], [0.393, 0.22], [0.479, 0.338], [0.572, 0.473], [0.704, 0.609], [0.858, 0.742], [0.97, 0.887]]],
    [[255, 255, 255], [[0.538, 0], [0.672, 0.063], [0.798, 0.157], [0.919, 0.26], [0.998, 0.36]]],
    [[48, 76, 178], [[0.573, 0], [0.694, 0.06], [0.817, 0.14], [0.906, 0.231], [0.977, 0.311]]]
  ] },
  alaska: { foot: 0.88, tip: 3.01, bands: [
    [[255, 255, 255], null],
    [[175, 216, 139], [[0, 0.13], [0.193, 0.184], [0.443, 0.245], [0.726, 0.331], [0.977, 0.404]]],
    [[70, 168, 198], [[0, 0.11], [0.151, 0.135], [0.349, 0.154], [0.488, 0.196], [0.693, 0.27], [0.983, 0.355]]],
    [[12, 124, 184], [[0, 0.045], [0.107, 0.061], [0.313, 0.093], [0.546, 0.123], [0.757, 0.135], [0.99, 0.147]]],
    [[0, 65, 106], [[0.3, 0.015], [0.552, 0.037], [0.727, 0.066], [1.001, 0.103]]]
  ] }
};
/** a curve by its points, level beyond its ends (below everything ahead of its first one, if it starts at the foot) */
const curve = (l, s) => { if (s < l[0][0]) return l[0][1] < 0.02 ? -1 : l[0][1]; let i = 0; while (i < l.length - 2 && s > l[i + 1][0]) i++; const [a, b] = [l[i], l[i + 1]]; return a[1] + (b[1] - a[1]) * (s - a[0]) / (b[0] - a[0]); };
function winglets(s, glb, livery) {
  s.fix(147);
  const { foot, tip, bands } = BANDS[livery], [c, d] = UP;
  for (const [a, b] of FACES) {
    const us = [a * 4.6 + b, a * 7.4 + b].sort((p, q) => p - q), box = [us[0], c * 3.06 + d, us[1], c * 0.12 + d], m = s.cover(glb, glb.image, box, /^winglet\.[LR]$/), ends = [];
    for (let y = 0; y < m.H; y++) { let lo = -1, hi = -1; for (let x = 0; x < m.W; x++) if (m.m[y * m.W + x]) { if (lo < 0) lo = x; hi = x + 1; } ends.push(lo < 0 ? null : [lo, hi].map(x => ((m.x0 + x) / s.k - b) / a).sort((p, q) => p - q)); }
    const first = ends.findIndex(Boolean), last = ends.length - 1 - ends.slice().reverse().findIndex(Boolean); if (first < 0) throw new Error('737 MAX: the winglets are not where they were');
    // (from the tip down both edges run forward; under the foremost place, where the faces end at the wing and the lower blade, they stand still)
    for (let i = first + 1; i <= last; i++) ends[i] = [0, 1].map(q => Math.min(ends[i - 1][q], (ends[i] || ends[i - 1])[q]));
    const area = s.wider(m, 5);   // (and some way out, over the ground beside them)
    s.lay(box.map((q, i) => q + (i < 2 ? -6 : 6)), (u, v) => {
      const X = Math.floor(u * s.k) - area.x0, Y = Math.floor(v * s.k) - area.y0; if (X < 0 || Y < 0 || X >= area.W || Y >= area.H || !area.m[Y * area.W + X]) return null;
      const e = ends[Math.max(first, Math.min(last, Math.floor(v * s.k) - m.y0))] || ends[first], y = (v - d) / c, t = (y - foot) / (tip - foot); if (t < 0) return WHITE;
      const q = Math.max(0, Math.min(1, ((u - b) / a - e[0]) / (e[1] - e[0]))); let ink = WHITE; for (const [colour, edge] of bands) if (!edge || t < curve(edge, q)) ink = colour;
      return livery === 'alaska' && t < curve([[0.215, 0.012], [0.571, 0]], q) ? WHITE : ink;
    });
  }
}

/* ------------------------------------------------ the pictures ------------------------------------------------ */

/** @type {Record<string, Record<number, (s: Sheet, glb: any) => any>>} by airframe/livery and the picture's place in the file */
export const MAXES = {
  'b38m/southwest': { [MASK]: moveExits, [BODY]: (s, glb) => body38(s, glb, 'southwest'), [ENGINE]: fan, [COWLS]: southwestCowls, [TIPS]: (s, glb) => winglets(s, glb, 'southwest') },
  'b38m/united': { [MASK]: moveExits, [BODY]: (s, glb) => body38(s, glb, 'united'), [ENGINE]: fan, [COWLS]: signs },
  'b38m/american': { [MASK]: moveExits, [BODY]: (s, glb) => body38(s, glb, 'american'), [ENGINE]: fan, [COWLS]: signs },
  'b38m/alaska': { [MASK]: moveExits, [BODY]: (s, glb) => body38(s, glb, 'alaska'), [ENGINE]: alaskaCowls, [TIPS]: (s, glb) => winglets(s, glb, 'alaska') },
  'b39m/united': { [BODY]: (s, glb) => body39(s, glb, 'united'), [ENGINE]: (s, glb) => { cowlRims(s, glb); duct(s); fan(s); } },
  'b39m/alaska': { [BODY]: (s, glb) => { const said = body39(s, glb, 'alaska'); winglets(s, glb, 'alaska'); return said; }, [ENGINE]: (s, glb) => { cowlRims(s, glb); duct(s); fan(s); } }
};

function body38(s, glb, livery) {
  const on = maskOf(glb), ink = glass(s, on), said = [], between = () => { said.push(...doors(s, 'b38m', livery)); liftExits(s); }, over = () => exits(s, livery, on, ink);
  seal(s, glb, livery); if (livery === 'alaska') { alaskaNose(s, glb); alaskaRoot(s); } else plates(s, livery);
  aft(s, livery); if (livery === 'alaska') alaskaBelly(s); if (livery === 'southwest') { southwestBelly(s); southwestGear(s); }
  crownEnds(s, livery); if (REAR[livery]) said.push(REAR[livery](s, glb)); rims(s, glb, 'b38m'); legDoors(s);
  // (after the rims, which would run them on past their ends: the flag, United's line and Southwest's ribbons again, the bare cone)
  if (livery === 'american') { americanFlag(s, side); americanEnsign(s, glb); } if (livery === 'united') { REAR.united(s); unitedFlag(s); } if (livery === 'southwest') { REAR.southwest(s, glb); rows(s, on, ink, 8, 11.4); } cone(s);
  if (TITLES[livery]) TITLES[livery](s, on, ink, between, over); else { between(); over(); }
  said.push(`${cabin(s, on)} windows framed`);
  return said;
}
/** F-147. American's flag and number behind the wing, both sides (`ensign`, marks-737.mjs) */
const ENSIGN = [{ port: true, number: [1438, 462, 1498, 480.5], gone: [[1459, 480.5, 1477, 490], [1406.5, 461.5, 1432, 479]] }, { port: false, number: [592, 153, 653, 171.5], gone: [[613.5, 171.5, 631, 181], [561, 154, 587, 172]] }];
function americanEnsign(s, glb) { const from = flagged(glb); for (const e of ENSIGN) ensign(s, from, { ...e, map: side('b38m', e.port), at: { number: [10.232, 0.105], flag: [8.212, 0.095] }, ground: GREY }); }
/**
 * F-147. United's right flag stands so close behind the number that the page's touches it: 0.27 m further aft, for a gap of 0.2 m as on N17364, N17430 and N17461. In metres, not in texels: the picture runs three times
 * as fine over the 0.37 m behind it. The skin's upright line, which showed through it, stays where it is.
 */
function unitedFlag(s) {
  const map = side('b38m', false), box = [503, 75.5, 542, 93], line = [526, box[1], 530, box[3]], over = s.standing([525, 72, 531, 74]), was = s.standing(box), aft = (u, by) => map.to(map.from(u, 84)[0] + by, 1.6)[0];
  s.fix(147).lay(line, (u, v) => was(525.5, v)); const flag = s.standing(box);
  s.fill(s.mask(box, inside(box)), WHITE); s.lay(line, u => over(u, 73)); s.lay([aft(box[0], 0.27), box[1], aft(box[2], 0.27), box[3]], (u, v) => flag(aft(u, -0.27), v));
}
/** F-145. The rear of the body: tails-737.mjs */
const REAR = {
  united: s => unitedRear(s, byLine), american: americanRear, southwest: southwestRear,
  alaska: (s, glb) => alaskaRear(s, glb, [[232, 232, 232], [155, 190, 105], [97, 193, 231], [40, 105, 170], [16, 38, 78]])
};
function body39(s, glb, livery) {
  const said = [], between = () => said.push(...doors(s, 'b39m', livery));
  rims(s, glb, 'b39m');
  if (livery === 'alaska') alaska39(s, between); else between();
  return said;
}
