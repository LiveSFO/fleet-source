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
