export { repairAirCanadaA223, repairAirCanadaPylons, repairAirCanadaTips, airCanadaSurface } from './trace/profiles/ACA-BCS3.mjs';
import { accessor } from './gltf.mjs';
export { united767Cabin, united767Windows } from './united-767.mjs';
import { breezeBody } from './trace/profiles/MXY-BCS3.mjs';
export { repairBreezeWinglets, repairBreezeEngines } from './trace/profiles/MXY-BCS3.mjs';
export { repairDeltaA223, repairDeltaFairing, projectDeltaA223Fairing } from './trace/profiles/DAL-BCS3.mjs';
import airChina777 from './air-china-777-paint.json' with { type: 'json' };

export { repairDeltaA221, projectDeltaA221Fairing } from './trace/profiles/DAL-BCS1.mjs';
// F-29. The library's Delta 757-200 paint (b752/delta, its 4096² atlas "DAL4") carries a 2010 promotional decal under
// the cockpit on both sides: Dalí's moustache in black with a grey shadow, "HIGH", "HIGH MUSEUM OF ART ATLANTA PRESENTS",
// "DALÍ" in red and "AUG 7 - JAN 9" (the High Museum's "Dalí: The Late Work", 7 Aug 2010 to 9 Jan 2011, on one Delta
// 757 that summer). Every Delta 757 wore it: the detailed model, the crowd's 757-200 baked from it, and LS-226's
// 757-300 sibling. Repaired on the converter's copy of the paint (config.mjs TEX_FIX; the library stays as it is): within
// a polygon round each side's decal, kept clear of the SkyTeam logo, the forward door and the navy belly, every texel
// that isn't the fuselage's white or its pale panel lines (243 against the white's 255; the decal's shadow is 188, its
// stroke and lettering darker or red), and two texels round it (their soft edges), filled from the white round them:
// a membrane, so a panel line under the lettering runs on through it.

// [x, y] in the atlas's 4096² pixels; the port side's fuselage strip runs nose left, the starboard's nose right
const DECAL = [
  [[84, 680], [318, 680], [318, 706], [400, 706], [400, 900], [84, 900]],
  [[3716, 3526], [3768, 3526], [3768, 3505], [4010, 3505], [4010, 3740], [3716, 3740]]
];

const inside = (poly, x, y) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};

/**
 * @param {{ w: number, h: number, data: Uint8Array }} png RGB or RGBA, changed in place
 * @returns {number} the texels repainted
 */
export function repairDelta757Decal({ w, h, data }) {
  const ch = data.length / (w * h), s = w / 4096, mask = new Uint8Array(w * h);
  for (const p of DECAL) {
    const poly = p.map(([x, y]) => [x * s, y * s]);
    const x0 = Math.floor(Math.min(...poly.map(q => q[0]))), x1 = Math.ceil(Math.max(...poly.map(q => q[0])));
    const y0 = Math.floor(Math.min(...poly.map(q => q[1]))), y1 = Math.ceil(Math.max(...poly.map(q => q[1])));
    const mark = new Uint8Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (!inside(poly, x + 0.5, y + 0.5)) continue;
      const k = ch * (y * w + x), r = data[k], g = data[k + 1], b = data[k + 2];
      if (Math.min(r, g, b) < 230 || Math.max(r, g, b) - Math.min(r, g, b) > 30) mark[y * w + x] = 1;
    }
    // two texels round each (the strokes' soft edges), within the polygon
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (!inside(poly, x + 0.5, y + 0.5)) continue;
      let on = false;
      for (let dy = -2; dy <= 2 && !on; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && xx < w && yy >= 0 && yy < h && mark[yy * w + xx]) { on = true; break; } }
      if (on) mask[y * w + x] = 1;
    }
  }
  const cells = []; for (let q = 0; q < w * h; q++) if (mask[q]) cells.push(q);
  // the membrane: from white, each texel the mean of its four neighbours, the unmasked ones fixed
  for (const q of cells) for (let c = 0; c < 3; c++) data[ch * q + c] = 255;
  const F = new Float32Array(cells.length * 3);
  for (let it = 0; it < 80; it++) {
    cells.forEach((q, i) => {
      const x = q % w, n = [x > 0 ? q - 1 : q + 1, x < w - 1 ? q + 1 : q - 1, q >= w ? q - w : q + w, q < w * (h - 1) ? q + w : q - w];
      for (let c = 0; c < 3; c++) F[3 * i + c] = (data[ch * n[0] + c] + data[ch * n[1] + c] + data[ch * n[2] + c] + data[ch * n[3] + c]) / 4;
    });
    cells.forEach((q, i) => { for (let c = 0; c < 3; c++) data[ch * q + c] = Math.round(F[3 * i + c]); });
  }
  return cells.length;
}

