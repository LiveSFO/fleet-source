// LS-485: Lufthansa's 787-9, drawn. The paint is its A350-900's in the library (the title, the crane, the navy); every place is the type's own: D-ABPF's left side
// and D-ABPT's right at Frankfurt (14 Jun and 22 Apr 2026, Sg1959, BY-SA, looked at and measured only), each photograph's camera fitted to the kit's body by its
// doors and its outline within 6 pixels of 3,840; D-ABPB in flight shows the port side's last windows and the orange plates by its first two doors.
import { drawBody, marks, layers, field, cabin, rows, through } from '../sibling-ink.mjs';
import { title, crane, german, orange, navy, white } from '../ink/lufthansa.mjs';
import { starAlliance } from '../ink/star-alliance.mjs';
import { capitals, europe } from '../ink/small.mjs';
import { inkFin } from '../fin-ink.mjs';

export const colors = { cowl: '#ffffff', belly: '#ffffff' };
const pane = { y: 0.43, w: 0.27, h: 0.47 }, name = capitals('Boeing 787-9', 0.16, { lean: 0, width: 0.2 });
const cab = () => ({ dark: [136, 140, 146], pale: [214, 216, 220], doors: [6.2, 18.52, 35.57, 49.56].map(s => ({ s, w: 1.27, y: -0.67, tall: 2.12, pane: 0.8, paneY: 0.43, sill: 0.09, sillInk: [96, 98, 102] })),
  panes: [{ ...pane, at: rows([8.97, 13.93, 9], [15.16, 17.01, 4], 20.68, [21.9, 34.04, 21], [37.7, 45.57, 14], [46.83, 48.11, 3]) }, { ...pane, side: 'right', at: [17.61] }] });
// the navy of the tail: its forward edge, rising aft, and its end round the tail cone, [station, row]
const tail = field([{ smooth: [[46.6, 0], [46.77, 10], [46.95, 20], [47.53, 40], [48.11, 60], [48.68, 80], [49.3, 100], [49.9, 120], [50.48, 140], [51, 160], [51.46, 180], [51.8, 200], [52, 220], [52.12, 238], [52.16, 256]] }, { smooth: [[58.45, 256], [58.42, 200], [58.3, 165], [58.1, 140], [57.87, 105], [57.62, 40], [57.45, 10], [57.4, 0]] }]);

export function body(kit, { w = 2048, h = 512, glass = true, lib = false } = {}) {
  const M = marks(kit), y = M.y, box = (s, r0, r1, wide, ink, side) => M.patch({ s, w: wide, y: y(s + wide / 2, r0), h: M.up(s + wide / 2, r1, y(s + wide / 2, r0)), ink, side });
  const ring = { s: 3.87, d: 0.81, y: y(3.87, 116.5) - 0.405 };
  const paint = layers([
    M.mark(title, { s: 8.75, row: 153.4, length: 8.4, height: M.up(12.9, 195.6, y(12.9, 153.4)), ink: navy }),
    M.mark({ length: 0.62, height: 0.725, test: starAlliance.dark }, { s: 4.62, y: y(4.92, 150.5) - 0.34, length: 0.6, height: 0.68, ink: [120, 124, 130] }), M.mark({ length: 0.62, height: 0.725, test: starAlliance.whole }, { s: 4.62, y: y(4.92, 150.5) - 0.34, length: 0.6, height: 0.68, ink: [172, 175, 180] }),
    ...['left', 'right'].map(side => M.patch({ s: ring.s - ring.d / 2, w: ring.d, y: ring.y, h: ring.d, side, ink: (u, v) => (crane(side === 'right' ? 1 - u : u, v, 0.032) ? [70, 86, 116] : null) })),
    box(7.48, 132, 146, 0.35, orange, 'left'), box(19.8, 132, 146, 0.34, orange, 'left'),
    M.mark(name, { s: 8.86, row: 112.6, length: 1.3, ink: [60, 74, 104] }),
    box(45.82, 107.8, 115.6, 0.49, german), box(46.48, 107.8, 115.6, 0.44, europe),
    (s, v) => (s > 60.6 ? [150, 148, 146] : tail(s, v) ? navy : white)
  ]);
  return drawBody(kit, w, h, cabin(kit, cab(lib), paint, { glass }), { ...M, lib });
}
// the fin: navy behind a white leading edge that runs down into the dorsal fin, the crane in its ring; places off D-ABPT's right face, in its own metres
const lead = through([[7.2, 51.1], [8.15, 51.75], [9, 52.62], [12, 55.46], [14, 57.27], [16, 59.05], [16.6, 59.7], [16.9, 60.3], [17.1, 61]]);
export const fin = (img, kit) => inkFin(img, kit, [7.877, 50.92, 58.29], [16.95, 59.63, 61.98], (z, y) => {
  if (z < lead(y)) return white;
  const u = (z - (56.92 - 3.67 / 2)) / 3.67, v = (y - (10.33 - 3.92 / 2)) / 3.92; return u > 0 && u < 1 && v > 0 && v < 1 && crane(u, v) ? white : navy;
});
