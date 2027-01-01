// LS-559b. UAL7-smoked contains the grey painted windows AND a second smoked
// row from the library. The cabin mask follows that second row, even lighting
// skin between the exits. Fit both maps to the two actual exit outlines.
// N670UA left, N657UA and N665UA right. Count from the nose, two blanks,
// then 11 / 4 / 2 / 1 / 4, two exits, and a blank before the last four aft.
const run = (first, last, count) => Array.from({ length: count }, (_, i) => first + (last - first) * i / (count - 1));
const rows = [
  { y: 111, titleX: 0, exits: [860, 901], first: 266, last: 1526,
    panes: [...run(316, 525, 11), ...run(567, 630, 4), 660, 681, 723, ...run(765, 828, 4), ...run(927, 1517, 29).filter((_, i) => i !== 24)] },
  { y: 389, titleX: 940, exits: [1182, 1140], first: 516, last: 1776,
    panes: [...run(1726, 1517, 11), ...run(1474, 1411, 4), 1382, 1361, 1319, ...run(1277, 1213, 4), ...run(1114, 525, 29).filter((_, i) => i !== 24)] }
];

// Only the strip obscured by the two rows. The same lettering starts 940
// pixels to the right and 279 down on the other side. Carry its strokes
// across the missing pixels from their edges in the original sheet.
function title(x, y) {
  if (x < 370) {
    const dx = Math.abs(x - 321.5);
    return dx <= 37 * Math.sqrt(1 - (Math.max(0, y - 101) / 28) ** 2)
      && (y >= 114 || dx >= 18 * Math.sqrt(1 - (Math.max(0, y - 101) / 13) ** 2));
  }
  if (x < 490) return (x >= 393 && x < 410) || (x >= 449 && x < 466) || (x >= y + 324 && x < Math.min(466, y + 346));
  if (x < 630) return (x >= 503 && x < 522) || (x >= 576 && x < 595);
  if (x < 730) return x >= 649 && x < (y < 101 ? 703 : y < 114 ? 668 : 712);
  const dy = y - 95;
  return x >= 743 && x < 782 + Math.sqrt(36 ** 2 - dy ** 2)
    && (x < 762 || dy >= 18 || x >= 781 + Math.sqrt(18 ** 2 - dy ** 2));
}

const mix = (a, b, t) => Math.round(a + (b - a) * t);
const clamp = n => Math.max(0, Math.min(1, n));
function repair({ w, h, data }, mask) {
  if (w !== 2048 || h !== 2048 || data.length !== w * h * 4) throw Error('Unexpected United 767 window atlas');
  let changed = 0;
  for (const { y, titleX, exits, first, last, panes } of rows) {
    const top = titleX ? 379 : 99, bottom = titleX ? 398 : 119;
    for (let x = first; x <= last; x++) {
      const dx = Math.min(...panes.map(p => Math.abs(x - p)), ...exits.map(p => Math.abs(x - p)));
      const local = x - titleX;
      for (let j = top; j <= bottom; j++) {
        const off = 4 * (w * j + x);
        // Preserve the door frames and red rescue marks above each pane.
        if (!mask && exits.some(p => Math.abs(x - p) <= 15) && (dx > 9 || j < y - 9)) continue;
        const dy = Math.abs(j - y);
        const distance = Math.hypot(Math.max(0, dx - 2), Math.max(0, dy - 3.5));
        const glass = clamp(3.25 - distance), rim = clamp(4.5 - distance);
        const inTitle = local >= 284 && local < 819;
        let ink = 0;
        if (!mask && inTitle) {
          for (const a of [-0.25, 0.25]) for (const b of [-0.25, 0.25]) {
            if (title(local + a, j + b - (titleX ? 279 : 0))) ink += 0.25;
          }
        }
        for (let c = 0; c < 3; c++) {
          const i = off + c;
          let value = Math.round(255 * glass);
          if (!mask) {
            const base = inTitle ? mix(241, [2, 46, 148][c], ink)
              : mix(data[i - 4 * w * (j - top + 1)], data[i + 4 * w * (bottom - j + 1)], (j - top + 1) / (bottom - top + 2));
            value = mix(mix(base, 151, rim), [16, 25, 36][c], glass);
          }
          if (data[i] !== value) { data[i] = value; changed++; }
        }
      }
    }
  }
  // The old smoked pane obscured the right end of the port rescue mark.
  // Its opposite exit carries the same mark mirrored across the sheet.
  if (!mask) for (let x = 902; x <= 907; x++) {
    const dst = 4 * (101 * w + x), src = 4 * (379 * w + 2041 - x);
    if (data[dst] !== 17 || data[dst + 1] !== 29 || data[dst + 2] !== 38) continue;
    data.set(data.subarray(src, src + 3), dst);
    changed += 3;
  }
  return changed;
}

export const united767Windows = image => repair(image, false);
export const united767Cabin = image => repair(image, true);
