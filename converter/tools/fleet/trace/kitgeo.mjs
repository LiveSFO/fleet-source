// The kit's geometry in Node, for tracing liveries (D-149): its types and its fuselage's section functions
// (client/vendor/airliners, read only: 10–19 the types, 20_geom.js AL_GEOM.fuselageFn), and named points on a type, in
// the kit's frame (+x starboard, +y up, +z aft, the nose at z = 0, the tyres at y = 0), for fitting a photo's camera.
// The body's angle a runs round each section from the belly (0) by the starboard flank (π/2), the crown (π) and the
// port flank (3π/2), as the kit's fuselage texture does (30_livery.js; the bakes' v = a / 2π).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..');
let KIT = null;
export function kit() {
  if (KIT) return KIT;
  const dir = path.join(ROOT, 'client/vendor/airliners'), ctx = vm.createContext({ console });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'client/vendor/three/three.iife.js'), 'utf8'), ctx);
  const files = fs.readdirSync(dir).filter(f => /^(1\d|20)_.*\.js$/.test(f)).sort();
  vm.runInContext(files.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n;') + '\n;this.AL_TYPES = AL_TYPES; this.AL_GEOM = AL_GEOM;', ctx);
  KIT = { types: ctx.AL_TYPES, geom: ctx.AL_GEOM };
  return KIT;
}
export const typeOf = key => { const A = kit().types; return (A.get ? A.get(key) : A[key]) || null; };
const fnCache = new Map();
/** the type's fuselage functions: raw(s, a, out) → [x, y, z]; hw, tp, bt, md (from the centreline at fus.yc); saSide */
export function fusOf(key) { let f = fnCache.get(key); if (!f) { f = kit().geom.fuselageFn(typeOf(key)); fnCache.set(key, f); } return f; }

/** the kit type's fin: its canvas's box (30_livery.js fin()), its edges at a height, and the heights its art is laid between: the
 *  crown at the middle of the fin's root, and the fin's top */
export function kitFin(kit) {
  const T = typeOf(kit), F = T.fin, yc = T.fus.yc, fn = fusOf(kit), yb = yc + F.yBase, tan = Math.tan(F.sweepLE * Math.PI / 180);
  return { L: T.L, foot: yc + fn.tp(Math.min(T.L, F.rootZ + F.rootChord * 0.5)), top: yb + F.height, crown: z => yc + fn.tp(Math.min(Math.max(z, 0), T.L * 0.999)),
    box: { z0: Math.min(F.dorsal ? F.dorsal.z0 : F.rootZ, F.rootZ) - 0.3, z1: F.rootZ + F.height * tan + F.tipChord + 0.5, y0: yb - 0.9, y1: yb + F.height + 0.3 },
    edges: y => { const l = F.rootZ + (y - yb) * tan; return [l, l + F.rootChord + Math.min(1, Math.max(0, (y - yb) / F.height)) * (F.tipChord - F.rootChord)]; } };
}

const D2R = Math.PI / 180;
/**
 * A named point on the kit model of a type, or null (a point the type hasn't). Names:
 *   nose, tail (the tail cone's end, mid-height), finTipLE, finTipTE, finRootLE (where the fin's leading edge meets the
 *   body); engL, engR (the inlet lip's centre); noseHub (the near nose wheel's hub: side 'port' or 'starboard');
 *   mainL.f, mainL.a, mainR.f, mainR.a (the outer wheels' hubs on the bogie's first and last axles); stabL.le, stabR.le,
 *   stabL.te, stabR.te (the tailplane's tips); door<L|R><n>.<ft|at|fb|ab> (the n-th door of the type's cabin list on that
 *   side: forward/aft, top/bottom corners)
 */
/** the tailplane tip's leading point as the kit builds it (40_airliner.js, laid in plan view since the kit's 15 Nov
 * fix): the root's leading edge `x0` out (default 0.25 m, inside the fuselage) at rootZ; the span runs along x, so the
 * tip lands at span / 2 out (the published, projected span), risen by the dihedral and swept by sweepLE over the plan
 * view's u = span / 2 − x0 (the E175's tip at 5.0 m out, 29.72 / 31.04 m; not rootZ + span / 2 · tan(sweep), 0.14 m aft).
 * The kit before that fix ran u along the dihedral: tips up to 1 % further in, the same stations. */
