// LS-519 F-203. On the distant Hawaiian A321neo the donor's paint, doors
// and old window masks lie under a second set of cabin windows. Keep the
// kit row. Coordinates are 2048 × 512 texels, x aft and v up from the keel.
import { resize } from './image.mjs';

const paper = [255,255,255], title = [79,13,120], glass = [24,36,47];
const light = [209,177,233], violet = [190,140,223];
const mix = (a,b,t) => a.map((v,i) => Math.round(v+(b[i]-v)*Math.max(0,Math.min(1,t))));

// One uninterrupted petal edge behind the five phantom panes. The short
// white notch between the two petals ends at the top of the real row.
function petal(x,v) {
  const line = v < 158 ? 1438 + .47*(v-160) : 1438 + 1.45*(v-154);
  let colour = mix(paper,light,x-line);
  if (v >= 150) {
    const notch = Math.min(x-(1523-1.82*(v-150)),1524-.57*(v-150)-x);
    colour = mix(colour,paper,notch);
  }
  return mix(colour,violet,x-(v<158 ? 1530+.44*(v-158) : 1530+1.54*(v-158)));
}

export function hawaiianSides(master) {
  const {w,h,data:src} = master;
  if (w !== 2048 || h !== 512) throw new Error('Expected a 2048 × 512 Hawaiian body');
  const art = {w,h,data:src.slice()};
  const index = (x,v,right) => 4*((right ? h-1-v : v)*w+x);
  const source = (x,v,right) => src.subarray(index(x,v,right),index(x,v,right)+3);
  if (source(1197,151,false)[0] > 60 || source(619,181,true)[1] > 105)
    throw new Error('Hawaiian A321neo donor changed');

  for (const right of [false,true]) {
    const set = (x,v,rgb) => art.data.set(rgb,index(x,v,right));
    const rect = (x0,v0,x1,v1,colour) => {
      for (let v=v0;v<v1;v++) for (let x=x0;x<x1;x++) set(x,v,colour(x,v));
    };
    // The narrow second door belongs in the gap after the first 14
    // windows. Use the intact outline of the third door on the same side.
    rect(234,120,670,223,() => paper);
    rect(619,120,662,184,(x,v) => source(x+501,v,right));
    // Recover the uninterrupted letters from the starboard ink. Store
    // them in opposite column order, upright as seen from either side.
    rect(267,165,613,208,(x,v) => {
      const sx = 272 + ((right ? x-267 : 612-x)+.5)*394/346 - .5;
      const sy = 162 + (v-165+.5)*53/43 - .5;
      const a = Math.floor(sx), b = Math.floor(sy);
      const alpha = (i,j) => Math.max(0,Math.min(1,(232-source(i,j,true)[1])/213));
      const row = j => alpha(a,j)*(1-sx+a)+alpha(a+1,j)*(sx-a);
      return mix(paper,title,row(b)*(1-sy+b)+row(b+1)*(sy-b));
    });

    // Remove the broken ensign and the scraps of registration beneath it.
    // No fixed tail number. Both unions face the nose (smaller x).
    rect(1277,140,1399,182,() => paper);
    rect(1348,167,1374,180,(x,v) => {
      if (x<1360 && v>=173) return [39,53,145];
      return v%2 ? [193,29,49] : paper;
    });
    rect(1428,140,1557,169,petal);
    // Two donor windows fall on the exit. Restore the edging from below
    // the window band and keep a single small light in the door.
    rect(1557,141,1599,161,(x) => source(x,137,right));
    rect(1580,151,1586,158,() => glass);

    // Reuse an unobstructed kit pane for its antialiased outline.
    const panes = [284,308,333,357,382,406,431,455,480,504,529,553,578,602,
      1295,1320,1345,1369,1393,1442,1467,1492,1516,1541];
    for (const c of panes) rect(c-6,143,c+8,160,(x,v) => {
      const alpha = (252-source(1197+x-c,v,false)[0])/228;
      return mix(x<1428 ? paper : petal(x,v),glass,alpha);
    });
  }
  // Preserve the independently sampled small bodies, including LS-519's
  // belly and tail. Transfer only the corrected regions at each scale.
  return out => {
    const k=w/out.w;
    if (![1,2,4].includes(k) || out.h*k!==h) throw new Error('Hawaiian bake size changed');
    const scaled = k===1 ? art : resize(art,out.w,out.h);
    for (const right of [false,true]) for (const [x0,v0,x1,v1] of [[232,120,672,224],[1276,140,1404,184],[1428,140,1600,172]]) {
      for (let v=v0/k;v<v1/k;v++) {
        const row = (right ? out.h-1-v : v)*out.w;
        const a = 4*(row+x0/k), b = 4*(row+x1/k);
        out.data.set(scaled.data.subarray(a,b),a);
      }
    }
  };
}
