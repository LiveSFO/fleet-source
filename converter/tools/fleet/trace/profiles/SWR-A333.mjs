// LS-485: Swiss's A330-300, drawn. The paint is its 777-300ER's in the library (white, a red title, the white cross on a red fin); every place is the type's
// own: HB-JHG's left side at Zurich (11 May 2025, NAC, BY-SA) and HB-JHH's right at Washington Dulles (4 Apr 2026, Acroterion, BY-SA), looked at and measured
// only, each photograph's camera fitted to the kit's body by its doors and its outline within 4 pixels of 3,840. The group's line by the aft doors is HB-JHH's,
// which wears it on both sides (Zurich, 7 Oct 2026, its left); HB-JHG had none in 2025. The town's name by the nose is each aircraft's own and is left out.
import { drawBody, marks, layers, cabin, rows } from '../sibling-ink.mjs';
import { title, red, tailRed, white, cross } from '../ink/swiss.mjs';
import { starAlliance } from '../ink/star-alliance.mjs';
import { capitals } from '../ink/small.mjs';
import { inkFin } from '../fin-ink.mjs';
import { tailSeat } from '../tail-seat.mjs';

export const colors = { cowl: '#f7f8f7', belly: '#f7f8f7', winglet: '#db151f' };
const pane = { y: 0.865, w: 0.24, h: 0.36, r: 0.1 }, group = capitals('LUFTHANSA GROUP', 0.29, { lean: 0, gap: 0.3 }), member = capitals('Member of', 0.24, { lean: 0, width: 0.13 });
const cab = () => ({ dark: [128, 134, 142],
  doors: [...[5.263, 17.183, 50.372].map(s => ({ s, w: 1.175, y: -0.2, tall: 2.3, r: 0.12, pane: 0.71, paneY: 0.8, paneW: 0.14, paneH: 0.14, sill: 0.09, sillInk: [84, 86, 90], line: 0.04 })), { s: 35.64, w: 0.7, y: -0.26, tall: 1.92, r: 0.1, pane: 0.74, paneY: 0.68, paneW: 0.13, paneH: 0.13, line: 0.04 }],
  panes: [{ ...pane, at: rows([7.86, 8.92, 3], [9.98, 11.04, 3], [12.62, 14.21, 4], [19.51, 22.68, 7], [23.74, 27.97, 9], [29.55, 33.79, 9], [37.07, 49.77, 25]) }] });

export function body(kit, { w = 2048, h = 512, glass = true, lib = false } = {}) {
  const M = marks(kit), y = M.y, star = { s: 3.92, y: y(4.21, 153.5), length: 0.58, height: 0.68 };
  const paint = layers([
    M.mark(title, { s: 6.83, row: 122.4, ink: red }),
    M.mark({ length: 0.62, height: 0.725, test: starAlliance.dark }, { ...star, ink: [112, 116, 122] }), M.mark({ length: 0.62, height: 0.725, test: starAlliance.whole }, { ...star, ink: [172, 175, 180] }),
    M.mark(group, { s: 45.87, row: 165, length: 4.03, ink: [52, 72, 98] }),
    M.mark(member, { s: 45.87, row: 178.6, length: 1.46, height: 0.22, ink: [160, 174, 190], side: 'left' }), M.mark(member, { s: 48.44, row: 178.6, length: 1.46, height: 0.22, ink: [160, 174, 190], side: 'right' }),
    tailSeat(kit, lib), () => white
  ]);
  return drawBody(kit, w, h, cabin(kit, cab(), paint, { glass }), { ...M, lib });
}
// the fin: red between a white foot and a white cap, both level, the cross two thirds of the way back; places off HB-JHH's right face, in its own metres
const arms = cross(3.85, 1.15);
export const fin = (img, kit) => inkFin(img, kit, [7.55, 51.83, 60.42], [16.45, 60.85, 63.98], (z, y) => (y < 9.07 || y > 15.42 || arms(z - 59.53, y - 12.27) ? white : tailRed));
