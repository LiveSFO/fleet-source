// LS-501: what the 737s need of each airline's own picture, beside what their hulls need (hull-737.mjs). Every stroke names the finding it mends
// (docs/knowledge/livery-findings.md), so that nothing else of an accepted livery changes: `Sheet.why` holds the number, texel by texel, and
// tools/research/fleet/paint-diff.mjs compares the pictures before and after with it. What is drawn here was measured on photographs, named by
// registration in docs/pm/tasks/LS-501-737s-from-near.md; no photograph's own texel is in it. Here the older hulls; paint-max.mjs has the MAX.
import { imageBytes } from './gltf.mjs';
import { decodePNG } from './image.mjs';
import { Sheet, place, rounded, within } from './sheet.mjs';
import { AFT_DOOR, DOOR, DOOR_HULLS, tileAt } from './door-737.mjs';
import { BARE, PLAIN_TIPS, SHARE, blades, feet } from './winglets-737.mjs';
import { LOOK, blue, corners, dim, drawDoor, ensign, flagged, flat, frames, inside, laid, navy, notes as noted, red, reddish, retitle, sorted, straight } from './marks-737.mjs';
import { MAXES } from './paint-max.mjs';
import { flag, meet, unflag } from './tails-737.mjs';

/* ------------------------------------------------ the older hulls: 737-700, -800, -900 ------------------------------------------------ */

/** where hull-737.mjs has the front right door's skin read its paint: the map, and the box to paint */
const NEW_DOOR = [828, 672, 1158, 972], newDoor = h => place([h.old[0], tileAt(h, 0, 0)[0], h.old[2], tileAt(h, 0, 0)[1]]);

/**
 * F-123, F-143. The older hulls' doors stand on panels of their own, each with a place of its own in the picture. Those places are painted over from
 * the strip beside them (the body's paint runs on under the panels there), and the doors drawn on them as the photographs have them: the aft ones
 * 0.75 m wide where the library's are 0.92, a sixth of a metre higher and as much taller, their outline's upper part on the body itself; the front
 * right one where hull-737.mjs put it, the left one 1.86 m tall for 1.6; the outlines in the airline's colour; under them a sill plate of 0.8 by 0.07 m where the strips have a bar of 1.2 by 0.19 and the outline of a cover no aircraft has.
 */
function olderDoors(s, glb, af, livery, { slope = 0, ghosts = false, notes = -0.86, stray = [], ahead = [], only, plain, bare, panel, crossed, placard }) {
  const h = DOOR_HULLS[af], body = corners(glb, 'fuselage'), said = [];
  for (const [name, port, aft] of [['doorLF', true, false], ['doorRF', false, false], ['doorLR', true, true], ['doorRR', false, true]]) {
    const l = corners(glb, name).filter(q => q[4] < 1100), P = [0, 1].map(k => Math.min(...l.map(q => q[k]))).concat([0, 1].map(k => Math.max(...l.map(q => q[k]))));
    const tile = laid(l, name), strip = laid(body.filter(q => (port ? q[2] > 0.3 && q[4] > 226 && q[4] < 452 : q[2] < -0.3 && q[4] < 224) && q[0] > P[0] - 3 && q[0] < P[2] + 3), 'the body by ' + name);
    const pane = [(P[0] + P[2]) / 2 + (aft ? 0 : -0.03), aft ? 1.125 : 1.395], R = name === 'doorRF', look = aft ? { ...LOOK[livery], ...LOOK[livery].aft } : LOOK[livery];
    const d = R ? { front: h.front, width: DOOR.width, foot: DOOR.foot, top: DOOR.top, window: DOOR.window, handle: DOOR.handle }
      : aft ? { front: pane[0] - AFT_DOOR.window[0], width: AFT_DOOR.width, foot: AFT_DOOR.foot, top: AFT_DOOR.top[port ? 'left' : 'right'], window: AFT_DOOR.window, handle: AFT_DOOR.handle } : { front: P[0] + 0.035, width: 0.885, foot: P[1] + 0.035, top: 1.955 };
    d.window ??= [pane[0] - d.front, pane[1]]; d.hinges = [d.window[1] + 0.02, d.window[1] - 0.5];
    // the marks inside the old outline, as differences from the paint round them: the placard over the window, the arrow and the notes by the handle
    // (`placard`: a closer box for the first where a stripe's edge runs through the usual one, or a piece of the stripe goes along)
    s.fix(143);
    const marks = bare ? [] : [(aft && placard) || [-0.16, 0.095, 0.16, 0.26], [0, -0.27, 0.3, -0.05], [-0.2, aft ? notes : -0.8, 0.2, -0.28]].map(b => { const at = tile.box([pane[0] + b[0], pane[1] + b[1], pane[0] + b[2], pane[1] + b[3]]), mark = s.grab(at); s.heal(s.mask(at, inside([at[0] + 1, at[1] + 1, at[2] - 1, at[3] - 1]), 0), 300); return [mark, s.grab(at)]; });
    // (where the airline's line ran through the red words: the same letters as on white)
    if (aft && crossed) for (const [m, g] of marks) for (let i = 0; i < m.c.length; i += 3) { const t = Math.min(1, (m.c[i] - crossed[0]) / (207 - crossed[0])); if (m.c[i + 1] <= crossed[1] + 1 && m.c[i + 2] <= crossed[2] + 1 && t > 0.04) [207, 15, 38].forEach((v, k) => { m.c[i + k] = 255 - t * (255 - v); g.c[i + k] = 255; }); }
    // the strip under the panel, clean: the cover's outline and its two ticks, the bar, and on one picture a whole second door
    const F = strip.to(P[0], 0)[0], way = Math.sign(strip.to(1, 0)[0] - strip.to(0, 0)[0]), over = strip.box([P[0] - 0.3, P[1] - 0.12, P[2] + 0.07, P[3] + 0.04]);   // (way: where aft lies)
    const cover = [...sorted(F - way * 8.3, F + way * 8.2)], edge = [cover[0], strip.to(0, P[3] - 0.185)[1], cover[1], strip.to(0, P[1] + 0.215)[1]], ticks = [P[3] - 0.37, P[3] - 0.885].map(y => strip.to(0, y)[1]);
    if (ghosts) { const end = strip.box([P[0], P[1] - 0.13, P[2] + 0.22, P[1] + 0.17]), on = [over, end].map(inside); s.heal(s.mask([0, 1, 2, 3].map(i => (i < 2 ? Math.min : Math.max)(over[i], end[i])), (u, v) => on.some(f => f(u, v)), 0), 900); }
    else {
      s.unline(edge.map((v, i) => v + (i < 2 ? -5 : 5)), (u, v) => Math.abs(rounded(u, v, edge, 3)) < 4.6 || (ticks.some(t => Math.abs(v - t) < 3) && (u - F) * way < 9));
      for (const b of stray.filter(q => q[0] === name)) s.unline(b[1], () => true);
      const bar = [...sorted(F - way * 7, F + way * 58)], at = [bar[0], strip.to(0, P[1] + 0.15)[1], bar[1], strip.to(0, P[1] - 0.09)[1]], m = s.mask(at, inside(at), 0), dark = c => Math.max(...c) - Math.min(...c) < 12 && Math.max(...c) < 100;
      const g = s.grab([at[0] - 2, at[1] - 2, at[2] + 2, at[3] + 2]); let n = 0;
      for (let y = 0; y < m.H; y++) for (let x = 0; x < m.W; x++) { const q = 3 * ((m.y0 + y - g.y0) * g.W + m.x0 + x - g.x0), on = q >= 0 && q < g.c.length && dark([g.c[q], g.c[q + 1], g.c[q + 2]]); m.m[y * m.W + x] = on ? 1 : 0; n += on; }
      if (n > 200 * s.k * s.k) s.across(s.wider(m, 2.5), [1, -way * slope]); else said.push(`${name}: no bar`);
    }
    if (bare) continue;   // (the body without its doors: alaska700)
    // what the airline has ahead of the front right door keeps its distance from it (0.3 to 0.35 m on N37274, N34222 and N37474, 0.4 on N883DN)
    if (R) { s.fix(123); const du = strip.to(d.front - look.wide / 2, 0)[0] - F; for (const a of ahead) s.shift(a.box, [du, 0], a.is); s.fix(143); }
    // the lap joint beside the door: up to its outline on both sides, none across it
    said.push(`${name}: joints ${[aft ? 0.5 : 0.53, 1.45].map(y => s.jointBy(strip, d, y)).join(' and ')}`);
    // the panel's own place, or the front right door's new one, from the strip; then the door on both
    // (the door is taller than its panel: on the panel's place only what the panel shows of it, or its top lands on what lies beside that place in the picture,
    // the other door's foot, and on the 737-900 the underside of the nose, which ends four texels away)
    const own = [3, 4].map(k => Math.min(...l.map(q => q[k]))).concat([3, 4].map(k => Math.max(...l.map(q => q[k])))), near = Math.max(0, ...body.filter(q => q[3] < own[2] + 60 && q[4] < own[1]).map(q => q[4]));
    const to = R ? newDoor(h) : tile, box = R ? NEW_DOOR : [own[0] - 6, own[1] - Math.min(6, (own[1] - near) / 2), own[2] + 6, own[3] + 6], clip = R ? undefined : box;
    s.fix(R ? 123 : 143);
    const [x0, y0, x1, y1] = s.box(box); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) s.set(y * s.w + x, ...s.look(...strip.to(...to.from((x + 0.5) / s.k, (y + 0.5) / s.k))));
    if (aft && panel) panel(s, tile, box);   // (at the panel's own scale)
    const doors = extra => { drawDoor(s, to, { ...d, ...extra }, look, clip); if (!R) drawDoor(s, strip, { ...d, foot: aft ? d.foot : P[1] + 0.026, ...extra, window: null, handle: null }, look); };
    doors(); (s.over ??= {})[name] = () => doors({ window: null, handle: null, hinges: [] });   // (again over a title that runs across it)
    // the marks again, by the window and by the handle
    if (R) { const from = tile.to(...pane), up = to.to(d.front + DOOR.window[0], DOOR.window[1]), old = tile.to(pane[0] + 0.006, 1.124), down = to.to(d.front + DOOR.handle[0], DOOR.handle[1]); s.carry(...marks[0], up[0] - from[0], up[1] - from[1], 6, only); s.carry(...marks[1], down[0] - old[0] + 7, down[1] - old[1], 6, only); s.carry(...marks[2], down[0] - old[0], down[1] - old[1], 6, only); }
    else {
      if (aft && look.notes) { noted(s, tile, d, 0.77, !port); continue; }
      const by = (dx, dy) => tile.to(dx, dy).map((q, i) => q - tile.to(0, 0)[i]), up = aft ? [by(0, AFT_DOOR.window[1] - pane[1]), by(0.063, AFT_DOOR.handle[1] - 0.806)] : [[0, 0], [0, 0]];   // (on the aft ones with the window and with the handle, the library's 0.806 m up)
      marks.forEach((m, i) => s.carry(...m, ...up[Math.min(i, 1)], aft && notes > -0.8 ? 60 : 6, plain && aft ? undefined : only));
    }
  }
  return said;
}