// Both UV strips run from nose to tail. The title reads left to right in world
// views, while the flag's hoist and the phoenix's head face the nose on both sides.
const AIR_CHINA_WHITE = [247, 248, 249];
const ink = (r, g, b) => Math.min(r, g, b) < 240;
const red = (r, g, b) => r - Math.min(g, b) > 5;

function clearMark(image, x0, y0, x1, y1, match) {
  let changed = 0;
  const { w, data } = image;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const offset = 4 * (y * w + x);
    if (!match(data[offset], data[offset + 1], data[offset + 2])) continue;
    data.set(AIR_CHINA_WHITE, offset);
    changed++;
  }
  return changed;
}

function paintMark({ w, data }, mark, left, top, rgb, mirror = false) {
  let changed = 0;
  for (const [row, runs] of mark.rows.entries()) for (let i = 0; i < runs.length; i += 3) {
    const [start, end, coverage] = runs.slice(i, i + 3);
    for (let x = start; x < end; x++) {
      const column = mirror ? mark.width - 1 - x : x;
      const offset = 4 * ((top + row) * w + left + column);
      for (let c = 0; c < 3; c++) data[offset + c] = Math.round((rgb[c] * coverage + data[offset + c] * (255 - coverage)) / 255);
      changed++;
    }
  }
  return changed;
}

function airChinaAtlas({ w, h }) {
  if (w !== 2048 || h !== 2048) throw new Error('Air China 777 paint expects its 2048 × 2048 source atlas');
}

export function repairAirChina777Body(image) {
  airChinaAtlas(image);
  let changed = 0;
  for (const y of [0, 257]) {
    changed += clearMark(image, 990, 23 + y, 1569, 82 + y, ink);
    changed += paintMark(image, airChina777.title, 1000, 23 + y, [24, 26, 30], y === 0);
    for (let row = 35 + y; row < 65 + y; row++) for (let x = 430; x < 478; x++) {
      image.data.set([222, 41, 16], 4 * (row * image.w + x));
    }
    changed += 48 * 30 + paintMark(image, airChina777.stars, 430, 35 + y, [255, 224, 31]);
  }
  return changed;
}

export function repairAirChina777Join(image) {
  airChinaAtlas(image);
  return [0, 257].reduce((n, y) => n + clearMark(image, 671, 23 + y, 713, 82 + y, ink), 0);
}

export function repairAirChina777Fin(image) {
  airChinaAtlas(image);
  const cleaned = clearMark(image, 1470, 590, 1820, 1000, red) + clearMark(image, 1470, 1380, 1820, 1760, red);
  // The stock emblems run into the swept leading edge, most visibly on starboard.
  // Align the complete emblem with the real aircraft's mid-height fin station.
  return cleaned + [0, 756].reduce((n, y) =>
    n + paintMark(image, airChina777.phoenix, 1474, 750 + y, [213, 17, 39]), 0);
}

// LS-411 (its review). The library's Ryanair 737-800 paint (b738/ryanair, its 2048² sheet "RYR") against two photographs
// of the real fin, one a side (EI-IJS and EI-EBZ by kitmasterbloke, Commons, CC BY 4.0; measured, not copied): the harp
// stands 0.55 m too high on the fin, a tenth too small, and leans 16 degrees back, its wing short of the rudder's
// trailing edge. The sheet's own harp is moved to where both photographs have it: MAP is the affine map, fitted to the two
// together, that lays it on theirs (three texels of 170 out at worst). The right side's harp is the left one's mirrored
// about x = 2067 and three texels lower; the fin's two islands mirror about 2059.5. And the lower blades of the winglets
// (the split scimitars' and the MAX's), yellow on the aircraft (G-RUKE, the same photographer), lie on a blank part of the
// sheet, so they drew white: their four islands take the line's yellow. And the right side's Irish flag: the sheet has
// green first on both sides, but there the aircraft wears it with orange at the letters and green ahead (EI-EBZ; EI-IJK by
// Oscaracton, CC BY 4.0), so its columns change places.
const RYANAIR = { navy: [27, 45, 93], gold: [219, 163, 35], harp: [98, 1735, 262, 1955], MAP: [1.233, 0.283, -551, -0.293, 0.874, 302.7], to: [50, 1770, 280, 1995],
  blades: [[540, 1443, 662, 1598], [1493, 1426, 1621, 1578], [1355, 1548, 1491, 1715], [634, 1546, 769, 1711]], flag: [602, 63, 625, 78] };   // [x0, y0, x1, y1]
