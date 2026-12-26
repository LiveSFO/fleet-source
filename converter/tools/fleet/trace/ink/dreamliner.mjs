// Boeing's DREAMLINER as 787s wear it aft (LS-485), its letters thin strokes and its crescent: measured on JA833A at Haneda, 17 Sep 2024
// (BWard 1997, CC BY 4.0). Metres, level, from the D's stem and the letters' foot.
import { pen } from '../sibling-ink.mjs';
const H = 0.25, arc = (x, y, rx, ry, a, b, n = 9) => Array.from({ length: n }, (_, i) => { const t = (a + (b - a) * i / (n - 1)) * Math.PI / 180; return [x + rx * Math.cos(t), y + ry * Math.sin(t)]; });
const D = x => [[[x, 0], [x, H], [x + 0.13, H], ...arc(x + 0.13, H / 2, 0.15, H / 2, 90, -90), [x, 0]]];
const R = x => [[[x, 0], [x, H], [x + 0.12, H], ...arc(x + 0.12, 0.185, 0.075, 0.065, 90, -90), [x, 0.12]], [[x + 0.1, 0.12], [x + 0.2, 0]]];
const E = x => [[[x + 0.19, H], [x, H], [x, 0], [x + 0.19, 0]], [[x, H * 0.52], [x + 0.17, H * 0.52]]];
const letters = [...D(0), ...R(0.41), ...E(0.72), [[1.01, 0], [1.155, H], [1.3, 0]], [[1.06, 0.085], [1.25, 0.085]], [[1.39, 0], [1.42, H], [1.575, 0.05], [1.73, H], [1.76, 0]],
  [[2.14, H], [2.14, 0], [2.31, 0]], [[2.41, 0], [2.41, H]], [[2.55, 0], [2.55, H], [2.79, 0], [2.79, H]], ...E(2.92), ...R(3.23)];
const stroke = pen(letters, 0.036);
/** the letters, and the crescent between them: two arcs that meet in points */
export const dreamliner = { length: 3.44, height: 0.6, foot: 0.16, letters: (x, h) => stroke(x, h - 0.16), crescent: (x, h) => { const y = h - 0.3, a = (x - 1.63) / 0.37, b = (x - 1.6) / 0.33; return x > 1.6 && Math.hypot(a, y / 0.3) <= 1 && Math.hypot(b, y / 0.3) > 1; } };
