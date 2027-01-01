// @ts-check
/**
 * What each airline paints under its aircraft, a distant livery a plan (LS-519): belly.mjs draws them; the form is in its head. The numbers
 * are texels of the full body picture, [column, rows from the keel], measured on the livery's own picture where its paint is right
 * (tools/research/fleet/belly-draft.mjs) and on photographs from below where it isn't: which, by whom and under what licence is in
 * docs/pm/tasks/LS-519-bellies-from-afar.md; how it's done, in docs/FLEET.md ("LS-519"). An edge a photograph shows level is level here; both sides are alike but for a mark.
 */

/** @typedef {import('./belly.mjs').Plan} Plan */
/** @typedef {import('./belly.mjs').Reach} Reach */
/** @typedef {import('./belly.mjs').Point} Point */

const END = 2060, FAR = 300;   // past the tail's end and over the crown: an outline that runs off the picture
/** what lies aft of a line that comes up from the keel, to the picture's end @param {Point[]} line @returns {Point[]} */
const aft = line => [...line, [line[line.length - 1][0], FAR, 1], [END, FAR, 1], [END, -4, 1], [line[0][0], -4, 1]];

/**
 * Southwest's heart, on the keel ahead of the wing, its point aft: yellow, red and the belly's blue in a silver line, the bands running aft
 * to port. @param {number} col its middle @param {number} m metres a column @param {number} r metres a row @returns {import('./belly.mjs').Shape[]}
 */
function heart(col, m, r) {
  const half = [[0.54, 0], [0.33, 0.265], [0.18, 0.41], [0.04, 0.52], [-0.14, 0.59], [-0.30, 0.585], [-0.44, 0.5], [-0.54, 0.35], [-0.565, 0.18]];
  const around = (/** @type {number} */ k) => [...half.map(p => [p[0] * k, p[1] * k]), [-0.48 * k, 0], ...half.slice(1).reverse().map(p => [p[0] * k, -p[1] * k])];
  /** the part of an outline on one side of a band's edge, which runs 1.2 m to port for each metre aft @param {number[][]} poly @param {number} at @param {number} side */
  const part = (poly, at, side) => {
    const d = (/** @type {number[]} */ p) => side * (p[1] - 1.2 * (p[0] - at)), out = /** @type {number[][]} */ ([]);
    poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], a = d(p), b = d(q); if (a >= 0) out.push(p); if ((a >= 0) !== (b >= 0)) out.push([0, 1].map(k => p[k] + (q[k] - p[k]) * a / (a - b))); });
    return out;
  };
  const on = (/** @type {number[][]} */ poly) => poly.map(p => [col + p[0] / m, p[1] / r, 1]), inner = around(0.9);
  return [{ c: '#cccccc', p: on(around(1)), closed: true }, { c: '#ffbf27', p: on(part(inner, -0.545, 1)), closed: true },
    { c: '#d5152e', p: on(part(part(inner, -0.485, -1), 0.085, 1)), closed: true }, { c: '#324bb6', p: on(part(inner, 0.145, -1)), closed: true }];
}

/**
 * American's wide bodies, all four traced from one photograph: silver like the flank, the lower red stripe coming down under the tail and
 * cut straight before the cone. @param {number} front the column of the red's lower front corner @param {number} cut its aft end @returns {Plan}
 */
function american(front, cut) {
  const at = (/** @type {number} */ c) => +(front + (c - 1551) * (cut - front) / 342).toFixed(1);
  const red = [[1480, 124, 1], [1560, 109], [1640, 101], [1720, 91], [1760, 82.5], [1800, 76], [1840, 67], [1888, 56, 1], [1893, 64, 1], [1897, 170, 1], [1480, 170, 1]];
  return { belly: '#adadad', fade: 25, to: [[0, 80], [120, 100], [300, 105], [at(1500), 105], [cut, 112], [cut + 1, 290]], shapes: [{ c: '#a01a24', p: red.map(([c, ...p]) => [at(c), ...p]), closed: true }] };
}

/**
 * United: a grey belly, white over it, and a dark line between that white and the flank's, from under the nose to the cone; the cone's end
 * bare metal. @param {{ grey: Point[], line: Point[], to: Point[], cut?: number, ring?: number, base?: string, belly?: string, ink?: string, more?: import('./belly.mjs').Shape[] }} m
 * `cut`: from that column on the line climbs the tail as it is, and `to` follows the grey; `ring`, where the metal begins @returns {Plan}
 */
function united({ grey, line, to, cut, ring, base = '#ffffff', belly = '#cbcbcb', ink = '#00224a', more = [] }) {
  const end = grey[grey.length - 1], reach = [...to], shapes = /** @type {import('./belly.mjs').Shape[]} */ ([{ c: 'belly', p: [...grey, [END, end[1] + (end[0] < 2040 ? 9 : 0), 1], [END, -4, 1]] }, { c: ink, line }]);
  if (cut) { const over = grey.filter(p => p[0] >= cut - 40).map(([c, r]) => [c, r + 5]), i = over.findIndex(p => p[0] > cut), a = over[i - 1], b = over[i]; reach.push([cut + 1, a[1] + (b[1] - a[1]) * (cut - a[0]) / (b[0] - a[0])], ...over.slice(i)); }
  if (ring) { const r = reaches(reach, ring - 1); while (reach[reach.length - 1][0] >= ring - 1) reach.pop(); reach.push([ring - 1, r], [ring, 290]); shapes.push({ c: '#b8b8b8', p: [[ring + 1, -4, 1], [ring + 1, FAR, 1], [END, FAR, 1], [END, -4, 1]], closed: true }); }
  return { belly, base, to: reach, shapes: [...shapes, ...more] };
}
const A321_UAL = { cut: 1945, ring: 2029,
  to: [[0, 45], [66, 45], [104, 66], [135, 84], [200, 102], [280, 112], [400, 117], [700, 117], [780, 115], [806, 115], [807, 138.5], [943, 138.5], [944, 106], [1012, 102], [1200, 92], [1320, 95], [1400, 102], [1600, 122], [1760, 146], [1840, 160], [1945, 178]],
  grey: [[136, 0], [139, 12], [153, 34], [176, 49], [206, 59], [228, 64], [260, 70], [320, 77.4], [440, 85.7], [560, 89.3], [680, 92.5], [760, 92], [900, 84], [1040, 71.5], [1140, 59.5], [1200, 51], [1240, 47.7], [1280, 47.6], [1380, 51.6], [1520, 57.5], [1620, 67], [1680, 73], [1740, 82.5], [1780, 92], [1840, 111], [1920, 135], [1960, 147], [2000, 163], [2028, 171]],
  line: [[84, 0, 13], [86, 14, 13], [92.5, 30, 13], [100, 40, 13], [112, 50, 12.5], [128, 60, 11.5], [151, 70, 10.5], [188, 80.5, 10], [240, 90.3, 9.3], [320, 99.6, 8.6], [400, 104.6, 8.5], [560, 107.6, 8.5], [700, 108, 8.5], [820, 104, 8.5], [940, 97, 8.5], [1080, 88, 8.8], [1140, 81.5, 9], [1200, 77, 9.2], [1260, 76.4, 9.8], [1360, 81.5, 11], [1440, 89, 11], [1520, 96.7, 11], [1660, 112.8, 10.8], [1740, 124.5, 10.8], [1820, 139.7, 11], [1900, 153, 12], [1940, 161.8, 12.8], [1960, 168, 14]] };

/** where the library's Embraer picture, every regional jet's, has its dark cone's edge */
const CONE = [[1955, 100], [1963, 65], [1965.5, 30], [1965.6, 0]];
/** the end of a reach there, on a body whose cone begins so many columns further aft @param {number} [by] @returns {number[][]} */
const coned = (by = 0) => [[1958 + by, 72], ...CONE.slice(1).map(([c, r]) => [c + by, r])];
/** that picture where one paint goes from nose to cone: streaks and crosses along the keel, the wing's root as a grey box @param {string} belly @param {number} [by] the cone's place (coned) @returns {Plan} */
const regional = (belly, by) => ({ belly, to: [[0, 72], [600, 72], [601, 112], [1100, 112], [1101, 72], ...coned(by)] });
/** points moved from one regional jet's body to another's, by the two ends of the wing root's box on each picture @param {number[][]} pts @param {number[]} from @param {number[]} to */
const moved = (pts, [a, b], [c, d]) => pts.map(([x, ...p]) => [+(x < a ? x * c / a : x > b ? 2048 - (2048 - x) * (2048 - d) / (2048 - b) : c + (x - a) * (d - c) / (b - a)).toFixed(1), ...p]);
/**
 * United Express on that picture: the mainline's grey boat and dark line, their course from an E175's photographs; the picture had the grey
 * all over the nose and no line. @param {number} a the column of the wing's root ahead (754 on the E175) @param {number} b and aft (916) @param {number} [by] the cone's place (coned) @returns {Plan}
 */
function express(a, b, by = 0) {
  const at = (/** @type {number[][]} */ pts) => moved(pts, [754, 916], [a, b]);
  return united({ base: '#fafafa', to: [[0, 290], [20, 290], [26, 205], [38, 162], [50, 140], [66, 124], [90, 114], [120, 108], ...at([[690, 108], [691, 113], [1085, 113], [1086, 108], [1200, 103], [1500, 98], [1700, 98], [1800, 100], [1890, 112]]), [1930, 126], [1952 + by, 132], [1959 + by, 95], ...coned(by).slice(1)],
    line: [...at([[42, 0, 8], [43.5, 14, 8], [47.5, 32, 8], [55, 48, 8], [67, 62, 7.5], [84, 74, 7], [112, 83.5, 6.8], [172, 90.5, 6.6], [236, 93.5], [331, 96], [426, 98.3], [522, 99], [618, 99], [714, 98.2], [874, 95.5], [1050, 91], [1227, 86.2], [1323, 83.8], [1418, 81], [1545, 76.2], [1640, 73.6], [1735, 75], [1829, 84], [1891, 96.5]]), [1938, 112], [1970, 125]].map(p => (p[2] ? p : [p[0], p[1], 6.6])),
    grey: [...at([[74, 0], [76.5, 14], [83, 30], [95, 45], [113, 57], [140, 67], [172, 73.5], [236, 79.5], [331, 83.5], [426, 86], [522, 87], [618, 87], [714, 86.2], [874, 83.5], [1050, 79], [1227, 74.2], [1323, 71.8], [1418, 69], [1545, 63.5], [1640, 60], [1735, 60.5], [1829, 68], [1891, 79.5]]), [1938, 94], [1975, 107]] });
}

/** a reach for both sides, with starboard's higher in boxes: the holds' doors @param {number[][]} to @param {number[][]} boxes from, to, row @returns {{ port: Reach, star: number[][] }} */
const sides = (to, ...boxes) => ({ port: to, star: boxes.reduce((/** @type {number[][]} */ t, [a, b, row]) => [...t.filter(p => p[0] < a - 1), [a - 1, reaches(t, a - 1)], [a, row], [b, row], [b + 1, reaches(t, b + 1)], ...t.filter(p => p[0] > b + 1)], to) });
/** what stands with its lower end in the band, letters mostly, and would be cut there: drawn again on the one side that has it @param {string} c @param {Point[][]} port outlines, straight from point to point @param {Point[][]} star @returns {import('./belly.mjs').Shape[]} */
const feet = (c, port, star) => [port, star].flatMap((all, only) => all.map(p => ({ c, only, closed: true, p: p.map(([x, r]) => [x, r, 1]) })));
/**
 * American's title on the A319 and the A320 where the library's wing root, a grey box, lay over it: the letters' feet as the A321's picture
 * has them whole, moved by the title's own scale. @param {(x: number) => number} port the A321's column on this body @param {(x: number) => number} star
 * @param {number[]} i what the box had of the i, which stands at another place there @returns {import('./belly.mjs').Shape[]}
 */
const lettered = (port, star, [i0, i1]) => {
  const leg = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ r) => [[a, r], [b, r], [b, 141.5], [a, 141.5]], on = (/** @type {(x: number) => number} */ at, /** @type {number} */ up, /** @type {Point[][]} */ all) => all.map(p => p.map(([x, r]) => [+at(x).toFixed(1), +(r + up).toFixed(1)]));
  return feet('#475867', [leg(i0, i1, 127.7), ...on(port, 1.4, [leg(743.5, 757.2, 126.3),
    [[636.4, 141.5], [636.7, 139.5], [637.2, 137.5], [638.7, 135.5], [640.2, 133.5], [641.7, 131.5], [644, 129.5], [648.2, 127.5], [651, 126.5], [654.9, 125.5], [661, 124.8], [667, 124.8], [670, 125.5], [674.1, 126.5], [677.1, 127.5], [678.2, 129.1], [678.2, 134.7], [677.9, 136.1], [675.9, 136.5], [673.9, 135.8], [670, 134.7], [664, 134.2], [658.2, 134.8], [655.5, 135.8], [653.1, 137.7], [650.8, 139.7], [649.9, 141.5]],
    [[684.3, 141.5], [684.3, 137], [685.3, 134.5], [686.8, 132.5], [688, 130.5], [689.7, 128.5], [691.1, 127.5], [693.6, 126.5], [697, 125.4], [702, 124.8], [707, 125.4], [712.3, 126.5], [714.3, 127.5], [716.1, 128.5], [718.6, 130.2], [720.2, 130], [720.3, 126.4], [733.2, 126.4], [733, 134], [732.3, 137], [732.3, 141.5], [718.4, 141.5], [717.4, 139.5], [716.3, 137.5], [714.9, 136.5], [712.6, 134.5], [710.9, 133.6], [706.7, 133.1], [702.5, 133.6], [701, 134.5], [699.7, 135.5], [698.2, 137.5], [697.1, 139.5], [697.1, 141.5]]])],
  on(star, 0, [leg(648.5, 661.7, 126.6), leg(684.4, 697.7, 126.6), leg(719, 732.3, 126.6), [[738.4, 126.6], [752.5, 126.6], [759.2, 141.5], [745, 141.5]],
    [[606, 125.5], [614, 125.9], [619, 126.5], [623.9, 127.1], [625.4, 128.1], [626.4, 129.1], [628.3, 130.1], [629.7, 131.1], [630.9, 132.1], [632.1, 133.1], [633.3, 134.1], [634.1, 135.1], [634.5, 136.1], [635.5, 137.1], [636.2, 138.1], [636.6, 140.1], [637, 141.5], [621.6, 141.5], [621.4, 138.6], [619.7, 137.1], [617.4, 136.1], [614.7, 135.1], [609.7, 134.1], [606, 133.9]]]));
};
/** the row a reach has at a column @param {Reach} reach @param {number} x */
export function reaches(reach, x) {
  if (typeof reach === 'number') return reach;
  if (x <= reach[0][0]) return reach[0][1];
  for (let i = 1; i < reach.length; i++) { const [x0, r0] = reach[i - 1], [x1, r1] = reach[i]; if (x <= x1) return x1 === x0 ? r1 : r0 + (r1 - r0) * (x - x0) / (x1 - x0); }
  return reach[reach.length - 1][1];
}

/**
 * How far a drawing reaches that keeps to its shape's edge: `m` rows over the edge, nowhere under `low`, and in each box [from, to, row]
 * as high as that (a door's or the wing root's outline that the edge runs through goes whole). @param {Point[]} edge from nose to tail
 * @param {Reach} low @param {number[][]} [boxes] @param {number} [m] @returns {number[][]}
 */
function over(edge, low, boxes = [], m = 4) {
  const a = edge[0][0], b = edge[edge.length - 1][0], cols = [0, a - 1, b + 1, 2048, ...edge.map(p => p[0]), ...(typeof low === 'number' ? [] : low.map(p => p[0])), ...boxes.flatMap(([f, t]) => [f - 1, f, t, t + 1])];
  return [...new Set(cols)].sort((p, q) => p - q).map(x => [x, +Math.max(reaches(low, x), x < a || x > b ? 0 : reaches(edge, x) + m, ...boxes.map(([f, t, r]) => (x >= f && x <= t ? r : 0))).toFixed(1)]);
}

/**
 * Delta: a navy boat under the white, round at both ends, from behind the nose wheel to three quarters of the length and more.
 * @param {Point[]} boat its edge from the keel round to the keel @param {Plan['to']} to @param {Partial<Plan>} [more] @returns {Plan}
 */
/** the bare metal of the exhaust at the tail's end, right round, where the library had its lower half @param {number} col @returns {import('./belly.mjs').Shape} */
const exhaust = col => ({ c: '#6e6d6e', p: aft([[col, 0, 1], [col, 200, 1]]), closed: true });
const delta = (boat, to, more) => ({ belly: '#002c5e', base: '#ffffff', to, shapes: [{ c: 'belly', p: boat }], ...more });
/**
 * Delta's 767s: the library's paint has a shade under the wing and the tail, which goes softly, and dark blocks for a tail end, a twenty-fifth
 * of the body: the cone is white but for the exhaust's short dark end. @param {Point[]} boat @param {number[][]} to @param {number} soft the column where the soft edge ends @returns {Plan}
 */
