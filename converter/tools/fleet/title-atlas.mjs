// From the original large opaque body PNG in data/fleet/bake/src. Run after
// bake.mjs. Only two smaller crowd maps change. Retain the unmodified paths
// for older clients, selected library models and other types.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { decodePNG, encodePNG } from './image.mjs';

// The shape's own coordinates -> the map's, the same bends as titleUV in client/js/titlemap.js (test/titlemap.test.js holds them together).
export const X = [[0,0],[.125,.125],[11/24,.625],[1,1]];
export const Y = [[0,0],[.125,.078125],[.3125,.265625],[.40625,.453125],[.5,.5]];
Y.push(...Y.slice(0,-1).reverse().map(([u,v])=>[1-u,1-v]));

function spans(input, output, knots) {
  function edge(i) {
    const t=i/output, k=knots.findIndex(([,v])=>v>=t);
    if (!k) return 0;
    const [a,b]=knots[k-1], [c,d]=knots[k];
    return Math.min(input,input*(a+(c-a)*(t-b)/(d-b)));
  }
  return Array.from({length:output},(_,i)=>{
    const a=edge(i), b=edge(i+1), row=[];
    for(let j=Math.floor(a);j<b;j++) {
      row.push([j,(Math.min(j+1,b)-Math.max(j,a))/(b-a)]);
    }
    return row;
  });
}

export function atlas(source,w,h) {
  if(source.w!==2048 || source.h!==512 || ![512,1024].includes(w) || w!==h*4)
    throw Error('Expected a 2048 × 512 source and a standard M or S destination');
  const xs=spans(source.w,w,X), ys=spans(source.h,h,Y);
  const data=new Uint8Array(w*h*4);
  // Average coverage of the printed strokes in their original byte range.
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const to=4*(y*w+x);
    for(let c=0;c<3;c++){
      let total=0;
      for(const [j,v] of ys[y])for(const [i,u] of xs[x])total+=u*v*source.data[4*(j*source.w+i)+c];
      data[to+c]=Math.round(total);
    }
    data[to+3]=255;
  }
  return {w,h,data};
}

export function rebuild(key) {
  const index='shared/fleet-bakes.json', site=JSON.parse(fs.readFileSync(index));
  const entry=site.liveries[key], root='data/fleet/bake/src/';
  const source=decodePNG(fs.readFileSync(root+entry.srcPng.body));
  for (const tier of ['M','S']) {
    const [w,h]=site.sizes[tier], png=root+key.replace('|','@')+'-'+tier+'-title.png', k2=png+'.ktx2';
    fs.writeFileSync(png,encodePNG(atlas(source,w,h),false));
    const budget=fs.statSync('data/fleet/out/'+entry[tier].body).size;
    let bytes, q=185;
    for(;q>=35;q-=10) {
      execFileSync('basisu',['-ktx2','-mipmap','-y_flip','-comp_level','2','-q',String(q),'-file',png,'-output_file',k2],{stdio:'ignore'});
      bytes=fs.readFileSync(k2);
      if(bytes.length<=budget) break;
    }
    if(!bytes || bytes.length>budget) throw Error('Texture exceeds the original byte budget');
    const name='bake/'+createHash('sha256').update(bytes).digest('hex').slice(0,16)+'.ktx2';
    fs.writeFileSync('data/fleet/out/'+name,bytes);
    entry[tier].titleBody=name;
    console.log(key,tier,budget,bytes.length,q,name);
  }
  fs.writeFileSync(index,JSON.stringify(site,null,1));
}
