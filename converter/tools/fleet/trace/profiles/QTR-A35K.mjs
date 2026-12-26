import { inkFin, shape } from '../fin-ink.mjs';
import { barrel } from '../cabin-paint.mjs';
import { curve, inkBody, strokes } from '../body-ink.mjs';
import { fusOf } from '../kitgeo.mjs';

// Qatar Airways' tail (F-68): the burgundy oryx on the body's light grey, darker bars behind it. The photograph lay in shade there,
// so the whole fin came out a dark grey with paler bars, and the kit's fin ran on past it in a blur. Measured on A7-AOC's right side
// (File:(GBR-Greater Manchester) Qatar Airways Airbus A350-1041 A7-AOC @ EGCC 2025-06-09.jpg, S5A-0043, CC BY 4.0), laid flat with
// its sky, so the fin's own edges are measured too. The faces mirror each other: one canvas serves both.
const LIGHT = [198, 202, 206], DARK = [151, 167, 181], WINE = [97, 21, 52], WHITE = [230, 231, 232];
// the oryx, run on past the fin's edges: read on that picture at 1.4151 points a canvas pixel (80 px a metre), its left side at column 343
const read = P => P.map(([x, y]) => [343 + x / 1.4151, y / 1.4151]);
const BACK = [[1490, 66], [1418, 107], [1340, 145], [1280, 175], [1220, 205], [1160, 238], [1090, 275], [1020, 318], [960, 357], [900, 400], [840, 444], [790, 479], [740, 515], [700, 547], [660, 581], [620, 614], [580, 650], [540, 691], [500, 735], [470, 771], [440, 807], [415, 841], [394, 871], [374, 900], [358, 924]];
const ORYX = shape(read([
  ...curve(BACK),
  ...curve([[356, 928], [362, 937], [376, 944], [392, 947], [408, 942], [420, 931], [433, 918]]), ...curve([[434, 919], [430, 936], [423, 950], [411, 961], [397, 970]]),   // the mouth
  ...curve([[398, 973], [408, 985], [421, 999], [440, 1014], [462, 1024], [485, 1021], [510, 1009], [530, 992], [548, 968], [565, 944], [580, 919], [595, 889], [610, 855], [625, 815], [640, 775], [652, 736]]),
  [651, 733], [640, 731], [624, 730], ...curve([[624, 728], [626, 715], [638, 701], [660, 685], [680, 668], [690, 650], [696, 625], [702, 598]]),   // the ears
  ...curve([[703, 598], [716, 619], [726, 645], [733, 676], [733, 703], [728, 731]]), ...curve([[730, 731], [745, 713], [757, 693], [766, 673], [773, 654]]),
  ...curve([[774, 655], [782, 690], [786, 735], [783, 780], [775, 820], [760, 855], [735, 886], [705, 913], [675, 935], [645, 951], [625, 958]]),
  ...curve([[625, 961], [645, 961], [670, 955], [700, 947], [725, 944], [745, 949], [757, 961], [775, 990], [800, 1031], [825, 1071], [850, 1112], [890, 1176]]),
  [1010, 1176], [1010, 966], ...curve([[1000, 966], [985, 965], [965, 957], [946, 946]]), ...curve([[946, 944], [965, 940], [990, 936], [1060, 932]]),   // the mane
  [1060, 852], ...curve([[1040, 851], [1010, 846], [985, 841], [956, 834]]), ...curve([[956, 832], [985, 825], [1050, 819], [1100, 817]]),
  [1160, 740], ...curve([[1109, 713], [1080, 697], [1050, 679], [1025, 661], [1000, 639], [985, 621], [976, 603]]),
  ...curve([[977, 602], [1000, 603], [1040, 599], [1075, 591], [1100, 580], [1120, 566], [1136, 547]]), ...curve([[1135, 545], [1100, 545], [1040, 543], [980, 541], [925, 538], [913, 536]]),
  ...curve([[912, 533], [920, 519], [940, 503], [975, 480], [1020, 452], [1070, 425], [1120, 400], [1165, 379], [1210, 358], [1250, 340], [1290, 321], [1370, 281]]),   // the horns
  [1420, 235], ...curve([[1338, 261], [1290, 277], [1250, 292], [1200, 313], [1150, 337], [1100, 361], [1050, 385], [1000, 410], [950, 438], [900, 466], [860, 488], [828, 504]]),
  ...curve([[821, 499], [830, 485], [870, 458], [920, 425], [970, 395], [1020, 368], [1070, 340], [1120, 310], [1170, 279], [1220, 248], [1260, 226], [1300, 204], [1340, 184], [1392, 160], [1490, 115]])
]));
// the bars: seven from the leading edge to the oryx's back, three behind it
const FRONT = shape([...read(BACK).map(([x, y]) => [x + 10, y]), [596, 660], [-200, 660], [-200, 46]]), rows = [[230, 250], [302, 334], [376, 415], [451, 495], [527, 574], [602.5, 651]];
const LOW = shape([...Array.from({ length: 13 }, (_, i) => [483 - 21 * Math.sin(i * Math.PI / 12), 704.7 - 20.5 * Math.cos(i * Math.PI / 12)]), [900, 725.2], [900, 684.2]]);
const REAR = [[[1030, 307], [1080, 310], [1160, 312], [1180, 315], [1190, 318], [1180, 321], [1160, 322], [1080, 327], [1030, 331]], [[1100, 387.5], [1400, 387.5], [1400, 403.5], [1100, 403.5]], [[1000, 461.5], [1400, 461.5], [1400, 485], [1000, 485]]].map(shape);
export const tail = (x, y) => (ORYX(x, y) ? WINE : LOW(x, y) || REAR.some(b => b(x, y)) || (rows.some(([a, b]) => y > a && y < b) && FRONT(x, y)) ? DARK : LIGHT);
export const fin = (image, kit) => inkFin(image, kit, [765, 371, 1000.2], [25, 1107.7, 1369.4], tail);

