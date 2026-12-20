// N590FE (44413599332), side-on. Nose to tail 1038 px, title 179 px,
// #2 lip to nozzle 183 px, mark 74 px. N621FE (24332496500) confirms
// the opposite face. Reference measurements only. Ink from the GPL 767F
// body at L, before downsampling, never a sheared donor fin or photo pixels.
export function md11Paint(source) {
  if (source.w !== 2048 || source.h !== 512) throw Error('Recheck FedEx title bounds');
  const body = { ...source, data: Uint8Array.from(source.data) };
  const purple = [36, 0, 102], orange = [255, 100, 0], white = [255, 255, 255];
  const clamp = x => Math.max(0, Math.min(1, x));
  const mix = (a,b,t) => a.map((v,i) => Math.round(v + t*(b[i]-v)));
  // Read one unmirrored master. Its rows increase upwards. Independently
  // position Express from the clean right side of the donor.
  function ink(u,v,bg,tail=false,express=false) {
    if (u<0 || u>=1 || v<0 || v>=1) return bg;
    const x = 241.5 + u*242, y = 122.5 + v*68;
    const d = source.data, ex = x>=381.5;
    const channel = (sx,sy,c) => {
      const i = 4*(Math.floor(sy)*2048+Math.floor(sx))+c, a=sx%1, b=sy%1;
      return (1-b)*((1-a)*d[i]+a*d[i+4])+b*((1-a)*d[i+8192]+a*d[i+8196]);
    };
    const opacity = clamp((ex ? channel(x,y,0)-channel(x,y,2) : channel(x,y,2)-channel(x,y,1)) / (ex ? 235 : 94));
    if (express) {
      if (x<370 || v>=.39) return bg;
      const g = channel(354-(x-370)*.98,425-v*82,1);
      return mix(bg,[25,22,32],clamp((205-g)/165));
    }
    return mix(bg, ex ? orange : tail ? white : purple, opacity);
  }
  for (const right of [false,true]) {
    // Invert the body cylinder: constant projected height in metres, not
    // constant angle. Keep the door forward and the registration aft.
    for (let y=0; y<256; y++) for (let x=218; x<2048; x++) {
      const row = right ? 511-y : y, i = 4*(row*2048+x);
      const h = 3.0*Math.sin((y+.5-128)*Math.PI/256);
      const u = (x+.5-338)/364, v = (h+.72)/2.94;
      // Do not transplant the 767's registration, extra rear door, window
      // row or stabilizer shadows. Retain the donor's flag on each side.
      if (x>=(right?1470:1469) && x<=(right?1492:1489) && y>=155 && y<=169) continue;
      const bg = mix([226,226,229],purple,clamp((x-1558-29*h)/2));
      const color = v<0 && (v<=-.48 || v>=-.09) ? bg :
        ink(right ? 1-u : u, v<0 ? v+.48 : v, bg, false, v<0);
      const edge = clamp((x-218)/14);
      body.data.set(mix(Array.from(body.data.subarray(i,i+3)), color,edge),i);
    }
  }
  // Existing fin UVs are planar, in metres including the unclamped cowl.
  // Map their box into an atlas with a separate strip for the wing engines.
  // The entire upper border clamps to purple on the vertical stabilizer.
  const z0=50.97-.3, z1=50.97+6.3*Math.tan(43.4*Math.PI/180)+2.85+.5;
  const engineMap=[(z1-z0)/21,7.5/12,(z0-41)/21,(10.45-6)/12];
  function face(right) {
    const w=1344,h=768,data=new Uint8Array(w*h*4);
    for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
      const z=41+(x+.5)/64, height=18-(y+.5)/64;
      const tail=z>47, width=tail?4.37:2.19;
      const u=.5+(right?-1:1)*(z-(tail?54:44))/width;
      const v=.5+(height-(tail?9.85:10))/(width/3.49);
      const i=4*(y*w+x);
      const inlet = tail && height<11.72 && z<49.5+(height-9.85)*.88;
      data.set(inlet ? [218,218,224] : ink(u,v,tail?purple:[212,212,215],tail),i);
      data[i+3]=255;
    }
    return {w,h,data};
  }
  return { body, fin:face(false), finStarboard:face(true), engineMap };
}
