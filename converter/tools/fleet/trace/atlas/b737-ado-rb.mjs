// LS-486: what AIRDO's 737-700 needs in the pictures of United's beyond the kit's paint. The library's dorsal reaches 1.2 m further forward than the aircraft's and the kit has hardly
// any, so there the bands broke off in steps: they are drawn on it from the profile's own curves (JA11AN, both sides), as far up it as on the aircraft. The winglets have the bare
// front edge and the airline's bear on their inner faces, which stand on the wing's grey, a level line under the yellow; outside, the yellow runs on round the bend to the wing (JA07AN,
// JA08AN, JA16AN). And the template's blue goes: slivers beside the winglets, the linings of two doors, and the sleeves under the engines' cowls, which show when the reversers stand
// open, and a little behind the cowls when they don't; they are dark metal there on JA11AN.
import { band } from '../profiles/ADO-B737.mjs';
import { winglets, bends, edge, line } from './b738-parts.mjs';
import { stamp } from './stamp.mjs';
import { bear } from '../ink/airdo.mjs';

const WHITE = [240, 241, 243], YELLOW = [247, 230, 44], WING = [186, 189, 194], SLEEVE = [104, 101, 90];
export const solids = { 'ac3dmat14.007_surface': '#807769', 'ac3dmat14.008_surface': '#807769' };   // (the left nozzle and both plugs; the right nozzle: pylon.mjs, SPLITS)
// 3.93 m up on the right winglet's bend, its row by its column: there the yellow ends inside, on a level line under the bear (JA12AN, from its cabin)
const LEVEL = [[1620.5, 1808.6], [1632.6, 1806.1], [1640.4, 1805.2], [1651.8, 1804.4], [1674, 1804], [1696, 1806.1], [1738.4, 1808.7]];
// the fin's islands: [the column of station 21.82, which way it runs]; 54.6 texels a metre along, 53 up. The front line of the fin above the dorsal, its station at a height;
// and the dorsal's own ridge, its height at a station (the winglets' islands lie close above it)
const FIN = [[1383, 1, [1376, 1930, 1668, 2030]], [677, -1, [392, 1930, 684, 2030]]], front = y => 26.953 + 0.8013 * (y - 6.673), ridge = z => 5.22 + 0.2465 * (z - 21.68);
const isBlue = (d, k) => d[k] < 60 && d[k + 1] < 90 && d[k + 2] > 110 && d[k + 2] - d[k] > 90;
export function restore(atlas, index) {
  if (index !== 2) return;
  if (atlas.w !== 2048 || atlas.h !== 2048) throw new Error(`the 737-700's paint image is ${atlas.w} × ${atlas.h}, not 2048 × 2048`);
  const { w, data } = atlas, put = (x, y, c) => data.set(c, 4 * (y * w + x));
  for (let y = 690; y < 1250; y++) for (let x = 990; x < 1520; x++) put(x, y, SLEEVE);
  for (let y = 0; y < 2048; y++) for (let x = 0; x < w; x++) if (isBlue(data, 4 * (y * w + x))) put(x, y, y > 1400 ? YELLOW : WHITE);
  bends(atlas, p => (p.inner && p.row > line(LEVEL, p.x) ? WING : YELLOW));
  winglets(atlas, p => edge(p) || p.inner && bear(p.z, p.y));
  // (the template's dorsal is a seventh higher over its crown than JA11AN's: the bands' places are its share of that)
  for (const [x0, way, box] of FIN) stamp(atlas, 2048, box, (x, row) => {
    const z = 21.82 + way * (x - x0) / 54.6, y = (2283.67 - row) / 53.017; if (z > front(y) + 0.05 || y > ridge(z) + 0.06) return null;
    return band(z, 5.1 + (y - 5.1) * 0.871);
  });
}