export function repairRyanair737({ w, h, data }) {
  if (w !== 2048 || h !== 2048) throw new Error('Ryanair 737-800 paint expects its 2048 × 2048 source atlas');
  const ch = data.length / (w * h), src = data.slice(), { navy, gold, harp, MAP: [a, b, e, c, d, f], to, blades, flag } = RYANAIR, det = a * d - b * c;
  const put = (x, y, col, t) => { const k = ch * (y * w + x); for (let i = 0; i < 3; i++) data[k + i] = Math.round(data[k + i] + (col[i] - data[k + i]) * t); };
  // how much of a texel of the left side's harp is yellow, and between texels
  const part = (x, y) => { const k = ch * (y * w + x); return x < harp[0] || x > harp[2] || y < harp[1] || y > harp[3] || src[k + 2] > 110 ? 0 : Math.max(0, Math.min(1, (src[k] - navy[0]) / (gold[0] - navy[0]))); };
  const between = (x, y) => { const i = Math.floor(x - 0.5), j = Math.floor(y - 0.5), u = x - 0.5 - i, v = y - 0.5 - j; return (part(i, j) * (1 - u) + part(i + 1, j) * u) * (1 - v) + (part(i, j + 1) * (1 - u) + part(i + 1, j + 1) * u) * v; };
  let changed = 0;
  for (const right of [false, true]) {
    for (let y = harp[1]; y <= harp[3]; y++) for (let x = harp[0]; x <= harp[2]; x++) if (part(x, y) > 0) { put(right ? 2067 - x : x, right ? y + 3 : y, navy, 1); changed++; }
    for (let y = to[1]; y < to[3]; y++) for (let x = to[0]; x < to[2]; x++) {
      let n = 0;
      for (const dx of [1, 3, 5, 7]) for (const dy of [1, 3, 5, 7]) { const X = x + dx / 8 - e, Y = y + dy / 8 - f; n += between((d * X - b * Y) / det, (a * Y - c * X) / det); }
      if (n > 0) { put(right ? 2059 - x : x, y, gold, n / 16); changed++; }
    }
  }
  for (const [x0, y0, x1, y1] of blades) for (let y = y0 - 3; y <= y1 + 3; y++) for (let x = x0 - 3; x <= x1 + 3; x++) { put(x, y, gold, 1); changed++; }
  for (let y = flag[1]; y <= flag[3]; y++) for (let x = flag[0]; x <= flag[2]; x++) { const k = ch * (y * w + flag[0] + flag[2] - x); put(x, y, [src[k], src[k + 1], src[k + 2]], 1); changed++; }
  return changed;
}

