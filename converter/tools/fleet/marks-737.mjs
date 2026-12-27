// LS-501: what the two paint steps of the 737s share (paint-737.mjs, the older hulls; paint-max.mjs, the two MAX): the maps from a part's faces to its picture, the doors
// as the photographs have them, a title lifted and laid again, the small title of Southwest's cowls. What is drawn here was measured on photographs, named by registration
// in docs/pm/tasks/LS-501-737s-from-near.md; no photograph's own texel is in it.
import { accessor, imageBytes } from './gltf.mjs';
import { decodePNG } from './image.mjs';
import { outlines } from './door-737.mjs';
import { Sheet, place, rounded, within } from './sheet.mjs';
import TITLES from './titles-737.json' with { type: 'json' };

/**
 * The doors' outlines by airline: the band and its width in metres, a thin line along both its edges, the sill plate under it, the ring round the
 * window, the hollow the handle lies in and the line round it; what differs on the aft doors. N37274, N34222 (United), N514AS, N589AS, N590AS (Alaska), N883DN (Delta), N823NN, N964NN,
 * N327VP (American), N930WN, N8939Q (Southwest).
 */
export const LOOK = {
  southwest: { band: [255, 255, 255], wide: 0.063, sill: [206, 206, 204], ring: [255, 255, 255], hollow: [250, 250, 250], aft: { sill: [82, 80, 76] } },
  united: { band: [216, 217, 222], wide: 0.063, rim: [178, 180, 188], sill: [168, 166, 162], hollow: [66, 68, 74], aft: { sill: [70, 72, 78] } },
  alaska: { band: [192, 193, 200], wide: 0.054, rim: [148, 150, 158], sill: [58, 62, 70], hollow: [52, 56, 64], aft: { band: [212, 217, 226], rim: null, sill: [120, 118, 116], ring: [140, 144, 150], edge: [168, 172, 178] } },
  delta: { band: [176, 180, 196], wide: 0.054, sill: [92, 96, 104], hollow: [88, 94, 116] },
  // white on the grey body and on the flag's red, dark on the grey aft of the wing
  american: { band: [255, 255, 255], wide: 0.063, rim: [186, 188, 191], sill: [146, 144, 141], hollow: [66, 68, 74], aft: { band: g => (g[0] - g[1] > 70 ? [255, 255, 255] : [72, 82, 94]), rim: null, sill: [70, 72, 76], ring: [250, 250, 250], edge: [250, 250, 250], notes: true } }
};
export const DARK = [38, 42, 48];

/**
 * F-159, found on TUI's (LS-415). On the aircraft every cabin window stands in a frame of pale metal, 26 mm wide, plain to see on a coloured body and across a title (N8517F, N472WN,
 * N8826Q, N590AS, N813AK, N17461); the library's have none. In metres: `wide`, and the round of the opening's corners.
 */
