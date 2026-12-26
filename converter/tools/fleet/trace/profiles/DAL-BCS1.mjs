// LS-477d. N140DU and N102DU (4300streetcar), N133DU (Charles).
// See credits/DAL-BCS1.json for licences and original photographs.
// Metres aft of the A221 nose and down from the library origin.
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
  const u=right ? 11.43-x : x-6.03;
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

// N102DU from below. The widget is ahead of the D. The main wheels
// flank E and L. Port is up when viewed with the nose to the left.
function underside(x,z) {
  const dx=Math.abs(x-10.88), y=(.81-z)/1.62;
  if (y>=0 && y<=1 && dx<1.12*y && (y<.51+.32*dx || y>.64+.32*dx)) return white;
  // Leave the well cut-outs between E and L, even with the gear down.
  const u=x<16.2 ? (x-12.7)/1.175 : 2.85+(x-16.94)/.94;
  if (x>15.56 && x<16.94) return navy;
  return delta(u,y) ? white : navy;
}

// The library's Circle maps port and starboard onto the same texels.
// Project that fairing in plan onto unused space between body and wings.
// Kit x is positive to starboard, kit z is metres from the nose.
const cx=3150, cy=1260, scale=107;
export function projectDeltaA221Fairing(mesh,fairing) {
  // Match the original part after welding so the seam vertices stay
  // distinct and simplification sees exactly the original topology.
  const key=(p,i)=>p[i]+','+p[i+1]+','+p[i+2];
  const points=new Set();
  for (let i=0; i<fairing.pos.length; i+=3) points.add(key(fairing.pos,i));
  for (let i=0,j=0; i<mesh.pos.length; i+=3,j+=2) {
    if (!points.has(key(mesh.pos,i))) continue;
    mesh.uv[j]=(cx+scale*(mesh.pos[i+2]-15))/4096;
    mesh.uv[j+1]=(cy+scale*mesh.pos[i])/4096;
  }
}

function flank(x,d,right) {
  if (d<2.76) {
    const mark=title(x,d,right) || door(x-(right?5.219:4.95),d,.484,false)
      || door(x-13.42,d,.32,true) || door(x-26.305,d,.484,false);
    if (mark) return mark;
    // The canton faces the nose, the live registration follows the flag.
    if (x>21.98 && x<22.90 && d>.735 && d<1.14) {
      const u=(x-21.98)/.92, v=(d-.735)/.405;
      if (u<.442 && v<7/13) return Math.cos(72*u)*Math.cos(40*v)>.58 ? white : navy;
      return Math.floor(13*v)%2 ? white : shade;
    }
    if (right && (Math.abs(x-7.23)<.65 || Math.abs(x-21.98)<.68) &&
        Math.abs(d-2.46)<.038) return grey;
  }
  if (x<2.58 || x>25.78 || d<2.62) return white;
  // The edge rises to the wing root then drops to meet the tapered keel.
  const edge=x<13 ? 2.65+1.26*((13-x)/10.42)**2 :
    x<17 ? 2.65 : 2.65+1.07*((x-17)/8.78)**2;
  if (d<edge) return white;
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

export function repairDeltaA221(img) {
  const port=rows(img,26,484,(u,v)=>flank((u-11.32)/115.16,(v-8.39)/115.08,false));
  const starboard=rows(img,548,990,(u,v)=>flank((4017.71-u)/114.03,(v-524.075)/113.951,true));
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
  const fairing=rows(img,1040,1480,(u,v)=>{
    if (u>2400 && u<3900) return underside(15+(u-cx)/scale,(cy-v)/scale);
  });
  return port+starboard+tips+fin+fairing;
}

// A camera bake picks up wheel wells and overlapping fairing surfaces.
// Reconstruct the underside on the continuous wrap, including the taper
// where the last few stations have no sample at the keel.
export function mendDeltaA221({w,h,data}) {
  if (w!==2048 || h!==512) throw new Error('Delta requires the 2048 × 512 body map');
  let changed=0;
  for (let y=0; y<h; y++) {
    const row=Math.min(y,h-1-y);
    if (row>105 && row<235) continue;
    const z=1.86*Math.sin((row+.5)*2*Math.PI/h)*(y<h/2?1:-1);
    for (let x=0; x<w; x++) {
      const s=(x+.5)*34.9979/w;
      let rgb;
      if (s>25.5 && row>=235) rgb=white; // fin seen from above
      if (s>4.1 && s<=8.5 && row<48) rgb=navy; // aerial and nose gear
      if (s>8.5 && s<21.1 && row<105-13*((s-14.8)/6.3)**2) rgb=underside(s,z);
      if (s>=23.5 && s<26.4 && row<64) rgb=s<25.78-1.55*((row+.5)/64)**2 ? navy : white;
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