// The word QATAR, outlined on the same photograph's canvas: ten points a column, read from its left end, y down. The photograph's own
// letters had the cabin windows cut out of them and pale patches where the strokes were guessed.
const Q = shape([
  ...curve([[600, 598], [680, 570], [750, 530], [810, 470], [850, 405], [867, 340], [865, 290], [850, 235], [815, 170], [760, 115], [690, 75], [600, 47], [490, 37], [400, 41], [300, 60], [200, 103], [130, 160], [80, 225], [55, 300], [52, 350], [65, 410], [95, 470], [140, 520], [200, 560], [290, 594], [370, 606], [440, 607]]),
  [724, 761], [868, 718]
]), Q_EYE = shape(curve([[460, 78], [380, 88], [310, 130], [260, 190], [232, 260], [225, 330], [235, 410], [265, 475], [310, 525], [370, 558], [440, 570], [510, 562], [570, 535], [620, 490], [660, 430], [685, 360], [693, 300], [685, 230], [660, 170], [615, 120], [550, 87], [460, 78]]));
const A = shape([[990, 597], [1298, 42], [1384, 42], [1663, 597], [1484, 597], [1412, 430], [1158, 430], [1085, 597]]), A_EYE = shape([[1290, 192], [1397, 388], [1183, 388]]);
const TEE = shape([[1740, 45], [2284, 50], [2280, 109], [2095, 99], [2081, 597], [1928, 597], [1935, 99], [1740, 107]]);
const AR = shape([[3220, 55], ...curve([[3360, 50], [3460, 43], [3540, 42], [3610, 52], [3665, 85], [3695, 125], [3703, 165], [3695, 215], [3665, 265], [3610, 300], [3530, 325]]), [3758, 597], [3568, 597], [3365, 338], [3355, 597], [3202, 597]]);
const AR_EYE = shape([[3370, 92], ...curve([[3430, 88], [3480, 92], [3520, 115], [3540, 150], [3540, 200], [3520, 250], [3480, 285], [3430, 305], [3365, 312]])]);
export const letters = (x, y) => (Q(x, y) && !Q_EYE(x, y)) || (A(x, y) && !A_EYE(x, y)) || TEE(x, y) || (A(x - 1355, y) && !A_EYE(x - 1355, y)) || (AR(x, y) && !AR_EYE(x, y));
// its place: the left side's word starts 8.29 m from the nose, the right one's ends 8.05 m from it (each photograph's, set by the doors either side of it)
const WORD = 1.028, word = (u, v, right) => { const x = 52 + 10 * (right ? 603.5 - u : u - 230) / WORD, y = 597 - (v - 119.3) * 10 / 1.011; return x > 40 && x < 3770 && y > 30 && y < 770 && letters(x, y); };
// the registration as A7-AOC wears it (the site writes each aircraft's own over it): strokes from its left end, 8.7 rows tall
const REG = [
  [[0, 0], [3.4, 8.7], [6.8, 0]], [[1.2, 2.9], [5.6, 2.9]], [[8.4, 8.7], [14, 8.7], [10.4, 0]], [[15.8, 4], [20.4, 4]], [[22, 0], [25.4, 8.7], [28.8, 0]], [[23.2, 2.9], [27.6, 2.9]],
  [[33.4, 8.7], [31.6, 7.7], [31, 6], [31, 2.7], [31.6, 1], [33.4, 0], [35, 0], [36.8, 1], [37.4, 2.7], [37.4, 6], [36.8, 7.7], [35, 8.7], [33.4, 8.7]],
  [[46.2, 6.6], [45.4, 8], [43.8, 8.7], [42, 8.7], [40.4, 7.7], [39.8, 6], [39.8, 2.7], [40.4, 1], [42, 0], [43.8, 0], [45.4, 0.8], [46.2, 2.2]]
];

export function paint(source, out, kit) {
  const { put, rgb, cabin, T } = barrel(source, out, kit), F = fusOf(kit), o = [0, 0, 0], side = { L: T.L, R: 2.98 }, share = v => Math.max(0, Math.min(1, v));
  const height = (u, v) => F.raw(u * T.L / 2048, v * Math.PI / 256, o)[1] - T.fus.yc;
  inkBody(out, (u, v, right) => {
    if (u > 1627 && u < 1651 && v > 171.6 && v < 182) return u < 1635.6 ? WHITE : WINE;   // the flag, its white to the front on both sides
    if (word(u, v, right)) return WINE;
    return height(u, v) < -0.31 ? WHITE : LIGHT;
  });
  for (const right of [false, true]) {
    strokes(out, REG.map(l => l.map(([x, y]) => [right ? 1648.8 - x * 0.93 : 1605.4 + x * 0.93, 119.3 + y])), { ...side, right, width: 0.055, ink: [52, 54, 58] });
    // the name in Arabic is the left photograph's own (A7-ANB), the same on the right: how far its red falls from the paint beside it
    for (let u = 804; u < 983; u++) for (let v = 156; v < 197; v++) put(4 * ((right ? 511 - v : v) * out.w + u), [74, 88, 101], share((share((176 - rgb(right ? 1787 - u : u, v)[0]) / 63) - 0.26) / 0.46));
  }
  return cabin({ rim: true, trim: () => [248, 249, 250] });
}