/* ------------------------------------------------ Alaska ------------------------------------------------ */

/** F-145. What the pictures of Alaska's 737-800 keep of another aircraft's: red edges and light blue corners, taken over by the paint beside them; a second cargo door, a cleaned patch paler than the rest */
function alaska738(s, glb) {
  s.fix(145);
  const said = [];
  for (const [box, is, by] of [
    [[20, 1595, 700, 2047], reddish, 1.5], [[1360, 1595, 2030, 2047], reddish, 1.5],                                             // the fin and the winglets
    [[470, 1790, 482, 1840], c => c[2] - c[0] > 40, 2], [[1574, 1790, 1590, 1840], c => c[2] - c[0] > 40, 2],                       // the inner winglets' feet
    [[1900, 90, 1990, 125], reddish, 2], [[1812, 80, 1850, 104], reddish, 2], [[85, 315, 135, 345], reddish, 2], [[180, 322, 230, 336], reddish, 2]   // by the cockpit
  ]) { const m = s.among(box, is, by), n = m.m.reduce((a, b) => a + b, 0); said.push(n); s.borrow(m, s.cover(glb, glb.image, [box[0] - 12, box[1] - 12, box[2] + 12, Math.min(2048, box[3] + 12)])); }
  // (the ground there is the same along the body: from either end; then the ports again)
  for (const [b, ...round] of [[[1444, 146, 1506, 211]], [[1537, 157, 1608, 208], [1554, 195.4, 6, 4.4]], [[1068, 74, 1164, 133]], [[886, 302, 988, 359], [936.8, 341, 3.6], [974.2, 341.2, 3.4], [979, 345.9, 4, 2.8]]]) { const kept = s.grab(b); s.across(s.mask(b, inside(b), 0), [1, 0]); s.relay(kept, round.map(r => ({ round: r }))); }
  // (black smears with light bars above the tailplane's root, on both sides: another hull's opening)
  for (const b of [[1859, 266, 1899, 303], [174, 40, 214, 78]]) s.across(s.mask(b, inside(b), 0), [1, 0]);
  // (a second handle, arrow and sill beside the aft cargo door, and a white stripe with a violet end along the left wing's root)
  { const b = [586, 176, 616, 192.5]; s.across(s.mask(b, inside(b), 0), [1, 0]); } s.fill(s.among([564, 193.5, 634, 206], c => c[0] > 26 && c[0] < 110 && c[2] < 100, 1.5), s.look(600, 196));
  { const b = [1702, 679.5, 2004, 685]; s.across(s.mask(b, inside(b), 0), [0, 1]); }
  return `red edges ${said.join(' ')}`;
}

/** a door's panel as a place for a title to run across, the door's outline over it (N644AS, N615AS): the left front door's own, the right one's new place */
function across(s, glb, name, h) {
  const l = corners(glb, name).filter(q => q[4] < 1100), after = () => s.over[name]();
  return name === 'doorRF' ? { map: newDoor(h), box: NEW_DOOR, after } : { map: laid(l, name), box: [Math.min(...l.map(q => q[3])) - 6, Math.min(...l.map(q => q[4])) - 6, Math.max(...l.map(q => q[3])) + 6, Math.max(...l.map(q => q[4])) + 6], after };
}

