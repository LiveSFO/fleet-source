// LS-477b. N204BZ (Charles) and N213BZ (Duncan Kirk), see credits/MXY-BCS3.json.
// The native A223 sheet projects each side separately. Measure stations aft
// from the nose and depth down from the library origin, in metres.
const blue = [87,145,226], dark = [17,42,104], white = [245,249,255], ice = [218,239,252];
const red = [193,48,60], steel = [144,166,192];
const oval = (x,y,w,h) => (x/w)**2 + (y/h)**2 <= 1;
function inside(path,x,y) {
  let ink = false;
  for (let i=0,j=path.length-2; i<path.length; j=i,i+=2) {
    const a=path[i+1], b=path[j+1];
    if ((a>y)!==(b>y) && x<path[i]+(path[j]-path[i])*(y-a)/(b-a)) ink=!ink;
  }
  return ink;
}

// Wide bowls, open counters, an upright stem and a short, high crossbar.
// Reuse the same letterforms at the smaller address scale.
const check = [3.60,1.28,3.84,1.40,4.14,1.65,4.72,1.06,5.17,.95,4.14,1.93];
function glyph(c,x,y) {
  if (x<0 || x>1 || y<0 || y>1) return false;
  if (c==='B') {
    const bottom = y>.48, t = bottom ? .74 : .26, r = bottom ? .73 : .66;
    return (x<r || oval(x-r,y-t,.27,.26)) &&
      !(x>.24 && Math.abs(y-t)<.072 && (x<r-.06 || oval(x-r+.06,y-t,.08,.072)));
  }
  if (c==='l') return true;
  if (c==='f') return (x>.22 && x<.59 && y>.19) || (y>.27 && y<.46) ||
    (y<.25 && oval(x-.79,y-.24,.57,.24) && !oval(x-.79,y-.24,.20,.08));
  if (c==='b' && x<.23) return true;
  if (c==='y') return y>.24 && ((x>=.71-.72*(y-.25) && x<=1-.72*(y-.25)) ||
    (y<.81 && x>=.72*(y-.25) && x<.29+.72*(y-.25)));
  if (y<.24) return false;
  const v=(y-.24)/.76;
  if (c==='r') return x<.35 || (v<.45 && x>.20 && (v<.32 || x<.42) && oval(x-.91,v-.53,.69,.53));
  if (c==='z') return v<.25 || v>.75 || Math.abs(x+1.33*v-1.16)<.24;
  if (c==='m') {
    if (v>.57) return x<.16 || Math.abs(x-.5)<.08 || x>.84;
    return x<.16 || [0,.42].some(a => oval(x-.34-a,v-.61,.24,.61) && !oval(x-.34-a,v-.61,.085,.34));
  }
  if (!oval(x-.5,v-.5,.5,.5)) return false;
  const hole = oval(x-.5,v-.5,.258,.245);
  if (c==='e') return (v>.412 && v<.59) || (!hole && (v<=.59 || x<.58 || v>.75));
  return !hole && (c!=='c' || x<.6 || Math.abs(v-.5)>.135);
}
const title = [['B',0,1.12],['r',1.21,.72],['e',1.99,1],['e',3.06,1],['z',4.13,.99],['e',5.19,1]];
const address = [['f',0,.64],['l',.73,.23],['y',1.03,.98],['b',2.10,1],['r',3.19,.69],
  ['e',3.92,1],['e',4.99,1],['z',6.06,.99],['e',7.12,1],['.',8.21,.23],['c',8.52,1],['o',9.58,1],['m',10.67,1.5]];
function lettering(x,y,right) {
  if (x>5.9 && x<12.6 && y>.92 && y<2.69) {
    const u = right ? 12.58-x : x-5.95;
    if (y<1.95 && inside(check,u,y)) return ice;
    if (y>1.80) for (const [c,left,width] of title) {
      if (glyph(c,(u-left)/width,(y-1.80)/.88)) return left>=3 && left<5 ? ice : dark;
    }
  }
  if (x>22.35 && x<25.86 && y>2.17 && y<2.48) {
    const u = (right ? 25.86-x : x-22.35)*12.17/3.51;
    for (const [c,left,width] of address) {
      if (u>=left && u<=left+width && (c==='.' ? y>2.41 : glyph(c,(u-left)/width,(y-2.17)/.31))) return white;
    }
  }
}

function door(dx,y,half,exit) {
  const x=Math.abs(dx);
  if (x>half+.06) return;
  const v = Math.abs(y-(exit?1.51:1.705)), h = exit ? .53 : .935;
  const a=x-half+.13, b=v-h+.13;
  const d=Math.max(a,b)<=0 ? Math.max(a,b) : Math.hypot(Math.max(0,a),Math.max(0,b));
  if (Math.abs(d-.13)<.036) return white;
  if (Math.abs(d-.13)<.056) return steel;
  if (x<.10 && Math.abs(y-(exit?1.12:.96))<.026) return red;
  if (Math.abs(dx-.28)<.08 && Math.abs(y-1.64)<.032 && !exit) return steel;
}

function details(x,y,right) {
  if (x>27.01 && x<27.69 && y>1.78 && y<2.11) {
    // Union forward on each side. Leave the dynamic registration below it clear.
    const u=(x-27.01)/.68, v=(y-1.78)/.33;
    if (u<.035 || u>.965 || v<.06 || v>.94) return white;
    if (u<.435 && v<.53) return Math.cos(55*u)*Math.cos(32*v)>.65 ? white : dark;
    return Math.floor((v-.06)*13/.88)%2 ? white : red;
  }
  if (y>.70 && y<2.70) {
    const edge = door(x-(right?5.53:5.25),y,.49,false) ||
      door(x-15.62,y,.32,true) || door(x-30.12,y,.46,false);
    if (edge) return edge;
  }
  return lettering(x,y,right);
}

function patch({w,h,data},top,bottom,pixel) {
  const stride=data.length/(w*h);
  let n=0;
  for (let j=Math.floor(top*h/4096); j<Math.ceil(bottom*h/4096); j++) {
    const v=(j+.5)*4096/h;
    for (let i=0; i<w; i++) {
      const rgb=pixel((i+.5)*4096/w,v);
      if (rgb) { data.set(rgb,(j*w+i)*stride); n++; }
    }
  }
  return n;
}

export function breezeBody(img,stripe) {
  // Remove the old title and its ghost windows. Pane geometry remains separate.
  patch(img,25,466,()=>blue);
  patch(img,555,990,()=>blue);
  patch(img,1100,1440,()=>blue); // wing fairing
  const n=stripe(img);
  return n + patch(img,25,466,(u,v)=>details(19.363+(u-2039.24)/103.343,(v-16.657)/104.77,false))
    + patch(img,555,990,(u,v)=>details(19.363-(u-2052.46)/103.423,(v-546.601)/104.851,true));
}

export function repairBreezeEngines(img) {
  return patch(img,0,1508,u=>u<1928 ? dark : null);
}

// The two faces share a UV island, reflected across u=2978.415.
const tick = [3118,1913,3154,1916,3196,1939,3370,1827,3410,1822,3194,1973];
export function repairBreezeWinglets(img) {
  return patch(img,1712,2040,(u,v)=>{
    const x=Math.max(u,5956.83-u), q=(2037-v)/310;
    if (x<2870+q*455 || x>3292+q*240) return;
    return inside(tick,x,v) ? ice : dark;
  });
}
