// KLM's marks (LS-485): the crown and letters are the shapes klm-logo.mjs has from the E195-E2, with the plain cross the wide bodies wear; the small
// titles are outlines taken on PH-BQA at Toronto (22 Oct 2021, public domain), laid flat on the kit's 777-200. Metres, x as read.
import { inkOf } from '../sibling-ink.mjs';
import { OUTLINES, LONG, HIGH } from '../klm-logo.mjs';
const I = inkOf('klm'), plus = [[-0.045, 0.13], [0.045, 0.13], [0.045, 0.045], [0.13, 0.045], [0.13, -0.045], [0.045, -0.045], [0.045, -0.13], [-0.045, -0.13], [-0.045, -0.045], [-0.13, -0.045], [-0.13, 0.045], [-0.045, 0.045]].map(([x, y]) => [x + 1.39, y + 1.505]);
export const klm = { length: LONG, height: HIGH, loops: [...OUTLINES.slice(0, -1), plus] };
export const royal = I.royal, flying = I.flying, boeing777 = I.boeing, skyteam = I.skyteam;
/** AIRFRANCEKLM by the nose (its second line, GROUP, is too small to tell) */
export const group = { ...I.group, loops: I.group.loops.filter(l => Math.max(...l.map(p => p[1])) - Math.min(...l.map(p => p[1])) > 0.075) };
export const blue = [0, 161, 225], navy = [8, 45, 108], white = [244, 245, 245], black = [44, 46, 56];
/** the Netherlands' flag, a box 1.62 : 1, as Europe's */
export const dutch = (u, v) => (v > 2 / 3 ? [196, 32, 44] : v > 1 / 3 ? [246, 246, 247] : [28, 58, 128]);
export { europe } from './small.mjs';
