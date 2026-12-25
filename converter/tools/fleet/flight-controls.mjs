import { CONTROL_DONOR, INTEGRAL_CONTROLS } from './config.mjs';

// Inspect retained parts before material batching loses their names. A tab,
// wire or light has a similar name but cannot stand in for the surface.
const controls = { rudder: /rudder/i, elevator: /elev/i, aileron: /aileron/i };
function validate(af, parts) {
  const names = parts.map(p => p.node.name || '').filter(n => !/lightning|wire|(?:aileron|elevator|rudder)tab/i.test(n));
  for (const [kind, pattern] of Object.entries(controls)) {
    const integral = INTEGRAL_CONTROLS[af]?.[kind];
    const present = integral ? integral.every(n => names.includes(n)) : names.some(n => pattern.test(n));
    if (!present) throw new Error(`${af}: missing ${kind} before merging parts`);
  }
}

// Transform a static part in library coordinates, including the inverse
// transpose for normals. No donor material or motion index can travel with it.
function place(mesh, scale, dx) {
  const pos = mesh.pos.slice(), nrm = mesh.nrm.slice();
  for (let i = 0; i < pos.length; i += 3) {
    pos[i] = scale * pos[i] + dx;
    nrm[i] /= scale;
    const length = Math.hypot(nrm[i], nrm[i+1], nrm[i+2]) || 1;
    for (let j = i; j < i + 3; j++) nrm[j] /= length;
  }
  return { ...mesh, pos, nrm };
}

export function completeControls(af, parts, readParts) {
  const spec = CONTROL_DONOR[af];
  if (spec) {
    const donor = readParts(spec.file);
    for (const { surface, names, dx } of spec.groups) {
      const fixed = parts.find(p => p.node.name === surface);
      if (!fixed || fixed.mi.length || fixed.prims.length !== 1) throw new Error(`${af}: expected one static material for ${surface}`);
      for (const name of names) {
        const matches = donor.filter(p => p.node.name === name);
        if (matches.length !== 1 || matches[0].prims.length !== 1 || parts.some(p => p.node.name === name))
          throw new Error(`${af}: expected one donor and no existing ${name}`);
        // Reuse the neighbour's mesh id and primitive index. The converter
        // looks up each livery's own material at this slot when merging.
        const pr = fixed.prims[0];
        parts.push({ node: { name, mesh: fixed.node.mesh }, mi: [], internal: false,
          prims: [{ ...pr, mesh: place(matches[0].prims[0].mesh, spec.scale, dx) }] });
      }
    }
  }
  validate(af, parts);
}

// Air Canada's original decal grid is moulded to the narrow fin. Use the
// actual skin on either side of the hinge. Clip in the decal's square so
// the sampler never repeats a second leaf on a neighbouring triangle.
export function finDecal(faces, side, {x, y, size}) {
  const pos = [], nrm = [], uv = [], idx = [];
  function clip(vertices, axis, sign) {
    const gap = p => size / 2 - sign * (p[axis] - (axis ? y : x));
    const out = [];
    for (let i=0; i<vertices.length; i++) {
      const a = vertices[i], b = vertices[(i+1) % vertices.length];
      const da = gap(a), db = gap(b);
      if (da >= 0) out.push(a);
      if (da * db < 0) out.push(a.map((v,j) => v + (b[j]-v)*da/(da-db)));
    }
    return out;
  }
  for (const m of faces) {
    const point = i => [...m.pos.subarray(3*i,3*i+3), ...m.nrm.subarray(3*i,3*i+3)];
    for (let i=0; i<m.idx.length; i+=3) {
      let poly = [point(m.idx[i]), point(m.idx[i+1]), point(m.idx[i+2])];
      if (side * (poly[0][2]+poly[1][2]+poly[2][2]) <= 0) continue;
      for (const axis of [0,1]) for (const sign of [-1,1]) poly = clip(poly,axis,sign);
      const base = pos.length / 3;
      for (const [a,b,c,nx,ny,nz] of poly) {
        pos.push(a,b,c+side*0.005);
        const length = Math.hypot(nx,ny,nz) || 1;
        nrm.push(nx/length,ny/length,nz/length);
        uv.push(0.5+side*(a-x)/size, 0.5-(b-y)/size);
      }
      for (let j=2; j<poly.length; j++) idx.push(base,base+j-1,base+j);
    }
  }
  if (!idx.length) throw new Error('Roundel missed the fin');
  const clamp = v => Math.max(0,Math.min(1,v));
  return { pos: Float32Array.from(pos), nrm: Float32Array.from(nrm),
    uv: Float32Array.from(uv,clamp), idx: Uint32Array.from(idx) };
}
