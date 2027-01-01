// LS-477g. Air Canada's A220-300, measured on C-GJYE and C-GNAM (right),
// C-GMZR and C-GVDQ (left), C-GJXN and C-GVDQ (below). See credits/ACA-BCS3.json.
// s is metres from the nose, d is metres down from library zero (the two UVs differ).
const white = [251,251,251], black = [13,16,21], red = [206,18,39], grey = [144,145,147], steel = [69,73,76];
const inside = (P,x,y) => {
  let hit = false;
  for (let i=0, j=P.length-2; i<P.length; j=i,i+=2)
    if ((P[i+1]>y)!==(P[j+1]>y) && x < (P[j]-P[i])*(y-P[i+1])/(P[j+1]-P[i+1])+P[i]) hit = !hit;
  return hit;
};

// A half leaf. The stalk runs through the opening in the ring.
const leaf = [0,-.78, .15,-.5, .28,-.58, .21,-.12, .43,-.36, .45,-.23, .7,-.28, .61,-.01, .73,.06,
  .34,.35, .39,.49, .047,.44, .04,.99, 0,1];
function maple(x,y) {
  const r = x*x+y*y;
  return r<=1 && ((r>.665 && (Math.abs(x)>.098 || y<0)) || inside(leaf,Math.abs(x),y));
}

const letters = 'AIR CANADA', widths = [.78,.16,.74,.24,.75,.78,.78,.78,.79,.78];
function title(x,y) {
  if (x<0 || y<0 || y>1) return false;
  for (let i=0;i<letters.length;i++) {
    const w=widths[i], u=x/w;
    if (u<=1) {
      const t=Math.abs(u-.5);
      switch (letters[i]) {
        case 'A': return t<=.104+.396*y && (t>=.396*y-.09 || (y>.59 && y<.725));
        case 'I': return true;
        case 'R': return u<.218 || (y<=.54 && (u<.53 ?
          (y<.125 || y>.421) : ((u-.53)/.42)**2+((y-.27)/.27)**2<=1 &&
          ((u-.53)/.204)**2+((y-.27)/.146)**2>=1)) || (y>=.47 && Math.abs(u-.427-.81*(y-.47))<.133);
        case 'C': return !(u>.86 && y>.16 && y<.84) &&
          ((u-.59)/.59)**2+((y-.5)/.5)**2<=1 && ((u-.61)/.375)**2+((y-.5)/.38)**2>=1;
        case 'N': return t>.398 || Math.abs(u-.117-.76*y)<.136;
        case 'D': return u<.21 || (u<.44 ? Math.abs(y-.5)>.37 :
          ((u-.44)/.56)**2+((y-.5)/.5)**2<=1 && ((u-.44)/.345)**2+((y-.5)/.37)**2>=1);
        default: return false;
      }
    }
    x-=w+.198;
    if (x<0) return false;
  }
  return false;
}
const span=widths.reduce((a,b)=>a+b)+.198*(letters.length-1);
function frame(x,d,half,exit=false) {
  if (Math.abs(x)>half+.07) return;
  const y=d-(exit?1.505:1.705), h=exit?.535:.934;
  if (Math.abs(y)>h+.05) return;
  const a=Math.abs(x)-half+.105, b=Math.abs(y)-h+.105;
  const distance=Math.hypot(Math.max(0,a),Math.max(0,b))-.105;
  if (!exit && y>.892 && Math.abs(distance)<.052) return steel;
  if (Math.abs(distance)<.019) return grey;
  if (Math.abs(x)<.081 && Math.abs(y+h-.14)<.015) return steel;
  if (!exit && Math.abs(x-.298)<.039 && Math.abs(y+.14)<.095) return steel;
}

// Seven-row stencil of the small aircraft type below the aft windows.
const strokes={A:'0e11111f111111',I:'0e04040404040e',R:'1e11111e141211',B:'1e11111e11111e',
  U:'1111111111110e',S:'0f10100e01011e','2':'0e11010204081f','0':'0e11111111110e','3':'1e01010e01011e','-':'0000001f000000'};