export const FRAME = { ink: [206, 207, 209], wide: 0.026, round: 0.083, open: [0.25, 0.344] };
/** the frames on a hull whose windows are openings in the skin of the body and of the exits @returns {number} how many */
export function frames(s, { json, bin, image }) {
  const found = [], skin = []; s.fix(159);
  for (const node of json.nodes) {
    if (node.mesh === undefined || !/^(fuselage|Eexit[LR][FRH])$/.test(node.name)) continue;
    for (const p of json.meshes[node.mesh].primitives) {
      if (json.textures[json.materials[p.material]?.pbrMetallicRoughness?.baseColorTexture?.index]?.source !== image) continue;
      const pos = accessor(json, bin, p.attributes.POSITION), uv = accessor(json, bin, p.attributes.TEXCOORD_0), idx = accessor(json, bin, p.indices), body = node.name === 'fuselage';
      if (body) skin.push([pos, idx]);
      for (const l of outlines({ pos, idx })) {
        // each opening with its own scale, from the texels of its outermost corners
        const end = (k, way) => l.reduce((a, b) => (way * (pos[3 * b + k] - pos[3 * a + k]) > 0 ? b : a)), [x0, x1, y0, y1] = [end(0, -1), end(0, 1), end(1, -1), end(1, 1)], b = [pos[3 * x0], pos[3 * y0 + 1], pos[3 * x1], pos[3 * y1 + 1]];
        if (Math.abs(b[2] - b[0] - FRAME.open[0]) > 0.02 || Math.abs(b[3] - b[1] - FRAME.open[1]) > 0.02 || Math.abs(b[1] + b[3] - 2.136) > 0.06) continue;
        const a = (uv[2 * x1] - uv[2 * x0]) * 2048 / (b[2] - b[0]), c = (uv[2 * y1 + 1] - uv[2 * y0 + 1]) * 2048 / (b[3] - b[1]);
        found.push({ b, body, port: pos[3 * x0 + 2] > 0, map: place([a, uv[2 * x0] * 2048 - a * b[0], c, uv[2 * y0 + 1] * 2048 - c * b[1]]) });
      }
    }
  }
  // (an opening whose edge runs on into a crack of the skin comes out as no loop of its own: halfway between two that stand a double step apart, where no face of the skin lies)
  const shut = (x, y, port) => skin.some(([pos, idx]) => { for (let q = 0; q < idx.length; q += 3) { const t = [0, 1, 2].map(k => 3 * idx[q + k]); if (pos[t[0] + 2] > 0.8 === port && Math.abs(pos[t[0] + 2]) > 0.8 && within([t.map(i => [pos[i], pos[i + 1]])], x, y)) return true; } return false; });
  for (const port of [true, false]) {
    const l = found.filter(f => f.body && f.port === port).sort((p, q) => p.b[0] - q.b[0]);
    for (let i = 1; i < l.length; i++) { const { b } = l[i - 1], d = l[i].b[0] - b[0]; if (d > 0.9 && d < 1.1 && !shut((b[0] + b[2] + d) / 2, (b[1] + b[3]) / 2, port)) found.push({ ...l[i - 1], b: [b[0] + d / 2, b[1], b[2] + d / 2, b[3]] }); }
  }
  for (const { b, map } of found) s.lay(map.box([b[0] - 0.05, b[1] - 0.05, b[2] + 0.05, b[3] + 0.05]), (u, v) => (rounded(...map.from(u, v), b, FRAME.round) < FRAME.wide ? FRAME.ink : null));
  return found.length;
}

const sum = (l, f) => l.reduce((s, q) => s + f(q), 0);
/** v = a x + b, by least squares */
export const straight = (l, x, y) => { const n = l.length, mx = sum(l, q => q[x]) / n, my = sum(l, q => q[y]) / n, a = sum(l, q => (q[x] - mx) * (q[y] - my)) / sum(l, q => (q[x] - mx) ** 2); return [a, my - a * mx]; };
/** a part's corners on a picture: x, y, z in metres, u, v in texels of 2048 */
export function corners({ json, bin, image }, name) {
  const out = [];
  for (const n of json.nodes) {
    if (n.name !== name || n.mesh === undefined) continue;
    for (const p of json.meshes[n.mesh].primitives) {
      if (json.textures[json.materials[p.material]?.pbrMetallicRoughness?.baseColorTexture?.index]?.source !== image || p.attributes.TEXCOORD_0 === undefined) continue;
      const P = accessor(json, bin, p.attributes.POSITION), U = accessor(json, bin, p.attributes.TEXCOORD_0);
      for (let i = 0; i < P.length / 3; i++) out.push([P[3 * i], P[3 * i + 1], P[3 * i + 2], U[2 * i] * 2048, U[2 * i + 1] * 2048]);
    }
  }
  return out;
}
/** the map between metres and the place in the picture that a part's corners are laid on, flat from the side */
export function laid(l, name, most = 1.2) {
  if (l.length < 4) throw new Error(`737 paint: nothing of ${name} where it was`);
  const u = straight(l, 0, 3), v = straight(l, 1, 4), off = Math.max(...l.map(q => Math.max(Math.abs(u[0] * q[0] + u[1] - q[3]), Math.abs(v[0] * q[1] + v[1] - q[4]))));
  if (off > most) throw new Error(`737 paint: ${name} is not laid on flat (${off.toFixed(1)} texels off)`);
  return place([...u, ...v]);
}
export const inside = b => (u, v) => u > b[0] && u < b[2] && v > b[1] && v < b[3];
export const sorted = (a, b) => (a < b ? [a, b] : [b, a]);
/** a grab's box in one colour: the ground a mark stands on */
export const flat = (g, ink) => ({ ...g, c: g.c.map((_, i) => ink[i % 3]) });

