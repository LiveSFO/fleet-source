// LS-563. Distances from the nose and heights above the body axis, in metres.
// The lettering, flag and phoenix come from the Air China 777. The photographs
// named in each profile give the placement relative to the doors and windows.
import fs from 'node:fs';
import { drawBody, marks, layers, cabin, rows } from '../sibling-ink.mjs';
import { starAlliance } from './star-alliance.mjs';
import { MASK } from '../profiles/AFR-A359.mjs';
import { kitFin } from '../kitgeo.mjs';
import { inkFin } from '../fin-ink.mjs';

const read = path => JSON.parse(fs.readFileSync(new URL(path, import.meta.url)));
const { title, phoenix, stars } = read('../../air-china-777-paint.json');
const latin = read('./air-china-latin.json');
const paper = [242, 243, 245], grey = [199, 203, 208], blue = [12, 64, 131], black = [19, 21, 26];
const red = [211, 12, 34], gold = [255, 222, 0];
export const colors = { cowl: '#f2f3f5', belly: '#c7cbd0', winglet: '#f2f3f5' };

// Source masks are horizontal runs, starting at the top. Sample their silhouettes
// at the body's subpixel positions, before reducing to any of the crowd sizes.
function shape({ rows, width }) {
  const mask = new Uint8Array(rows.length * width);
  rows.forEach((r, j) => {
    for (let i = 0; i < r.length; i += 3) mask.fill(r[i + 2], j * width + r[i], j * width + r[i + 1]);
  });
  return (u, v) => u >= 0 && u < 1 && v > 0 && v <= 1 &&
    mask[Math.floor((1 - v) * rows.length) * width + Math.floor(u * width)] >= 90;
}
const bird = shape(phoenix), yellow = shape(stars), english = shape(latin), chinese = shape(title);

const plans = {
  'a330-200': {
    flag: 7.36, air: [8.9, 4.55], name: [19, 8.6], base: 1.08, line: 0.46,
    doors: [5.26, 13.87, 45.04], exit: 32.39,
    panes: rows([7.73, 12.54, 10], [16.79, 19.44, 6], [20.5, 30.6, 20], [33.77, 44.47, 21]), window: [0.8, 0.24, 0.36]
  },
  'a330-300': {
    flag: 7.45, air: [9.1, 5.5], name: [22.5, 8.4], base: 1.14, line: 0.5,
    doors: [5.263, 17.198, 50.372], exit: 35.64,
    panes: rows([7.85, 15.265, 15], [20.07, 22.72, 6], [23.79, 33.9, 20], [37.07, 48.68, 23]), window: [0.865, 0.24, 0.36]
  },
  'a350-900': {
    flag: 7.68, air: [9.4, 4.55], name: [22, 8.7], base: 0.87, line: 0.19,
    doors: [6.3, 18.33, 37.41, 52],
    panes: rows([8.33, 17.29, 15], [20.465, 24.905, 8], [25.57, 33.8, 13], [34.46, 35.73, 3], [39.52, 50.93, 19]), window: [0.54, 0.28, 0.43]
  },
  'b787-9': {
    flag: 8.12, air: [10.48, 4.75], name: [20.05, 10.8], base: 0.81, line: 0.05,
    doors: [6.2, 18.52, 35.57, 49.56],
    panes: rows([8.97, 13.93, 9], [15.16, 17.01, 4], 20.68, [21.9, 34.04, 21], [37.7, 45.57, 14], [46.83, 48.11, 3]), window: [0.43, 0.27, 0.47]
  },
  a321neo: {
    flag: 6.12, air: [7.44, 3.4], name: [11.48, 6.75], base: 0.83, line: 0.3,
    doors: [4.585, 36.007],
    panes: rows([6.693, 17.886, 22], 18.682, 19.525, [20.133, 25.97, 12], 26.84, [28.107, 34.474, 13]), window: [0.575, 0.21, 0.32]
  },
  a321ceo: {
    flag: 6.99, air: [8.6, 3.43], name: [15.54, 5.33], base: 0.83, line: 0.3,
    doors: [4.585, 13.37, 24.285, 36.007],
    panes: rows([6.7, 12.555, 12], [14.683, 17.885, 7], 18.68, 19.523, [20.128, 23.85, 8], [25.975, 34.485, 17]), window: [0.575, 0.21, 0.32]
  }
};