const delta767 = (boat, to, soft) => delta(boat, to, { base: '#ebebe4', fade: [[0, 30], [soft, 30], [1965, 0], [2048, 0]], shapes: [{ c: 'belly', p: boat }, { c: '#46484c', p: aft([[2038, 0, 1], [2038, 200, 1]]), closed: true }] });
/** Delta Connection on the library's Embraer picture, whose belly was white: the same boat, its course from an E175's and a CRJ900's photographs @param {Point[]} boat @param {Partial<Plan>} [more]
 * @param {number[]} [at] where the wing root's box begins, behind the forward door; the shade the library has over that root as paint: from, full, to, gone;
 * and behind the aft door the one round the tailplane's root. Both go in a long soft end; the title's and the windows' dark goes over onto the white @param {number} [by] the cone's place (coned) */
const connection = (boat, more, [from, a, b, c, d, t] = [480, 540, 680, 1180, 1260, 1530], by = 0) => delta(boat, [...over(boat, [[0, 72], [from - 1, 72], [from, 112], [a, 112], [b, 177], [c, 177], [d, 130], [d + 38, 110], [d + 68, 96], [d + 69, 72], [t, 72], [t + 120, 112], [1920, 112], [2048, 112]], [], 5).filter(p => p[0] <= 1920), ...coned(by)],
  { base: '#fcfcfc', fade: [[a, 0], [b, 64], [c, 64], [d, 40], [d + 38, 22], [d + 68, 10], [d + 69, 0], [t, 0], [t + 120, 56], [1920, 56], [1958 + by, 30], [1966 + by, 0]], keep: strips(a, d, 113, 177), ...more });
/** and on its two Embraers the type's name (the smaller one's said 175 too) and a smear by the fin, off @param {number} door the aft door's end */
const unnamed = door => ({ clear: [[door + 4, 148, 1718, 180], [1556, 208, 1936, 256]] });
/** boxes side by side for `keep`, each narrow enough that a shade under the writing is even in it @param {number} a @param {number} b columns @param {number} r0 @param {number} r1 @returns {number[][]} */
function strips(a, b, r0, r1) { return Array.from({ length: Math.ceil((b - a) / 54) }, (_, i) => [a + 54 * i, r0, Math.min(b, a + 54 * (i + 1)), r1]); }
/** @type {Record<string, Point[]>} */
const DAL_BOAT = {
  a321ceo: [[130, 0], [131.5, 3], [137, 10], [150, 18.5], [172, 27.5], [205, 35.5], [260, 40.5], [340, 45], [440, 50.5], [560, 57], [680, 63.5], [780, 69], [880, 73.5], [980, 76], [1100, 77], [1220, 76.5], [1320, 74.5], [1400, 70.5], [1450, 65], [1490, 57.5], [1520, 49], [1545, 39], [1562, 28], [1573, 16], [1578, 6], [1579, 0]],
  a321neo: [[110, 0], [111.7, 3], [116.6, 12], [130.8, 22], [161.8, 32], [200, 38], [300, 44], [460, 48.5], [640, 54], [800, 58.5], [950, 63], [1100, 67], [1220, 71], [1320, 74], [1400, 74.5], [1450, 72.7], [1490, 68.5], [1525, 61], [1552, 49.5], [1572, 34.5], [1584, 20], [1589, 7], [1590, 0]],
  a319ceo: [[121, 0], [123, 4], [131, 14], [147, 26], [172, 38], [205, 48], [245, 55], [330, 62.5], [440, 67.5], [560, 71.5], [700, 73.5], [860, 74.5], [1040, 74.5], [1160, 73.5], [1260, 70], [1350, 64.5], [1410, 57], [1450, 49], [1480, 39.5], [1505, 27], [1520, 14], [1529, 4], [1531, 0]],
  a320ceo: [[153, 0], [156, 5], [165, 13], [184, 23], [215, 31], [260, 37], [340, 42.5], [460, 48.5], [600, 55.5], [740, 62.5], [860, 68.5], [960, 73], [1060, 76], [1160, 76.5], [1240, 75], [1310, 71], [1360, 64.5], [1400, 56], [1435, 45], [1462, 31.5], [1480, 18], [1489, 7], [1491, 0]],
  b752: [[88, 0], [89.5, 10], [93, 20], [100, 30], [112, 37], [136, 43.5], [180, 49], [260, 54.2], [340, 59.6], [480, 66.4], [620, 72.7], [760, 77.5], [900, 81], [1040, 84], [1140, 84.8], [1260, 82.8], [1400, 79.8], [1480, 76.7], [1540, 70.5], [1571, 61], [1590, 48], [1601, 33], [1607, 17], [1609, 0]],
  b753: [[76, 0], [77.5, 10], [81, 21], [89, 31], [104, 39], [142, 47], [210, 53], [290, 59.3], [430, 67.3], [530, 72.2], [670, 77.5], [830, 82], [990, 84.8], [1130, 85.6], [1270, 83.5], [1400, 81.5], [1510, 79.5], [1560, 76.7], [1600, 71.5], [1626, 64], [1645, 52], [1658, 36], [1665, 18], [1667, 0]],
  b763: [[210, 0], [211.5, 10], [216, 22], [225, 34], [242, 45], [272, 53], [320, 59.5], [400, 65.5], [510, 69.5], [640, 73], [780, 75.3], [940, 76], [1120, 75.5], [1300, 75], [1410, 74.6], [1470, 72], [1512, 66], [1543, 55.5], [1562, 41], [1572, 24], [1576, 9], [1577, 0]],
  b764: [[188, 0], [189.5, 10], [194, 23], [203, 35], [220, 46], [250, 54.5], [300, 61], [390, 66.5], [510, 70.5], [640, 74], [780, 76], [990, 76.3], [1200, 75.3], [1380, 75.3], [1480, 75], [1535, 71.5], [1575, 65], [1603, 54.5], [1620, 40.5], [1629, 24], [1633, 9], [1634, 0]],
  a333: [[195, 0], [196, 10], [200, 22], [209, 34], [225, 42.5], [260, 47.5], [340, 50.5], [430, 54], [510, 58.5], [580, 63.5], [650, 69], [730, 75.5], [810, 82], [910, 89.5], [1010, 93], [1110, 93.5], [1210, 90.5], [1310, 86.5], [1430, 80], [1480, 75.5], [1515, 69], [1545, 58], [1567, 42.5], [1583, 24], [1591, 10], [1594, 0]],
  a350: [[109, 0], [110, 12], [113, 20], [121, 27], [136, 32], [156, 36], [188, 40.5], [244, 45.5], [305, 50.3], [380, 55.2], [472, 60.2], [596, 65.3], [740, 70.3], [870, 73.3], [1010, 74.6], [1130, 74.3], [1264, 70.4], [1380, 65.3], [1492, 60.3], [1541, 55.3], [1566, 49.5], [1584, 40.5], [1597, 28.5], [1605, 14.5], [1608, 0]],
  b717: [[104, 0], [105.5, 9], [110, 17], [119, 24], [133, 28.5], [151, 31], [180, 32.8], [215, 34.5], [251, 36.3], [311, 39.5], [410, 44.5], [510, 50], [610, 56], [710, 62.5], [809, 68.5], [909, 74.3], [1000, 78.5], [1100, 81], [1200, 81], [1290, 77.5], [1360, 70.5], [1410, 61.5], [1448, 52], [1478, 43], [1507, 33], [1533, 21.5], [1550, 10], [1556, 0]],
  e175: [[143, 0], [146, 8], [159, 18], [190, 27], [223, 32], [296, 41], [370, 47], [444, 52.5], [518, 57.5], [592, 62.5], [666, 67], [778, 72.5], [900, 77.5], [1020, 82], [1130, 85.5], [1225, 87], [1290, 86], [1340, 81.5], [1379, 73], [1420, 58], [1455, 40.5], [1482, 23], [1497, 9], [1500, 0]],
  b738: [[104, 0], [105, 8], [109, 17], [117, 25.5], [128, 32], [142, 37.5], [160, 42.5], [180, 47.5], [203, 52.5], [230, 57], [260, 61], [300, 65], [340, 68.7], [400, 74.5], [460, 79.5], [520, 84.5], [600, 89.7], [680, 94.5], [740, 97.5], [820, 99.6], [900, 100.3], [1000, 99.5], [1080, 97], [1160, 92.3], [1260, 85.8], [1320, 81.7], [1380, 76.5], [1440, 70], [1480, 65.5], [1512, 60], [1540, 52], [1562, 43], [1582, 32.5], [1597, 21], [1606, 9], [1608, 0]],
  b739: [[95, 0], [96, 8], [100, 17], [107, 25], [117, 32], [130, 38.2], [145, 43.8], [160, 48.5], [180, 53.2], [204, 57.5], [232, 61], [264, 64], [300, 66.2], [340, 69], [400, 73.7], [460, 78], [520, 81.7], [600, 87.2], [680, 92], [740, 95.3], [820, 98.3], [900, 99.8], [1000, 99.6], [1080, 98], [1160, 93], [1260, 86.8], [1320, 83.3], [1380, 79.2], [1440, 73.8], [1480, 69.5], [1520, 64], [1550, 57.5], [1580, 48], [1603, 38], [1622, 26], [1634, 13], [1638, 4], [1639, 0]],
  crj900: [[136, 0], [138, 4], [146, 9], [161, 14], [184, 18.5], [215, 22], [260, 25.5], [320, 28.8], [383, 32], [470, 37], [566, 42.5], [640, 46.5], [730, 51], [831, 56], [920, 60.2], [1013, 64], [1120, 67], [1220, 68], [1310, 66.6], [1385, 62], [1432, 56.5], [1478, 50.5], [1526, 45], [1573, 40.5], [1616, 36.5], [1648, 32], [1674, 25.5], [1692, 16.5], [1702, 7], [1705, 0]]
};

/** @type {Record<string, Point[]>} */
const JBU_BOAT = {
  a320: [[60, 0], [62, 8], [65, 18], [71, 26], [81, 34], [98, 43], [122, 49.5], [160, 55], [210, 59.3], [280, 61.3], [420, 61.5], [800, 61.5], [1180, 61.5], [1290, 60.5], [1350, 58.8], [1411, 54.8], [1450, 49.5], [1483, 42.5], [1511, 34], [1532, 25], [1549, 15], [1560, 6], [1564, 0]],
  a321: [[50, 0], [52, 8], [55, 18], [61, 26.5], [71, 35], [85, 43], [105, 49.5], [141, 55], [190, 59], [260, 61], [400, 61.3], [900, 61.3], [1350, 61.3], [1430, 59.8], [1500, 55.8], [1545, 49], [1577, 41], [1601, 32], [1620, 22], [1632, 12], [1638, 4], [1639, 0]]
};
const jetblue321 = () => ({ belly: '#003779', base: '#ffffff', to: over(JBU_BOAT.a321, 40, [[51, 125, 62], [235, 345, 70], [686, 780, 86], [781, 943, 138.5], [944, 1040, 106], [1130, 1215, 80], [1390, 1425, 70], [1600, 1660, 68]]), shapes: [{ c: 'belly', p: JBU_BOAT.a321 }] });

/**
 * British Airways' Airbuses: one trace on three lengths. @param {number} a the column where the edge begins to fall @param {number} b where it
 * has come down to the picture's old strip along the keel @param {number} cone where the red one begins @param {number} [nose] the A320's length by this one's: the nose, where the
 * photographs' shade goes, is alike on all @returns {Plan}
 */
function bawBus(a, b, cone, nose = 1) {
  const at = (/** @type {number[][]} */ pts) => moved(pts, [1454, 1623], [a, b]);
  return { belly: '#1d1d67', base: '#efefef', to: [[0, 88], [60, 94], ...at([[600, 93], [1400, 92], [1480, 90], [1560, 84], [1600, 78], [1650, 72], [1652, 93]]), [cone - 42, 93], [cone - 36, 152], [2048, 152]],
    shapes: [{ c: 'belly', p: [[-4, 0, 1], [0, 45, 1], [20, 71], [40, 81], [80, 86], [140, 87], [300, 86.2], ...at([[600, 86], [1300, 86], [1400, 85], [1460, 81.5], [1512, 77], [1589, 67.5], [1635, 58], [1681, 42.5], [1713, 24.5], [1731, 10], [1738, 0]])] },
      { c: '#c8102e', p: aft([[cone, 0, 1], [cone, 200, 1]]), closed: true }], clear: [[76, 86, 122], [88, 122, 198], [76, 198, 256]].map(([x, r0, r1]) => [0, r0, x * nose, r1]) };
}
/**
 * and its 777s, the library's picture: the line runs level to the nose (a photograph; the picture's fell off there), and the red cone is
 * red to its end; the aircraft the picture was made on, an Emirates 777-300, leaves its registration and its "300". @param {Point[]} edge @param {Point[]} red the cone's edge @param {number[]} tail the columns from which the drawing goes over
 * the tailplane's marks, up the side and right round @param {number[][]} boxes @returns {Plan}
 */
const baw777 = (edge, red, [marks, side, round], boxes) => ({ belly: '#1d1d67', base: '#ffffff', to: over(edge, 66, [...boxes, [marks, side - 1, 152], [side, round - 1, 240], [round, 2048, 290]]),
  shapes: [{ c: 'belly', p: edge }, { c: '#e30000', p: aft(red), closed: true }], clear: [[0, 96, 35, 256]] });

/**
 * Alaska's 737s: grey under a level line, and at the tail green, light blue and blue bands, each narrower towards the keel, then navy to the
 * tail's end; the library's pictures had the bands cut off square under the belly, wheels, wells and wing roots, and grey plates for a tail.
 * @param {{ nose: Point[], leave: number[], green: Point[], light: Point[], blue: Point[], navy: Point[] }} at the grey's front end and where it
 * leaves its level (the column, then those at rows 70, 80 … 130), and the bands' front edges @param {string[]} paint green, light blue, blue, navy
 * @param {string} base the flank's white as the picture has it @param {Plan['to']} to @param {Partial<Plan> & { under?: import('./belly.mjs').Shape[] }} [more] `under`: what lies on that white first
 * @param {(x: number, r: number) => number} [star] starboard's column for port's @returns {Plan}
 */
function alaska({ nose, leave, green, light, blue, navy }, paint, base, to, { under = [], ...more } = {}, star) {
  const [from, ...up] = leave, grey = [...nose, [from - 60, 58], [from, 58.4], ...up.map((c, i) => [c, 70 + 10 * i])];
  const tip = (/** @type {Point[]} */ pts) => [...pts, [pts[pts.length - 1][0], FAR, 1], [END, FAR, 1], [END, pts[0][1], 1]];
  const shift = (/** @type {Point[]} */ pts) => (star ? pts.map(([x, r, ...c]) => [+star(x, r).toFixed(1), r, ...c]) : undefined);
  const one = (/** @type {string} */ c, /** @type {Point[]} */ pts, /** @type {boolean} */ whole) => ({ c, p: whole ? aft(pts) : tip(pts), ...(star && { star: whole ? aft(/** @type {Point[]} */ (shift(pts))) : tip(/** @type {Point[]} */ (shift(pts))) }), ...(!whole && { closed: true }) });
  return { belly: '#a1aab2', base, to, shapes: [...under, one('belly', grey, true), one(paint[0], green, false), one(paint[1], light, false), one(paint[2], blue, true), one(paint[3], navy, true)], ...more };
}
const ASA_900 = {
  nose: [[81, 0], [81.5, 10], [83, 20], [86, 30], [92, 39], [103, 47], [122, 53.5], [150, 57], [200, 58]], leave: [1195, 1257, 1291, 1323, 1356, 1387, 1414, 1440],
  green: [[1297, 54, 1], [1306, 62], [1320, 70], [1337, 80], [1363, 90], [1394, 100], [1420, 110], [1444, 120], [1463, 130]], light: [[1357, 67, 1], [1396, 80], [1413, 90], [1434, 100], [1453, 110], [1471, 120], [1488, 130]],
  blue: [[1252, 0], [1253, 10], [1257, 20], [1266, 30], [1279, 40], [1300, 50], [1330, 60], [1372, 70], [1405, 80], [1434, 90], [1462, 100], [1484, 110], [1503, 120], [1521, 130]],
  navy: [[1312, 0], [1313, 10], [1317, 20], [1326, 30], [1343, 40], [1372, 50], [1411, 60], [1442, 70], [1471, 80], [1494, 90], [1516, 100], [1535, 110], [1551, 120], [1564, 130]] };
const ASA_800 = {
  nose: [[100, 0], [100.5, 10], [102, 20], [105.5, 30], [112, 39], [124, 47], [144, 53.5], [172, 57], [215, 58]], leave: [1190, 1254, 1287, 1319, 1350, 1377, 1402, 1427],
  green: [[1264, 54, 1], [1274, 62], [1289, 70], [1315, 80], [1346, 90], [1376, 100], [1399, 110], [1421, 120], [1441, 130]], light: [[1336, 67, 1], [1375, 80], [1392, 90], [1414, 100], [1433, 110], [1450, 120], [1468, 130]],
  blue: [[1212, 0], [1213.5, 10], [1219, 20], [1231, 30], [1249, 40], [1274, 50], [1307, 60], [1352, 70], [1389, 80], [1417, 90], [1444, 100], [1468, 110], [1490, 120], [1512, 130]],
  navy: [[1262, 0], [1264, 10], [1272, 20], [1291, 30], [1332, 40], [1379, 50], [1411, 60], [1439, 70], [1463, 80], [1482, 90], [1500, 100], [1515, 110], [1528, 120], [1541, 130]] };