/** the forward cargo door's panel, a place of its own in the picture: where, how to paint it from the strip under it with its marks, how to draw its outline */
function cargoDoor(s, glb, strip) {
  const l = corners(glb, 'cargodoorF'), P = [0, 1].map(k => Math.min(...l.map(q => q[k]))).concat([0, 1].map(k => Math.max(...l.map(q => q[k])))), map = laid(l, 'the forward cargo door', 3), box = map.box([P[0] - 0.05, P[1] - 0.05, P[2] + 0.05, P[3] + 0.05]);
  // (over the title: the outline as it was, or where the panel is painted anew, one like the other airlines')
  const was = s.grab(box), grey = c => Math.max(...c) - Math.min(...c) < 8 && c[0] > 130 && c[0] < 190;
  let after = () => s.relay(was, [{ box, is: grey }]);
  const again = marks => {
    after = () => s.lay(box, (u, v) => { const [x, y] = map.from(u, v); return Math.abs(rounded(x, y, [P[0] + 0.012, P[1] + 0.012, P[2] - 0.012, P[3] - 0.012], 0.07)) < 0.011 ? [168, 168, 168] : null; });
    const kept = marks.map(([b, only]) => { const mark = s.grab(b); s.heal(s.mask(b, inside([b[0] + 1, b[1] + 1, b[2] - 1, b[3] - 1]), 0), 300); return [mark, s.grab(b), 0, 0, 8, only]; });
    const [x0, y0, x1, y1] = s.box(box); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) s.set(y * s.w + x, ...s.look(...strip.to(...map.from((x + 0.5) / s.k, (y + 0.5) / s.k))));
    for (const k of kept) s.carry(...k);
  };
  return { map, box, after: () => after(), again };
}

/**
 * F-145. Under the body the bands and stripes met the sides' up to 0.6 m out of step (Southwest's 737-800, Alaska's 737-900ER) or ran straight across it (Alaska's
 * other two). They run now from where the sides' edges reach the belly's two joints to a point, or in a bow, over the middle line (N250WN, N448WN; N813AK, N917AK):
 * the library's place for it, on the 737-900ER as far ahead of the joints as there. Each edge: on the middle line, at the left joint, at the right one, the paint
 * from there on; `bow` the curve's power on either side, 1 a straight line
 */
const BLUE = [48, 76, 178], RED = [213, 21, 46], RIBBON = [204, 204, 204], ASA = { grey: [132, 131, 132], blue: [32, 90, 148], navy: [12, 30, 61] };
const BELLY = {
  'b738/southwest': [
    { mid: 624.9, u: [1174, 1306], ground: BLUE, bow: [1, 1], edges: [[1179, [1208.5, 665.3], [1206.5, 584.5], RIBBON], [1191, [1230.5, 665.3], [1227, 584.5], [255, 191, 39]], [1243, [1267.5, 665.3], [1262, 584.5], RIBBON], [1255.5, [1296, 665.3], [1291.5, 584.5], RED]] },
    { mid: 624.9, u: [1553.5, 1696], ground: RED, bow: [1, 1], edges: [[1553.5, [1625, 658.8], [1617, 590.4], RIBBON], [1573, [1690, 655.2], [1684, 594], BLUE]], keep: [1674.9, 597, 1689.1, 609.1], line: [1549.5, 612] }],   // (the vent; the skin's line the old point stood on)
  'b738/alaska': [{ mid: 624.9, u: [1236, 1370], ground: ASA.grey, bow: [2.6, 4], edges: [[1239.7, [1280, 665.3], [1261, 584.5], ASA.blue], [1282.7, [1366, 665.3], [1320, 584.5], ASA.navy]] }],
  'b737/alaska': [{ mid: 625.7, u: [1106, 1240], ground: ASA.grey, bow: [2.6, 4], edges: [[1109.8, [1150.5, 585.4], [1133.5, 665.9], ASA.blue], [1152.8, [1236, 585.4], [1193, 665.9], ASA.navy]] }],
  'b739/alaska': [{ mid: 1295.15, u: [1562, 1692], ground: [160, 170, 180], bow: [2.4, 2.4], edges: [[1566, [1590.3, 1254.6], [1592.3, 1335.7], [15, 123, 182]], [1627, [1654, 1254.6], [1655.8, 1335.7], [0, 65, 106]]] }]
};
function belly(s, bands) {
  s.fix(145);
  for (const { mid, u: [u0, u1], ground, bow, edges, keep, line } of bands) {
    if (line) s.lay([line[0], mid - 9, u0, mid + 9], u => s.look(u, line[1]));
    const V = edges.flatMap(e => [e[1][1], e[2][1]]), at = ([tip, L, R], v) => { const n = (v - mid) * (L[1] - mid) > 0 ? 0 : 1, [u, joint] = [L, R][n]; return tip + (u - tip) * Math.abs((v - mid) / (joint - mid)) ** bow[n]; };
    s.lay([u0, Math.min(...V) - 3, u1, Math.max(...V) + 3], (u, v) => { if (keep && inside(keep)(u, v)) return null; let ink = ground; for (const e of edges) if (u > at(e, v)) ink = e[3]; return ink; });
  }
}
/**
 * F-145. The tail's underside of Alaska's 737-800, grey in two ragged patches on the right and in a line on the left where the paint above it is navy, as
 * the whole of it is on the aircraft: from the skin's lower edge up to the first navy, column by column. The cone behind it, white for its last half metre,
 * is navy to its end but for a corner of bare metal under the exhaust (N536AS, N590AS, N589AS, N514AS; N407AS; N615AS), and so is the crown up to the cone
 */
function darkTail(s, glb) {
  s.fix(145);
  for (const box of [[128.5, 80, 490, 212], [1690, 290, 1946, 412]]) {
    const { x0, y0, W, H, m } = s.cover(glb, glb.image, box, /^fuselage$/), over = Math.round(2.5 * s.k), most = Math.round(26 * s.k);
    for (let x = 0; x < W; x++) {
      let foot = H - 1; while (foot >= 0 && !m[foot * W + x]) foot--;
      let y = foot; while (y > foot - most && y >= 0 && !(navy(s.at((y0 + y) * s.w + x0 + x)) && navy(s.at((y0 + y - 1) * s.w + x0 + x)))) y--;
      if (foot < 0 || y === foot || y <= foot - most || y < over) continue;
      const c = s.at((y0 + y - over) * s.w + x0 + x); for (let Y = y - over + 1; Y <= Math.min(H - 1, foot + over); Y++) s.set((y0 + Y) * s.w + x0 + x, ...c);
    }
  }
  for (const [map, box] of [[place([50.319, 1067.91, -50.319, 369.04]), [1926, 252, 1994, 330]], [place([-50.31, 990.3, -50.31, 145.5]), [66, 28, 140, 106]]]) {
    const from = map.to(16.9, 0)[0]; s.lay(box, (u, v) => { const [x, y] = map.from(u, v); return x > 17.5 + (y - 0.9) * 0.733 && y < 1.65 ? [146, 141, 136] : s.look(from, Math.max(v, map.to(0, 2.14)[1])); });
  }
}
/**
 * F-145. The navy ended up to three texels short of the skin's joints along the crown and half a metre short of its end: white dashes and a white box on the
 * 737-800, a white strip over the 737-900's cone. `boxes`: the sides' upper edges; `end`: the crown's strip from there on, [u, its right edge, its left one] twice
 */
