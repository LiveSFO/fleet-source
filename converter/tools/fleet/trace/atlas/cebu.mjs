// The A320-family wing map with the metal leading edge measured on
// RP-C4148. The outer face alone carries the white ribbon (RP-C4121).
export function sharklet({w,h,data}) {
  if(w!==1024 || h!==1024) throw Error('Check the Cebu sharklet panel against its template');
  for (let y=405;y<610;y++) for(let x=150;x<910;x++) {
    const i=4*(y*w+x);
    if(data[i]<160 || data[i+1]<125 || data[i+2]>95) continue;
    const outer=x<506, t=(y-(outer?409:419))/(outer?142:146);
    const a=outer ? 337-135*t : 701+140*t;
    const u=(x-a)*(outer?1:-1);
    if(t>1) data.set([160,161,163],i);
    else if(u<7+17*t) data.set([207,210,213],i);
    else if(outer && u>83-87*t+34*t*t && u<109-123*t+44*t*t) data.set([246,247,247],i);
  }
  for(let y=765;y<815;y++) for(let x=995;x<1024;x++) {
    const i=4*(y*w+x);
    if(data[i]>160 && data[i+1]>125 && data[i+2]<95) data.set([160,161,163],i);
  }
}

// The same two horizontal tail panels on all four narrow-body maps.
// Preserve the neutral grey panel lines between the coloured islands.
export function roots({w,h,data}) {
  if(w!==2048 || h!==2048) throw Error('Check the Cebu tailplane roots against the body map');
  for(const start of [594,1313]) for(let y=1368;y<1660;y++) for(let x=start;x<start+140;x++) {
    const i=4*(y*w+x);
    if(Math.abs(data[i]-data[i+2])>45) data.set([200,201,201],i);
  }
}