/* colour tests */
export const navy = c => c[2] - c[0] > 14 && c[0] + c[1] + c[2] < 480, deep = c => c[2] - c[0] > 36 && c[0] + c[1] + c[2] < 330, marked = c => Math.max(...c) - Math.min(...c) > 9 || Math.min(...c) < 186, scarlet = c => c[0] - Math.max(c[1], c[2]) > 40, reddish = c => c[0] - Math.max(c[1], c[2]) > 18;
export const dim = c => Math.min(...c) < 252, red = c => c[0] - Math.min(c[1], c[2]) > 14, blue = c => c[2] - c[0] > 8;

/**
 * A door as the photographs have it: the outline's band and its thin edges, the sill plate with its pointed ends, the hinges at the front edge, and
 * where nothing of the model shows them the window's ring and glass, and the handle's hollow with its lever. In metres: `front` its front line, the
 * rest aft of it and up. `cradle`: the sill of a MAX's left front door, its ends turned up round the outline's corners (N8826Q, N321TG, N17461).
 */
export function drawDoor(s, map, { front, width, foot, top, window: w, handle: h, glass, lever, cradle, hinges = [] }, look, clip) {
  const box = map.box([front - 0.2, foot - 0.16, front + width + 0.13, top + 0.07]).map((v, i) => (clip ? (i < 2 ? Math.max : Math.min)(v, clip[i]) : v)), was = s.standing(box), half = look.wide / 2, R = [front, foot, front + width, top];
  s.lay(box, (u, v) => {
    const [x, y] = map.from(u, v);
    if (w) { const r = Math.hypot(x - front - w[0], y - w[1]); if (glass && r < 0.071) return DARK; if (look.ring && r < 0.1) return look.ring; }
    if (h && lever) { const a = Math.abs(x - front - h[0]), b = Math.abs(y - h[1]); if ((a < 0.175 && b < 0.019) || Math.hypot(a, b) < 0.036) return lever; }
    if (h) { const e = rounded(x, y, [front + h[0] - 0.25, h[1] - 0.056, front + h[0] + 0.25, h[1] + 0.056], 0.05); if (e < 0) return look.hollow; if (look.edge && e < 0.016) return look.edge; }
    for (const q of hinges) if (x > front - 0.17 && x < front + 0.17 && Math.abs(y - q) < 0.021) return Math.abs(y - q) > 0.013 || x < front - 0.162 || x > front + 0.162 ? was(u, v).map(c => c * 0.68) : null;
    const e = rounded(x, y, R, 0.11), a = Math.abs(e);
    if (a < half) return typeof look.band === 'function' ? look.band(was(u, v)) : look.band;
    if (cradle) { const up = y - foot; if (e > half + 0.004 && e < half + 0.066 - Math.max(0, up) * 0.17 && up < 0.17) return e > half + 0.054 - Math.max(0, up) * 0.17 ? look.sill.map(c => c * 0.72) : look.sill; }
    if (look.rim && a < half + 0.011) return [...look.rim, 0.75];
    if (cradle) return null;
    const t = (foot - half - 0.012 - y) / 0.068, out = 0.035 - Math.abs(t - 0.4) * 0.09;   // the sill: a flat plate right under the band, its ends pointed
    return t > 0 && t < 1 && x > front - out && x < front + width + out ? look.sill : null;
  });
}

