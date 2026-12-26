// LS-477c. N333DU and N311DU, 4300streetcar, CC BY 4.0 (credits/DAL-BCS3.json).
// Work in metres aft of the nose and down from library zero. The two
// projections are different and the forward service door is 28 cm farther aft.
const navy=[0,44,97], white=[255,255,255], grey=[121,132,147], steel=[72,83,96];
const red=[224,25,51], shade=[153,25,51];

// Widths and tracking in units of cap height. Use the same five outlines
// on both flanks and under the forward cabin.
function delta(x,y) {
  if (x<0 || x>6.22 || y<0 || y>1) return false;
  if (x<1.1) {
    const r=Math.max(0,x-.44);
    return (r/.65)**2+((y-.5)/.5)**2<=1 &&
      (x<.24 || (r/.39)**2+((y-.5)/.342)**2>=1);
  }
  if (x>=1.55 && x<=2.39) return x<1.79 || y<.16 || y>.84 || (x<2.32 && Math.abs(y-.49)<.076);
  if (x>=2.85 && x<=3.65) return x<3.09 || y>.84;
  if (x>=3.89 && x<=4.96) return y<.16 || Math.abs(x-4.425)<.12;
  const a=Math.abs(x-5.625);
  return a<.123+.467*y && (a>.455*y-.13 || (y>.56 && y<.717));
}

function title(x,d,right) {
  const u=right ? 11.83-x : x-6.43;
  if (u<0 || u>5.45 || d<.54 || d>1.185) return;
  if (u>1.35) return delta((u-1.35)/.66,(d-.58)/.565) ? navy : null;
  const dx=u-.51, a=Math.abs(dx), y=(d-.55)/.63;
  if (a>.51*y || y<0) return;
  if (y<.53+.57*a) return dx<0 ? red : shade;
  if (y>.66+.55*a && y<.97) return dx<0 ? shade : red;
}

function door(x,d,hw,exit) {
  const y=d-(exit ? 1.51 : 1.705), hh=exit ? .53 : .935;
  if (Math.abs(x)>hw+.085 || Math.abs(y)>hh+.08) return;
  const a=Math.abs(x)-hw+.105, b=Math.abs(y)-hh+.105;
  const edge=Math.hypot(Math.max(0,a),Math.max(0,b))-.105;
  if (!exit && y>.895 && Math.abs(edge)<.047) return steel;
  if (Math.abs(edge)<.028) return grey;
  if (Math.abs(x)<.077 && Math.abs(y+hh-.174)<.017) return shade;
  if (!exit && Math.abs(x-.31)<.045 && Math.abs(y+.08)<.086) return steel;
}

// The white widget and DELTA are under the wing, on the wing-body
// fairing: N333DU and N311DU, both seen from below, D to A at one pitch
// of 1.2 m to a cap height from 14.85 m on, the widget ahead of them.
// z is metres to port: up, with the nose to the left. The forward belly
// is plain navy.
function underside(x,z) {
  const dx=Math.abs(x-13.1), y=(.81-z)/1.62;
  if (y>=0 && y<=1 && dx<1.06*y && (y<.51+.32*dx || y>.64+.32*dx)) return white;
  return delta((x-14.85)/1.2,y) ? white : navy;
}

// The library has the fairing's two sides on its gear sheet as seen from
// the side, where the flat underside is a line. Delta's alone is mapped
// from below instead, within the same strip, which nothing else uses.
// Kit x is positive to starboard, kit z is metres from the nose.
const cx=2048, cy=1270, along=150, across=90;
export function projectDeltaA223Fairing(mesh,fairing) {
  const key=(p,i)=>p[i]+','+p[i+1]+','+p[i+2];
  const points=new Set();
  for (let i=0; i<fairing.pos.length; i+=3) points.add(key(fairing.pos,i));
  for (let i=0,j=0; i<mesh.pos.length; i+=3,j+=2) {
    if (!points.has(key(mesh.pos,i))) continue;
    mesh.uv[j]=(cx+along*(mesh.pos[i+2]-16.75))/4096;
    mesh.uv[j+1]=(cy+across*mesh.pos[i])/4096;
  }
}