function crownJoint(s, glb, depth, end, ...boxes) {
  s.fix(145); for (const b of boxes) s.rims(s.cover(glb, glb.image, b, /^fuselage$/), { depth, reach: 5, least: 30, ground: c => Math.min(...c) > 180 && Math.max(...c) - Math.min(...c) < 24 });
  const [[u0, r0, l0], [u1, r1, l1]] = end, ink = s.look((u0 + u1) / 2, (r0 + r1 + l0 + l1) / 4);
  s.lay([u0, Math.min(r0, r1) - 5, u1 + 5, Math.max(l0, l1) + 5], (u, v) => { const t = (u - u0) / (u1 - u0); return v > r0 + (r1 - r0) * t - 4 && v < l0 + (l1 - l0) * t + 4 ? ink : null; });
}

/** what the red corners and the ports of Alaska's 737-800 are, right and left: they stand on top of the title, or did under the old one; `off`, a second plate over static ports beside each side's own, which no aircraft has (F-130; N514AS, N581AS) */
const ON_738 = {
  R: { ports: [[1402, 121.3, 3.4, 3.4], [1428.3, 123.8, 3.4, 3.4], [1605, 127.6, 4.4, 6.4]], off: [[1642, 128.6, 4, 6]], brackets: [[1565, 111, 1575, 121], [1636, 111, 1646, 121], [1565, 134, 1575, 144], [1636, 134, 1646, 144], [1649, 157, 1660, 196]] },
  L: { off: [[414.8, 355.8, 4, 6]], ports: [[453, 350, 4.4, 6.4], [656, 344.2, 3.4, 3.4], [630.4, 351.3, 5, 5]], brackets: [[412, 334, 422, 345], [484, 334, 494, 345], [412, 357, 422, 368], [484, 357, 494, 368], [396, 384, 408, 424]] }
};
const PALE = [[232, 232, 232], [155, 190, 105], [97, 193, 231], [40, 105, 170], [16, 38, 78]];   // (the bands of the 737-800's picture, front to rear)
/** @param {boolean} [bare] the 737-800's body without its title and its doors, for the 737-700's */
function olderAlaska(s, glb, af, bare) {
  const body = corners(glb, 'fuselage'), near = (port, x) => body.filter(q => (port ? q[2] > 0.3 && q[4] > 226 && q[4] < 452 : q[2] < -0.3 && q[4] < 224) && Math.abs(q[0] - x) < 6);
  const L = laid(near(true, -10), 'the left side'), R = laid(near(false, -10), 'the right side'), said = [];
  const doors = () => said.push(...olderDoors(s, glb, af, 'alaska', { ...OLDER[`${af}/alaska`], bare })), cargo = cargoDoor(s, glb, R), tiles = [across(s, glb, 'doorRF', DOOR_HULLS[af]), cargo];
  const loading = () => { s.fix(145); cargo.again([[[23, 1057, 48, 1071]], [[48, 1085, 100, 1112]]]); };   // (the cargo door)
  if (af === 'b738') {
    said.push(alaska738(s, glb));
    retitle(s, bare ? null : 'alaska', [
      { map: R, was: [1335, 63, 1744, 185], lines: [{ along: 'u', at: 120.4, ref: 1310 }, { along: 'u', at: 70.6, ref: 1310, to: 1654 }, { along: 'v', at: 1654.6, ref: 46 }], at: [-6.51, -14.28, 1.62, -0.64], ...ON_738.R, bars: [[1646.5, 156, 1662, 186]], tiles },
      { map: L, was: [336, 288, 752, 409.6], lines: [{ along: 'u', at: 343.9, ref: 790 }, { along: 'u', at: 293.8, ref: 790, from: 404 }, { along: 'v', at: 403.8, ref: 272 }], at: [-14.05, -6.29, 1.62, -0.64], ...ON_738.L, bars: [[394, 382, 410, 410.6]], again: bare ? [] : [{ box: [398, 383, 401, 402], is: c => Math.max(...c) < 150 }] }
    ], { after: () => { doors(); if (!bare) loading(); } });
    said.push('crown: ' + meet(s, glb, { strip: [462, 562], body, palette: PALE, from: 7.5, to: 17, inset: { L: 4, R: 4 } }));
    belly(s, BELLY['b738/alaska']); darkTail(s, glb); crownJoint(s, glb, 1.5, [[1703.7, 490.1, 542.8], [1930, 510.1, 523]], [1610, 250, 1940, 285], [120, 26, 450, 62]);
  } else if (af === 'b737') {
    const on = alaska700(s, glb);
    retitle(s, 'alaska', [{ map: R, was: [1330, 60, 1740, 190], lines: [], at: [-6.2, -13.12, 1.6, -0.48], ...on.R, tiles }, { map: L, was: [330, 285, 730, 412], lines: [], at: [-12.9, -5.98, 1.6, -0.48], ...on.L, tiles: [across(s, glb, 'doorLF')] }], { is: () => false, ink: on.ink, after: () => { doors(); loading(); } });
    belly(s, BELLY['b737/alaska']);
  } else {
    retitle(s, 'alaska', [
      { map: R, was: [1388, 58, 1741, 171], lines: [{ along: 'u', at: 118.1, ref: 1350 }, { along: 'u', at: 68.1, ref: 1350, to: 1709 }, { along: 'v', at: 1709.2, ref: 42 }], at: [-6.66, -14.61, 1.62, -0.64], ports: [[1645, 124.6, 4.6, 6.6], [1387, 123.7, 5.4, 5.4]], brackets: [[1604, 108, 1614, 118], [1676, 108, 1686, 118], [1604, 131, 1614, 141], [1676, 131, 1686, 141], [1706, 156, 1716, 184]], bars: [[1703.5, 155, 1719.5, 171]], tiles },
      { map: L, was: [305, 284, 658, 397], lines: [{ along: 'u', at: 344.2, ref: 690 }, { along: 'u', at: 294.2, ref: 690, from: 339 }, { along: 'v', at: 339, ref: 268 }], at: [-15.0, -7.05, 1.62, -0.64], ports: [[403.2, 350.6, 4.6, 6.6], [661.2, 349.8, 5.4, 5.4]], brackets: [[362, 334, 372, 344], [434, 334, 444, 344], [362, 357, 372, 367], [434, 357, 444, 367], [332, 380, 342, 412]], bars: [[328.5, 379, 344.5, 397]] }
    ], { after: doors });
    const pal = [[255, 255, 255], [175, 216, 139], [70, 168, 198], [12, 124, 184], [0, 65, 106]];
    said.push('crown: ' + meet(s, glb, { strip: [462, 562], body, palette: pal, from: 9, to: 18.4, inset: { L: 4, R: 4 } }));
    belly(s, BELLY['b739/alaska']); crownJoint(s, glb, 4, [[1765, 486.1, 539], [1991.9, 506.2, 519.1]], [1640, 250, 2048, 285], [0, 26, 408, 62]);
  }
  return said;
}