/**
 * What stands on American's aft doors: a placard over the window, the word and the arrow between it and the handle, a notice under the handle, all white on the
 * red; under the flag another one in red on the body, `low` its middle (N964NN, N823NN, N895NN; N321TG, N327VP). `wide`: the right doors' placard, twice as wide
 */
export function notes(s, map, { front, window: w, handle: h }, low, wide) {
  const WHITE = [250, 250, 250], RED = [206, 104, 104], W = [front + w[0], w[1]], H = [front + h[0], h[1]], box = (x, y, [x0, y0, x1, y1], r) => rounded(x, y, [x0, y0, x1, y1], r) < 0;
  const placard = wide ? [W[0] - 0.12, W[1] + 0.116, W[0] + 0.09, W[1] + 0.186] : [W[0] - 0.046, W[1] + 0.13, W[0] + 0.046, W[1] + 0.176], y0 = (W[1] - 0.1 + H[1] + 0.072) / 2;   // (y0: halfway between the window's ring and the handle's)
  s.lay(map.box([front - 0.02, low - 0.1, front + 0.78, W[1] + 0.25]), (x, y) => {
    [x, y] = map.from(x, y);
    if (box(x, y, placard, 0.012) || box(x, y, [W[0] + 0.035, y0 - 0.006, W[0] + 0.1, y0 + 0.024], 0.008) || box(x, y, [H[0] - 0.072, H[1] - 0.125, H[0] + 0.072, H[1] - 0.09], 0.008)) return WHITE;
    const t = (x - W[0] - 0.112) / 0.085, bow = y0 + 0.012 - 0.05 * t * t; if (t > 0 && t < 1 && Math.abs(y - bow) < (t < 0.72 ? 0.0075 : (1 - t) * 0.075)) return WHITE;
    const q = [x - H[0] + 0.02, y - low], r = Math.hypot(q[0], q[1]); if (Math.abs(r - 0.036) < 0.007 || (r < 0.036 && Math.abs(q[0] - q[1]) < 0.007) || (Math.abs(q[0]) < 0.05 && (Math.abs(q[1] - 0.066) < 0.008 || Math.abs(q[1] + 0.062) < 0.008))) return [...RED, 0.75];
    return null;
  });
}

/** one of the red corners round a static port's plate: where its two strokes meet, and which way the level one runs */
const corner = (s, u, v, way) => s.lay([u - 7, v - 1, u + 7, v + 6], (U, V) => ((Math.abs(V - v) < 0.5 && (U - u) * way > -0.5 && (U - u) * way < 5.2) || (Math.abs(U - u) < 0.5 && V > v - 0.5 && V < v + 4.8) ? [186, 48, 48] : null));

/** a title's own colour as it stands, height by height (some are shaded like the body); not the windows' slate, which stand in its rows */
const standing = (s, sides) => sides.map(q => { const rows = []; for (const f of [0.12, 0.3, 0.5, 0.7, 0.88]) { const v = q.was[1] + (q.was[3] - q.was[1]) * f, l = []; for (let u = q.was[0]; u < q.was[2]; u += 0.5) { const c = s.look(u, v); if (deep(c)) l.push(c); } l.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]); rows.push([v, l[Math.floor(l.length * 0.3)]]); } return v => { let i = 0; while (i < rows.length - 2 && v > rows[i + 1][0]) i++; const [a, b] = [rows[i], rows[i + 1]], f = Math.max(0, Math.min(1, (v - a[0]) / (b[0] - a[0]))); return a[1].map((c, k) => c * (1 - f) + b[1][k] * f); }; });
/**
 * F-144. A title lifted, the paint under it made good and the title (none: null) laid again where the aircraft have it, its outline traced from the library's own
 * cleanest copy (trace/titles-737.mjs). `sides`, left and right: `was`, the box it stood in; `lines`, the skin's lines that ran under it; `at`, where
 * it goes in metres, the reader's left end, his right end, top and foot; the `ports`, `brackets` and other marks (`again`) that stay on top of it;
 * `off`, round or oval ones no aircraft has, which go with the old title; `corners`, the red ones that stood half under it, drawn anew; `tiles`, panels with places of their own that it runs across. `is`: which colours of
 * the box are the old title (with the place); `ground`: the paint under it (none: stretched from round about); `ink` (none: the old one's own).
 * `after` is done between the two (doors, exits), `over` at the end (painted windows).
 */