function layout(kit) {
  const p = plans[kit], [y, w, h] = p.window;
  const [width, foot, tall, paneY] = p.exit ? [1.175, -0.175, 2.3, 0.76] :
    kit === 'b787-9' ? [1.27, -0.67, 2.12, 0.43] :
    kit === 'a350-900' ? [1.1, -0.47, 2.16, 0.66] : [0.9, -0.39, 2.12, 0.66];
  const doors = p.doors.map(s => ({ s, w: width, y: foot, tall, paneY, pane: 0.73,
    r: 0.12, paneW: 0.14, paneH: 0.16, sill: 0.05 }));
  if (p.exit) doors.push({ ...doors[0], s: p.exit, w: 0.68, y: -0.25, tall: 1.85, paneY: 0.68 });
  if (kit === 'a321neo') {
    for (const s of [18.682, 19.525]) doors.push({ s: s - 0.34, w: 0.68, tall: 1.22, y: -0.04, pane: null, handle: false });
    doors.push({ s: 26.38, w: 0.92, y: -0.33, tall: 1.4, pane: null, handle: false, line: 0.018 });
  }
  return { doors, panes: [{ at: p.panes, y, w, h }], dark: [157, 165, 174], pale: paper, line: 0.036 };
}

export function paint(kit, M = marks(kit), lib = false) {
  const p = plans[kit], narrow = kit.startsWith('a321'), scale = narrow ? 0.7 : 1;
  const label = ([s, w], h, test) => M.patch({ s, w, y: p.base, h, ink: (u, v) => test(u, v) ? black : null });
  const flag = narrow ? 0.75 : 1.05;
  return layers([
    (s, v) => kit === 'a350-900' && !lib && s < 4.3 && v > 140 && MASK(s, v) ? black : null,
    ...[false, true].map(right => M.patch({ side: right ? 'right' : 'left', s: p.flag, w: flag, h: flag * 0.65,
      y: p.base, ink: (u, v) => yellow(right ? 1 - u : u, v) ? gold : red })),
    label(p.air, 0.72 * scale, english), label(p.name, 0.86 * scale, chinese),
    M.mark({ ...starAlliance, test: starAlliance.whole }, { s: p.doors[0] - 0.96 * scale, y: p.line + 0.2, length: 0.52 * scale, height: 0.52 * scale, ink: [92, 98, 106] }),
    (s, v) => {
      // Level in elevation, then rise with the cone aft of the last door.
      const q = Math.max(0, (s - p.doors.at(-1)) / (M.L - p.doors.at(-1)));
      const depth = (p.line + q * q * 1.28 * scale - M.y(s, v)) / scale;
      if (depth < 0) return paper;
      if (depth < 0.14) return blue;
      if (depth < 0.28) return paper;
      return depth < 0.74 ? blue : grey;
    }
  ]);
}

export function body(kit, { w = 2048, h = 512, glass = true, lib = false } = {}) {
  const M = marks(kit);
  return drawBody(kit, w, h, cabin(kit, layout(kit), paint(kit, M, lib), { glass }), { ...M, lib });
}

function finMark(kit) {
  const K = kitFin(kit), H = K.top - K.foot, mid = K.foot + 0.51 * H;
  const [l, r] = K.edges(mid), centre = l + (r - l) * 0.56;
  const h = H * 0.52, w = h * phoenix.width / phoenix.rows.length;
  return { K, centre, mid, h, w };
}

// On the detailed aircraft the two faces of a winglet use the same phoenix.
// Centre of its panel in nose and ground coordinates and mark height, in metres.
// The 787 has a raked tip. No extra texture or material.
export function blade(kit) {
  const panel = {
    'a330-200': [37.91, 6.86, 0.69], 'a330-300': [40.73, 6.86, 0.69],
    'a350-900': [44.85, 8.55, 0.85],
    a321neo: [26.41, 5.66, 0.59], a321ceo: [26.41, 5.66, 0.59]
  }[kit];
  if (!panel) return null;
  const { centre, mid, h } = finMark(kit);
  return { z: panel[0], y: panel[1], scale: h / panel[2], centre, mid };
}

export function fin(img, kit) {
  const { K, centre, mid, h, w } = finMark(kit);
  return inkFin(img, kit, [K.foot, ...K.edges(K.foot)], [K.top, ...K.edges(K.top)],
    (z, y) => bird(0.5 + (z - centre) / w, 0.5 + (y - mid) / h) ? red : paper);
}
