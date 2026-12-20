// Offline only. Increase local contrast where small lettering loses coverage.
// Limit each output channel to colours present in its original footprint. No
// change to flat paint, alpha, the full-size master, or the other airlines.
import { resize, decodePNG, encodePNG } from './image.mjs';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

export function reducePaint(source, w, h) {
  const f = source.w/w;
  if (![2,4].includes(f) || f*h !== source.h) throw new Error('expected 2x or 4x reduction');
  const out = resize(source,w,h), base = out.data.slice();
  for (let y=1; y<h-1; y++) for (let x=1; x<w-1; x++) {
    // Both cabin sides, in the belly-to-crown texture layout.
    const depth = Math.min(y+.5,h-y-.5)/h;
    if (depth < .17 || depth > .42) continue;
    for (let i=4*(w*y+x); i<4*(w*y+x)+3; i++) {
      let lo=255, hi=0;
      for (let v=0; v<f; v++) for (let u=0; u<f; u++) {
        const c = source.data[4*((f*y+v)*source.w+f*x+u)+i%4];
        lo=Math.min(lo,c);
        hi=Math.max(hi,c);
      }
      if (hi-lo < 12 || base[i-i%4+3] !== 255) continue;
      const mean=(base[i-4]+base[i+4]+base[i-4*w]+base[i+4*w])/4;
      const c = base[i] + (f===4 ? 1.35 : .8)*(base[i]-mean);
      out.data[i]=Math.max(lo,Math.min(hi,Math.round(c)));
    }
  }
  return out;
}

export function rebuild(key) {
  const index='shared/fleet-bakes.json', site=JSON.parse(fs.readFileSync(index));
  const root='data/fleet/bake/src/'+key.replace('|','@');
  const source=decodePNG(fs.readFileSync(root+'-L-body.png'));
  for (const tier of ['M','S']) {
    const [w,h]=site.sizes[tier], png=root+'-'+tier+'-body.png', k2=png+'.ktx2';
    fs.writeFileSync(png,encodePNG(reducePaint(source,w,h),false));
    execFileSync('basisu',['-ktx2','-mipmap','-y_flip','-comp_level','2','-q','255','-file',png,'-output_file',k2],{stdio:'ignore'});
    const bytes=fs.readFileSync(k2);
    const name='bake/'+createHash('sha256').update(bytes).digest('hex').slice(0,16)+'.ktx2';
    fs.writeFileSync('data/fleet/out/'+name,bytes);
    const entry=site.liveries[key][tier];
    console.log(key,tier,fs.statSync('data/fleet/out/'+entry.body).size,bytes.length,name);
    entry.body=name;
  }
  fs.writeFileSync(index,JSON.stringify(site,null,1));
}