/**
 * Alaska's 737-700, which the library lacks (its 737-800's paint was drawn on Southwest's 737-700 instead, through the distant model's picture: F-124, F-129 and ragged edges all
 * over). The two hulls' pictures have the same places for everything but the body's strips, so this one is the 737-800's with its strips laid anew in three pieces, each as far from
 * the nose, the wing or the fin as there; of the longer body the plain white between is left out. The bands' lower ends run on over the wing's fairing, as on N644AS and N613AS.
 * The title goes on it a tenth smaller than the 737-800's (N644AS, N615AS). @returns the ports and the red corners where they lie now, the title's ink
 */
function alaska700(s, glb) {
  const long = glb.sister('b738/alaska'), image = long.json.images.findIndex(x => x.name === OLDER['b738/alaska'].image), png = decodePNG(imageBytes(long.json, long.bin, image)), from = new Sheet(png), there = { ...long, image };
  if (png.w !== s.w || png.h !== s.h) throw new Error('737-700: the two pictures differ in size');
  const letters = [[1335, 63, 1744, 185], [336, 288, 752, 409.6]].flatMap(b => { const l = []; for (let v = b[1]; v < b[3]; v += 2) for (let u = b[0]; u < b[2]; u += 2) { const c = from.look(u, v); if (navy(c)) l.push(c); } return l; }).sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]), ink = letters[Math.floor(letters.length * 0.3)];
  olderAlaska(from, there, 'b738', true);
  s.fix(124); glb.json.images[glb.image] = { ...glb.json.images[glb.image], name: 'ASA-700' };
  for (let i = 0; i < s.w * s.h; i++) s.set(i, ...from.at(i));
  // metres on the shorter body to metres on the longer one: from the nose, the wing, the fin
  const K = 1.0297, ahead = x => -19.81 + (x + 16.81) * K, mid = x => x * K, aft = x => 7.45 + (x - 5.01) * K;
  const kinds = { R: [1, q => q[2] < -0.3 && q[4] < 224], L: [1, q => q[2] > 0.3 && q[4] > 226 && q[4] < 452], crown: [2, q => q[4] > 462 && q[4] < 562], belly: [2, q => q[4] > 566 && q[4] < 680] }, maps = {};
  for (const [k, [axis, is]] of Object.entries(kinds)) maps[k] = [glb, there].map(g => { const l = corners(g, 'fuselage').filter(is); return { ...place([...straight(l, 0, 3), ...straight(l, axis, 4)]), rows: [Math.min(...l.map(q => q[4])), Math.max(...l.map(q => q[4]))] }; });
  const old = s.wider(from.cover(there, image, [0, 0, 2048, 680], /^fuselage$/), 6), now = s.wider(s.cover(glb, glb.image, [0, 0, 2048, 680], /^fuselage$/), 6);
  // (and under the doors, the exits and the cargo doors, whose panels take their paint from there)
  for (const name of ['doorLF', 'doorRF', 'doorLR', 'doorRR', 'cargodoorF', 'cargodoorR', 'EexitLH', 'EexitRH']) {
    const l = corners(glb, name), [X, Y] = [0, 1].map(k => [Math.min(...l.map(q => q[k])), Math.max(...l.map(q => q[k]))]), [x0, y0, x1, y1] = s.box(maps[l[0][2] > 0 ? 'L' : 'R'][0].box([X[0] - 0.05, Y[0] - 0.05, X[1] + 0.05, Y[1] + 0.05]));
    for (let y = y0; y < y1; y++) now.m.fill(1, (y - now.y0) * now.W + x0 - now.x0, (y - now.y0) * now.W + x1 - now.x0);
  }
  // (nor the slits left in the middle of the windows' openings)
  for (let y = 0; y < now.H; y++) for (let x = 1, e; x < now.W; x++) if (!now.m[y * now.W + x] && now.m[y * now.W + x - 1]) { for (e = x; e < now.W && !now.m[y * now.W + e]; e++); if (e < now.W && e - x < 5) now.m.fill(1, y * now.W + x, y * now.W + e); x = e; }
  s.fill(old, [255, 255, 255]);
  for (const [k, [short, was]] of Object.entries(maps)) {
    const side = kinds[k][0] === 1, [v0, v1] = short.rows, plain = c => Math.max(...c) - Math.min(...c) < 16, look = (x, q) => from.look(...was.to(x, q)), edges = new Map();
    // where the bands begin on the longer body, height by height: the first colour behind the wing, and the grey line ahead of it
    const edge = q => { const n = Math.round(q * 40); if (!edges.has(n)) { let x = 2.7; while (x < 14 && plain(look(x, n / 40))) x += 0.02; const far = look(x - 0.7, n / 40), like = c => Math.abs(c[0] - far[0]) < 9; let e = x; while (e > x - 0.6 && !like(look(e - 0.05, n / 40))) e -= 0.02; edges.set(n, e - 0.04); } return edges.get(n); };
    const at = (x, q) => {
      if (x < -6.4) return look(ahead(x), q);
      if (x < -6.1) { const f = (x + 6.4) / 0.3, a = look(ahead(x), q), b = look(mid(x), q); return a.map((c, i) => c * (1 - f) + b[i] * f); }
      return x > (side && q < 0.2 ? 2.95 : 2.2) || (x > 0.3 && aft(x) > edge(q)) ? look(aft(x), q) : look(mid(x), q);
    };
    for (let y = 0; y < now.H; y++) for (let x = 0; x < now.W; x++) { if (!now.m[y * now.W + x]) continue; const u = (now.x0 + x + 0.5) / s.k, v = (now.y0 + y + 0.5) / s.k; if (v < v0 - 7 || v > v1 + 7) continue; s.set((now.y0 + y) * s.w + now.x0 + x, ...at(...short.from(u, v))); }
  }
  // (the longer body's outline of the aft cargo door, 4 cm ahead of this one's own: off)
  for (const [b, way] of [[[811, 153.4, 824.8, 160.6], [0, 1]], [[818.6, 158, 824.8, 203], [1, 0.42]]]) s.across(s.mask(b, inside(b), 0), way); s.fill(s.mask([812.8, 202.4, 826, 207.6], () => true, 0), s.look(817, 200));
  // ("563-800 ETOPS" on the nose gear's doors, where these wear their own number and -700: N644AS, N615AS. A number is one aircraft's: none)
  for (const b of [[1794, 436.5, 1978, 477], [1753, 616.5, 1939.5, 654]]) s.fill(s.mask(b, inside(b), 0), s.look((b[0] + b[2]) / 2, b[1] - 8));
  const via = ([short, was], [u, v]) => { const [x, y] = was.from(u, v); return short.to(-16.81 + (x + 19.81) / K, y); }, out = { ink };
  for (const k of ['R', 'L']) out[k] = { ports: ON_738[k].ports.map(([u, v, a, b]) => [...via(maps[k], [u, v]), a, b]), brackets: ON_738[k].brackets.map(b => { const [p, q] = [via(maps[k], b), via(maps[k], b.slice(2))]; return [Math.min(p[0], q[0]) - 1, Math.min(p[1], q[1]) - 1, Math.max(p[0], q[0]) + 1, Math.max(p[1], q[1]) + 1]; }) };
  return out;
}

/* ------------------------------------------------ United, American, Southwest: the titles ------------------------------------------------ */