/** the library's own navy and white on its 737-900 and the MAX 9, and on the others, whose flank is a photograph's */
const ASA_NEW = ['#b0db87', '#44a7ca', '#107ab6', '#00416b'], ASA_OLD = ['#8eaf5f', '#56a6cb', '#246199', '#0d1f3f'];
/** the older pictures' starboard bands stand a hand's breadth or two ahead of port's: together again at the keel */
/** the flank's shade runs up into the picture's behind the wing and over it @param {number} a the wing root's box, from @param {number} b to @param {number} door */
const shade = (a, b, door) => [[0, 0], [a - 1, 0], [a, 18], [b, 18], [b + 1, 12], [door, 12], [door + 1, 0], [2048, 0]];
/** their flank is a photograph's, lighter from the belly up: over the wing's root too, or that stood there as a darker box @param {number} a @param {number} b its columns @returns {import('./belly.mjs').Shape[]} */
const lighter = (a, b) => /** @type {[string, number][]} */ ([['#bfbfbf', 77], ['#c3c3c3', 87], ['#c6c6c6', 97], ['#cacaca', 114]]).map(([c, r]) => ({ c, closed: true, p: [[a, r, 1], [b, r, 1], [b, 140, 1], [a, 140, 1]] }));
const ahead = (/** @type {number} */ by) => (/** @type {number} */ x, /** @type {number} */ r) => (x > 900 ? x - by * Math.min(1, r / 70) : x);

/** thin sills on starboard as port's doors have them @param {number[][]} doors from, to @param {number} row @returns {import('./belly.mjs').Shape[]} */
const sills = (doors, row) => doors.map(([a, b]) => ({ c: '#808080', w: 2.2, only: 1, line: [[a, row, 1], [b, row, 1]] }));
/**
 * United's 737s: its grey belly, the white over it and the dark line, from under the nose to the tailplane's root and on along the cone
 * (photographs); the library had plates at the nose, wells, wing roots, and a grey tail. @param {Point[]} grey @param {Point[]} line
 * @param {number[]} wing the wing root's box: from, to, row @param {number[]} door the aft door's sides and its sill's two rows
 * @param {number} crown where the fin's root begins on the crown, whose end the drawing would cut @param {number} [tail] the column from which the drawing goes right round @param {number[][]} [boxes] and what else goes @returns {Plan}
 */
function united737(grey, line, wing, [x0, x1, s0, s1], crown, tail = 1890, boxes = []) {
  const end = [...line.slice(0, -1)], to = over(end, [[0, 0], [line[0][0] - 7, 0], [line[0][0] - 6, 76], [200, 76]], [wing, [1813, tail, 192], ...boxes], 5.5).filter(p => p[0] <= tail);
  return { belly: '#d1d1d1', base: '#ffffff', to: [...to, [tail + 1, 290]], clear: [[crown, 234, tail + 1, 256]], shapes: [{ c: 'belly', p: [...grey, [END, 206, 1], [END, -4, 1]] }, { c: '#0c213a', line, w: 3.8 },
    { c: '#b8b8b8', p: [[2016, -4, 1], [2016, FAR, 1], [END, FAR, 1], [END, -4, 1]], closed: true },
    { c: '#d9dbe3', line: [[x0, 150, 1], [x0, s0 + 7], [x0 + 5, s0 + 3], [x1 - 4, s1 + 5], [x1, s1 + 10], [x1, 150, 1]], w: 3 }, { c: '#50535a', line: [[x0 - 1, s0 - 1, 1], [x1 + 1, s1 - 1, 1]], w: 3 }] };
}

/** the 737-800's and the MAX 8's line are one paint */
const UAL_800 = {
  grey: [[100, 0], [100.5, 14], [102.5, 25], [107, 34], [115, 42], [125, 48.5], [138, 55], [155, 62], [170, 67], [190, 71.5], [210, 75], [240, 78.3], [280, 80.6], [320, 83], [360, 85.4], [400, 87.8], [440, 89.7], [500, 91.7], [560, 93.2], [620, 93.4], [680, 90.8], [720, 88], [820, 81.5], [940, 73], [1060, 63], [1130, 56], [1180, 51], [1210, 49], [1240, 48.4], [1280, 50.3], [1320, 54], [1360, 58], [1400, 62], [1440, 67], [1480, 72], [1520, 76], [1560, 79.7], [1600, 82.8], [1640, 85], [1680, 87.5], [1720, 91.5], [1760, 98.3], [1800, 106], [1840, 113.5], [1870, 121], [1890, 128.5], [1915, 139], [1950, 156], [1995, 187], [2015, 201]],
  line: [[91, 0, 4.6], [91.5, 15, 4.6], [93, 26, 5], [95.5, 34, 5.6], [99, 40.5, 6.5], [104.5, 47, 7.5], [112, 54, 8], [120, 60.5, 7.5], [130, 66.5, 7], [140, 71, 6.4], [155, 76.2, 5.5], [170, 79.5, 5], [190, 82.6, 4.6], [210, 85.3, 4.3], [240, 88], [280, 90], [320, 92.2], [360, 94.6], [400, 97], [440, 98.8], [500, 100.4], [560, 102], [620, 102.2], [680, 99.6], [720, 96.7], [820, 90], [940, 82], [1060, 73.5], [1130, 67.5], [1180, 64], [1210, 62.7], [1240, 62.4], [1280, 63.7], [1320, 66.5], [1360, 69.8], [1400, 74], [1440, 78.8], [1480, 83.4], [1520, 87.5], [1560, 91.3], [1600, 94.9], [1640, 98.5], [1680, 102.5], [1720, 107.5], [1760, 113.6], [1800, 120.8], [1840, 128.6], [1870, 135], [1890, 141], [1915, 151], [1950, 169], [1995, 203], [2020, 220]] };

/**
 * Hawaiian's flower where it goes round under the tail: five petals, each a shape, joined to the picture's own under the aft doors.
 * @param {(x: number) => number} at the A330's column on this body @param {Point[]} dark the darkest petal's edge @returns {import('./belly.mjs').Shape[]}
 */
function pualani(at, dark) {
  const on = (/** @type {Point[]} */ pts) => pts.map(([x, ...p]) => [+at(x).toFixed(1), ...p]), light = '#d1b1e9', mid = '#be8cdf', deep = '#9968cb';
  return [{ c: light, p: aft(on([[1375, 0], [1376, 22], [1378.5, 42], [1383, 58.6], [1391, 69.7], [1402.5, 76], [1420.6, 78], [1442.8, 75.6], [1459.4, 71], [1476, 67.6, 1], [1468, 78], [1451, 86.4], [1431.7, 91.4], [1410, 94, 1], [1409.5, 110], [1410, 128]])) },
    { c: mid, p: aft(on([[1468, 0], [1469.4, 20], [1473.3, 39], [1480.3, 53], [1491.4, 62.8], [1506.7, 69], [1520.6, 69.6], [1537, 65.8], [1553.9, 58.6], [1570.3, 49, 1], [1559.4, 65.6], [1542.8, 76.7], [1523.3, 86.4], [1502.8, 90, 1], [1503, 108], [1504.4, 128]])) },
    { c: deep, p: aft(on([[1603.9, 0], [1604.7, 25], [1607, 50], [1610.8, 78], [1616.4, 103], [1631, 128]])) },
    { c: mid, p: on([[1669, 128, 1], [1687, 111], [1700, 95], [1708, 78, 1], [1707.5, 92], [1701, 108], [1690, 128, 1]]), closed: true }, { c: '#4a087c', p: aft(dark) }];
}
/** white under the windows, but for the doors' sills @param {number} row how far @param {number} low and at a door @param {number[][]} doors columns, from and to @returns {number[][]} */
const under = (row, low, doors) => [[0, row], ...doors.flatMap(([a, b]) => [[a - 1, row], [a, low], [b, low], [b + 1, row]])];

/**
 * Allegiant's two on its one trace, the chevron read on the photograph as [column, row] of the A320 and joined to the flank's own bands under the
 * windows. @param {(x: number) => number} at the body's own column @param {number[][]} to @param {Point[]} door the aft door's outline, whose sill the drawing takes in @returns {Plan}
 */
function allegiant(at, to, door) {
  const on = (/** @type {Point[]} */ pts) => pts.map(([x, ...p]) => [+at(x).toFixed(1), ...p]);
  const white = [[1274, 0], [1266, 12], [1248, 28], [1229, 42], [1208, 58], [1184, 76], [1163, 92], [1140, 106], [1108, 118], [1070, 130], [1050, 140]];
  const yellow = [[1274, 0, 1], [1266, 12], [1248, 28], [1229, 42], [1208, 58], [1184, 76], [1163, 92], [1140, 106, 1], [1166, 92], [1190, 80], [1218, 67], [1244, 55], [1274, 41], [1302, 29], [1325, 19], [1342, 9], [1350, 0, 1]];
  const blue = [[1400, 0], [1393, 14], [1375, 28], [1350, 42], [1322, 58], [1300, 70], [1280, 80], [1255, 92], [1222, 107], [1168, 130], [1147, 140]];
  return { belly: '#efefef', fade: 16, to, shapes: [{ c: '#f5801f', p: aft(on(white)) }, { c: '#f3d01c', p: on(yellow), closed: true }, { c: '#f3d01c', p: on([[1206, 114, 1], [1168, 130, 1], [1147, 140, 1], [1137, 140, 1], [1159, 130, 1]]), closed: true },
    { c: '#0061b0', p: aft(on(blue)) }, { c: '#e4e8ee', line: door, w: 3 }] };
}

/**
 * UPS on its one trace: where the white meets the gold and the gold the brown, both sides alike. @param {Point[]} gold @param {Point[]} brown
 * @param {number[]} at columns: the cargo door's sill on port, from and to; port's registration, from and to (starboard's was cut in two and goes).
 * The band goes on up the side to where the photograph has it whole, and behind it all is brown right round: a wing's flap, a tailplane's edge
 * and their shades lay there as paint @returns {Plan}
 */
const ups = (gold, brown, [sill, past, name, named]) => ({ belly: '#e9e9e9', fade: 26, to: {
  port: [[0, 112], [sill - 30, 112], [sill - 1, 104], [past + 1, 104], [past + 30, 128], [980, 128], [1100, 215], [1240, 290], [name - 90, 290], [name - 8, 141], [named + 4, 141], [named + 90, 290], [2048, 290]],
  star: [[0, 124], [980, 128], [1100, 215], [1240, 290], [2048, 290]] },
  shapes: [{ c: '#f39a12', p: aft(gold) }, { c: '#1d1719', p: aft(brown) }], clear: [[name - 90, 160, named + 90, 256, '#1d1719']] });

/**
 * Southwest: blue; the tail's stripes, yellow and red between silver lines, come together on the keel in points; the heart ahead of the wing.
 * The library's hulls had the bands as boxes there, the wing's root and wells as patches, on the older ones a grey plate round the tailplane.
 * @param {Point[][]} bands the fronts of the first silver line, the yellow, the second line, the red @param {number[][]} last the line behind the
 * red, up to the crown, its width in columns as third number @param {number[]} wing the wing root's columns @param {number[]} door how high the
 * drawing goes round the aft door: from this column to that one a row, up to the next column a row, and from the last one all round
 * @param {number[][]} holds starboard's doors: from, to, row @param {number} at the heart's column @param {number} long the body's metres @returns {Plan}
 */
function southwest(bands, last, [w0, w1], [d0, d1, r1, d2, r2, round], holds, at, long) {
  const to = [[0, 98], [56, 98], [57, 94], [94, 94], [95, 98], [620, 98], [640, 72], [w0 - 1, 72], [w0, 108], [w1, 108], [w1 + 1, 72], [d0, 72], [d0 + 1, r1], [d1, r1], [d2, r2], [round - 1, r2], [round, 290]];
  const { star } = sides(to, ...holds), line = last.map(([c, r], i) => (i ? [c, r] : [c, r, 1]));
  return { belly: '#324bb6', to: { port: to, star }, marks: heart(at, long / 2048, 0.0233),
    shapes: [...bands.map((p, i) => ({ c: ['#cccccc', '#ffbf27', '#cccccc', '#d5152e'][i], p: aft(p), closed: true })), { c: '#cccccc', p: aft(line), closed: true },
      { c: 'belly', p: aft(last.map(([c, r, w], i) => (i ? [c + w, r] : [c + w, r, 1]))), closed: true }] };
}

/** Sun Country: orange, and navy from under the wing on; the fairing is orange @param {number} at the column the trace cut the navy at @returns {Plan} */
const suncountry = at => ({ belly: '#f5481f', to: [[0, 0], [at - 118, 0], [at - 117, 66], [at + 59, 68], [at + 60, 0]], shapes: [{ c: '#19285d', p: [[at - 110, 0], [at - 103, 18], [at - 84, 33], [at - 50, 47], [at - 12, 57.5], [at + 30, 63.5], [at + 62, 68, 1], [at + 62, 0, 1]] }] });
/** the bulk door's sill on FedEx's freighters, on the port side alone: the outline's lower end, broken in the library's pictures; starboard's lies beyond the reach @param {number} a @param {number} b its columns @returns {import('./belly.mjs').Shape} */
const sill = (a, b) => ({ c: '#bcabd6', w: 3.2, only: 0, line: [[a, 74], [a, 58], [a + 1.2, 54.4], [a + 4.6, 52.8], [(a + b) / 2, 52.6], [b - 4.6, 52.8], [b - 1.2, 54.4], [b, 58], [b, 74]] });
/**
 * FedEx's white underneath, for the pictures that were the 767's, stretched: that one's grey boat off, and with it the wells and wheels.
 * @param {Point[]} purple the tail's front edge from the keel up @param {number[]} wing the wing root's columns @param {number[]} door starboard's
 * aft door, which the grey ran over @param {number} cone where that picture's black end begins @param {number[]} bulk the bulk door's columns, on port
 * @param {(number | string)[]} dash a white one in the purple, the sill of a door that isn't there @returns {Plan}
 */
function fedex(purple, [w0, w1], [d0, d1], cone, [b0, b1], dash) {
  const to = [[0, 0], [50, 0], [51, 66], [250, 66], [w0 - 1, 60], [w0, 97], [w1, 97], [w1 + 1, 64], [1690, 64], [1700, 122], [cone, 122], [cone + 1, 290]];
  return { belly: '#c4c4c4', fade: 10, to: { port: to, star: sides(to, [d0, d1, 112]).star }, shapes: [{ c: '#230065', p: aft(purple), closed: true }, { c: '#b4b4b4', p: aft([[2034, 0, 1], [2034, 200, 1]]), closed: true }, sill(b0, b1)], clear: [dash] };
}

const RYANAIR = /** @type {Plan} */ ({ belly: '#1c2c5e', base: '#dba323',
  to: [[0, 0], [99, 0], [106, 14], [118, 32], [135, 48], [160, 62], [200, 75], [250, 84], [300, 88.5], [360, 94], [400, 96.5], [450, 99.5], [500, 101.5], [560, 104.5], [620, 106.5], [680, 108.5], [740, 110], [780, 113], [1110, 113], [1125, 112], [1240, 112], [1241, 100], [1626, 100], [1627, 66], [1694, 66], [1695, 100], [1840, 100], [1841, 0]],
  shapes: [{ c: 'belly', p: [[117.5, 0], [118.5, 9], [121, 16], [125, 23], [131, 30], [140, 37], [150.5, 44], [163, 51], [178.5, 58], [201, 65], [233, 72], [285, 79], [356, 85.5], [400, 89.5], [450, 92.5], [500, 95], [560, 97.5], [620, 99.8], [680, 101.8], [740, 103.6], [800, 105], [900, 106.5], [1000, 107.3], [1130, 107.6], [1180, 107.9], [1240, 108.5], [1700, 108.5, 1], [1900, 108.5, 1], [1900, 0, 1]] }] });

/** a patch on the keel with an elliptic end fore and aft: [on the keel, at its edge, at its edge, on the keel] @param {number[]} at @param {number} row its edge @returns {Point[]} */
const patch = ([a, b, c, d], row) => { const arc = (/** @type {number} */ end, /** @type {number} */ full) => [0, 0.2, 0.4, 0.6, 0.8, 1].map(t => [+(full + (end - full) * Math.cos(t * Math.PI / 2)).toFixed(1), +(row * Math.sin(t * Math.PI / 2)).toFixed(1)]);
  return [...arc(a, b), [b + 30, row], [c - 30, row], ...arc(d, c).reverse()]; };
/**
 * Transavia's belly: white, a dark red patch ahead of the wing, the wing's root green (the fairing's flat colour), a navy one behind it.
 * @param {string} red @param {string} navy @param {number} row their upper edge @param {number[]} ahead the red's columns (patch) @param {number[]} behind the navy's, from under
 * the fairing: its start, at its edge, on the keel @param {Partial<Plan>} rest @param {import('./belly.mjs').Shape[]} more @returns {Plan}
 */
const transavia = (red, navy, row, ahead, [e, f, g], rest, ...more) => ({ belly: '#00b47e', base: '#fafafa', to: 104, ...rest,
  shapes: [{ c: red, p: patch(ahead, row) }, { c: navy, p: [[e, 0, 1], [e, row, 1], ...patch([e, e, f, g], row).slice(7)] }, ...more] });

