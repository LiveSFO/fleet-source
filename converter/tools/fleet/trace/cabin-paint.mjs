// Physical paint coordinates for photo transfers. Keep a second, glass-free
// surface for library meshes that already have their own cabin panes.
import { typeOf, fusOf } from './kitgeo.mjs';

// (cabinOf: the doors, exits and window row of an airline whose aircraft have others than the kit's type, LS-412: gaps in the kit's row, or
// `win.at`, every window's own station, and `win.right`, that side's `at` and `y` where the two differ; `line`, the width of the outlines, `round`, the exits' corner radius, and `port`, how far
// over the row the doors' own small windows stand, LS-413)
export function barrel(source, out, kit, cabinOf) {
  const { w, h, data } = out, T = typeOf(kit), F = fusOf(kit), C = { ...T.cabin, ...cabinOf };
  const W = C.win, px = T.L / w, point = [0, 0, 0];
  const rgb = (u, v) => {
    const i = 4 * (Math.floor(v * source.h / 512) * source.w + Math.floor(u * source.w / 2048));
    return [source.data[i], source.data[i + 1], source.data[i + 2]];
  };
  const put = (q, color, a = 1) => {
    if (!color || a <= 0) return;
    for (let c = 0; c < 3; c++) data[q+c] = Math.round(data[q+c] * (1-a) + a * color[c]);
    data[q+3] = 255;
  };
  // s in metres from the nose, y relative to the fuselage centre. v is
  // angular depth from the belly on the original 512-row paint layout.
  function each(fn, from = 0, to = T.L) {
    for (let x = Math.max(0, Math.floor(from / px)); x < Math.min(w, Math.ceil(to / px)); x++) {
      const s = (x + 0.5) * px;
      for (let j = 0; j < h / 2; j++) {
        const v = (j + 0.5) * 512 / h;
        const y = F.raw(s, v * Math.PI / 256, point)[1] - T.fus.yc;
        for (const right of [false, true]) {
          const q = 4 * ((right ? h-1-j : j) * w + x);
          put(q, fn(s, y, right, v, q));
        }
      }
    }
  }
  const glass = [38, 48, 63], pale = [238, 240, 241], seam = [119, 128, 138];
  function panel(s, cy, width, height, radius, color, stroke, side) {
    const margin = px + stroke, half = width / 2;
    each((z, y, right, v, q) => {
      if (right !== side) return;
      const a = Math.abs(z-s) - half + radius, b = Math.abs(y-cy) - height/2 + radius;
      const d = Math.hypot(Math.max(0,a), Math.max(0,b)) + Math.min(0,Math.max(a,b)) - radius;
      const dist = stroke ? Math.abs(d) - stroke/2 : d;
      put(q, color, Math.min(1, 0.5 - dist / px));
    }, s - half - margin, s + half + margin);
  }
  // (doors: false, LS-384's Japan Airlines: the photographs' own doors kept, only the windows drawn)
  function cabin({ trim = () => seam, rim = false, doors = true, doorList = C.doors, upper = false } = {}) {
    const on = (side, right) => !side || side === 'both' || (side === 'right') === right;
    // A380 upper doors use their own sill and interrupt only the upper row.
    const deck = sill => upper && C.win2 && sill > W.y ? C.win2 : W;
    if (doors) for (const right of [false, true]) {
      for (const [z, width, height, side, sill = C.sill ?? T.fus.floor, only] of doorList) {   // (only: no handle, and its window that share of the width aft of its middle, LS-412; null: neither, a sealed door)
        if (!on(side, right)) continue;
        const s = z + width / 2, ink = trim(s, right);
        panel(s, sill + height / 2, width, height, 0.1, ink, C.line ?? 0.032, right);
        if (only === undefined) panel(s - width * 0.19, sill + height * 0.52, 0.125, 0.038, 0.016, ink, 0, right);
        if (only !== null) panel(s + width * (only ?? 0.16), deck(sill).y + (C.port ?? 0), 0.09, 0.105, 0.042, glass, 0, right);
      }
      for (const [z, width, height, cy = W.y + height*0.12] of C.exits || []) {
        panel(z + width/2, cy, width, height, C.round ?? 0.08, trim(z, right), C.line ?? 0.028, right);
      }
    }
    const bare = { w, h, data: data.slice() };
    for (const row of upper && C.win2 ? [W,C.win2] : [W]) for (const right of [false, true]) {
      const { y, at } = right && row.right || row;
      const pane = s => {
        if (rim) panel(s, y, row.w + 0.042, row.h + 0.042, 0.12, pale, 0, right);
        panel(s, y, row.w, row.h, row.r || 0.10, glass, 0, right);
        panel(s, y + row.h*0.22, row.w - 0.06, row.h*0.32, 0.05, [65, 81, 99], 0, right);
      };
      // The A380 definition extends its window range into the unpressurised cone.
      const last = upper && row === W ? Math.min(row.to, doorList.findLast(d => deck(d[4]) === W)[0]) : row.to;
      if (at) at.forEach(pane);
      else for (let s = row.from; s <= last; s += row.pitch) {
        if (doorList.some(([z, width,, side, sill]) => deck(sill) === row && on(side, right) && s > z-0.25 && s < z+width+0.25)) continue;
        if (row.gaps.some(([a,b]) => s > a && s < b)) continue;
        if (row === W && C.exits?.some(([z,width]) => s > z-0.2 && s < z+width+0.2)) continue;
        pane(s);
      }
      if (row === W) for (const [z,width] of C.exits || []) pane(z + width/2);
    }
    return bare;
  }
  return { T, W, px, each, put, rgb, cabin, pale, seam };
}
