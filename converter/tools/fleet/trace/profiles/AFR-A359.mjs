// LS-485: Air France's A350-900, drawn. The scheme is our 777-300ER's; every place is the A350's own, off F-HUVB: its left side on 21 Apr 2025
// (CC BY 2.0), its right on 1 Feb 2026 (CC0), each photograph's camera fitted to the kit's body by its doors and its outline within 4 pixels of 3,840; the small
// marks by door 4 also off F-HUVJ's right side at Boston on 4 Jul 2026, the tail's bare metal end off F-HUVM's left there four days later (both CC BY 4.0). The
// aircraft's own name under the forward windows (each carries a French town's) is left out, and "GROUP" under AIRFRANCEKLM, five centimetres high.
import { drawBody, marks, layers, field, cabin, rows, solid } from '../sibling-ink.mjs';
import { airfrance, slash, SLASH, horse, type350, navy, blue, red, white, gold } from '../ink/air-france.mjs';
import { group, skyteam } from '../ink/klm.mjs';
import { inkFin } from '../fin-ink.mjs';

export const colors = { cowl: '#ffffff', belly: '#ffffff', winglet: '#0f1c42' };
// the black field round the flight deck's windows: [station, row], as photographed, its aft end 0.2 m further back round the kit's side pane (and the emblem on the right 0.13 m, clear of it). The library's
// hull has the field in its own mesh, round panes of the real ones' size: none is drawn there
export const MASK = field([{ smooth: [[1.84, 256], [1.86, 244], [1.92, 230], [2.03, 214], [2.22, 196], [2.38, 182], [2.6, 169], [2.82, 159.5], [3.05, 151.5], [3.28, 146.8], [3.52, 144.9], [3.78, 144.6], [3.97, 146.3], [4.1, 149.8], [4.18, 155.5], [4.19, 163], [4.13, 171.5], [4.02, 178.5], [3.85, 187], [3.6, 195.5], [3.35, 203], [3.08, 214], [2.9, 224], [2.78, 236], [2.72, 247], [2.7, 256]] }]);
const cab = () => ({
  doors: [6.3, 18.33, 37.41, 52].map(s => ({ s, w: 1.1, y: -0.47, tall: 2.16, r: 0.17, pane: 0.8, paneY: 0.66, paneW: 0.17, paneH: 0.17, sill: 0.07, sillInk: [96, 100, 104], line: 0.04 })), dark: [128, 134, 142],
  panes: [{ at: rows([8.33, 17.29, 15], [20.465, 24.905, 8], [25.57, 33.8, 13], [34.46, 35.73, 3], [39.52, 50.93, 19]), y: 0.54, w: 0.28, h: 0.43, r: 0.13 }]
});
export function body(kit, { w = 2048, h = 512, glass = true, lib = false } = {}) {
  const M = marks(kit), y = M.y, foot = y(14, 155.3);
  const paint = layers([
    (s, v) => (!lib && s < 4.3 && v > 140 && MASK(s, v) ? [20, 22, 26] : null),
    // the title from 8.2 m to 24.45 on the left with the slash after it; on the right it starts at 27.26 and runs forward
    M.mark(airfrance, { s: 8.2, y: foot, side: 'port', ink: navy }), M.mark(airfrance, { s: 11.05, y: foot, side: 'right', ink: navy }),
    M.mark(slash, { s: 8.2 + SLASH, y: foot + 0.02, side: 'port', ink: red }), M.mark(slash, { s: 8.2, y: foot + 0.02, side: 'right', ink: red }),
    M.mark(horse.port, { s: 4.53, y: y(5.1, 132.2), length: 1.13, side: 'port', ink: navy }), M.mark(horse.right, { s: lib ? 4.25 : 4.38, y: y(4.84, 133), side: 'right', ink: navy }),
    M.mark(type350, { s: 48.85, y: y(50, 100.4), length: 2.28, height: 0.17, lean: 0, side: 'port', ink: navy }), M.mark(type350, { s: 48.85, y: y(50, 100.4), length: 2.28, height: 0.17, side: 'right', ink: navy }),
    // over the type: AIRFRANCEKLM and SkyTeam's roundel, the same place on either side; and the cone's end, bare metal
    M.mark(group, { s: 49.33, y: y(50, 118.2) - 0.205, length: 1.22, height: 0.3, ink: navy }), M.mark(skyteam, { s: 50.7, y: y(50.94, 109.7), length: 0.46, height: 0.5, ink: [52, 58, 92] }),
    s => (s > 64.84 ? [118, 120, 122] : null),
    () => white
  ]);
  return drawBody(kit, w, h, cabin(kit, cab(lib), paint, { glass }), { ...M, lib });
}
// the fin: F-HUVB's right face in the photograph's metres. Three blue stripes and a red one, their feet swept forward, the red running out over the rudder
const line = (a, b, y0) => y => a + b * (y - y0);
const band = (l, r, tip, heel) => solid([[[tip, 8.92], ...[9.02, 9.15].map((y, i) => [tip + (l(9.3) - tip) * [0.42, 0.72][i], y]), [l(9.4), 9.4], [l(18), 18], [r(18), 18], [r(9.35), 9.35], [r(9.12) - 0.02, 9.12], [heel + 0.14, 8.98], [heel, 8.92]]]);
const S = [band(line(57.98, 0.9925, 10.15), line(59.3, 0.9765, 10.15), 56.45, 57.98), band(line(59.87, 0.9665, 10.15), line(60.26, 0.962, 10.15), 58.36, 58.9), band(line(60.83, 0.957, 10.15), line(60.95, 0.96, 10.15), 59.37, 59.7)];
const R = band(line(61.6, 0.957, 10.15), line(62.8, 0.95, 10.15), 60.1, 61.55), ring = Array.from({ length: 12 }, (_, i) => [63.65 + 0.33 * Math.sin(i * Math.PI / 6), 15.21 + 0.33 * Math.cos(i * Math.PI / 6)]);
export const fin = (img, kit) => inkFin(img, kit, [7.7, 54.38, 62.27], [17.15, 64.09, 67], (z, y) => (ring.some(([a, b]) => Math.hypot(z - a, y - b) < 0.055) ? gold : S.some(f => f(z, y)) ? blue : R(z, y) ? red : white));