const ACA_MAX = /** @type {Plan} */ ({ belly: '#22222a', base: '#ebebeb', fade: [[0, 20], [1300, 20], [1310, 6], [1850, 6], [1900, 20], [2048, 20]], to: {
  port: [[0, 130], [200, 130], [210, 118], [600, 118], [680, 134], [1300, 134], [1700, 130], [1780, 160], [1850, 190], [2048, 200]],
  star: [[0, 130], [200, 130], [210, 118], [560, 118], [680, 134], [1310, 136], [1696, 136], [1720, 144], [1850, 180], [2048, 200]] },
  keep: [[76, 92, 112, 130], [215, 92, 316, 118], [330, 66, 414, 118], [1440, 94, 1632, 120, 0], [1636, 78, 1720, 130, 0]],
  shapes: [{ c: 'belly', p: [[92, 0], [93.5, 10], [99, 20], [108, 28], [119, 33.5], [130, 37.5], [143, 41], [160, 45], [180, 48], [200, 50.5], [230, 53], [260, 54.5], [300, 55.5], [340, 56], [400, 56], [1330, 56], [1380, 55.6], [1430, 53.8], [1480, 49.5], [1520, 43], [1550, 34.5], [1572, 23], [1584, 11], [1588, 0]] }] });
/** the port aft door's sill on Transavia's 737-800, which the drawing went over @type {import('./belly.mjs').Shape} */
const TRA_DOOR = { c: '#2b2b2e', w: 3, only: 0, line: [[1655.5, 106], [1655.5, 98], [1658, 94.5], [1662, 93.3], [1688, 92.2], [1691, 94.5], [1691.8, 98], [1691.8, 106]] };
const TRA_737 = transavia('#92142d', '#002150', 55, [321, 383, 610, 647], [1150, 1505, 1531], { fade: 14, to: [[0, 104], [1716, 104], [1790, 205], [2048, 205]], keep: [[1730, 108, 1786, 150, 1]] }, TRA_DOOR);
/** just under the navy line on KLM's E175, whose aft door's sill reaches under it @type {Reach} */
const KLM_E175 = [[0, 71], [160, 71], [200, 72.5], [250, 75], [300, 79], [350, 84], [400, 89], [450, 94.5], [500, 100], [600, 106.5], [700, 110], [800, 111.5], [900, 112.5], [1200, 112.5], [1300, 111.5], [1400, 109.5], [1450, 108], [1490, 105], [1556, 100], [1600, 95], [1640, 89], [1690, 89], [1750, 90], [2048, 90]];

/** the library's 777-300ER has its cone's end light grey on one side only @type {import('./belly.mjs').Shape} */
const CONE_77W = { c: '#e1e1e1', p: aft([[2009, 0, 1], [2009, 200, 1]]), closed: true };
/**
 * ANA's grey, to a level line. @param {string} grey @param {Point[]} edge @param {Plan['to']} to @param {number[]} hard between these columns the drawing ends at the blue
 * stripe, without a soft end @param {Partial<Plan> & { cone?: boolean, star?: Point[], under?: import('./belly.mjs').Shape[] }} rest `cone`: the 777-300ER's grey one; `star`: starboard's own edge;
 * `under`: what lies above the grey @returns {Plan}
 */
const ana = (grey, edge, to, [a, b], { cone, star, under = [], ...rest }) => ({ belly: grey, base: '#eceef1', to, fade: [[0, a ? 12 : 0], [a - 12, a ? 12 : 0], [a, 0], [b, 0], [b + 60, b < 2048 ? 12 : 0], [2100, b < 2048 ? 12 : 0]], shapes: [...under, { c: 'belly', p: edge, ...(star && { star }) }, ...(cone ? [CONE_77W] : [])], ...rest });
const ANA_321 = ana('#b0b4b9', [[7, 0], [10, 38], [20, 67], [30, 74.5], [40, 78], [60, 81.5], [100, 83.5], [160, 84.3], [400, 84.3], [1380, 85], [1440, 84.8], [1500, 83], [1550, 79.5], [1600, 73.5], [1650, 64.5], [1690, 55], [1720, 45], [1742, 34], [1758, 21], [1765, 9], [1767, 0]],
  [[0, 106], [92, 106], [106, 84.9], [720, 84.9], [1190, 104], [1200, 104], [1480, 112], [1712, 112], [1790, 130], [1850, 160], [2048, 190]], [106, 1191], { keep: [[1480, 84, 1711, 112], [1712, 66, 1790, 106, 1]] });

// LS-514. Continue the stripe between its two visible ends on EVA's
// 787s. The -10 has more cylindrical fuselage forward of the wing.
// Stop below the windows and before the painted tail cone on both.
const eva787 = (/** @type {boolean} */ long) => {
  const lead = long ? [[428, 87], [560, 96], [676, 104]] : [[478, 87], [608, 96], [723, 103]];
  const aft = long ? [[1190, 103], [1290, 100], [1440, 95]] : [[1160, 103], [1260, 100], [1430, 93]];
  // Of the two rows at the wing, use the one that keeps the thin
  // stripe after ETC1S encoding on each donor (edge.log on LS-514).
  const centre = long ? 104 : 103;
  const edge = [...lead, [800, centre], [1070, centre], ...aft];
  return {
    belly: '#001a0b',
    to: [[130, 0], [147, 30], [400, 65], [lead[0][0]-1, 75], [lead[0][0], 100],
      [650, 112], [1290, 112], [aft[2][0], 105], [aft[2][0]+1, 76], [1610, 70], [1740, 42], [1741, 0]],
    shapes: [
      { c: '#ffffff', closed: true, p: [[lead[0][0], 115, 1], ...edge.map(([x,y], i) => [x,y, +(i === 0 || i === edge.length-1)]), [aft[2][0], 115, 1]] },
      { c: '#e75309', line: edge, w: 7 }
    ]
  };
};

