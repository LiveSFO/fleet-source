// A reverse bake normally paints a texture. The A330neo's replacement Trent nacelle
// has no texture coordinates for the shell, so update its glTF PBR factor instead.
// The inlet lip, duct, cascades and blades have their own materials.
export function paintNacelle(gltf, cowl) {
  if (!/^#[0-9a-f]{6}$/i.test(cowl)) return;
  const rgb = [1, 3, 5].map(i => {
    const s = parseInt(cowl.slice(i, i + 2), 16) / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  for (const material of gltf.materials || []) {
    const pbr = material.pbrMetallicRoughness;
    if (material.name !== 'Trent 7000 painted nacelle' || !pbr || pbr.baseColorTexture) continue;
    pbr.baseColorFactor = [...rgb, pbr.baseColorFactor?.[3] ?? 1];
  }
}