/** the line at the crown's edge on the 737-800's pictures, by u: level along the body, rising a little toward the nose */
const CROWN = { L: [[395, 260.9], [415, 260.5], [440, 259.5], [455, 258.6], [480, 258.4], [495, 257.5], [1010, 257.5]], R: [[1060, 34.5], [1560, 34.5], [1580, 35.3], [1605, 35.9], [1630, 36.5], [1650, 37.3], [1690, 39.5]] };
const WHITE = [255, 255, 255], notBlue = c => c[2] - c[0] < 14, neutral = c => Math.max(...c) - Math.min(...c) < 14, onStrip = (glb, port, x0, x1) => laid(corners(glb, 'fuselage').filter(q => (port ? q[2] > 0.3 && q[4] > 226 && q[4] < 452 : q[2] < -0.3 && q[4] < 224) && q[0] > x0 - 0.6 && q[0] < x1 + 0.6), `the ${port ? 'left' : 'right'} side`);
/**
 * F-144. United's title, 11.5 m by 1.5 on the 737-700 and 9.8 by 1.65 on the second 737-800, cut off at the crown there, where the aircraft have 10.0
 * by 1.15 and 9.7 by 1.15 (N15712, N27724, N24729; N37273, N77542, N37274, N34222). The over-wing exits it runs across have pictures of their own,
 * with pieces of the old one on them: white, the title, then their outline and their words again.
 */
const UNITED = {
  b737: {
    x: [-9.71, 0.29], y: [1.81, 0.66], exits: [['EexitLH', true], ['EexitRH', false]], words: [29, 1180, 73, 1194],
    L: { was: [523.5, 269, 1119, 344.6], lines: [{ along: 'u', at: 294, ref: 1150 }, { along: 'u', at: 344, ref: 1150, to: 809 }, { along: 'u', at: 344, ref: 1150, from: 1027 }, { along: 'v', at: 1027, ref: 258 }], ports: [[617, 344.5, 5.2, 5.2]], again: [{ box: [932, 335, 944, 346], is: c => neutral(c) && c[0] < 130 }], brackets: [[568, 335, 578, 343.4]] },
    R: { was: [933, 45, 1529, 120.6], lines: [{ along: 'u', at: 70, ref: 905 }, { along: 'u', at: 120, ref: 905, to: 1031 }, { along: 'u', at: 120, ref: 905, from: 1248 }, { along: 'v', at: 1031.1, ref: 38 }, { along: 'v', at: 1248.4, ref: 38 }], again: [{ box: [1111, 110, 1125, 124], is: c => neutral(c) && c[0] < 130 }, { box: [1432, 115, 1445, 127], is: c => neutral(c) && c[0] < 130 }], brackets: [[1478, 111, 1487, 120]] }
  },
  'b738-current': {
    x: [-12.53, -2.82], y: [1.81, 0.66], exits: [['EexitRF', true, [42, 1182, 58.4, 1187.8]], ['EexitLF', false, [281, 1036.4, 297.8, 1041.8]]],   // (their placard is a white field)
    L: { was: [438, 257, 930, 342.4], pad: [12, 3], lines: [{ along: 'u', at: CROWN.L, ref: 950 }, { along: 'u', at: 293.5, ref: 950 }, { along: 'v', at: 872.5, ref: 253 }], ports: [[937, 341, 4.6, 4.6]], again: [{ box: [446, 337, 462, 343], is: notBlue }], corners: [[490.5, 337.5, -1]] },
    R: { was: [1129, 32, 1621, 119.6], pad: [12, 3], is: (c, u, v) => (Math.max(...c) - Math.min(...c) > 9 || Math.min(...c) < 186) && v > 29 && (v < 115 || (u > 1562 && u < 1575)), lines: [{ along: 'u', at: CROWN.R, ref: 1110 }, { along: 'u', at: 70.5, ref: 1110 }, { along: 'v', at: 1185.5, ref: 126 }], corners: [[1566.5, 114.5, 1]] }
  }
};
function unitedTitle(s, glb, af) {
  const { x, y, L, R, exits, words } = UNITED[af], tiles = { L: [], R: [] }, text = words && s.grab(words);
  s.fix(144);
  for (const [name, port, field] of exits) {
    const l = corners(glb, name), b = [0, 1].map(k => Math.min(...l.map(q => q[3 + k])) - 6).concat([0, 1].map(k => Math.max(...l.map(q => q[3 + k])) + 6)), was = s.grab(b);
    s.fill(s.mask(b, inside(b)), WHITE);
    // (the 737-700's right one has its words half under the old title: the left one's, 238.5 across and 146 up)
    tiles[port ? 'L' : 'R'].push({ map: laid(l, name), box: b, after: () => { s.relay(was, [{ box: b, is: c => neutral(c) && c[0] > 120 && c[0] < 214 }, ...(field ? [{ box: field }] : [])]); if (text) s.carry(text, flat(text, WHITE), port ? 0 : 238.5, port ? 0 : -146, 8, red); } });
  }
  retitle(s, 'united', [{ ...L, map: onStrip(glb, true, ...x), at: [...x, ...y], tiles: tiles.L }, { ...R, map: onStrip(glb, false, ...x), at: [x[1], x[0], ...y], tiles: tiles.R }], { ground: WHITE, ink: [0, 51, 160] });
}
/**
 * F-144. American's title, 10.1 m by 1.75 on the 737-800 where the aircraft have 8.36 by 1.44, its letters blue with a halo where theirs are a slate
 * grey (N904AN, N964NN, N895NN, N321TG; N823NN, N327VP). The body's grey is flat there, so the place is painted over whole. Of the two small ports it
 * half hid, a whole one stands on the right side.
 */