// LS-473. N213BZ and N204BZ. The two islands have different origins and
// pixel pitches. Work in fin heights from the aft root, positive aft/up.
// The band's upper edge turns towards the tip on the rudder.
export function repairBreezeFin({w,h,data}) {
  const ch = data.length / (w*h), navy = [20,57,133], pale = [218,239,252];
  let changed = 0;
  for (let y=0; y<h; y++) {
    const row = (y+0.5)*4096/h;
    if (row<2388 || row>3870) continue;
    for (const [origin,base,scale,up] of [[584,3839,-1416,1428],[3569,3834,1416,1434]]) {
      const v = (base-row)/up;
      const aft = -0.427 + 0.512*v/0.606;
      let fore = -0.714 + 0.379*v/0.436;
      if (v>0.436 && v<0.606) {
        let lo=0, hi=1;
        for (let i=0; i<14; i++) {
          const t=(lo+hi)/2, s=1-t;
          const z=s*s*s*0.436+3*s*s*t*0.552+3*s*t*t*0.582+t*t*t*0.606;
          if (z<v) lo=t; else hi=t;
        }
        const t=(lo+hi)/2, s=1-t;
        fore=-s*s*s*0.335-3*s*s*t*0.230-3*s*t*t*0.085+t*t*t*0.085;
      }
      // Restrict the fill to the swept fin, clearing the donor's emblem
      // and keeping the nearby tailplane and fuselage islands intact.
      for (let x=0; x<w; x++) {
        const u=((x+0.5)*4096/w-origin)/scale;
        if (u>0.08+0.30*v || u<Math.min(-0.23,-1.03+0.86*v)) continue;
        const ink = v<=0.606 && u>=fore && u<=aft ? pale : navy;
        const q=(w*y+x)*ch;
        if (data[q]!==ink[0] || data[q+1]!==ink[1] || data[q+2]!==ink[2]) {
          data.set(ink,q);
          changed++;
        }
      }
    }
    // LS-477b. The tailplanes share one island. The A221 donor's two
    // elevators use separate ones, reflected about column 2018. Cover
    // both after the broad fin fill, clear of the rudder at the root.
    if (row>=2870 && row<3520) for (let x=Math.floor(1210*w/4096); x<2826*w/4096; x++) {
      const u=(x+.5)*4096/w, chord=Math.min(u,4036-u)-1234;
      if (row<2870+.31*chord || row>3084+.69*chord) continue;
      data.set([196,201,211],ch*(y*w+x));
      changed++;
    }
  }
  return changed;
}

// LS-477a. N204BZ and N213BZ. The body and aft doors use two independent
// side projections. These are the measured origins and pixel scales in the
// 4096 sheet, in library metres (X aft, Y up). Keep the LS-473 fin colours.
export function repairBreezeBody(img) {
  return breezeBody(img,repairBreezeStripe);
}

export function repairBreezeStripe({ w, h, data }) {
  const channels = data.length / (w * h);
  const navy = [20, 57, 133], pale = [218, 239, 252];
  let changed = 0;
  for (const [u0, du, v0, dv, root] of [
    [2039.24, 103.343, 16.657, 104.770, 31.26],
    [2052.46, -103.423, 546.601, 104.851, 31.35]
  ]) {
    for (let y = 0; y < h; y++) {
      const depth = ((y + 0.5) * 4096 / h - v0) / dv;
      if (depth < 0.16 || depth > 4.18) continue;
      // At the crown the aft arm continues the fin at its actual root.
      // The inner edges meet on the door. The outer edges converge at
      // the keel (29.3 m aft of the nose, 3.725 m below library zero).
      const t = Math.min(1, Math.max(0, (depth - 0.31) / 3.415));
      const bend = 1 - (1 - t) ** 1.4;
      const blue = 23.98 + 3.07 * bend;
      const front = 26.33 + 2.80 * (1 - (1 - t) ** 1.72);
      const gap = Math.min(1, t / 0.445);
      const innerFront = 26.33 + 3.73 * Math.sqrt(gap);
      const innerRear = root + (30.06 - root) * gap;
      const rear = root + 2.11 - 3.05 * t + (29.40 - root + 0.94) * t * t;
      for (let x = 0; x < w; x++) {
        const station = 19.363 + ((x + 0.5) * 4096 / w - u0) / du;
        if (station < blue) continue;
        const light = station >= front && station <= rear && (station <= innerFront || station >= innerRear);
        const ink = light ? pale : navy;
        const i = (w * y + x) * channels;
        if (data[i] !== ink[0] || data[i+1] !== ink[1] || data[i+2] !== ink[2]) {
          data.set(ink, i);
          changed++;
        }
      }
    }
  }
  return changed;
}

/**
 * The A220-300's tyres in rubber (LS-477f). Its gear sheet, the same drawing in every livery, has them as pale as the hubs; no other near
 * model's are (the A220-100's are 48 of 255, these were 144). Both faces and the tread of every wheel are one disc on it: rim at 144, tread
 * at 218, of 4096. The sheet's own shading stays, a quarter of it; a margin round the disc keeps the smaller sizes dark at the edge
 */