export function stabTip(T) {
  const S = T.hstab, x0 = S.x0 === undefined ? 0.25 : S.x0, u = S.span / 2 - x0, dh = (S.dihedral || 0) * D2R;
  return { x0, x: x0 + u, y: T.fus.yc + S.y + u * Math.tan(dh), z: S.rootZ + u * Math.tan(S.sweepLE * D2R) };
}
export function point(key, name, side = 'port') {
  const T = typeOf(key), F = fusOf(key), yc = T.fus.yc, o = [0, 0, 0];
  const sgn = side === 'starboard' ? 1 : -1;
  if (name === 'nose') return [0, yc + (F.tp(0) + F.bt(0)) / 2, 0];
  if (name === 'tail') return [0, yc + (F.tp(T.L) + F.bt(T.L)) / 2, T.L];
  const Fi = T.fin;
  if (Fi && /^fin/.test(name)) {
    const tanS = Math.tan(Fi.sweepLE * D2R), yTip = yc + Fi.yBase + Fi.height, zTip = Fi.rootZ + Fi.height * tanS;
    if (name === 'finTipLE') return [0, yTip, zTip];
    if (name === 'finTipTE') return [0, yTip, zTip + Fi.tipChord];
    if (name === 'finRootLE') return [0, yc + Fi.yBase, Fi.rootZ];
  }
  const E = T.engine;
  if (E && (name === 'engL' || name === 'engR')) return [(name === 'engR' ? 1 : -1) * E.x, E.y, E.lipZ];
  const G = T.gear;
  if (G && name === 'noseHub') return [sgn * (G.nose.gap || 0) / 2, G.nose.d / 2, G.nose.z];
  const m = /^main([LR])\.([fa])$/.exec(name);
  if (G && m) {
    const M = G.main, sp = [].concat(M.axleSpacing || 0), n = M.axles || 1, x = (m[1] === 'R' ? 1 : -1) * (M.track / 2 + (M.gap || 0) / 2);
    const span = n === 1 ? 0 : n === 2 ? sp[0] : sp.reduce((a, b) => a + b, 0), z0 = M.z - span / 2;
    return [x, M.d / 2, m[2] === 'f' ? z0 : z0 + span];
  }
  const st = /^stab([LR])\.(le|te)$/.exec(name), S = T.hstab;
  if (S && st) { const t = stabTip(T); return [(st[1] === 'R' ? 1 : -1) * t.x, t.y, t.z + (st[2] === 'te' ? S.tipChord : 0)]; }
  const d = /^door([LR])(\d+)\.(ft|at|fb|ab)$/.exec(name), C = T.cabin;
  if (C && d) {
    const list = (C.doors || []).filter(([, , , sd]) => !sd || sd === 'both' || sd === (d[1] === 'R' ? 'right' : 'left')), dr = list[+d[2] - 1];
    if (!dr) return null;
    const [s0, w, h, , sill] = dr, y0 = sill === undefined ? T.fus.floor : sill, s = d[3][0] === 'f' ? s0 : s0 + w, y = d[3][1] === 't' ? y0 + h : y0;
    let a = F.saSide(s, y); if (d[1] === 'L') a = 2 * Math.PI - a;
    return F.raw(s, a, o).slice();
  }
  return null;
}

/** outline polylines of a type for checking a camera by eye: the crown, belly and both flanks, rings every 5 m, the fin,
 * the tailplane, the engines' lips */
export function outline(key) {
  const T = typeOf(key), F = fusOf(key), lines = [], o = [0, 0, 0];
  for (const a of [0, Math.PI / 2, Math.PI, 1.5 * Math.PI]) { const l = []; for (let s = 0; s <= T.L + 1e-6; s += 0.25) l.push(F.raw(Math.min(s, T.L), a, o).slice()); lines.push(l); }
  for (let s = 5; s < T.L; s += 5) { const l = []; for (let k = 0; k <= 64; k++) l.push(F.raw(s, k / 64 * 2 * Math.PI, o).slice()); lines.push(l); }
  const Fi = T.fin;
  if (Fi) { const yb = T.fus.yc + Fi.yBase, t = Math.tan(Fi.sweepLE * D2R); lines.push([[0, yb, Fi.rootZ], [0, yb + Fi.height, Fi.rootZ + Fi.height * t], [0, yb + Fi.height, Fi.rootZ + Fi.height * t + Fi.tipChord], [0, yb, Fi.rootZ + Fi.rootChord]]); }
  const S = T.hstab;
  if (S) for (const sg of [-1, 1]) { const t = stabTip(T), y0 = T.fus.yc + S.y; lines.push([[sg * t.x0, y0, S.rootZ], [sg * t.x, t.y, t.z], [sg * t.x, t.y, t.z + S.tipChord], [sg * t.x0, y0, S.rootZ + S.rootChord]]); }
  const E = T.engine;
  if (E) for (const sg of [-1, 1]) for (const [z, r] of [[E.lipZ, E.dLip / 2], [E.lipZ + E.len, (E.dNoz || E.dLip * 0.8) / 2]]) { const l = []; for (let k = 0; k <= 48; k++) { const q = k / 48 * 2 * Math.PI; l.push([sg * E.x + r * Math.cos(q), E.y + r * Math.sin(q), z]); } lines.push(l); }
  return lines;
}