const cells=[...'AIRBUS A220-300'].map(k=>strokes[k]?.match(/../g).map(s=>parseInt(s,16)));
function side(s,d,right) {
  if (d>=2.94) {
    // Both profiles show a horizontal line under the window row. The nose
    // narrows through it, the aft section rises clear of it by the last door.
    // The underside rises aft of station 26. Round just the end
    // as the hull tapers away, leaving the side line horizontal.
    return s>.48 && s<30.2 && d>=3.49+.055*Math.max(0,s-28.65)**2 ? black : white;
  }
  if (s>1.07 && s<4.22) {
    const a=(s-2.71)/.99;
    if (d>=1.12+.32*Math.max(0,-a) && d<=2.00-.085*(s-1.3) && a<=1-.45*(d-1.1)-.74*Math.max(0,d-1.43)**2) return black;
  }
  const outline=frame(s-(right?5.53:5.25),d,.49) || frame(s-15.62,d,.32,true) || frame(s-30.12,d,.46);
  if (outline) return outline;
  if (s>=6.4 && s<=14.75 && title((right?14.75-s:s-6.4)*span/8.35,(d-.662)/.54)) return black;
  if (Math.abs(s-6.77)<.45 && maple((s-6.77)/.425,(d-2.19)/.425)) return red;
  if (right && d>2.61 && d<2.75) {
    const x=Math.min(Math.abs(s-7.01)-.68,Math.abs(s-26.05)-.64);
    if (x<.055 && (x<0 ? d<2.69 : d>2.66)) return steel;
  }
  if (s>26.08 && s<26.76 && d>.79 && d<1.10) {
    const x=Math.abs(s-26.42);
    if (x>.167 || maple(x/.146,(d-.945)/.146)) return red;
  }
  if (d>2.42 && d<2.56 && s>27.10 && s<29.00) {
    const x=Math.floor((right?29.00-s:s-27.10)*90/1.90);
    if (cells[Math.floor(x/6)]?.[Math.floor((d-2.42)*50)] & (16>>(x%6))) return black;
  }
  return white;
}

function rows({w,h,data},top,bottom,paint) {
  const ch=data.length/(w*h);
  let n=0;
  for (let y=Math.floor(top*h/4096);y<Math.ceil(bottom*h/4096);y++) for (let x=0;x<w;x++) {
    const u=(x+.5)*4096/w, v=(y+.5)*4096/h;
    if (!paint(u,v)) continue;
    const i=ch*(y*w+x), du=1024/w, dv=1024/h;
    const a=paint(u-du,v-dv), b=paint(u+du,v-dv), c=paint(u-du,v+dv), d=paint(u+du,v+dv);
    if (!(a&&b&&c&&d)) continue;
    for (let k=0;k<3;k++) data[i+k]=Math.round((a[k]+b[k]+c[k]+d[k])/4);
    if (ch===4) data[i+3]=255;
    n++;
  }
  return n;
}

// Only the two pylons (enginefix.) use this sheet. Cover their UV bounds
// with a margin for filtering. The black nacelles use air-canada-engines-color.
export function repairAirCanadaPylons(img) {
  return rows(img,3400,3890,u=>u>=740 && u<=2960 ? white : undefined);
}

export function repairAirCanadaA223(img) {
  const port=rows(img,28,470,(u,v)=>side(19.363+(u-2039.24)/103.343,(v-16.657)/104.77,false));
  const starboard=rows(img,563,992,(u,v)=>side(19.363-(u-2052.46)/103.423,(v-546.601)/104.851,true));
  const fairing=rows(img,1100,1440,(u,v)=>underside(16.75+(u-2048)/150,(1270-v)/90));
  return port+starboard+fairing;
}