export function repairA223Tyres({ w, h, data }) {
  const ch = data.length / (w * h), s = 4096 / w; let n = 0;
  for (let y = Math.floor(1682 / 4096 * h); y < Math.ceil(2147 / 4096 * h); y++) for (let x = Math.floor(990 / s); x < Math.ceil(1455 / s); x++) {
    const r = Math.hypot((x + .5) * s - 1222, (y + .5) * 4096 / h - 1914.5); if (r < 143 || r > 232) continue;
    const i = (y * w + x) * ch, k = r > 217 ? 1 : .75 + .25 * Math.min(1, data[i] / 150);
    [43, 44, 46].forEach((c, e) => { data[i + e] = Math.round(c * k); }); if (ch === 4) data[i + 3] = 255; n++;
  }
  return n;
}

// LS-514. The four IAE skins alone use this copy of the JetBlue atlas.
// Both engine halves share each address. Move only the inboard UV islands
// into blank paint on the converter's copy, leaving positions and faces alone.
// The fan axis is 5.85 m from centre. The two islands for each part have
// separate vertices even on the seams. N949JT, N995JL, N946JL, N937JB, N944JT.
export function jetBlueIAE({ w, h, data }, { json, bin, image }) {
  if (w !== 1024 || h !== 1024 || data.length !== w*h*4) throw new Error('IAE cowl atlas changed');
  const parts = new Set(['Nacelle', 'Nacelle.001', 'Reverser', 'Reverser.001']);
  for (const node of json.nodes) {
    if (node.mesh == null) continue;
    for (const p of json.meshes[node.mesh].primitives) {
      const tex = json.materials[p.material]?.pbrMetallicRoughness?.baseColorTexture;
      if (json.textures[tex?.index]?.source !== image) continue;
      if (!parts.delete(node.name)) throw new Error('IAE sheet also used by ' + node.name);
      const xyz = accessor(json, bin, p.attributes.POSITION);
      const a = json.accessors[p.attributes.TEXCOORD_0], v = json.bufferViews[a.bufferView];
      if (a.componentType !== 5126 || a.type !== 'VEC2') throw new Error('IAE UV format changed');
      for (let i = 0; i < a.count; i++) {
        const off = (v.byteOffset || 0) + (a.byteOffset || 0) + i * (v.byteStride || 8);
        const u = bin.readFloatLE(off), left = u < 0.5;
        if (left !== (xyz[3*i+2] > 0)) bin.writeFloatLE(u + (left ? 0.25 : -0.25), off);
      }
    }
  }
  if (parts.size) throw new Error('Missing IAE parts ' + [...parts].join(', '));

  // The source ink and its backing are both tinted navy. Recover the small letters
  // from the blue channel (19–21 background, 89 ink), dropping "www.".
  // Centre each address 1.4 m behind the front of the painted skin.
  const navy = [0, 31, 88, 255], src = data.slice();
  for (let i = 0; i < data.length; i += 4) data.set(navy, i);
  for (const [x0, shift] of [[0, -15], [800, -16]]) {
    for (let y = 443; y <= 453; y++) for (let x = y === 453 ? 95 : 96; x <= 161; x++) {
      const i = 4 * (w*y + x0 + x);
      const coverage = Math.max(0, Math.min(1, (src[i+2] - 21) / 68));
      for (let j = 0; j < 3; j++) data[i+4*shift+j] = Math.round(navy[j] + coverage*(249-navy[j]));
    }
  }
  return w*h;
}

// LS-514. The A321neo's silver in AAL.png is (201,205,210). The older
// Airbus atlas is white there. Limit the change to the two fuselage rows
// and the cowl islands at either edge, keeping the fin and mechanics.
export function americanSilver({w,h,data}) {
  let changed=0;
  for(let y=0; y<h*.5; y++) for(let x=0; x<w; x++) {
    if(y>=h*.393 && x>w*.26 && x<w*.74) continue;
    const i=4*(y*w+x), r=data[i], g=data[i+1], b=data[i+2];
    if(!data[i+3]) continue;
    // Fade the correction to zero in the coloured ink and shadow lines.
    const weight=Math.max(0, Math.min(1, (Math.min(r,g,b)-160)/95, 1-(Math.max(r,g,b)-Math.min(r,g,b))/30));
    if(!weight) continue;
    data[i]=Math.round(r-54*weight);
    data[i+1]=Math.round(g-50*weight);
    data[i+2]=Math.round(b-45*weight);
    changed++;
  }
  return changed;
}