function flank(x,d,right) {
  if (d<2.76) {
    const mark=title(x,d,right) || door(x-(right?5.53:5.25),d,.49,false)
      || door(x-15.62,d,.32,true) || door(x-30.12,d,.46,false);
    if (mark) return mark;
    // The canton faces the nose, the live registration follows the flag.
    if (x>25.92 && x<26.84 && d>.735 && d<1.14) {
      const u=(x-25.92)/.92, v=(d-.735)/.405;
      if (u<.442 && v<7/13) return Math.cos(72*u)*Math.cos(40*v)>.58 ? white : navy;
      return Math.floor(13*v)%2 ? white : shade;
    }
    if (right && (Math.abs(x-7.8)<.65 || Math.abs(x-25.92)<.68) &&
        Math.abs(d-2.46)<.038) return grey;
  }
  if (x<2.52 || x>29.48 || d<2.62) return white;
  // The edge rises to the wing root then drops to meet the tapered keel.
  const edge=x<15 ? 2.65+1.26*((15-x)/12.48)**2 :
    x<20 ? 2.65 : 2.65+1.07*((x-20)/9.48)**2;
  if (d<edge) return white;
  // From 21.6 m on the body's skin is lower than the fairing: the rear of
  // the A is on it. The keel there is flat, so a row is up to 0.1 m wide.
  if (x>21 && x<22.5 && d>3.72) {
    const rise=Math.max(0,4.0285-d);
    const z=rise<.035 ? 10*rise : rise<.139 ? .35+3.27*(rise-.035) : .69+1.84*(rise-.139);
    return underside(x,right?-z:z);
  }
  return navy;
}

function rows({w,h,data},top,bottom,ink) {
  const channels=data.length/(w*h);
  let changed=0;
  for (let y=Math.floor(top*h/4096); y<Math.ceil(bottom*h/4096); y++) {
    const v=(y+.5)*4096/h;
    for (let x=0; x<w; x++) {
      const i=(y*w+x)*channels;
      const rgb=ink((x+.5)*4096/w,v,data,i);
      if (rgb && (data[i]!==rgb[0] || data[i+1]!==rgb[1] || data[i+2]!==rgb[2])) {
        data.set(rgb,i);
        changed++;
      }
    }
  }
  return changed;
}

export function repairDeltaA223(img) {
  const port=rows(img,26,460,(u,v)=>flank(19.363+(u-2039.24)/103.343,(v-16.657)/104.77,false));
  const starboard=rows(img,555,990,(u,v)=>flank(19.363-(u-2052.46)/103.423,(v-546.601)/104.851,true));
  // Keep the two ailerons clear. Only the swept islands above the bend.
  const tips=rows(img,1712,2039,(u,v)=>{
    const x=Math.max(u,5956.83-u), q=(2037-v)/310;
    if (x>=2870+q*455 && x<=3292+q*240) return navy;
  });
  // Continue the three existing colours through the grey leading-edge strip.
  // Keep the red facets on the fixed fin and rudder in their measured places.
  const fin=rows(img,2600,3460,(u,v,data,i)=>{
    const x=Math.min(u,4096-u);
    if (x<610+.68*(v-2600) || x>910+.76*(v-2600)) return;
    // Grey blends into the art at the edges. The original blue and both
    // reds have green <=44, while unused white has green 255.
    if (data[i+1]<=44 || data[i+1]>=247) return;
    const right=u>2048;
    if (v<(right?2784:2780)+.111*x || v>(right?5020:5080)-1.72*x) return navy;
    return v<(right?3539:3556)-.507*x ? red : shade;
  });
  return port+starboard+tips+fin;
}

// The fairing is on the separate gear sheet, clear of its door and wheel UVs.
export function repairDeltaFairing(img) {
  const n=rows(img,1100,1440,(u,v)=>underside(16.75+(u-cx)/along,(cy-v)/across));
  // The sheet is clear outside the library's two side views, and what is
  // clear comes out black.
  const {w,h,data}=img;
  if (data.length===4*w*h) for (let i=4*w*Math.floor(1100*h/4096)+3; i<4*w*Math.ceil(1440*h/4096); i+=4) data[i]=255;
  return n;
}

// On the kit map the antenna, the gear and the fairing's seams were
// projected onto the belly as paint. Redraw it on the continuous wrap,
// with the title. The last 63 rows of missing skin at the tail also held
// the edge at constant width.
export function mendDeltaA223({w,h,data}) {
  if (w!==2048 || h!==512) throw new Error('Delta requires the 2048 × 512 body map');
  let changed=0;
  for (let y=0; y<h; y++) {
    const row=Math.min(y,h-1-y);
    if (row>105) continue;
    const z=1.86*Math.sin((row+.5)*2*Math.PI/h)*(y<h/2?1:-1);
    for (let x=218; x<1568; x++) {
      let rgb;
      if (x<1220 && row<49) rgb=navy;
      if (x>=560 && x<1220 && row<105-56*Math.max(0,Math.abs(x-875)/315)**4) rgb=underside((x+.5)*38.7048/w,z);
      if (x>=1460 && row<64) rgb=x<1557-91*((row+.5)/64)**2 ? navy : white;
      if (!rgb) continue;
      const i=(y*w+x)*4;
      if (data[i]!==rgb[0] || data[i+1]!==rgb[1] || data[i+2]!==rgb[2]) {
        data.set(rgb,i);
        changed++;
      }
    }
  }
  return changed;
}