// Library coordinates before the gear fit. Split only UV seams here.
// The converter welds the copies with matching coordinates after grouping.
export function airCanadaSurface(mesh,part) {
  const {pos,nrm,uv,idx}=mesh;
  const points=[], normals=[], tex=[], indices=[], mapped=new Map();
  for (let j=0;j<idx.length;j+=3) {
    const a=3*idx[j], b=3*idx[j+1], c=3*idx[j+2];
    const port=pos[a+2]+pos[b+2]+pos[c+2]>0;
    let face='original';
    if (part==='wings') {
      // The two faces of the upturned tip share the emblem's UVs. Only
      // outward-facing triangles in the winglet panel move to black.
      const u=4096*(uv[2*idx[j]]+uv[2*idx[j+1]]+uv[2*idx[j+2]])/3;
      const v=4096*(uv[2*idx[j]+1]+uv[2*idx[j+1]+1]+uv[2*idx[j+2]+1])/3;
      const lateral=(pos[b]-pos[a])*(pos[c+1]-pos[a+1])-(pos[b+1]-pos[a+1])*(pos[c]-pos[a]);
      if (Math.abs(pos[a+2])>15 && v<2040 && Math.max(u,5956.83-u)<3600 && (port?lateral:-lateral)>0) face='outer';
    } else if (part==='wingfairing') {
      // Every triangle that crosses the level edge uses the hull profile.
      // Both maps are black at the join below the line.
      face=Math.max(pos[a+1],pos[b+1],pos[c+1])>-3.55 ? (port?'port':'starboard') : 'keel';
    }
    for (let k=j;k<j+3;k++) {
      const i=idx[k], key=i+'-'+face;
      if(!mapped.has(key)) {
        mapped.set(key,points.length/3);
        const x=pos[3*i], d=-pos[3*i+1], z=pos[3*i+2];
        points.push(x,-d,z);
        normals.push(nrm[3*i],nrm[3*i+1],nrm[3*i+2]);
        if(face==='outer') tex.push(3300/4096,1950/4096);
        else if(face==='port') tex.push((2039.24+103.343*x)/4096,(16.657+104.77*Math.min(d,4))/4096);
        else if(face==='starboard') tex.push((2052.46-103.423*x)/4096,(546.601+104.851*Math.min(d,4))/4096);
        else if(face==='keel') tex.push((2048+150*(19.363+x-16.75))/4096,(1270-90*z)/4096);
        else tex.push(uv[2*i],uv[2*i+1]);
      }
      indices.push(mapped.get(key));
    }
  }
  return {pos:Float32Array.from(points),nrm:Float32Array.from(normals),uv:Float32Array.from(tex),idx:Uint32Array.from(indices)};
}

function underside(s,z) {
  return maple(z/1.05,(s-13.93)/1.05)?red:black;
}

export function repairAirCanadaTips(img) {
  return rows(img,1712,2040,(u,v)=>{
    const x=Math.max(u,5956.83-u), q=(2037-v)/310;
    if (x<2870+q*455 || x>3292+q*240) return;
    return maple((x-3179)/69,(v-1930)/69)?red:black;
  });
}

export function mendAirCanada({w,h,data}) {
  if (w!==2048 || h!==512) throw new Error('Expected the large A220 wrap');
  let n=0;
  for (let y=0;y<h;y++) {
    const row=Math.min(y,h-1-y);
    if (row>106) continue;
    const z=1.86*Math.sin((row+.5)*2*Math.PI/h)*(y<h/2?1:-1);
    for (let x=0;x<w;x++) {
      const s=(x+.5)*38.7048/w;
      if (s<3 || s>31.6 || (row>86 && (s<10 || s>23.3))) continue;
      const rgb=row>=62 || s>29.6-2.6*((row+.5)/62)**2 ? white : underside(s,z);
      data.set(rgb,(w*y+x)*4);
      n++;
    }
  }
  return n;
}