// The E175's authored sheet uses 219/224/229 for both sides. The
// engine sheet has its own shading and is separate from this one.
export function americanRegionalSilver({w,h,data}) {
  let changed=0;
  for (const [a,b] of [[.34,.59],[.75,.99]]) {
    for(let y=Math.ceil(h*a); y<h*b; y++) for(let x=0; x<w; x++) {
      const i=4*(y*w+x);
      if(!data[i+3]) continue;
      const diff=Math.max(Math.abs(data[i]-219), Math.abs(data[i+1]-224), Math.abs(data[i+2]-229));
      if(diff>=24) continue;
      const weight=1-diff/24;
      data[i]-=Math.round(18*weight);
      data[i+1]-=Math.round(19*weight);
      data[i+2]-=Math.round(19*weight);
      changed++;
    }
  }
  return changed;
}

// LS-514. These are atlas coordinates in 820ths of the sheet, not a
// transfer to another type. Both original sheets are square at 4096.
function paintStrips({w,h,data}, spans, keep) {
  if(w!==h) throw new Error('Expected square fuselage atlas');
  let count=0;
  for(const [left,right,top,bottom,rgb] of spans) {
    for(let x=Math.round(w*left/820); x<Math.round(w*right/820); x++){
      const first=typeof top==='function'?top((x+.5)*820/w):top;
      for(let y=Math.round(h*first/820); y<Math.round(h*bottom/820); y++){
        const i=4*(y*w+x);
        if(!data[i+3] || keep?.(data[i],data[i+1],data[i+2])) continue;
        if(data[i]!==rgb[0]||data[i+1]!==rgb[1]||data[i+2]!==rgb[2]){
          data[i]=rgb[0];data[i+1]=rgb[1];data[i+2]=rgb[2];count++;
        }
      }
    }
  }
  return count;
}

export function jazzKeel(im) {
  // The underside runs off the two body strips into their white padding.
  // Keep the sides' top edges at 122 and 268, including across the door UVs.
  const dark=[24,27,30];
  return paintStrips(im,[
    // The two nose gear doors have separate islands on the same sheet.
    // Checked all 28 faces and the adjacent fin and rudder islands.
    [2,324,1,75,dark],
    // Opposing rows run nose to tail and tail to nose. The UVs at
    // the nose begin at 1 and 819, those aft of the wing end at 711
    // and 109. Include padding under those curved ends for the mips.
    [0,28,124,136,dark],[28,711,124,142,dark],
    [109,792,270,288,dark],[792,820,270,282,dark],
    [258,561,122,150,dark],[258,561,268,297,dark]
  ]);
}

export function evaKeel(im) {
  // The bodyfairing mesh reads three islands. Continue the green of
  // the surrounding keel below the orange stripe on both flanks.
  const green=[0,26,11];
  // The orange line follows the fuselage, descending over the
  // front fairing. Keep its original pixels, including the shaded border
  // (226,93,22 and 214,108,52), as we fill pale holes in those same rows.
  const stripe=(r,g,b)=>r>g+55 && g>b+20;
  return paintStrips(im,[
    [231,312,44,58,green],
    [312,525,x=>43+0.00029*(x-406)**2,59,green],
    [294,506,x=>160+0.00028*(x-409)**2,176,green],
    [272,538,182,261,green]
  ],stripe);
}

export { jetBlueCore, jetBlueNacelles, jetBlueCowls, jetBlueExhaust } from './jetblue-a321-engines.mjs';

// F-245. The PW1100G's mechanical sheet is shared across these three liveries.
// Keep the cone, fan, strakes and dark inner duct. The violet joint on the
// outer sleeve is darker than the duct, so only use that threshold to its left.
export function repairA21nCore({w, h, data}) {
  if (w !== 512 || h !== 512 || data.length !== 4*w*h) throw new Error('Expected the 512 × 512 PW mechanical sheet');
  let changed = 0;
  for (let y = 231; y < 320; y++) for (let x = 158; x < 278; x++) {
    const i = 4*(w*y+x), light = .3*data[i] + .59*data[i+1] + .11*data[i+2];
    if (x < 229 && light < 90) continue;
    // Match the heat-tinted metal on JetBlue and Philippine Airlines.
    const scale = Math.max(.86, Math.min(1.08, light / 196));
    data[i] = Math.round(126*scale);
    data[i+1] = Math.round(115*scale);
    data[i+2] = Math.round(104*scale);
    changed++;
  }
  return changed;
}
