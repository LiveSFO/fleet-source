// LS-485: places on a kit body's flank for marks laid on it. A mark is lettering on a skin: it runs along the body in metres and up
// round it in metres of skin from its foot, which is level (a height over the body's centre). Rows are depths from the belly's centre
// line, 0 to 256 at the crown, as on the crowd's own texture.
import { typeOf, fusOf } from './kitgeo.mjs';

export function flank(kit) {
  const T = typeOf(kit), F = fusOf(kit), p = [0, 0, 0], cache = new Map();
  /** a station's heights and lengths of skin from the belly's centre line, by row */
  const at = s => {
    const k = Math.round(s * 500); let c = cache.get(k); if (c) return c;
    const y = new Float32Array(257), a = new Float32Array(257), z = Math.max(0, Math.min(T.L, k / 500)); let X = 0, Y = 0;
    for (let v = 0; v <= 256; v++) { F.raw(z, v * Math.PI / 256, p); y[v] = p[1] - T.fus.yc; if (v) a[v] = a[v - 1] + Math.hypot(p[0] - X, p[1] - Y); X = p[0]; Y = p[1]; }
    c = { y, a }; cache.set(k, c); return c;
  };
  const lerp = (t, v) => { const i = Math.max(0, Math.min(255, Math.floor(v))); return t[i] + (t[i + 1] - t[i]) * (v - i); };
  const rowOf = (s, y) => { const t = at(s).y; let a = 0, b = 256; while (b - a > 1e-3) { const m = (a + b) / 2; if (lerp(t, m) < y) a = m; else b = m; } return (a + b) / 2; };
  return { T, F, L: T.L,
    /** height over the body's centre at a station and a row */
    y: (s, v) => lerp(at(s).y, v),
    /** the row at a station and a height */
    row: rowOf,
    /** metres of skin above a level foot at height y0 */
    up: (s, v, y0) => { const c = at(s); let foot = c.feet?.get(y0); if (foot === undefined) { foot = lerp(c.a, rowOf(s, y0)); (c.feet ||= new Map()).set(y0, foot); } return lerp(c.a, v) - foot; } };
}