const SLATE = [70, 88, 106], BODY = [230, 230, 230];
/** F-144: on the 737-700's and the 737-900ER's aft cargo door the line stood a hand's breadth above the body's: the door's paint brought down to it, its notice, arrow and handle with it */
function cargoLine(s, glb) {
  const l = corners(glb, 'cargodoorR'), [a, b] = [Math.min(...l.map(q => q[0])), Math.max(...l.map(q => q[0]))], y1 = Math.max(...l.map(q => q[1])), y0 = Math.min(...l.map(q => q[1])), map = laid(l, 'the aft cargo door', 3), strip = onStrip(glb, false, a, b);
  const top = (at, x) => { for (let y = y1 - 0.12; y > y0; y -= 0.001) if (navy(s.look(...at.to(x, y)))) return y; throw new Error('737 paint: no line on the aft cargo door'); }, line = (at, p, q) => { const [m, n] = [top(at, p), top(at, q)]; return x => m + (n - m) * (x - p) / (q - p); };
  const door = line(map, a + 0.16, b - 0.16), body = line(strip, a - 0.05, b + 0.05), off = x => body(x) - door(x), box = map.box([a, y0 + 0.12, b, y1 - 0.12]), was = s.standing(box), [u0, v0, u1, v1] = s.box(box);
  if (![a, b].every(x => Math.abs(off(x)) < 0.09)) throw new Error(`737 paint: the line on the aft cargo door ${off(a).toFixed(3)} and ${off(b).toFixed(3)} m off`);
  s.fix(144);
  for (let y = v0; y < v1; y++) for (let x = u0; x < u1; x++) { const [u, v] = [(x + 0.5) / s.k, (y + 0.5) / s.k], at = map.from(u, v), w = Math.min(box[3] - 0.5, Math.max(box[1] + 0.5, map.to(at[0], at[1] - off(at[0]))[1])); const q = w * s.k - 0.5, n = Math.floor(q), f = q - n, [c, e] = [n + 0.5, n + 1.5].map(r => was(u, r / s.k)); s.set(y * s.w + x, ...c.map((p, i) => p * (1 - f) + e[i] * f)); }
  s.said.push(`the line on the aft cargo door ${(off(a) * 1000).toFixed(0)} and ${(off(b) * 1000).toFixed(0)} mm up`);
}
function americanTitle(s, glb) {
  s.fix(144);
  const port = s.grab([1115, 113, 1126, 123]), all = () => true, ports = c => neutral(c) && c[0] < 222;
  retitle(s, 'american', [
    { map: onStrip(glb, true, -11.84, -3.48), was: [465, 258, 976, 349.5], at: [-11.84, -3.48, 1.82, 0.38], lines: [{ along: 'u', at: CROWN.L, ref: 1000 }, { along: 'u', at: 293.5, ref: 1000 }, { along: 'u', at: 343.5, ref: 440, to: 872.5 }, { along: 'v', at: 872.5, ref: 252 }], again: [{ box: [650, 339, 662, 349.5], is: ports }] },
    { map: onStrip(glb, false, -11.98, -3.62), was: [1083, 33, 1594, 126], at: [-3.62, -11.98, 1.82, 0.38], lines: [{ along: 'u', at: CROWN.R, ref: 1060 }, { along: 'u', at: 70.5, ref: 1060 }, { along: 'u', at: 120.5, ref: 1620, from: 1185.5 }, { along: 'v', at: 1185.5, ref: 28 }], again: [{ box: [1115, 113, 1126, 123], is: ports }] }
  ], { is: all, pad: [2, 1], ground: BODY, ink: SLATE });
  for (const [du, dv] of [[-184, 223], [281, 3]]) s.carry(port, flat(port, BODY), du, dv, 6);
  // the over-wing exits have places of their own, where the longer old one left its last letter on the left side and two legs of its first on the right: the body's grey, their
  // outline (as on Delta's picture, which has the same) and the notice over the window, whole on the left ones only
  const notice = s.grab([43, 1182.5, 61, 1184.2]);
  for (const name of ['EexitRF', 'EexitLR', 'EexitLF', 'EexitRR']) {
    const l = corners(glb, name), [a, b, c, d] = [3, 4].map(k => Math.min(...l.map(q => q[k]))).concat([3, 4].map(k => Math.max(...l.map(q => q[k])))), port = b > 1100, box = [a - 9, b - 9, c + 9, d + 9], top = b + (port ? 3.35 : 2.2);
    s.fill(s.mask(box, inside(box)), BODY); s.lay(box, (u, v) => (Math.abs(rounded(u, v, [a + 1.8, top, c - 2.95, d - (port ? 2.2 : 1.5)], 11.7)) < 1.9 ? [178, 178, 178] : null));
    s.carry(notice, flat(notice, BODY), (a + c) / 2 - 52.26, top - 1180.13, 6);
  }
}
/** F-147. The flag and the number behind the wing, both sides (`ensign`) */
const ENSIGN = [{ port: true, number: [1469, 355, 1533, 372], gone: [[1492, 372, 1510, 382], [1435, 355, 1462, 372]] }, { port: false, number: [576, 131, 640, 148], gone: [[599, 148, 617, 158], [542, 131, 569, 148]] }];
function americanEnsign(s, glb) { const from = flagged(glb); for (const e of ENSIGN) ensign(s, from, { ...e, map: onStrip(glb, e.port, 5, 10.5), at: { number: [8.46, 0.273], flag: [6.44, 0.263] }, ground: BODY }); }
/** F-144. "Southwest.com" on the 737-800's other cowl has a gap where the heart stands: the first one's, as the 737-700's picture has both */
function secondHeart(s) { s.fix(144); const m = s.grab([662, 817, 677.4, 831]); s.carry(m, flat(m, [48, 76, 178]), 34, 279, 8); }

/* ------------------------------------------------ winglets, colours, rims ------------------------------------------------ */

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
/** F-135. The winglets' front edge, bare metal on every winglet seen near, on both faces and round the bend at the foot */
function bareEdges(s) { s.fix(135); const lay = (box, inkAt) => s.lay(box, inkAt); blades(lay, p => (p.across < SHARE ? BARE : null)); feet(lay, () => null, 12); }
/**
 * F-147. American's mark on the winglets' inner faces: outlines traced on N895NN (4300streetcar, CC BY 4.0, 19 July 2026), its places the same within
 * 3 cm on N823NN; metres on the blade, aft of its front edge at the foot and up (winglets-737.mjs)
 */
const EAGLE = {
  blue: [[1.051, 5.081], [1.126, 5.207], [1.201, 5.332], [1.251, 5.42], [1.286, 5.486], [1.314, 5.514], [1.346, 5.526], [1.392, 5.52], [1.439, 5.513], [1.475, 5.506], [1.45, 5.424], [1.418, 5.312], [1.385, 5.2], [1.359, 5.099], [1.348, 5.058], [1.33, 5.033], [1.296, 5.024], [1.261, 5.027], [1.191, 5.046], [1.121, 5.067]],
  red: [[0.662, 4.382], [0.74, 4.508], [0.828, 4.66], [0.916, 4.812], [0.994, 4.932], [1.042, 4.901], [1.094, 4.859], [1.133, 4.802], [1.162, 4.735], [1.174, 4.666], [1.169, 4.596], [1.15, 4.525], [1.128, 4.453], [1.105, 4.392], [1.075, 4.339], [1.042, 4.311], [1.007, 4.302], [0.957, 4.305], [0.869, 4.33], [0.766, 4.356]],
  grey: [[0.847, 4.986], [0.869, 5.02], [0.915, 5.049], [0.983, 5.064], [1.052, 5.064], [1.123, 5.037], [1.188, 4.992], [1.141, 4.973], [1.071, 4.983], [1.001, 4.99], [0.933, 4.983]]
};
function eagle(s) {
  s.fix(147);
  blades((box, inkAt) => s.lay(box, inkAt), ({ inner, z, y }) => (!inner ? null : within([EAGLE.blue], z, y) ? mix([10, 145, 225], [0, 82, 164], (5.52 - y) / 0.5) : within([EAGLE.red], z, y) ? mix([212, 30, 42], [165, 16, 40], (4.93 - y) / 0.62) : within([EAGLE.grey], z, y) ? [198, 204, 207, 0.9 * Math.max(0, 1 - (z - 0.85) / 0.34)] : null));
}
/** F-147. Delta's lower blades, white where the aircraft's are navy as the upper ones (N3752, N399DA, N883DN, N917DU) */
function navyBlades(s, glb) { s.fix(147); s.fill(s.wider(s.cover(glb, glb.image, [530, 1420, 1632, 1726], /^[lr]hwinglet\.001$/), 4), s.look(1700, 1700)); }
/**
 * F-149. The library's painters stopped a texel short of the faces' edge on some islands of three pictures, so that the picture's white ground shows
 * as a pale line along the belly, between the cowls' halves and round the gear doors: the paint goes on over it, and some way out
 */
