// A reverse bake normally paints a texture. The A330neo's replacement Trent nacelle
// has no texture coordinates for the shell, so update its glTF PBR factor instead.
// The inlet lip, duct, cascades and blades have their own materials.
export function paintNacelle(gltf, cowl) {
  paintMaterial(gltf, 'Trent 7000 painted nacelle', cowl);
}

// The A330neo's sharklets are one untextured material too, both tips (LS-351's phone check: Virgin's stayed the
// template's grey, where G-VEII and G-VTOM fly them red): the crowd's winglet colour goes into its factor.
export function paintWingtip(gltf, winglet) {
  paintMaterial(gltf, 'A330neo painted wingtip', winglet);
}

// (by name too, a pair's own: its atlas file's `solids`, LS-412)
export function paintMaterial(gltf, name, hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex || '')) return;
  const rgb = [1, 3, 5].map(i => {
    const s = parseInt(hex.slice(i, i + 2), 16) / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  for (const material of gltf.materials || []) {
    const pbr = material.pbrMetallicRoughness;
    if (material.name !== name || !pbr || pbr.baseColorTexture) continue;
    pbr.baseColorFactor = [...rgb, pbr.baseColorFactor?.[3] ?? 1];
  }
}

// F-231. The A321neo reverse bake can project cowl paint through the engine.
// Image 5 carries the outer shell. Image 4 also carries two painted strakes,
// so swapping the entire sheet would strip their airline colour.
const paintedCores = new Set(['FFT','VOI','NKS','BAW','ANA'].map(al => 'A21N|' + al));
export function hasPaintedCore(id, template, index, name) {
  if (!paintedCores.has(id) || template !== 'a21n-jetblue' || index !== 4) return false;
  if (name !== 'PW_PurePower_1100G') throw new Error('Expected PW1100G engine at image 4');
  return true;
}

export function restoreCore(dst, template) {
  for (const { w, h, data } of [dst, template]) {
    if (w !== 512 || h !== 512 || data.length !== w * h * 4) throw new Error('Expected a 512 × 512 PW1100G sheet');
  }
  const data = dst.data;
  // Cone, nozzle and duct, then the spinner and fan blades. Include padding
  // around each UV island so lower mip levels do not pick up cowl colour.
  for (const [x0, y0, x1, y1] of [[28, 0, 232, 70], [151, 224, 288, 334], [236, 232, 512, 512]]) {
    for (let y = y0; y < y1; y++) {
      const start = 4 * (512 * y + x0), end = 4 * (512 * y + x1);
      data.set(template.data.subarray(start, end), start);
    }
  }
  // Heat-tinted metal on the outer nozzle. Keep the darker inner duct.
  for (let y = 232; y < 320; y++) for (let x = 159; x < 278; x++) {
    const i = 4 * (512 * y + x), light = .3 * data[i] + .59 * data[i + 1] + .11 * data[i + 2];
    if (x < 229 && light < 90) continue;
    const shade = Math.max(.86, Math.min(1.08, light / 196));
    data[i] = Math.round(136 * shade);
    data[i + 1] = Math.round(128 * shade);
    data[i + 2] = Math.round(120 * shade);
  }
}