export function retitle(s, title, sides, { is = marked, pad = [12, 8], ground, ink, after, over } = {}) {
  s.fix(144);
  const rings = TITLES[title]?.rings, kept = sides.map(q => s.grab([q.was[0] - 40, q.was[1] - 12, q.was[2] + 40, q.was[3] + 12])), inks = ink || !rings ? sides.map(() => () => ink) : standing(s, sides);
  for (const q of sides) {
    const p = q.pad || pad, off = (u, v) => q.off.some(([a, b, ru, rv]) => Math.hypot((u - a) / (ru + 1.5), (v - b) / (rv + 1.5)) < 1), old = q.is || is, m = s.among([q.was[0] - p[0], q.was[1] - p[1], q.was[2] + p[0], q.was[3]], q.off ? (c, u, v) => old(c, u, v) || off(u, v) : old, 2.6), last = Math.round(q.was[3] * s.k) - m.y0; m.m.fill(0, last * m.W);
    s.withLines(m, q.lines, last); if (ground) s.fill(m, ground); else s.heal(m, 1000);
    for (const b of q.bars || []) s.across(s.mask(b, inside(b), 0));   // (round a red line, whose colour the healing drew in)
    for (const l of q.lines) s.rule(m, l);
  }
  after?.();
  s.fix(144);
  sides.forEach((q, i) => {
    const [x0, x1, y0, y1] = q.at || [], on = map => (X, Y) => map.to(x0 + X * (x1 - x0), y0 + Y * (y1 - y0));
    if (rings) s.print(rings, on(q.map), inks[i]);
    for (const t of (rings && q.tiles) || []) { s.print(rings, on(t.map), v => inks[i](q.map.to(0, t.map.from(0, v)[1])[1]), t.box); t.after?.(); }   // (on the panels it runs across)
    s.relay(kept[i], [...(q.ports || []).map(round => ({ round })), ...(q.brackets || []).map(box => ({ box, is: scarlet })), ...(q.again || [])]);
    for (const c of q.corners || []) corner(s, ...c);
  });
  over?.();
}