const SEAMS = [[24, 177, 175, 252], [1754, 408, 1974, 478], [1754, 583, 1975, 650], [290, 690, 854, 1242], [1552, 676, 2008, 762], [1552, 793, 2008, 888], [1552, 925, 2008, 1012], [1552, 1040, 2008, 1133], [18, 888, 131, 1010], [18, 1031, 131, 1153]];
function seams(s, glb, belly) { s.fix(149); for (const b of [...SEAMS, belly]) s.rims(s.cover(glb, glb.image, b), { depth: 1.5, reach: 4, least: 30, ground: c => Math.min(...c) > 250 }); }

/** What no face reads any more, the old right front door's place and what the library's painters left lying about, in the ground's one colour, so that the encoder spends nothing on it */
function blank(s, glb, spare) {
  const read = s.cover(glb, glb.image, [0, 0, 2048, 2048], spare), { W, H, m } = read, R = Math.round(8 * s.k), tile = s.box(NEW_DOOR), seen = new Map(), key = ([r, g, b]) => ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2);
  // (grown by eight texels each way, along the rows and then the columns)
  for (const [n, l, step, turn] of [[H, W, 1, W], [W, H, W, 1]]) for (let j = 0; j < n; j++) { let on = -Infinity; const was = new Uint8Array(l); for (let i = 0; i < l; i++) was[i] = m[j * turn + i * step]; for (let i = 0; i < l; i++) { if (was[i]) on = i; if (i - on <= R) m[j * turn + i * step] = 1; } on = Infinity; for (let i = l - 1; i >= 0; i--) { if (was[i]) on = i; if (on - i <= R) m[j * turn + i * step] = 1; } }
  for (let y = tile[1]; y < tile[3]; y++) m.fill(1, y * W + tile[0], y * W + tile[2]);
  const free = []; for (let i = 0; i < m.length; i++) if (!m[i]) { free.push(i); const c = s.at(i), k = key(c), e = seen.get(k) || [0, c]; e[0]++; seen.set(k, e); }
  const ground = [...seen.values()].sort((a, b) => b[0] - a[0])[0][1]; s.fix(123); for (const i of free) s.set(i, ...ground);
}

/** the older hulls' pictures: what goes ahead of the doors (`first`), the doors' own differences, what follows (`then`) */
const OLDER = {
  // F-146: the screen's pure blue, red and yellow, where the aircraft and the library's own 737-800 have the airline's (N472WN, N930WN, N7746C)
  'b737/southwest': { image: 'SWA-new', first: s => s.fix(146).recolour([[213, 21, 46], [255, 191, 39], [40, 110, 60], [80, 140, 220], [48, 76, 178], [130, 48, 110]]), slope: 0.34, placard: [-0.085, 0.08, 0.085, 0.2] },
  'b738/southwest': { image: 'SWA-heart-corrected', first: secondHeart, slope: 0.34, stray: [['doorLR', [1658, 282, 1674, 297]], ['doorRR', [381, 59, 397, 72]]], then: s => belly(s, BELLY['b738/southwest']) },
  'b737/united': { image: 'UAL-2019', first: (s, glb) => unitedTitle(s, glb, 'b737'), slope: 0.21, only: red, ahead: [{ box: [1674, 71, 1698, 97.5], is: dim }, { box: [1673, 128, 1756, 141], is: blue }], then: (s, glb) => { cargoLine(s, glb); seams(s, glb, [410, 582, 1580, 670]); } },
  'b738-current/united': { image: 'UAL-2019', first: (s, glb) => unitedTitle(s, glb, 'b738-current'), slope: 0.18, only: red, ahead: [{ box: [1768, 71, 1798, 101], is: dim }, { box: [1768, 134, 1862, 145], is: blue }] },
  'b739/united': { image: 'UAL-2019', slope: 0.19, only: red, crossed: [7, 32, 63], ahead: [{ box: [1839, 71, 1863, 97.5], is: dim }, { box: [1838, 128, 1921, 141], is: blue }], then: (s, glb) => { cargoLine(s, glb); seams(s, glb, [492, 1250, 2040, 1340]); } },
  'b738/alaska': { image: 'ASA2', ghosts: true, only: red, plain: true },   // (plain: nothing but the notices and one colour on the aft doors)
  'b737/alaska': { image: 'SWA-new', only: red, plain: true },   // (on Southwest's model of the library's: config.mjs EXTRA_EXPORTS)
  'b739/alaska': { image: 'ASA-2016', only: red, then: (s, glb) => seams(s, glb, [492, 1250, 2040, 1340]) },
  'b738/american': { image: 'AAL', first: (s, glb) => { americanTitle(s, glb); americanEnsign(s, glb); for (const port of [true, false]) { const map = onStrip(glb, port, 9.8, 18.4), box = map.box([9.4, -0.15, 18.4, 2.1]); unflag(s, box, port ? [[1950.5, 255, 2000, 274], [1814, 346.5, 1902, 372]] : [[60, 34, 109, 52]]); flag(s, 'b738', map, box); } }, panel: (s, map, box) => { unflag(s, box); flag(s, 'b738', map, box); }, then: eagle },
  'b738/delta': { image: 'DAL', only: red, ahead: [{ box: [1767, 59, 1797, 89], is: dim }], then: navyBlades },
  'b739/delta': { image: 'DAL', only: red, ahead: [{ box: [1828, 58, 1858, 88], is: dim }], then: navyBlades }
};

/** F-148. One small grey picture for the flap tracks' fairings of all of them, cut out of a larger one with a streak of something blue in a corner: the right side's fairings end in it */
const FAIRINGS = 'Fairing', unstreak = s => { s.fix(148); for (let i = 0; i < s.w * s.h; i++) { const c = s.at(i); if (c[2] - c[0] > 1) s.set(i, 195, 195, 195); } };

/** a picture mended, with what was mended where: `image`, its name in the file, or its place where two have the same name. @returns {Sheet} */
export function mend737(selector, image, png, glb) {
  const [af, livery] = selector.split('/'), s = new Sheet(png), older = OLDER[selector];
  s.said = [...(MAXES[selector]?.[image]?.(s, glb) || [])];
  if (older && image === FAIRINGS) unstreak(s);
  if (older && image === older.image) {
    older.first?.(s, glb);
    s.said.push(...(livery === 'alaska' ? olderAlaska(s, glb, af) : olderDoors(s, glb, af, livery, older)));
    older.then?.(s, glb); { const n = frames(s, glb); if (n < 60) throw new Error(`${selector}: only ${n} windows in the skin`); s.said.push(`${n} windows framed`); } bareEdges(s); blank(s, glb, PLAIN_TIPS.has(selector) ? /^(?!doorRF$|[lr]hwinglet\.001$)/ : /^(?!doorRF$)/);
  }
  return s;
}

/** @param {string} selector airframe/livery @returns {{ image: string | number, repair: (png: {w: number, h: number, data: Uint8Array}, glb: { json: any, bin: Buffer, image: number }) => number }[]} */
export function hullPaint(selector) {
  const pictures = OLDER[selector] ? [OLDER[selector].image, FAIRINGS] : Object.keys(MAXES[selector] || {}).map(Number);
  return pictures.map(image => ({ image, repair: function mended737(png, glb) { return mend737(selector, image, png, glb).changed; } }));
}
