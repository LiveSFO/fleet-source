// LS-478. The CF6 is a paint template. It is never an airline in types.A333.
import { ENGINE_FIX } from './config.mjs';
import { matches, inOrder } from './rig.mjs';
import { imageBytes } from './gltf.mjs';

export function a333Template(id) {
  return /^A333\|(KLM|EIN|QFA)$/.test(id) ? 'a333-cf6' : null;
}

const engine = ENGINE_FIX['a333-ge'].parts;
export function checkCF6(parts, motions) {
  const active = parts.filter(p => engine.test(p.node.name) && p.prims.length);
  function requirePart(name, control, type) {
    const found = active.filter(p => p.node.name === name);
    if (found.length !== 1) throw Error('CF6: expected one ' + name);
    const {mi} = found[0], m = motions[mi[0]];
    if (mi.length !== (control ? 1 : 0) || (control &&
        (m?.control !== control || m.type !== type || !m.targets.includes(name))))
      throw Error('CF6: incorrect motion for ' + name);
    return m;
  }
  for (const side of [0,1]) {
    for (const name of ['exhaust','nacelle','nozzle','rim','pylon']) requirePart('ge.' + name + side);
    requirePart('ge.exhaust' + (side ? '.001' : ''));
    requirePart('pw.nacelle0_' + (side ? '.001' : ''));
    requirePart('cylinder.00' + (7 + side));
    const fan = requirePart('fan' + side, 'fans', 'spin');
    if (requirePart('fan.cone' + side, 'fans', 'spin') !== fan) throw Error('CF6: disconnected spinner');
    const sleeve = requirePart('ge.reverser' + side, 'reversers', 'translate');
    if (sleeve.axis.join() !== '1,0,0' || sleeve.factor !== 0.6) throw Error('CF6: sleeve travel');
  }
  if (active.length !== 22) throw Error('CF6: unexpected engine parts');
}

// The converter orders its own motion table before the graft. Part
// indices must refer to that table, which can differ from the source rig.
export function appendCF6Motions(motions, donor) {
  const first = motions.length;
  motions.push(...inOrder(donor.filter(m => ['fans','reversers'].includes(m.control))));
  return first;
}

// Keep the A333's fit, lights, material order and gear indices. In library
// axes the eight flap-track fairings agree to 2 cm. Carry over the complete
// engine in that frame. ENGINE_FIX moves the assemblies and spin centres.
export function fitCF6(body, parts, donor, readPrimitives, motions) {
  const {json} = body, g = donor.json;
  body.rig.label = 'Airbus A330-300 · CF6-80E1';
  const take = (items, name) => {
    const i = items.findIndex(v => v.name === name);
    if (i < 0) throw Error('CF6: missing ' + name);
    return i;
  };
  // The fan and shell replace the Trent's private sheets. Leave the Aer
  // Lingus finish behind, using the blank sleeve sheet for both shells.
  for (const [old, fresh] of [['rr_fan','ge_fan'], ['343_blank','303_blank']]) {
    const i = take(json.images, old), j = take(g.images, fresh);
    const bytes = imageBytes(g, donor.bin, j);
    const bufferView = json.bufferViews.push({buffer:0, byteOffset:body.bin.length, byteLength:bytes.length}) - 1;
    body.bin = Buffer.concat([body.bin,bytes]);
    json.images[i] = {...g.images[j],bufferView};
    body.imgHash[i] = donor.imgHash[j];
    json.materials[take(json.materials,old+'_surface')].name = fresh+'_surface';
  }
  const rim = json.materials.push({ name:'CF6 inlet lip', pbrMetallicRoughness:{
    baseColorFactor:[0.53,0.55,0.58,1], metallicFactor:0.52, roughnessFactor:0.38
  }}) - 1;
  // Discard the doors and all shared engine internals. Empty slots keep
  // the original indices of the gear and its painted primitives stable.
  for (const p of parts) if (engine.test(p.node.name)) {
    p.node = { name:'removed' };
    p.mi = []; p.prims = [];
  }
  const first = appendCF6Motions(motions, donor.rig.motions);
  for (const node of g.nodes) {
    if (!engine.test(node.name)) continue;
    const prims = readPrimitives(g,donor.bin,g.meshes[node.mesh].primitives);
    for (const pr of prims) {
      const name = g.materials[pr.mat].name;
      pr.mat = /^ge\.rim/.test(node.name) ? rim :
        take(json.materials, name.replace(/ Aer Lingus GE cowls$/, ''));
    }
    const mesh = json.meshes.push({ primitives:prims.map(p => ({material:p.mat})) }) - 1;
    const mi = [];
    for (let i=first; i<motions.length; i++) if (matches(motions[i],node.extras)) mi.push(i);
    parts.push({node:{ name:node.name, mesh }, internal:false, mi, prims});
  }
  checkCF6(parts,motions);
}

// PH-AKB and PH-AKA in KLM-A333's CC BY 4.0 credits. The outside mark
// measures 47/286 and 53/267 of the shell. A plain plus on the widebody.
export function klmCowl() {
  const w=216,h=132,data=new Uint8Array(w*h*4);
  const blue=[0,148,206], shell=[236,238,239];
  for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
    const u=(x+0.5)/w, v=(y+0.5)/h;
    const cross=Math.max(Math.abs(u-0.50)*w,Math.abs(v-0.133)*h)<8 &&
      (Math.abs(u-0.50)*w<2.6 || Math.abs(v-0.133)*h<2.6);
    const ball=[0.368,0.456,0.544,0.632].some(a=>Math.hypot((u-a)*w,(v-0.296)*h)<7.8);
    const bar=u>0.342&&u<0.658&&v>0.39&&v<0.475;
    const t=(v-0.552)/0.36;
    const k=u>=0.07&&u<0.33&&(u<0.151||Math.abs(u-0.146-Math.abs(t-0.45)*0.23)<0.055);
    const l=u>0.345&&u<0.54&&(u<0.423||t>0.76);
    const a=Math.abs(u-0.748);
    const m=a<0.18&&(a>0.105||Math.abs(a-0.092*(1-t))<0.045);
    const i=4*(y*w+x);
    data.set(cross||ball||bar||(t>=0&&t<=1&&(k||l||m))?blue:shell,i);
    data[i+3]=255;
  }
  return {w,h,data};
}

// These four panels on the 303_blank sheet are independent. A mirrored
// normal can suppress just one badge even with a correct source image.
export function checkCF6Badges({w, h, data}, al) {
  function pixels(u, v) {
    let count = 0;
    for (let y=Math.round(v*h); y<(v+0.18)*h; y++) {
      for (let x=Math.round(u*w); x<(u+0.18)*w; x++) {
        const i = 4*(y*w+x);
        if ((data[i+2]-data[i]) * (al === 'KLM' ? 1 : -1) > 95) count++;
      }
    }
    return count;
  }
  const left = pixels(0.785,0.08), right = pixels(0.03,0.55);
  const inside = pixels(0.52,0.08) + pixels(0.29,0.55);
  if (Math.min(left,right) < 0.0002*w*h || Math.min(left,right) < 0.8*Math.max(left,right) || inside)
    throw Error(al + ' CF6 badge pixels, left/right/inside: ' + [left,right,inside].join('/'));
}