/** @type {Record<string, Plan>} */
export const PLANS = {
  // LS-514. The Air Canada A320's port side carries the uninterrupted
  // curve. The other side had a square end and a pale line on the keel.
  'a320ceo|ACA': { belly: '#000000', base: '#ffffff', to: [[0, 74], [840, 74], [930, 88], [1130, 88], [1210, 74], [1624, 74], [1625, 0]],
    shapes: [{ c: 'belly', p: [[34, 0], [37, 22], [48, 37], [64, 49], [90, 58], [120, 64], [160, 67], [300, 69], [1350, 69],
      [1400, 65], [1460, 60], [1500, 53], [1540, 44], [1560, 38], [1580, 30], [1590, 24], [1600, 18], [1608, 0]] }] },
  // Jazz's shared library seam, pale through the fairing and the gear.
  'crj900|ACA': { belly: '#181b1e', to: [[0, 98], [68, 94], [170, 78], [320, 72], [850, 80], [1000, 89],
    [1160, 89], [1230, 78], [1450, 75], [1520, 68], [1600, 61], [1612, 61], [1616, 110],
    [1640, 115], [1680, 135], [1728, 135], [1729, 61], [1740, 61], [1741, 0]],
    // At the aft end the projection includes a black rectangle under
    // the starboard pylon. Follow the port outline on both sides.
    shapes: [{ c: '#ffffff', closed: true, p: [[1600, 61, 1], [1650, 47], [1680, 32], [1700, 22], [1712, 11], [1716, 0, 1],
      [1742, 0, 1], [1742, 139, 1], [1600, 139, 1]] }] },
  'b787-9|EVA': eva787(false), 'b787-10|EVA': eva787(true),
  // American: silver like the flank; the lower red stripe comes down under the tail and is cut straight before the cone
  'b787-9|AAL': american(1551, 1893), 'b787-8|AAL': american(1498, 1881), 'b777-200er|AAL': american(1559, 1899), 'b777-300er|AAL': american(1627, 1921),
  // the Airbuses wear a grey stripe under the red one, a U about the keel
  'a319ceo|AAL': { belly: '#ccccd4', to: [[0, 100], [760, 100], [764, 106], [808, 106], [809, 138], [935, 138], [936, 100], [1032, 98], [1033, 66], [1750, 66], [1800, 56], [1880, 56]],
    shapes: [...lettered(x => 825.5 + (x - 636.5) * 0.9067, x => 835.2 + (x - 648.5) * 0.898, [806, 812.1]), { c: '#a0a1a0', p: [[1693, 0], [1688, 10], [1681, 20], [1668, 30], [1647, 40], [1622, 50], [1587, 60], [1541, 70], [1500, 77, 1], [1575, 80, 1], [1625, 70], [1661, 60], [1693, 50], [1713, 40], [1731, 30], [1742, 20], [1748, 10], [1752, 0]] },
      { c: '#f22413', p: [[1837, 0], [1835, 10], [1830, 20], [1823, 30], [1811, 40], [1797, 50], [1777, 60], [1754, 70, 1], [1858, 70, 1], [1855, 30], [1855, 0]], star: [[1837, 0], [1835, 10], [1830, 20], [1823, 30], [1811, 40], [1797, 50], [1777, 60], [1754, 70, 1], [1872, 70, 1], [1861, 28], [1855, 0]] }] },
  'a320ceo|AAL': { belly: '#ccccd4', to: [[0, 100], [680, 100], [690, 106], [728, 106], [729, 138], [881.5, 138], [882, 100], [1001, 98], [1002, 66], [1780, 66], [1825, 58], [1900, 58]],
    shapes: [...lettered(x => 745.7 + (x - 636.5) * 1.1387, x => 757.9 + (x - 648.5) * 1.128, [728, 731.4]), { c: '#a0a1a0', p: [[1728, 0], [1724, 10], [1718, 20], [1706, 30], [1687, 40], [1665, 50], [1633, 60], [1592, 70], [1550, 77, 1], [1620, 80, 1], [1667, 70], [1699, 60], [1728, 50], [1746, 40], [1763, 30], [1772, 20], [1778, 10], [1781, 0]] },
      { c: '#f22413', p: [[1858, 0], [1856, 10], [1852, 20], [1845, 30], [1835, 40], [1822, 50], [1804, 60], [1783, 70, 1], [1877, 70, 1], [1874, 40], [1874, 0]], star: [[1858, 0], [1856, 10], [1852, 20], [1845, 30], [1835, 40], [1822, 50], [1804, 60], [1783, 70, 1], [1889, 70, 1], [1879, 28], [1874, 0]] }] },
  'a321ceo|AAL': { belly: '#ccccd4', to: [[0, 100], [780, 100], [781, 104], [811, 104], [812, 138.5], [943, 138.5], [944, 100], [1036, 98], [1040, 66], [1060, 80], [1560, 80], [1584, 94], [1613, 94], [1661, 92.5], [1704, 86], [1733, 80.5], [1784, 71], [1820, 61], [1842, 50.5], [1843, 101.5], [1870, 94], [1900, 85], [1930, 75], [1967, 63], [1968, 40]],
    shapes: [{ c: '#a0a1a0', p: [[1717, 0], [1714, 9], [1708, 18], [1695, 28], [1680, 37], [1655, 47], [1620, 57], [1574, 68, 1], [1588, 78, 1], [1645, 71], [1693, 62], [1727, 53], [1753, 44], [1772, 35], [1786, 26], [1795, 17], [1800, 9], [1802, 0]] },
      { c: '#f22413', p: [[1880, 0], [1878, 10], [1875, 20], [1869, 30], [1858, 40], [1843, 50], [1820, 60, 1], [1820, 104, 1], [1838, 100], [1870, 91], [1900, 82], [1930, 72], [1967, 60, 1], [1966, 0]] }] },
  'a321neo|AAL': { belly: '#ccccd4', to: [[0, 106], [811, 106], [812, 138.5], [943, 138.5], [944, 106], [1600, 106], [1625, 104], [1648, 100], [1655, 84], [1712, 82], [1745, 82], [1770, 76], [1795, 69], [1815, 62], [1830, 53], [1843, 44], [1853, 34], [1861, 18], [1864, 0], [1896, 0], [1897, 46], [1908, 46], [1914, 41], [1923, 27], [1927, 11], [1928, 0]],
    shapes: [{ c: '#dfdfdf', p: [[1553, 0], [1554, 12], [1557, 28], [1562, 40], [1570, 50], [1578, 62], [1591, 80], [1610, 100], [1630, 120, 1], [1884, 120, 1], [1884, 0, 1]] },
      { c: '#c3cbd3', p: [[1717, 0], [1714, 10], [1708, 20], [1695, 30], [1680, 40], [1655, 50], [1620, 59], [1582, 66, 1], [1601, 90.5, 1], [1652, 80.5], [1693, 70.5], [1727, 60], [1753, 50], [1772, 40], [1786, 30], [1795, 20], [1799, 10], [1802, 0]] },
      { c: '#ec1e26', p: [[1888, -4, 1], [1935, -4, 1], [1935, 60, 1], [1888, 60, 1]], closed: true }] },
  'e175|AAL': regional('#ccccd4'), 'e170|AAL': regional('#ccccd4', -4.5), 'crj900|AAL': regional('#ccccd4', 5), 'erj145|AAL': regional('#ccccd4', -11),

  // United
  'a321neo|UAL': { ...united(A321_UAL), clear: [[414, 113, 438, 124]] }, 'a321ceo|UAL': { ...united(A321_UAL), clear: [[414, 113, 438, 124]] },   // the rest of a red ring
  'a319ceo|UAL': united({ cut: 1950, ring: 2027,
    to: [[0, 50], [28, 50], [60, 76], [90, 90], [120, 97], [160, 103], [240, 110], [262, 111], [348, 111], [349, 117], [420, 119], [700, 119], [706, 121], [707, 134], [812, 134], [822, 138], [884, 138], [885, 107], [1000, 105], [1100, 98], [1200, 93], [1320, 92], [1400, 97], [1600, 113], [1700, 128], [1760, 141], [1860, 160], [1900, 171], [1912, 184], [1948, 188]],
    grey: [[89, 0], [90, 10], [93, 20], [99, 30], [109, 40], [126, 50], [145, 58], [170, 66], [220, 74.5], [300, 83], [380, 87.7], [520, 90.5], [680, 92], [780, 89], [900, 80], [1000, 66], [1100, 54], [1180, 50], [1260, 50], [1340, 51.8], [1460, 56], [1580, 65.2], [1660, 73], [1740, 85.6], [1800, 102.4], [1880, 126], [1940, 145.8], [1980, 162], [2000, 175], [2012, 191]],
    line: [[45, 0, 13], [46.5, 12, 13], [50, 25, 13.5], [56.5, 40, 14], [63, 50, 13.5], [74, 60, 12.5], [92, 70, 12], [120, 80.5, 11], [160, 90.2, 10], [240, 99.5, 9], [320, 104.6, 8.6], [420, 107.4, 8.5], [560, 109, 8.5], [700, 108, 8.5], [820, 103, 8.5], [940, 95.5, 8.5], [1060, 86.5, 8.8], [1130, 81, 9], [1200, 78.2, 9.5], [1270, 79, 10], [1400, 88, 10.8], [1500, 95.8, 10.8], [1600, 105.5, 10.8], [1680, 116.2, 11], [1760, 130.5, 11.5], [1860, 150, 12], [1900, 158, 12.5], [1940, 168, 14], [1960, 176, 15.5]], more: feet('#00349f', [[[842, 134], [884.5, 134], [884.5, 139.5], [842, 139.5]]], [[[829, 134], [849, 134], [849, 136.6], [851.5, 139.5], [829, 139.5]]]) }),
  'a320ceo|UAL': united({ cut: 1990, ring: 2026,
    to: [[0, 50], [60, 50], [80, 62], [100, 70], [130, 80], [164, 88], [200, 93], [260, 101], [340, 107], [411, 109], [412, 114], [438, 114], [439, 110], [500, 111], [680, 113], [719, 114], [720, 138.5], [884, 138.5], [885, 106], [1080, 95], [1200, 85], [1320, 87], [1460, 95], [1600, 105], [1740, 119], [1840, 134], [1900, 147], [1940, 155], [1990, 170]],
    grey: [[132, 0], [135, 10], [139.5, 20], [149, 30], [165, 40], [187, 50], [210, 57], [240, 63.1], [300, 71], [360, 76], [500, 82.5], [600, 85], [700, 86], [800, 82], [920, 72], [1040, 57], [1120, 48], [1200, 45], [1280, 45.4], [1380, 47], [1500, 49.6], [1640, 56], [1720, 61.5], [1800, 71.5], [1860, 84], [1900, 94.6], [1960, 112.1], [2000, 125], [2026, 135]],
    line: [[83, -10, 14], [81.5, 0, 14], [83, 10, 14], [86, 20, 14], [92, 30, 14], [101, 40, 14], [114, 50, 13.5], [133, 60, 12.5], [164, 70, 11.5], [200, 79.1, 10], [260, 88.5, 9.2], [340, 95.8, 8.6], [500, 100.6, 8.5], [640, 102.4, 8.5], [760, 101, 8.5], [880, 95, 8.5], [1000, 86.5, 8.8], [1100, 79, 9], [1180, 73.5, 9.5], [1250, 72.2, 10.3], [1320, 74, 10.7], [1460, 82.5, 11], [1580, 89.8, 11.2], [1680, 98.3, 11.8], [1760, 108.5, 13], [1840, 121.5, 14.5], [1900, 131.5, 15.3], [1940, 140.8, 15.6], [1970, 148.6, 16.5], [2000, 160.5, 21]], more: feet('#00349f', [[[762, 133], [828.5, 133], [828.5, 139.5], [762, 139.5]], [[861, 133], [884.5, 133], [884.5, 139.5], [861, 139.5]]],
      [[[754.3, 133], [772, 133], [780.5, 139.5], [754.3, 139.5]], [[812, 133], [829.7, 133], [829.7, 139.5], [812, 139.5]], [[868.5, 139.5], [871, 137.9], [873, 136.3], [875.5, 134.9], [879, 133.4], [882.5, 132.1], [885.5, 131.2], [885.5, 139.5]]]) }),
  // the 777s wear the 2019 paint on the fin; the picture had a level line of the paint before it: the line's course is N2749U's
  'b777-300er|UAL': united({ base: '#fafafa', to: [[0, 100], [90, 100], [180, 106], [240, 110], [360, 116], [440, 119], [700, 120], [1130, 120], [1131, 106], [1500, 106], [1640, 104], [1760, 106], [1800, 110], [1870, 121], [1920, 135], [1960, 149], [2000, 166], [2048, 190]],
    line: [[90, 0, 7], [91, 14, 7], [94, 32, 6.5], [101, 47, 6], [113, 57.5, 5.5], [130, 65.1], [150, 72.2], [179, 80.3], [213, 87.3], [249, 94], [285, 99.2], [320, 102.9], [355, 105.7], [410, 109.2], [468, 112.1], [523, 113.5], [577, 114.4], [640, 114.6], [690, 113.8], [744, 112], [860, 104.5], [980, 94.5], [1100, 84], [1175, 79], [1229, 76.5], [1284, 75.7], [1338, 76.3], [1392, 78], [1447, 80.8], [1501, 84.4], [1555, 87.8], [1610, 90.1], [1664, 92], [1718, 94.3], [1773, 97.5], [1809, 100.4], [1845, 104.8], [1880, 113], [1920, 126], [1960, 141.5], [2000, 158], [2048, 181]].map(p => (p[2] ? p : [...p, 5])),
    grey: [[122, 0], [124, 12.1], [131, 28.6], [145, 44.5], [167, 57.9], [200, 69.3], [249, 80.8], [320, 90.9], [410, 97.8], [523, 102.3], [640, 103.4], [744, 101], [860, 93.5], [980, 83.5], [1100, 73], [1175, 68], [1229, 65.5], [1284, 64.7], [1338, 65.3], [1392, 67], [1447, 69.8], [1501, 73.4], [1555, 76.6], [1610, 78.7], [1664, 80.2], [1718, 82.1], [1773, 85], [1845, 91.3], [1920, 111.5], [2000, 142], [2048, 164]] }),
  'b777-200er|UAL': united({ base: '#fafafa', to: [[0, 100], [90, 100], [200, 106], [270, 110], [390, 116], [470, 119], [660, 120], [1130, 120], [1131, 106], [1500, 106], [1590, 104], [1740, 106], [1800, 110], [1870, 121], [1920, 135], [1960, 149], [2000, 166], [2048, 190]],
    line: [[104, 0, 7], [105, 14, 7], [109, 32, 6.5], [117, 47, 6], [131, 57.5, 5.5], [151, 65.1], [173, 72.2], [204, 80.3], [239, 87.3], [277, 94], [315, 99.2], [351, 102.9], [388, 105.7], [447, 109.2], [503, 112.1], [550, 113.5], [597, 114.4], [650, 114.6], [694, 113.8], [744, 112], [855, 104.5], [978, 94.5], [1106, 84], [1181, 79], [1235, 76.5], [1289, 75.7], [1343, 76.3], [1397, 78], [1451, 80.8], [1505, 84.4], [1559, 87.8], [1613, 90.1], [1667, 92], [1720, 94.3], [1775, 97.5], [1811, 100.4], [1846, 104.8], [1881, 113], [1920, 126], [1960, 141.5], [2000, 158], [2048, 181]].map(p => (p[2] ? p : [...p, 5])),
    grey: [[141, 0], [143.5, 12.1], [152, 28.6], [168, 44.5], [193, 57.9], [229, 69.3], [280, 80.8], [354, 90.9], [447, 97.8], [550, 102.3], [650, 103.4], [744, 101], [855, 93.5], [978, 83.5], [1106, 73], [1181, 68], [1235, 65.5], [1289, 64.7], [1343, 65.3], [1397, 67], [1451, 69.8], [1505, 73.4], [1559, 76.6], [1613, 78.7], [1667, 80.2], [1720, 82.1], [1775, 85], [1846, 91.3], [1920, 111.5], [2000, 142], [2048, 164]] }),
  'b787-9|UAL': united({ ink: '#12264a', ring: 1974,
    to: [[0, 40], [96, 40], [118, 50], [140, 62], [165, 72], [200, 82], [240, 88], [340, 96], [440, 102], [540, 107], [640, 109], [655, 109], [656, 116], [1150, 116], [1151, 100], [1175, 98], [1200, 91], [1300, 88], [1480, 96], [1560, 102], [1720, 111], [1780, 118], [1840, 131], [1880, 147], [1920, 174], [1940, 200], [1952, 228], [1960, 290], [1973, 290]],
    line: [[98, 0, 11], [99.5, 10, 11], [104.5, 20, 10], [115, 30, 9], [132, 40, 8], [157, 50, 7], [189, 60, 6], [237, 70, 5], [340, 84.8], [440, 92], [540, 97.6], [640, 99.6], [720, 99.6], [820, 97.2], [940, 91.5], [1060, 85], [1160, 80], [1240, 76.5], [1310, 76.4], [1400, 79.6], [1480, 84.6], [1560, 91.7], [1640, 95.8], [1720, 101], [1780, 108], [1830, 119], [1860, 128.5], [1890, 142], [1920, 163.5], [1940, 189], [1950, 209], [1957, 233], [1960, 260]].map(p => (p[2] ? p : [...p, 4.4])),
    grey: [[105, 0], [107, 10], [113, 20], [127, 30], [150, 40], [177, 50], [214, 60], [272, 70], [380, 83.9], [500, 91.4], [620, 95.4], [720, 95.6], [820, 92.8], [940, 87], [1060, 80], [1160, 74.4], [1240, 70.6], [1310, 70.4], [1400, 73.4], [1480, 78.6], [1560, 85.6], [1640, 89.6], [1720, 94.2], [1780, 100.6], [1830, 110], [1860, 118.5], [1890, 131], [1920, 149.5], [1945, 175], [1958, 200], [1966, 228], [1970, 262]] }),
  'b787-10|UAL': united({ ink: '#12264a', ring: 1980,
    to: [[0, 40], [88, 40], [106, 50], [130, 62], [155, 72], [190, 82], [230, 90], [300, 96], [500, 107], [600, 109], [601, 116], [1090, 116], [1165, 116], [1166, 98], [1200, 92], [1260, 88], [1360, 88], [1520, 95], [1600, 101], [1700, 107], [1780, 115], [1820, 122], [1860, 133], [1890, 145], [1920, 164], [1940, 184], [1955, 215], [1966, 290], [1979, 290]],
    line: [[90, 0, 11], [91.5, 10, 11], [96.5, 20, 10], [106, 30, 9], [120, 40.4, 8], [140, 49.6, 7], [180, 62.1, 6], [230, 73.5, 5], [300, 83.5], [400, 92], [500, 97.7], [600, 99.8], [700, 99.6], [820, 96.8], [940, 91.5], [1060, 85.5], [1160, 80.5], [1250, 76.4], [1330, 76.2], [1420, 78.8], [1520, 84.4], [1600, 90.8], [1700, 96.6], [1780, 104.4], [1820, 111.8], [1860, 123], [1890, 135], [1920, 154.5], [1950, 189.5], [1960, 212], [1966, 236], [1968, 260]].map(p => (p[2] ? p : [...p, 4.4])),
    grey: [[96, 0], [98, 10], [104, 20], [116, 30], [138, 40], [163, 50], [198, 60], [250, 70], [340, 81.5], [440, 90], [540, 94.8], [640, 96], [740, 95], [840, 91.4], [950, 86], [1060, 80], [1160, 74.8], [1250, 70.6], [1330, 70.2], [1440, 73], [1520, 78.4], [1580, 84], [1700, 90], [1780, 97], [1820, 102.8], [1860, 113], [1890, 124], [1920, 140.5], [1950, 167], [1965, 196], [1974, 230], [1977, 262]] }),
  // drawn clean, but the line had a gap by the tailplane, and the 787's grey stopped short of the cone
  'b787-8|UAL': { belly: '#d1d1d1', base: '#eff0f2', to: [[0, 0], [1790, 0], [1791, 84], [1810, 88], [1874, 104], [1876, 89], [1890, 96.5], [1900, 100.5], [1920, 107.5], [1950, 119.5], [1970, 133], [1984, 148], [1994, 160], [1995, 0]],
    shapes: [{ c: 'belly', p: [[1700, -4, 1], [1700, 45, 1], [1740, 48.5], [1780, 53], [1810, 57], [1840, 63], [1870, 71.5], [1900, 81], [1930, 92.5], [1960, 105], [2000, 122, 1], [2000, -4, 1]], closed: true }, { c: '#0c2442', line: [[1740, 65, 5], [1780, 71.5, 5], [1810, 76.5, 5.4], [1840, 83, 6], [1874, 94, 6.4], [1890, 102.9, 7.2], [1900, 107.6, 8]] }] },
  'b767-400er|UAL': { belly: '#d1d1d1', base: '#eff0f2', to: [[0, 0], [1840, 0], [1841, 112], [1870, 114], [1910, 122], [1944, 134], [1945, 0]],
    shapes: [{ c: 'belly', p: [[1780, -4, 1], [1780, 75, 1], [1820, 77], [1855, 79], [1885, 81], [1915, 84.5], [1930, 88], [1945, 93], [1975, 108, 1], [1975, -4, 1]], closed: true }, { c: '#0c2442', line: [[1820, 98, 7], [1855, 100.8, 7.4], [1885, 105.5, 8.2], [1915, 112.8, 9.2], [1945, 122, 10.4], [1975, 135.5, 12]] }] },
  'b767-300er|UAL': { fade: [[0, 26], [112, 26], [150, 12], [190, 4], [2048, 4]], ...united({ belly: '#bdbdbd', base: '#e8e8e8', ink: '#0d2340', ring: 1992,
    to: [[0, 90], [112, 90], [150, 80], [190, 82], [240, 90], [340, 97], [460, 101], [620, 106], [640, 106], [641, 127], [1200, 127], [1201, 98], [1230, 90], [1340, 87], [1440, 91], [1470, 93], [1471, 106], [1525, 106], [1526, 95], [1640, 98], [1696, 100], [1697, 144], [1720, 152], [1900, 152], [1965, 156], [1990, 170]],
    line: [[104, 0, 11], [105, 10, 11], [111, 20, 10.5], [118, 30, 10], [129.5, 40, 9], [150, 52, 8], [180, 63.5, 7], [220, 72, 5.6], [260, 76.5, 5.2], [340, 81.5, 5], [460, 86, 4.8], [580, 89.6, 4.8], [700, 90.4, 4.8], [800, 89.4, 4.8], [900, 86.6, 4.8], [1000, 83, 4.8], [1100, 79, 4.8], [1200, 75, 5], [1270, 72.4, 5], [1340, 72, 5], [1440, 75.6, 5], [1540, 80.2, 5.4], [1640, 83.6, 6.4], [1740, 86.6, 8], [1800, 89.6, 9.4], [1860, 95, 11], [1900, 104, 13], [1940, 119, 15], [1980, 141, 18], [2000, 154, 20]],
    grey: [[121, 0], [125, 10], [130, 20], [137, 30], [150, 41], [168, 50], [202, 60], [260, 68], [300, 71], [380, 76.2], [460, 79.3], [580, 82.8], [700, 83.2], [800, 81.6], [900, 78.6], [1000, 74.6], [1100, 70.4], [1200, 66.4], [1270, 63.8], [1340, 63.4], [1440, 66.6], [1540, 70.8], [1640, 73.4], [1740, 75], [1820, 78.5], [1880, 86], [1920, 94], [1960, 106], [1996, 120]] }) },
  // the paint before 2019: a level gold line, which closes on the keel under the tail
  'b757-200|UAL': { belly: '#cbcbcb', base: '#ffffff', cowl: '#cbcbcb', to: sides([[0, 290], [16, 290], [17, 165], [21, 151], [30, 133], [48, 121], [66, 115], [112, 110], [225, 107.6], [710, 107.6], [711, 117], [1110, 117], [1111, 108], [1500, 108], [1560, 107], [1620, 101], [1680, 95], [1700, 95], [1740, 90], [1800, 78], [1840, 66], [1860, 59], [1902, 59], [1903, 0], [1987, 0], [1988, 290], [2048, 290]], [193, 221, 111], [593, 621, 111]),
    shapes: [...sills([[188, 227], [588, 627]], 109.4), { c: 'belly', p: [[-4, -4, 1], [-4, 177, 1], [12, 176], [14.5, 165], [18, 152], [22, 140], [27, 130], [34, 121], [48, 113.6], [66, 109.4], [112, 106.2], [225, 104.4], [400, 104], [900, 104], [1500, 104], [1560, 102.4], [1620, 97.4], [1665, 91], [1722, 82], [1766, 73], [1798, 64], [1823, 55], [1842, 46], [1856, 37], [1868, 28], [1875, 19], [1880, 9], [1882, 0]] },
      { c: '#c57b35', line: [[-4, 177, 3.4], [12, 176, 3.4], [14.5, 165, 3.4], [18, 152, 3.4], [22, 140, 3.4], [27, 130, 3.4], [34, 121, 3.4], [48, 113.6, 3.4], [66, 109.4, 3.4], [112, 106.2, 3.4], [225, 104.4, 3.2], [400, 104, 3.2], [900, 104, 3.2], [1500, 104, 3.2], [1560, 102.4, 3.4], [1620, 97.4, 4], [1665, 91, 4.6], [1722, 82, 5.6], [1766, 73, 6.6], [1798, 64, 7.8], [1823, 55, 9], [1842, 46, 10], [1856, 37, 11], [1868, 28, 11.6], [1875, 19, 12], [1880, 9, 12], [1882, 0, 12], [1880, -9, 12]] },
      { c: '#a4a4a4', p: aft([[2012, 0, 1], [2012, 200, 1]]), closed: true }] },
  'b757-300|UAL': { belly: '#cbcbcb', base: '#ffffff', cowl: '#cbcbcb', to: sides([[0, 290], [9, 290], [10, 150], [16, 134], [24, 122], [36, 113], [60, 107], [110, 104], [780, 104], [781, 112], [1130, 112], [1131, 104], [1560, 104], [1620, 101], [1680, 94], [1690, 94], [1691, 97], [1740, 93], [1800, 79], [1840, 67], [1900, 62], [1901, 0]], [184, 213, 106.8], [592, 621, 106.8]),
    shapes: [...sills([[180, 219], [587, 627]], 105.2), { c: 'belly', p: [[-4, -4, 1], [-4, 158, 1], [4, 157], [7, 150], [10, 138], [14, 128], [20, 118.5], [30, 110.5], [48, 104.6], [70, 101.6], [110, 99.6], [225, 98.4], [400, 98], [900, 98], [1480, 98], [1560, 97], [1620, 93.4], [1660, 88], [1706, 79.5], [1744, 71], [1776, 62], [1802, 53], [1822, 44], [1837, 35], [1849, 26], [1857, 17], [1862, 8], [1864, 0]] },
      { c: '#c08a4e', line: [[-4, 158, 4], [4, 157, 4], [7, 150, 4], [10, 138, 4], [14, 128, 4], [20, 118.5, 4], [30, 110.5, 4], [48, 104.6, 4], [70, 101.6, 4], [110, 99.6, 3.8], [225, 98.4, 3.6], [400, 98, 3.6], [900, 98, 3.6], [1480, 98, 3.6], [1560, 97, 3.8], [1620, 93.4, 4.4], [1660, 88, 5], [1706, 79.5, 6], [1744, 71, 7], [1776, 62, 8], [1802, 53, 9.2], [1822, 44, 10.4], [1837, 35, 11.4], [1849, 26, 12], [1857, 17, 12.4], [1862, 8, 12.6], [1864, 0, 12.6], [1862, -8, 12.6]] }] },
  'e175|UAL': express(754, 916), 'e170|UAL': express(798, 938, -4.5), 'crj900|UAL': express(713, 885, 5), 'erj145|UAL': express(838, 959, -11), 'erj145xr|UAL': express(838, 959, -11),
  'crj200|UAL': united({ base: '#fafafa', to: [[0, 290], [62, 290], [72, 215], [80, 196], [86, 182], [92, 172], [100, 162], [112, 150], [150, 134], [220, 127], [1300, 127], [1478, 122], [1479, 215], [1600, 215], [1601, 290], [2048, 290]],
    line: [[130, 0, 7], [131.5, 12, 7], [136, 27, 7], [145, 41, 7], [158, 53, 6.6], [178, 65], [206, 76], [240, 84], [305, 92.5], [390, 101], [477, 106.4], [605, 109.6], [734, 107], [820, 100.8], [906, 91.5], [1000, 80.5], [1150, 66.5], [1300, 58.5], [1420, 57.5], [1550, 65], [1680, 78], [1807, 99], [1936, 135], [2022, 174], [2060, 193]].map(p => (p[2] ? p : [...p, 6.2])),
    grey: [[172, 0], [174, 12], [181, 27], [194, 41], [214, 54], [245, 66], [290, 77], [350, 86], [430, 92.5], [520, 96], [605, 97], [734, 94], [820, 88], [906, 79], [1000, 68], [1150, 54], [1300, 46], [1420, 45], [1550, 52], [1680, 64], [1807, 83], [1936, 117], [2022, 154], [2060, 172]] }),

  // Delta: the navy boat; one navy for all, the A220s'
  'a321ceo|DAL': delta(DAL_BOAT.a321ceo, over(DAL_BOAT.a321ceo, [[0, 0], [60, 0], [61, 46], [230, 46], [231, 70], [560, 70], [600, 78], [680, 92], [780, 92], [1036, 98], [1060, 92], [1250, 88], [1420, 84], [1500, 78], [1560, 60], [2000, 60], [2001, 0]], [[781, 943, 138.5], [944, 1036, 106]]), { cowl: '#002c5e' }),
  'a321neo|DAL': delta(DAL_BOAT.a321neo, over(DAL_BOAT.a321neo, [[0, 0], [60, 0], [61, 46], [230, 46], [231, 70], [560, 70], [600, 78], [680, 92], [780, 92], [1036, 98], [1060, 92], [1250, 88], [1420, 84], [1500, 78], [1560, 60], [1960, 60], [1961, 70], [2010, 70], [2011, 0]], [[781, 943, 138.5], [944, 1036, 106]])),
  'a319ceo|DAL': delta(DAL_BOAT.a319ceo, over(DAL_BOAT.a319ceo, [[0, 0], [60, 0], [61, 60], [230, 60], [330, 84], [672, 84], [708, 100], [1014, 96], [1015, 88], [1240, 86], [1600, 80], [1700, 60], [2010, 60], [2011, 0]], [[380, 430, 96], [668, 884, 138.5], [885, 1013, 108], [1495, 1535, 92]])),
  'a320ceo|DAL': delta(DAL_BOAT.a320ceo, over(DAL_BOAT.a320ceo, [[0, 0], [60, 0], [61, 60], [230, 60], [330, 84], [880, 84], [902, 100], [1068, 96], [1069, 90], [1250, 88], [1620, 80], [1700, 60], [2010, 60], [2011, 0]], [[348, 378, 98], [876, 998, 137.5], [999, 1067, 106]]), { cowl: '#002c5e' }),
  'b757-200|DAL': delta(DAL_BOAT.b752, { port: over(DAL_BOAT.b752, [[0, 32], [1900, 32], [1901, 0], [2009, 0], [2010, 290], [2048, 290]], [[394, 408, 75], [630, 1318, 119]]), star: over(DAL_BOAT.b752, [[0, 32], [1900, 32], [1901, 0], [2009, 0], [2010, 290], [2048, 290]], [[394, 408, 75], [434, 506, 98], [630, 1314, 119], [1315, 1394, 101], [1490, 1552, 98]]) }, { cowl: '#002c5e', shapes: [{ c: 'belly', p: DAL_BOAT.b752 }, exhaust(2010)] }),
  'b757-300|DAL': delta(DAL_BOAT.b753, { port: over(DAL_BOAT.b753, [[0, 32], [1900, 32], [1901, 0], [2014, 0], [2015, 290], [2048, 290]], [[550, 1376, 119]]), star: over(DAL_BOAT.b753, [[0, 32], [1900, 32], [1901, 0], [2014, 0], [2015, 290], [2048, 290]], [[376, 442, 98], [550, 1380, 119], [1381, 1476, 101], [1562, 1618, 98]]) }, { cowl: '#002c5e', shapes: [{ c: 'belly', p: DAL_BOAT.b753 }, exhaust(2015)] }),
  // the library's 767 has its own shade along the belly as paint: white as far as the flank is white
  'b767-300er|DAL': delta767(DAL_BOAT.b763, [[0, 120], [1690, 120], [1730, 136], [1915, 136], [1965, 290], [2048, 290]], 1915),
  'b767-400er|DAL': delta767(DAL_BOAT.b764, [[0, 120], [1690, 120], [1730, 136], [1870, 136], [1884, 186], [1935, 200], [1965, 290], [2048, 290]], 1870),
  'a330-300|DAL': delta(DAL_BOAT.a333, over(DAL_BOAT.a333, [[0, 70], [330, 73], [390, 92], [560, 104], [612, 118], [1520, 118], [1570, 92], [1640, 70], [2048, 70]], [], 14), { base: '#f0f0f0', fade: 12 }),
  'a350-900|DAL': delta(DAL_BOAT.a350, 90, { base: '#f1f1f1' }),
  'b717|DAL': delta(DAL_BOAT.b717, { port: over(DAL_BOAT.b717, [[0, 90], [620, 91], [884, 124], [1400, 124], [1500, 136], [1700, 150], [2048, 156]], [], 20), star: over(DAL_BOAT.b717, [[0, 118], [500, 116], [620, 112], [772, 112], [884, 124], [1400, 124], [1500, 136], [1700, 150], [2048, 156]], [], 20) }, { base: '#e6e2dc', fade: 20 }),
  'e175|DAL': connection(DAL_BOAT.e175, unnamed(1522)), 'e170|DAL': connection(moved(DAL_BOAT.e175, [772, 936], [818, 958]), unnamed(1488), [480, 540, 680, 1180, 1260, 1496], -4.5),
  'crj900|DAL': connection(DAL_BOAT.crj900, {}, [480, 540, 680, 1180, 1260, 1560], 5), 'crj200|DAL': connection(moved(DAL_BOAT.crj900, [732, 906], [907, 1009]), {}, [514, 690, 860, 1180, 1260, 1540], -25),

  // Alaska's E175: white like the flank (two photographs; the picture had the 737's grey, a second title cut in two and holes in the navy);
  // the tail's bands come down to the keel behind the wing, and all aft of them is navy
  'e175|ASA': { belly: '#fafafa', cowl: '#eceeec', fade: [[0, 30], [250, 30], [251, 3], [700, 3], [701, 3], [2048, 0]], to: [[0, 130], [250, 130], [251, 103], [700, 103], [701, 128], [905, 128], [920, 146], [1500, 146], [1570, 146], [1618, 146], [1619, 168], [1692, 168], [1693, 140], [1914, 140], [1915, 172], [1946, 172], [1952, 120], ...CONE],
    shapes: [{ c: '#9dc05e', p: aft([[1226, 0], [1229, 14], [1236, 28], [1247, 42], [1262, 56], [1279, 68], [1295, 76], [1320, 84], [1345, 92], [1375, 100], [1398, 108], [1418, 116], [1435, 124], [1450, 132], [1464, 140], [1477, 148, 1]]),
      star: aft([[1226, 0], [1228, 14], [1233, 28], [1240, 42], [1250, 56], [1262, 68], [1275, 76], [1297, 84], [1325, 92], [1352, 100], [1376, 108], [1397, 116], [1416, 124], [1430, 132], [1444, 140], [1457, 148, 1]]) },
      { c: '#63bbdc', p: aft([[1250, 0], [1254, 14], [1264, 28], [1279, 42], [1299, 56], [1322, 67], [1348, 76], [1376, 84], [1398, 92], [1414, 100], [1431, 108], [1448, 116], [1464, 124], [1478, 132], [1491, 140], [1503, 148, 1]]),
        star: aft([[1250, 0], [1253, 14], [1260, 28], [1272, 42], [1288, 56], [1308, 67], [1330, 76], [1355, 84], [1377, 92], [1396, 100], [1413, 108], [1429, 116], [1444, 124], [1459, 132], [1470, 140], [1483, 148, 1]]) },
      { c: '#2a73b4', p: aft([[1268, 0], [1273, 14], [1285, 28], [1304, 42], [1329, 56], [1354, 67], [1380, 76], [1402, 84], [1427, 92], [1450, 100], [1472, 108], [1490, 116], [1507, 124], [1523, 132], [1538, 140], [1551, 148, 1]]),
        star: aft([[1268, 0], [1272, 14], [1282, 28], [1298, 42], [1320, 56], [1342, 67], [1364, 76], [1384, 84], [1405, 92], [1428, 100], [1448, 108], [1467, 116], [1486, 124], [1502, 132], [1516, 140], [1530, 148, 1]]) },
      { c: '#11274f', p: aft([[1300, 0], [1308, 16], [1326, 32], [1354, 46], [1390, 56], [1430, 67], [1461, 76], [1480, 84], [1496, 92], [1509, 100], [1520, 108], [1531, 116], [1541, 124], [1550, 132], [1557, 140], [1565, 148, 1]]),
        star: aft([[1300, 0], [1307, 16], [1323, 32], [1346, 46], [1378, 57], [1410, 67], [1438, 76], [1458, 84], [1474, 92], [1489, 100], [1500, 108], [1510, 116], [1520, 124], [1530, 132], [1538, 140], [1546, 148, 1]]) }] },

  // JetBlue: a navy boat of one height from nose to tail
  'a320ceo|JBU': { belly: '#003779', base: '#ffffff', to: over(JBU_BOAT.a320, 40, [[61, 140, 62], [270, 390, 70], [800, 870, 80], [871, 998, 137.5], [999, 1070, 106], [1130, 1200, 80], [1300, 1360, 70], [1520, 1580, 66]]), shapes: [{ c: 'belly', p: JBU_BOAT.a320 }] },
  'a321ceo|JBU': jetblue321(), 'a321neo|JBU': jetblue321(),

  // British Airways: navy to a level line, closing to a round point under the tail; white behind it as far as the red cone
  'a320neo|BAW': bawBus(1454, 1623, 1932), 'a320ceo|BAW': bawBus(1454, 1623, 1932), 'a319ceo|BAW': bawBus(1382, 1572, 1919, 1.11), 'a321ceo|BAW': bawBus(1536, 1688, 1950, 0.844), 'a321neo|BAW': bawBus(1536, 1688, 1950, 0.844),
  'b777-200er|BAW': baw777([[35, 0], [36, 16], [38, 30], [42, 43], [49, 54], [58, 61.5], [70, 67], [86, 71.5], [107, 74.6], [134, 76.6], [174, 78], [255, 78.5], [700, 78.5], [1296, 78.5], [1389, 78.2], [1447, 77], [1493, 74], [1535, 69], [1567, 63], [1595, 56], [1621, 47], [1642, 37.5], [1658, 27], [1669, 16], [1675, 6], [1676, 0]],
    [[1921.5, 0], [1920.5, 15], [1916, 30], [1910, 45], [1901.5, 60], [1893.5, 75], [1885.5, 90], [1877.5, 105], [1868.5, 120], [1862, 135], [1856, 150], [1842, 165], [1834, 180]], [1849, 1878, 1894], [[98, 146, 112], [1615, 1718, 120], [895, 1180, 107], [508, 526, 90], [454, 472, 88.5], [808, 846, 92]]),
  'b777-300er|BAW': baw777([[30, 0], [31, 16], [32.5, 30], [36, 43], [42, 54], [50, 61.5], [60, 67], [74, 71.5], [92, 74.6], [115, 76.6], [150, 78], [220, 78.5], [700, 78.5], [1400, 78.5], [1480, 78.2], [1530, 77], [1570, 74], [1606, 69], [1634, 63], [1658, 56], [1680, 47], [1698, 37.5], [1712, 27], [1722, 16], [1727, 6], [1728, 0]],
    [[1938.5, 0], [1935.5, 15], [1929, 30], [1922, 45], [1914.5, 60], [1908.5, 75], [1903.5, 90], [1897.5, 105], [1892.5, 120], [1886, 135], [1879, 150], [1871, 165], [1863, 180]], [1876, 1896, 1912], [[84, 126, 112], [1676, 1766, 120], [812, 1180, 107], [440, 454, 90], [392, 406, 88.5], [694, 740, 92]]),
  // one trace on three lengths: the edge the 787-8 and -10 have, and the cone's bare end
  'b787-9|BAW': { belly: '#1d1d67', base: '#ececec', fade: [[0, 4], [1500, 4], [1600, 24]], to: { port: [[0, 76], [704, 76], [705, 129], [1494, 129], [1495, 84], [1520, 80], [1600, 96], [1900, 96], [1901, 80], [2005, 80], [2006, 290]],
    star: [[0, 76], [660, 76], [661, 94], [704, 94], [705, 129], [1164, 129], [1165, 93], [1211, 93], [1212, 129], [1494, 129], [1521, 119], [1522, 82], [1600, 96], [1900, 96], [1901, 80], [2005, 80], [2006, 290]] },
    shapes: [{ c: 'belly', p: [[9, 0], [9.5, 8], [10.8, 20], [12.4, 32], [15.4, 44], [22, 55], [36, 63], [62, 67], [100, 69], [180, 69.6], [900, 69.6], [1500, 69.6], [1555, 67.5], [1590, 63], [1629, 56], [1663, 49], [1690, 42], [1712, 35], [1729, 28], [1744, 21], [1755, 14], [1765, 7], [1773, 0]] },
      { c: '#c8102e', p: aft([[1956, 0], [1954.5, 14], [1951, 28], [1947, 42], [1941, 60], [1935, 76], [1929, 90], [1924, 104]]), closed: true }, { c: '#acb2b6', p: aft([[2005.5, 0, 1], [2005.5, 200, 1]]), closed: true }] },
  'a350-1000|BAW': { belly: '#1d1d67', base: '#efefef', fade: [[0, 20], [690, 20], [691, 4], [1262, 4], [1263, 20], [1600, 24]], to: [[0, 100], [690, 100], [691, 86], [1262, 86], [1263, 100], [1540, 100], [1600, 112], [1964, 112], [1965, 0]],
    shapes: [{ c: 'belly', p: [[5, 0], [6, 16], [8.5, 30], [13, 44], [20, 56], [30, 64], [46, 69.5], [80, 72.5], [160, 73.6], [300, 74.6], [600, 75.5], [900, 76], [1200, 75.8], [1400, 75], [1500, 73.8], [1560, 71], [1600, 66.5], [1624, 61.5], [1648, 53], [1666, 43.5], [1680, 32], [1690, 18], [1696, 6], [1697, 0]] }] },

  // FedEx: a light grey boat under the white, round ahead of the nose gear, its long end lying in the tail's purple
  'b767-300er|FDX': { belly: '#8f8f8f', base: '#c4c4c4', fade: 10, to: { port: [[0, 0], [50, 0], [51, 66], [250, 66], [680, 60], [1210, 60], [1380, 64], [1690, 64], [1700, 122], [1960, 122], [1961, 285]],
    star: [[0, 0], [50, 0], [51, 66], [250, 66], [680, 60], [1210, 60], [1380, 64], [1476, 64], [1477, 112], [1558, 112], [1559, 64], [1690, 64], [1700, 122], [1960, 122], [1961, 285]] },
    shapes: [{ c: '#230065', p: aft([[1377, 0, 1], [1380, 45], [1389, 60], [1397.5, 70], [1408, 80], [1419, 90], [1443, 110], [1470, 130]]), closed: true },
      { c: 'belly', p: [[116, 0], [121, 15], [136, 30], [166, 41.5], [215, 47.7], [300, 49], [600, 49], [1240, 49], [1392, 49], [1450, 47], [1500, 42], [1550, 32], [1585, 17], [1600, 0]] },
      { c: '#b4b4b4', p: aft([[2034, 0, 1], [2034, 200, 1]]), closed: true },
      sill(1483.4, 1518.4)] },

  // FedEx's others are white underneath (N863FD and N918FD), the tail's purple reaching furthest ahead on the keel, as the MD-11's picture has it
  'b757-200|FDX': fedex([[1306, 0], [1308, 15], [1313, 30], [1321, 45], [1330, 60], [1343, 77], [1356, 95], [1372, 113]], [790, 1212], [1392, 1476], 1960, [1403.2, 1443.2], [1488, 166, 1532, 176, '#260070']),
  'b777f|FDX': fedex([[1456, 0], [1458, 15], [1464, 30], [1473, 45], [1484, 60], [1498, 77], [1515, 95], [1534, 113]], [560, 1252], [1566, 1632], 1976, [1567, 1596.4], [1628, 163, 1666, 175, '#280072']),
  // the MD-11's nose is the 767's on a body of its own: that one's shade ended in an upright edge there, so the paint is even right round and only what's written, the panes and the doors go over
  'md11|FDX': { belly: '#e2e2e2', to: [[0, 290], [234, 290], [235, 0]], keep: [[0, 72, 168, 256], [168, 72, 216, 256], [216, 72, 234, 256]] },

  // Alaska's 737s: one grey under all five (N407AS, N934AK), where the library had a darker one on three
  'b737-9|ASA': alaska({ nose: [[86, 0], [86.5, 10], [88, 20], [90.5, 30], [96, 40], [106, 48.5], [124, 54.5], [150, 57.5], [200, 58]], leave: [1293, 1359, 1391, 1423, 1456, 1486, 1512, 1537],
    green: [[1389, 54, 1], [1398, 62], [1411, 70], [1431, 80], [1453, 90], [1486, 100], [1513, 110], [1536, 120], [1556, 130]], light: [[1440, 67, 1], [1478, 80], [1500, 90], [1519, 100], [1539, 110], [1557, 120], [1574, 130]],
    blue: [[1336, 0], [1337, 10], [1343, 20], [1352, 30], [1365, 40], [1386, 50], [1416, 60], [1454, 70], [1490, 80], [1520, 90], [1547, 100], [1569, 110], [1590, 120], [1609, 130]],
    navy: [[1387, 0], [1388, 10], [1394, 20], [1403, 30], [1419, 40], [1444, 50], [1488, 60], [1523, 70], [1552, 80], [1577, 90], [1598, 100], [1614, 110], [1629, 120], [1641, 130]] }, ASA_NEW, '#ffffff',
    [[0, 0], [45, 0], [46, 70], [240, 70], [241, 66], [734, 66], [735, 106], [1165, 106], [1166, 70], [1300, 72], [1370, 100], [1655, 100], [1656, 78], [1720, 78], [1721, 100], [1954, 100], [1955, 290]], { clear: [[276, 60, 285, 76]] }),
  'b737-900er|ASA': alaska(ASA_900, ASA_NEW, '#ffffff', sides([[0, 0], [74, 0], [75, 66], [225, 66], [226, 70], [730, 70], [731, 106], [1180, 106], [1200, 74], [1290, 100], [1655, 100], [1656, 78], [1712, 78], [1713, 100], [1799, 100], [1800, 196], [1884, 196], [1885, 290]], [466, 524, 87]),
    { clear: [[321, 60, 329, 93], [1878, 235, 1886, 256, ASA_NEW[3]]] }),
  'b737-800|ASA': alaska(ASA_800, ASA_OLD, '#bdbdbd', sides([[0, 0], [90, 0], [91, 66], [225, 66], [226, 70], [725, 70], [726, 128], [1196, 128], [1197, 100], [1630, 100], [1631, 78], [1690, 78], [1691, 100], [1799, 100], [1800, 196], [1884, 196], [1885, 290]], [496, 556, 87]),
    { under: lighter(720, 1640), fade: shade(726, 1196, 1630), clear: [[336, 60, 349, 88.5]] }, ahead(20)),
  'b737-8|ASA': alaska(ASA_800, ASA_OLD, '#bdbdbd', sides([[0, 0], [90, 0], [91, 66], [225, 66], [226, 70], [725, 70], [726, 124], [1196, 124], [1197, 100], [1625, 100], [1626, 78], [1690, 78], [1691, 100], [1954, 100], [1955, 290]], [494, 556, 87]), { under: lighter(720, 1640), fade: shade(726, 1196, 1625), clear: [[336, 60, 349, 88.5]] }, ahead(20)),
  'b737-700|ASA': (() => {
    const at = (/** @type {number} */ x) => +(1218 + (x - 1320) * 1.155).toFixed(1), on = (/** @type {Point[]} */ pts) => pts.map(([x, ...p]) => [at(x), ...p]), { nose, leave, green, light, blue, navy } = ASA_800;
    return alaska({ nose: nose.map(([x, r]) => [+(x * 1.15).toFixed(1), r]), leave: leave.map(at), green: on(green), light: on(light), blue: on(blue), navy: on(navy) }, ASA_OLD, '#bdbdbd', sides([[0, 0], [104, 0], [105, 66], [250, 66], [251, 70], [675, 70], [676, 128], [1212, 128], [1213, 100], [1575, 100], [1576, 78], [1640, 78], [1641, 100], [1753, 100], [1754, 200], [1840, 200], [1841, 290]], [566, 636, 87]),
      { under: lighter(670, 1585), fade: shade(676, 1212, 1575), clear: [[384, 60, 396, 91]] }, ahead(23));
  })(),

  // American's 737s: silver throughout; at the tail the flag's lowest stripe comes down and is cut before the cone (N867NN, N316SE)
  'b737-800|AAL': { belly: '#e7e7e7', to: [[0, 98], [740, 98], [741, 112], [1190, 112], [1191, 98], [1425, 98], [1630, 98], [1631, 78], [1690, 78], [1691, 144], [1808, 144], [1809, 216], [1890, 216], [1891, 290]], clear: [[1867, 235, 1892, 256]],
    shapes: [{ c: '#d91c0b', p: [[1800, 146, 1], [1866, 153], [1917, 162, 1], [1925, 184], [1932, 212, 1], [1895, 199], [1855, 188], [1800, 179.5, 1]], closed: true },
      { c: '#b2000d', p: [[1680, 135, 1], [1740, 129], [1790, 119.5], [1830, 106], [1860, 89], [1885, 66], [1900, 47, 1], [1903, 80], [1908, 112], [1914, 146], [1919, 168, 1], [1866, 161], [1810, 159], [1760, 159.5], [1680, 164, 1]], closed: true }] },
  'b737-8|AAL': { belly: '#e7e7e7', to: [[0, 98], [56, 98], [57, 94], [94, 94], [95, 98], [740, 98], [741, 112], [1190, 112], [1191, 98], [1425, 98], [1630, 98], [1631, 78], [1690, 78], [1691, 108], [1740, 101], [1800, 90], [1840, 80], [1870, 66], [1890, 51], [1900, 40], [1914, 40], [1915, 110], [1954, 110], [1955, 290]] },

  // United's 737s: N18223, N27734 and N37342
  'b737-9|UAL': united737([[115, 0], [115.5, 14], [117, 25], [120, 36], [126, 45.5], [140, 55.5], [155, 62], [170, 66.5], [210, 75], [240, 79.3], [320, 89], [400, 96], [500, 100.5], [600, 102], [700, 100.2], [820, 95.5], [960, 88], [1080, 82], [1160, 78.5], [1220, 76.2], [1280, 76], [1360, 78.2], [1440, 83], [1520, 89], [1600, 94.2], [1680, 97.5], [1760, 102.5], [1800, 108.3], [1840, 114.5], [1870, 120.5], [1890, 126.5], [1915, 137], [1950, 154], [1995, 186], [2015, 201]],
    [[100.5, 0, 9], [101, 12, 9], [102, 22, 9], [104, 32, 8.5], [107, 40, 8], [112, 47, 7], [120, 54, 5.5], [130, 58.5, 5], [140, 63, 4.5], [155, 68.5, 4.4], [170, 73, 4.2], [210, 81.5, 4], [240, 85.5], [320, 93.5], [400, 100.6], [500, 105.6], [600, 106.8], [700, 105.2], [820, 100.5], [960, 93], [1080, 87.5], [1160, 84], [1220, 82.2], [1280, 82], [1360, 84.3], [1440, 89], [1520, 95], [1600, 100.2], [1680, 104.2], [1760, 109.8], [1800, 116.8], [1840, 125], [1870, 131.5], [1890, 137], [1915, 147], [1950, 166], [1995, 201], [2020, 219]], [760, 1165, 106], [1660, 1697.5, 93.5, 84], 1866, 1910, [[45, 93, 60]]),
  'b737-900er|UAL': united737([[103, 0], [104, 11], [107, 21], [112, 30.5], [120, 39.5], [131, 47.5], [143, 54], [155, 59.5], [170, 64.7], [190, 70], [210, 75], [240, 79], [280, 84], [320, 88.7], [360, 92], [400, 95], [440, 97], [500, 99.6], [560, 100.6], [620, 100.2], [680, 99], [740, 97], [860, 91.5], [1000, 84.5], [1100, 79], [1160, 76.3], [1210, 75], [1280, 75.7], [1360, 77.7], [1440, 81.3], [1520, 87], [1600, 93], [1680, 99.5], [1720, 103], [1760, 109.5], [1800, 118], [1840, 127], [1870, 133], [1890, 138], [1915, 147], [1950, 162], [1995, 189], [2015, 202]],
    [[91, 0, 6], [92, 12, 6], [95, 23, 6], [100, 33, 6.5], [108, 42.3, 7], [118, 50.5, 7], [130, 57.5, 6.4], [142, 63, 5.5], [155, 68, 4.8], [170, 72.5, 4.3], [190, 77, 4], [210, 81], [240, 85.3], [280, 89.7], [320, 93.7], [360, 97.3], [400, 100.3], [440, 102.4], [500, 105], [560, 105.7], [620, 105.4], [680, 104.4], [740, 102.4], [860, 97], [1000, 90], [1100, 85], [1160, 82.3], [1210, 80.9], [1280, 81.3], [1360, 83.7], [1440, 87], [1520, 93.4], [1600, 98.7], [1680, 106.3], [1720, 110.8], [1760, 118], [1800, 126], [1840, 134.5], [1870, 141], [1890, 146], [1915, 156], [1950, 173], [1995, 203], [2020, 220]], [740, 1165, 112], [1663, 1699, 99, 87], 1878),
  'b737-800|UAL': united737(UAL_800.grey, UAL_800.line, [740, 1165, 112], [1639, 1678, 97, 87], 1867, 1890, [[1704, 1812, 134]]), 'b737-8|UAL': united737(UAL_800.grey, UAL_800.line, [730, 1170, 108], [1637, 1674.5, 95.5, 85.5], 1853, 1910),
  'b737-700|UAL': united737([[127, 0], [128, 11], [131, 21], [137, 30.5], [146, 39], [158, 47.5], [172, 55], [190, 62.5], [210, 68.8], [240, 75], [280, 80.5], [320, 85.3], [360, 89.7], [400, 93], [440, 95.6], [500, 98.6], [560, 100], [620, 99.8], [680, 99], [760, 96.5], [900, 90], [1040, 83.5], [1140, 78], [1200, 74], [1240, 72], [1280, 70.8], [1320, 70.4], [1400, 71.5], [1480, 73.3], [1540, 75.5], [1600, 79.3], [1640, 82.5], [1680, 85.7], [1720, 89.5], [1760, 97], [1800, 108], [1840, 119], [1870, 128], [1890, 134], [1915, 144], [1950, 160], [1995, 188], [2015, 202]],
    [[114.5, 0, 5.5], [115.5, 12, 5.5], [118.5, 23, 6], [124, 33, 6.5], [133, 42.3, 7], [145, 50.7, 6.6], [159, 58, 6], [174, 64.2, 5.4], [192, 70, 4.8], [212, 75.2, 4.4], [240, 81, 4], [280, 86.7], [320, 91], [360, 95], [400, 98.3], [440, 101], [500, 103.6], [560, 105], [620, 104.9], [680, 104], [760, 101.5], [900, 95.5], [1040, 89.5], [1140, 84.7], [1200, 80.5], [1240, 78.6], [1280, 77.7], [1320, 77.6], [1400, 79.3], [1480, 81], [1540, 83.2], [1600, 87.5], [1640, 91], [1680, 95.5], [1720, 101], [1760, 109.5], [1800, 119.5], [1840, 129.5], [1870, 137.5], [1890, 143.5], [1915, 154], [1950, 172], [1995, 203], [2020, 220]], [760, 1165, 112], [1582, 1632, 91, 86], 1843, 1890, [[1762, 1890, 192]]),

  // Delta's: N371DA, N3755D and N928DU
  'b737-800|DAL': delta(DAL_BOAT.b738, over(DAL_BOAT.b738, [[0, 0], [60, 0], [61, 66], [1640, 66], [1810, 66], [1811, 196], [1884, 196], [1885, 236], [1945, 236], [1946, 244], [1955, 244], [1956, 290]], [[340, 350, 96], [498, 556, 99], [744, 1190, 112], [1356, 1412, 99]]), { cowl: '#002c5e', winglet: '#002c5e' }),
  'b737-900er|DAL': delta(DAL_BOAT.b739, over(DAL_BOAT.b739, [[0, 0], [60, 0], [61, 66], [1640, 66], [1810, 66], [1811, 196], [1884, 196], [1885, 236], [1945, 236], [1946, 244], [1955, 244], [1956, 290]], [[320, 332, 96], [468, 524, 99], [744, 1190, 112], [1398, 1452, 99]]), { cowl: '#002c5e', winglet: '#002c5e' }),

  // Hawaiian: white, the flower's petals round under the tail; the pictures had the library's panel lines, and the A321neo wheels and a white cone
  'a330-200|HAL': { belly: '#ffffff', to: [...under(130, 119, [[177, 235], [490, 545], [1118, 1160]]), [1345, 130], [1346, 110], [1780, 110], [1781, 0]], clear: [[1832, 112, 1884, 134, '#4a087c']],
    shapes: pualani(x => x, [[1677.5, 0], [1679.4, 12], [1687, 25], [1701, 43], [1723, 64], [1742.8, 83], [1764, 106], [1784, 128]]) },
  'a321neo|HAL': { belly: '#ffffff', to: [...under(130, 121, [[172, 232], [483, 540]]), [779, 130], [780, 139], [945, 139], [946, 130], [1117, 130], [1118, 121], [1166, 121], [1167, 130], [1358, 130], [1359, 110], [1822, 110], [1823, 143], [1890, 147], [1900, 162], [1915, 166], [1935, 184], [1984, 184], [1985, 290]],
    clear: [[1571, 238, 1680, 256, '#4a087c'], [1681, 226, 1884, 256, '#9968cb'], [1884, 213, 1986, 256, '#4a087c']],
    shapes: pualani(x => x + 12.6 - Math.max(0, Math.min(1, (x - 1570) / 40)) * 4.4, [[1688, 0], [1689, 12], [1692, 26], [1701, 42], [1714, 62], [1729, 85], [1746, 109], [1761, 128]]) },

  // Sun Country: the picture is right, orange and straight cut to navy behind the wing; only the fairing had a darker red
  // the navy runs on under the wing, rounded in front, as N903SY shows from below; the trace had it cut straight across behind the fairing
  'b737-800|SCX': suncountry(1230), 'b737-900er|SCX': suncountry(1280),

  // Allegiant: white, and behind the wing a chevron across the keel, its point aft, yellow, orange, then blue to the tail (N189NV, straight from below)
  'a320ceo|AAY': allegiant(x => x, [[0, 86], [225, 86], [228, 98], [302, 98], [303, 104], [660, 104], [661, 120], [822, 120], [823, 134], [1570, 134], [1571, 199], [1640, 199], [1641, 176], [2048, 176]], [[1582, 92, 1], [1634, 88, 1], [1632, 193, 1], [1578, 193, 1], [1582, 92, 1]]),
  'a319ceo|AAY': allegiant(x => 1083 + (x - 1069) * 0.795, [[0, 86], [255, 86], [258, 98], [342, 98], [343, 104], [754, 104], [755, 120], [908, 120], [909, 134], [1518, 134], [1519, 199], [1594, 199], [1595, 176], [2048, 176]], [[1531, 92, 1], [1587, 88, 1], [1585, 193, 1], [1526, 193, 1], [1531, 92, 1]]),

  // UPS: white, a gold band round the body under the tail, all aft of it brown; what was there was two photographs' pixels, blurred together
  'b767-300er|UPS': ups([[1617, 0], [1616, 16], [1613, 32], [1607, 48], [1596, 64], [1577, 80], [1547, 96], [1491, 112], [1422, 128], [1343, 144], [1248, 160], [1150, 175.5], [1060, 187.5, 1]], [[1678, 0], [1676, 16], [1672, 32], [1665, 48], [1652, 64], [1633, 80], [1606, 96], [1566, 112], [1507, 128], [1424, 144], [1319, 160], [1226, 175], [1140, 185], [1060, 195, 1]], [366, 545, 1540, 1612]),
  'a300-600f|UPS': ups([[1607, 0], [1606, 16], [1603, 32], [1597, 48], [1586, 64], [1567, 80], [1537, 96], [1481, 112], [1412, 128], [1335, 144], [1245, 160], [1150, 175], [1060, 187.5, 1]], [[1670, 0], [1668, 16], [1664, 32], [1657, 48], [1644, 64], [1625, 80], [1598, 96], [1558, 112], [1497, 128], [1414, 144], [1314, 160], [1224, 174.5], [1140, 184.5], [1060, 195, 1]], [374, 556, 1530, 1603]),
  'b757-200|UPS': ups([[1555, 0], [1554, 16], [1550, 32], [1543, 48], [1532, 64], [1512, 80], [1478, 96], [1413, 112], [1355, 128], [1296, 144], [1223, 160], [1150, 174.5], [1060, 190, 1]], [[1627, 0], [1625, 16], [1619, 32], [1610, 48], [1596, 64], [1575, 80], [1546, 96], [1500, 112], [1430, 128], [1360, 144], [1279, 160], [1208, 173.5], [1140, 183.5], [1060, 198, 1]], [420, 616, 1470, 1545]),

  // Ryanair, one picture for the 737-800 and the MAX: navy, drawn anew up to the middle of its gold band
  'b737-800|RYR': RYANAIR, 'b737-8|RYR': RYANAIR,

  // Transavia: the patches where PH-HZL has them; one picture for the Dutch and the French 737-800s
  // (over the cone's sides the traces had the tailplane, its shade and streaks as paint: white from behind the aft door on)
  'b737-800|TRA': TRA_737, 'b737-800|TVF': TRA_737,
  'a321neo|TRA': transavia('#9a1530', '#002454', 57, [354, 404, 634, 672], [1120, 1494, 1532], { fade: 22, to: [[0, 104], [1722, 104], [1776, 215], [2048, 215]] }),
  'a320neo|TVF': transavia('#b21b38', '#002b63', 56, [318, 362, 604, 642], [1120, 1430, 1468], { fade: 30, to: [[0, 104], [1690, 104], [1750, 215], [2048, 215]] }),

  // Air Canada: black to a level line, round behind the nose gear's door and round again ahead of the aft door (the MAX from below at Calgary, C-GJWO)
  'a321ceo|ACA': { belly: '#000000', base: '#ffffff', winglet: '#000000', to: [[0, 78], [685, 78], [686, 90], [784, 90], [785, 140], [944, 140], [945, 106], [1040, 106], [1041, 90], [1220, 90], [1221, 78], [1720, 78], [1721, 0]],
    shapes: [{ c: 'belly', p: [[27, 0], [28.5, 11], [32, 23], [38, 35], [46, 45], [56, 52.5], [71, 58.5], [90, 63], [120, 66.5], [160, 68.5], [200, 69], [1400, 69], [1450, 67.8], [1500, 65.2], [1545, 60.5], [1580, 54], [1610, 46], [1636, 37], [1655, 28], [1668, 18], [1675, 8], [1677, 0]] }] },
  'b737-8|ACA': ACA_MAX, 'b737-8|ROU': ACA_MAX,
  // the boat the 777-200LR has
  'b787-9|ACA': { belly: '#1b1c1f', base: '#eef0f1', to: 70, shapes: [{ c: 'belly', p: [[62, 0], [63.5, 18], [67, 33], [74, 43], [86, 49.5], [104, 53], [130, 55], [170, 56], [240, 56], [1480, 56], [1530, 55.2], [1558, 53], [1600, 46.5], [1632, 38.5], [1655, 30.5], [1675, 20], [1687, 9], [1690, 0]] }] },
  'b777-300er|ACA': { belly: '#1b1c1f', base: '#eceeef', fade: 20, to: [[0, 130], [1700, 130], [1760, 170], [1820, 200], [2048, 210]], keep: [[222, 76, 286, 130], [160, 104, 220, 130], [455, 104, 505, 130], [900, 104, 950, 130], [1280, 104, 1330, 130], [1550, 100, 1644, 120, 1], [1646, 98, 1704, 130, 1]],
    shapes: [{ c: 'belly', p: [[59, 0], [59.6, 16], [62, 35], [67, 45], [77.5, 52], [95, 57.5], [120, 61], [172, 63], [345, 64], [1440, 64], [1490, 63.8], [1533, 62.6], [1576, 59], [1619, 50], [1662, 34], [1679, 25], [1692, 12], [1697, 0]] }] },

  // ANA: a grey boat under the blue stripe, to a level line, round under the tail; white behind it (an ANA 787 from right below at Singapore, JA816A, JA149A)
  'b787-8|ANA': ana('#b0b4b9', [[4, 0], [5, 30], [10, 61], [20, 70.5], [30, 73.2], [50, 75.8], [80, 77.2], [110, 77.6], [300, 77.6], [700, 77.6], [1300, 79.8], [1440, 80], [1500, 79.4], [1540, 77.6], [1583, 74], [1620, 69], [1656, 61.5], [1690, 52.5], [1717, 43.5], [1740, 34], [1760, 23], [1773, 12], [1778, 0]],
    [[0, 104], [118, 104], [129, 78.3], [800, 78.3], [1250, 104], [1440, 112], [1642, 112], [1664, 129], [1744, 129], [1780, 140], [1820, 170], [1880, 190], [1955, 192], [1968, 220], [2048, 220]], [129, 1251], { clear: [[1744, 104, 1784, 133.5]], keep: [[1430, 79, 1640, 112], [1640, 83, 1668, 101, 0], [1668, 76, 1688, 98, 0], [1688, 74, 1706, 94, 0], [1706, 74, 1724, 92, 0], [1640, 78, 1724, 106, 1]] }),
  'a321neo|ANA': ANA_321, 'a321ceo|ANA': ANA_321,
  'a320neo|ANA': ana('#b0b4b9', [[8, 0], [10, 27], [20, 64], [30, 74], [40, 78], [60, 82], [80, 84], [120, 85.7], [200, 86.2], [400, 86.2], [1360, 86], [1440, 83.5], [1500, 78], [1555, 69.5], [1600, 59], [1635, 47], [1660, 34], [1676, 20], [1684, 8], [1686, 0]],
    [[0, 106], [108, 106], [122, 86.8], [660, 86.8], [1000, 99], [1200, 108], [1650, 106], [1730, 112], [1790, 150], [2048, 190]], [122, 1001], { keep: [[1560, 78, 1650, 106], [1654.5, 67, 1730, 98, 0]] }),
  'b737-800|ANA': ana('#b0b4b9', [[-4, 0, 1], [-4, 104, 1], [10, 105.8], [20, 106.6], [40, 106], [70, 104], [100, 102.8], [160, 101.6], [240, 100.8], [340, 100.2], [1400, 100.2], [1500, 98.8], [1550, 96], [1600, 91.8], [1650, 86.3], [1700, 79], [1740, 71], [1780, 60], [1805, 49.5], [1825, 38], [1840, 24], [1847, 10], [1849, 0]],
    { port: [[0, 116], [138, 116], [152, 100.9], [560, 100.9], [1000, 112], [1200, 124], [1330, 126], [1493, 126], [1494, 129], [1567, 129], [1568, 126], [1790, 126], [1830, 160], [1880, 176], [2048, 180]],
      star: [[0, 136], [40, 134], [110, 128], [138, 126], [152, 111.6], [200, 109.1], [240, 107.7], [300, 106.4], [360, 105.1], [480, 104.4], [620, 103.3], [700, 103.2], [1000, 112], [1200, 124], [1330, 126], [1790, 126], [1830, 160], [1880, 176], [2048, 180]] }, [152, 1201],
    { star: [[-4, 0, 1], [-4, 122, 1], [20, 121.5], [60, 118], [110, 113], [160, 110.4], [200, 108.4], [240, 107], [300, 105.7], [360, 104.4], [480, 103.7], [620, 102.6], [780, 101.9], [900, 101.2], [1050, 100.4], [1200, 99.8], [1300, 98.6], [1400, 96.2], [1460, 93.6], [1520, 90.6], [1560, 88], [1600, 84.6], [1650, 79.6], [1700, 73], [1740, 66], [1780, 56], [1805, 46.5], [1825, 36], [1840, 23], [1847, 10], [1849, 0]],
      fade: [[0, 12], [140, 12], [152, 0], [1201, 0], [1261, 12], [1490, 12], [1494, 5], [1567, 5], [1571, 12], [2100, 12]], keep: [[1470, 92, 1580, 122, 1], [1570, 100, 1625, 126], [1640, 82, 1699, 126, 0], [1648, 85, 1695, 126, 1], ...[1700, 1723, 1746, 1769].map(c => [c, 88, c + 23, 126, 0])] }),
  'b777-200er|ANA': ana('#bec3c6', [[9, 0], [10, 16], [20, 60], [30, 74], [40, 79.5], [60, 84], [80, 86.6], [120, 88], [400, 88], [1400, 88], [1460, 87.4], [1500, 85], [1555, 79], [1611, 69.5], [1650, 59], [1680, 48], [1702, 36], [1718, 23], [1728, 9], [1730, 0]],
    [[0, 110], [82, 110], [96, 88.6], [611, 88.6], [612, 101.6], [1072, 101.6], [1084, 110], [1200, 111], [1370, 112], [1720, 112], [1760, 140], [1800, 160], [2048, 170]], [96, 1101], { keep: [[1570, 84, 1646, 112], [1646, 84, 1712, 112, 0], [1646, 84, 1712, 112, 1, 0.5]],
      under: [['#002072', 604, 660], ['#002a7a', 660, 720], ['#003382', 720, 790], ['#003b8a', 790, 870], ['#004491', 870, 960], ['#004a98', 960, 1084]].map(([c, a, b]) => ({ c: String(c), closed: true, p: [[+a, 80, 1], [Math.min(+b + 2, 1040), 80, 1], [+b + 2, +b > 1000 ? 108 : 80, 1], [+b + 2, 112, 1], [+a, 112, 1]] })) }),
  // the library's 777 has the edge right; under it wheels, lamps and wing pieces, and behind the cut end of the blue the bits of another tail
  'b777-300er|ANA': ana('#bec3c6', [[13, 0], [14, 55], [20, 70], [30, 77], [45, 81], [60, 84], [90, 88], [110, 92], [130, 94.4], [200, 94.8], [1400, 95], [1500, 94.6], [1550, 92.6], [1600, 87.2], [1650, 77.2], [1700, 61.5], [1730, 48.5], [1750, 36], [1765, 22], [1775, 7], [1776.5, 0]],
    [[0, 0], [12, 0], [13, 97], [86, 97], [100, 92], [654, 92], [655, 97], [696, 97], [697, 92], [890, 92], [891, 97], [940, 97], [941, 108], [1125, 108], [1126, 97], [1740, 97], [1776, 90], [1812, 81], [1848, 71.5], [1884, 61], [1885, 156], [2005, 156], [2006, 290], [2048, 290]], [0, 2048], { base: '#f7f8f9', cone: true, clear: [[1872, 124, 1886, 156]] }),

  // Aeromexico: white, on the MAX 8 the red line's long loop round the keel; the pictures had wells, wing pieces and lamps
  'b737-8|AMX': { belly: '#fafafa', to: [[0, 0], [59, 0], [60, 86], [688, 86], [689, 104], [1140, 104], [1200, 92], [1800, 92], [1801, 70], [1990, 70], [1991, 0]], shapes: [
    { c: '#be1a31', p: [[660, 94, 1], [690, 94.2], [740, 95], [1037, 94.6], [1107, 92.8], [1140, 91.2], [1170, 89.7], [1210, 89], [1400, 89], [1450, 88.6], [1500, 87.7], [1550, 84.9], [1591, 79], [1623, 72], [1648, 65], [1672, 58], [1690, 51], [1709, 43.6], [1724, 37], [1738, 29.5], [1750, 21.5], [1758, 13.5], [1761.5, 6], [1762.5, 0, 1], [660, 0, 1]], closed: true },
    { c: 'belly', p: [[655, 0, 1], [655, 88.9, 1], [690, 88.3], [900, 85.6], [1100, 82], [1183, 79.8], [1300, 78.6], [1450, 78.4], [1500, 77], [1550, 72.5], [1587, 65], [1611, 58], [1633, 51], [1652, 43.8], [1665, 37], [1675, 30], [1685, 22], [1692, 15], [1697, 7], [1698.5, 0]] }] },
  'b737-9|AMX': { belly: '#ffffff', to: [[0, 40], [60, 40], [61, 94], [740, 94], [741, 109], [940, 109], [941, 94], [980, 94], [981, 99], [1070, 99], [1071, 80], [1540, 80], [1541, 45], [1826, 45], [1827, 66], [1850, 76], [2048, 76]] },

  // Air France's 777: white all over, and a grey cone
  'b777-300er|AFR': { belly: '#ffffff', to: [[0, 0], [20, 0], [21, 97], [749, 97], [750, 111.5], [1122, 111.5], [1123, 97], [1872, 97], [1873, 156], [1935, 156], [1936, 134], [2005, 134], [2006, 290], [2048, 290]], shapes: [CONE_77W], clear: [[0, 100, 12, 256]] },

  // JAL: white all over, the belly too (JA867J from below)
  'b737-800|JAL': { belly: '#e9e9e9', cowl: '#e4e4e5', fade: 34, to: [[0, 128], [1640, 128], [1720, 140], [1790, 150], [1801, 290], [2048, 290]],
    keep: [[230, 88, 330, 128], [1450, 92, 1612, 118, 0], [1438, 92, 1600, 118, 1], [1630, 86, 1686, 132]] },
  'b767-300er|JAL': { belly: '#eeeeee', cowl: '#e4e5e7', fade: 16, to: [[0, 112], [230, 112], [600, 118], [640, 128], [1650, 130], [1760, 132], [1800, 156], [1850, 220], [1900, 290], [2048, 290]] },
  'b787-8|JAL': { belly: '#ececec', cowl: '#e4e5e7', fade: 26, to: [[0, 100], [600, 100], [660, 112], [1625, 112], [1738, 116], [1752, 130], [1790, 152], [1840, 178], [2048, 190]], keep: [[1610, 86, 1737, 110]] },
  'b787-9|JAL': { belly: '#eaeaea', fade: 20, to: [[0, 142], [1730, 142], [1790, 170], [2048, 190]], keep: [[160, 100, 245, 142], [552, 100, 640, 142], [1092, 114, 1156, 142, 0], [1114, 112, 1178, 142, 1], [1556, 98, 1631, 142], [1632, 98, 1745, 126]] },

  // KLM's E175: one white to the navy line (PH-EXR, PH-EXG)
  'e175|KLM': { belly: '#f8f8f8', fade: 3, to: KLM_E175, keep: [[1470, 76, 1570, 101, 0]] },

  // Porter and Breeze are clean but for the wing root's bits of the model the pictures were made on, Breeze's aerial and a corner in the navy's front
  'e195-e2|POE': { belly: '#efefe7', to: [[0, 0], [188, 0], [189, 52], [252, 52], [253, 0], [584, 0], [585, 102], [640, 102], [641, 112], [1200, 112], [1201, 0]] },
  'a220-300|MXY': { belly: '#5791e2', to: [[0, 0], [408, 0], [409, 54], [466, 54], [467, 0], [651, 0], [652, 107], [1110, 107], [1111, 0], [1400, 0], [1401, 100], [1500, 100], [1501, 0]],
    shapes: [{ c: '#143985', p: [[1440.5, 0], [1440, 12], [1439, 22], [1437.5, 32], [1435, 42], [1432, 52], [1428, 62], [1423, 72], [1417, 82], [1411, 92], [1403, 102, 1], [1520, 102, 1], [1520, 0, 1]] }] },

  // Southwest: blue, with the heart ahead of the wing; the tail's stripes meet on the keel in points
  'b737-800|SWA': southwest([[[1118, 0, 1], [1163, 30], [1201, 60], [1217, 70], [1236, 80], [1256, 90], [1278, 100], [1300, 110]], [[1142, 0, 1], [1186, 30], [1224, 60], [1241, 70], [1259, 80], [1279, 90], [1302, 100], [1324, 110]],
    [[1206, 0, 1], [1237, 27], [1270, 55], [1300, 72], [1323, 80], [1353, 90], [1385, 100], [1416, 110]], [[1238, 0, 1], [1268, 27], [1300, 55], [1335, 72], [1359, 80], [1388, 90], [1419, 100], [1450, 110]]],
    [[1542, 0, 38], [1579, 12, 38], [1617, 26, 38], [1655, 43, 36], [1690, 62, 33], [1722, 82, 29], [1748, 100, 25], [1772, 118, 22], [1787, 130, 20], [1799, 140, 19], [1809, 150, 18], [1819, 160, 17], [1828, 170, 16], [1835, 180, 15], [1841, 190, 15], [1846, 200, 15], [1850, 210, 15], [1853, 220, 15], [1856, 230, 15], [1858, 240, 15], [1859, 257, 15]],
    [745, 1076], [1600, 1686, 80, 1690, 126, 1755], [[494, 560, 100], [1316, 1416, 100]], 568, 39.47),
  'b737-8|SWA': southwest([[[1138, 0, 1], [1156, 13], [1175, 28], [1195, 45], [1214, 59], [1233, 70], [1250, 80], [1268, 90], [1288, 100], [1309, 110]], [[1156, 0, 1], [1173, 13], [1192, 28], [1213, 45], [1232, 59], [1251, 70], [1269, 80], [1289, 90], [1309, 100], [1330, 110]],
    [[1206, 0, 1], [1222, 14], [1239, 30], [1260, 46], [1283, 59], [1308, 70], [1332, 80], [1358, 90], [1387, 100], [1416, 110]], [[1230, 0, 1], [1246, 14], [1264, 30], [1285, 46], [1308, 59], [1331, 70], [1357, 80], [1384, 90], [1414, 100], [1444, 110]]],
    [[1516, 0, 33], [1547, 12, 33], [1580, 25, 32], [1612, 38, 31], [1645, 53, 29], [1677, 70, 27], [1696, 80, 26], [1714, 90, 26], [1732, 100, 26], [1750, 110, 25], [1766, 120, 23], [1781, 130, 21], [1794, 140, 20], [1805, 150, 19], [1815, 160, 18], [1824, 170, 17], [1831, 180, 17], [1838, 190, 16], [1844, 200, 15], [1849, 210, 14], [1853, 220, 13], [1856, 230, 12], [1858, 240, 12], [1859, 257, 12]],
    [728, 1097], [1625, 1631, 72, 1682, 72, 1954], [[494, 562, 100], [1352, 1417, 93]], 568, 39.47),
  // the picture's yellow is broader over the belly than the real one's; on the keel its bands run on as they do there
  'b737-700|SWA': southwest([[[1176, 0, 1], [1194, 16], [1213, 32], [1231, 47], [1247, 60], [1258, 70], [1267, 80], [1277, 90], [1288, 100], [1298, 110]], [[1190, 0, 1], [1208, 16], [1227, 32], [1246, 47], [1262, 60], [1274, 70], [1284, 80], [1295, 90], [1308, 100], [1320, 110]],
    [[1290, 0, 1], [1320, 15], [1352, 30], [1384, 45], [1414, 60], [1434, 70], [1454, 80], [1475, 90], [1496, 100], [1511, 110]], [[1316, 0, 1], [1346, 15], [1378, 30], [1410, 45], [1440, 60], [1460, 70], [1479, 80], [1497, 90], [1515, 100], [1531, 110]]],
    [[1522, 0, 32], [1555, 14, 32], [1590, 29, 32], [1626, 45, 31], [1663, 62, 29], [1703, 81, 27], [1735, 100, 25], [1760, 120, 21], [1774, 131, 19], [1786, 141, 18], [1796, 151, 17], [1805, 161, 16], [1812, 171, 16], [1817, 181, 15], [1821, 191, 15], [1824, 201, 15], [1827, 211, 15], [1829, 221, 15], [1831, 231, 15], [1832, 257, 15]],
    [704, 1072], [1640, 1660, 72, 1684, 126, 1750], [[568, 634, 100], [1264, 1330, 100], [1640, 1684, 93]], 588, 33.628)
};