/** the small heart that stands for the dot of "Southwest.com" (N8939Q, N8826Q): its outline, and the stripes across it from the upper left */
const HEART = [[0.08, 0.13], [0.2, 0.01], [0.38, 0], [0.5, 0.07], [0.62, 0], [0.81, 0.01], [0.94, 0.13], [1, 0.33], [0.93, 0.55], [0.75, 0.78], [0.5, 1], [0.25, 0.78], [0.07, 0.55], [0, 0.33]];
/** `to`: from the heart's own frame (0 to 1 across and down) to texels, an upright map */
export function heart(s, to, [yellow, scarletInk, blueInk], white = [255, 255, 255]) {
  const [a, b] = [to(0, 0), to(1, 1)], box = [Math.min(a[0], b[0]) - 1, Math.min(a[1], b[1]) - 1, Math.max(a[0], b[0]) + 1, Math.max(a[1], b[1]) + 1], small = HEART.map(([x, y]) => [0.5 + (x - 0.5) * 0.8, 0.46 + (y - 0.46) * 0.8]);
  s.lay(box, (u, v) => {
    const x = (u - a[0]) / (b[0] - a[0]), y = (v - a[1]) / (b[1] - a[1]); if (!within([HEART], x, y)) return null; if (!within([small], x, y)) return white;
    const t = y - 0.62 * x;   // (the stripes run down to the reader's right)
    return t < -0.31 ? yellow : t < -0.24 ? white : t < 0.13 ? scarletInk : t < 0.22 ? white : blueInk;
  });
}
/** "Southwest.com" on a cowl: `at` in metres, the reader's left end, his right end, top and foot */
export function dotCom(s, map, [x0, x1, y0, y1], inks) {
  const to = (X, Y) => map.to(x0 + X * (x1 - x0), y0 + Y * (y1 - y0));
  s.print(TITLES.southwest.rings, to, () => [255, 255, 255]);
  heart(s, (X, Y) => to(0.7045 + X * 0.0405, 0.527 + Y * 0.335), inks);
}

/** a flag as the library has it best, on its Delta 737-800 (13 stripes in 14 texels), its union forward: the left side's and the right side's */
const FLAG = { image: 'DAL', port: [1450, 284, 1479, 298], starboard: [578, 61, 607, 75] };
export const flagged = glb => { const { json, bin } = glb.sister('b738/delta'); return new Sheet(decodePNG(imageBytes(json, bin, json.images.findIndex(x => x.name === FLAG.image)))); };
/**
 * F-147. American's rear number and the flag before it, metres aft and up of the hull's own frame. The library laid the left side's piece on the right side too: there the flag stands behind the number with its union aft; both numbers are
 * 0.15 m low and the right one 0.85 m too far forward. On N823NN and N327VP (the right side), N964NN and N321TG (the left) the flag, 0.60 by 0.30 m, stands a metre ahead of the number, its union forward on both sides. The code under the
 * number is one aircraft's own and goes (D-525); the number, N908NN, goes to where theirs are: the page lays each aircraft's own over it.
 * @param {Sheet} s @param {Sheet} from the picture with the flags (`flagged`) @param {{ map: any, port: boolean, number: number[], gone: number[][], at: { number: number[], flag: number[] }, ground: number[] }} o boxes in texels, the middles of both in metres
 */
export function ensign(s, from, { map, port, number, gone, at, ground }) {
  s.fix(147);
  const mark = s.grab(number), [u, v] = map.to(...at.number), box = FLAG[port ? 'port' : 'starboard'], [w, h] = [box[2] - box[0], box[3] - box[1]], [U, V] = map.to(...at.flag).map((q, i) => Math.round(q - (i ? h : w) / 2) * s.k);
  for (const b of [number, ...gone]) {
    const [x0, y0, x1, y1] = s.box(b); for (let y = y0 - 1; y <= y1; y++) for (let x = x0 - 1; x <= x1; x++) if ((y < y0 || y === y1 || x < x0 || x === x1) && !gone.concat([number]).some(q => inside(q)((x + 0.5) / s.k, (y + 0.5) / s.k)) && s.at(y * s.w + x).some((c, i) => Math.abs(c - ground[i]) > 6)) throw new Error(`737 paint: something else beside American's number at ${(x / s.k).toFixed(1)}, ${(y / s.k).toFixed(1)}`);
  }
  for (const b of [number, ...gone]) s.fill(s.mask(b, inside(b)), ground);
  s.carry(mark, flat(mark, ground), u - (number[0] + number[2]) / 2, v - (number[1] + number[3]) / 2, 6);
  for (let y = 0; y < h * s.k; y++) for (let x = 0; x < w * s.k; x++) s.set((V + y) * s.w + U + x, ...from.at(Math.floor((box[1] + y / s.k) * from.k) * from.w + Math.floor((box[0] + x / s.k) * from.k)));
}
