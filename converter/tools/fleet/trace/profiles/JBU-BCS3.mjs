// LS-477e. N3102J on both sides (Charles and Tim), N3145J underneath
// (4300streetcar). See credits/JBU-BCS3.json. Dimensions in metres.
import { barrel } from '../cabin-paint.mjs';

export const navy=[21,49,108], white=[249,250,251];
const stripe=[180,43,63], seam=[135,145,158];
// Delta template glass centres, with the isolated exit pane supplied by cabin().
export const panes=[6.54,7.08,7.62,8.16,8.71,9.25,9.79,10.33,10.87,11.42,11.96,12.50,
  13.04,13.59,14.13,14.67,16.55,17.54,18.08,18.63,19.17,19.71,20.26,20.8,21.34,
  21.89,22.43,22.98,23.52,24.06,24.61,25.15,25.69,26.24,26.78,27.33,27.87,28.41,28.96];
const cabin={
  doors:[[4.76,.98,1.87,'left',-.51],[5.04,.98,1.87,'right',-.51],[29.66,.92,1.87,'both',-.51]],
  win:{at:panes,y:.63,w:.296,h:.42,r:.104},
  exits:[[15.30,.64,1.08,.65]],line:.045,round:.09
};
const oval=(x,y,a,b)=>(x/a)**2+(y/b)**2<1;
function e(x,y) {
  return oval(x-15,y-28,15,17.4) &&
    ((y>=25 && y<30.5) || ((!oval(x-15,y-28,8.15,11.1)) && (x<15 || y<26 || y>34+.88*(x-23))));
}
function b(x,y,lower) {
  if(x<0 || y>45 || (lower && y<11 && x>7)) return false;
  if(x<7) return true;
  if(lower) return oval(x-15,y-28,14.8,17.2) && !oval(x-14,y-28,8.7,11);
  const bowl=(cy,rx,ry)=>oval(Math.max(0,x-17),y-cy,rx,ry) &&
    !oval(Math.max(0,x-17),y-cy,rx-7,ry-6.2);
  return bowl(12,15,12) || bowl(32.5,16,12.5);
}

// Normalized to the levelled port photograph. Preserve the dot and
// curved foot of j, the short t ascender and the open counter of e.
function word(x,y,lower=false) {
  if(y<0 || y>59 || x<0) return false;
  if(x<14) return (x>=4 && x<=11 && (y<7 || (y>=11 && y<49))) ||
    (x<=11 && y>=48 && oval(Math.max(0,x-2),y-48,9,11) && !oval(Math.max(0,x-2),y-48,2.2,4));
  if(x<46) return e(x-15,y);
  if(x<67) return (x>=51 && x<58 && y>2 && y<36) || (x>=47 && x<64 && y>11 && y<17) ||
    (y>=35 && x>=51 && x<64 && oval(Math.min(0,x-61),y-35,10,10) && !oval(Math.min(0,x-61),y-35,3,4));
  if(x<104) return b(x-69,y,lower);
  if(x<123) return (x>=107 && x<114 && y<=36) ||
    (x>=107 && x<120 && y>=35 && oval(Math.min(0,x-117),y-35,10,10) && !oval(Math.min(0,x-117),y-35,3,4));
  if(x<154) return y>=11 && ((x>=145 && x<152 && y<45) || (x>=123 && x<130 && y<31) ||
    (y>=30 && oval(x-137.5,y-30,14.5,15.3) && !oval(x-137.5,y-30,7.5,9)));
  return e(x-155,y);
}

export function address(x,y) {
  if(x<185) return word(x,y,true);
  if(x<199) return oval(x-192,y-41,4,4);
  if(x<261) {
    const c=x<229;
    x-=c?214:245;
    return (!c || x<8 || Math.abs(y-28)>9) && oval(x,y-28,15,17.4) && !oval(x,y-28,8,11);
  }
  if(x>310 || y<11 || y>45) return false;
  x-=263;
  if(x<0) return false;
  if(x<7) return true;
  x-=x<27?13.5:33.5;
  return y<24 ? oval(x,y-24,13.5,13.5) && !oval(x,y-24,6.4,7.2) : x>=6.4 && x<=13.5;
}

// Only the type is common to these registrations. Leave the name
// off the shared texture rather than paint N3102J's on every A220.
// Use explicit columns so the counters stay open at that size.
const glyphs={
  B:[31,21,21,10],
  A:[30,5,5,30],I:[31],R:[31,5,13,18],U:[15,16,16,15],S:[18,21,21,9],
  2:[18,25,21,18],0:[14,17,17,14],3:[17,21,21,10],'-':[4,4,4],' ':[0,0]
};
function stencil(text,start,end,top) {
  const columns=[...text].flatMap(c=>[...glyphs[c],0]);
  return (s,y,right)=>{
    const x=Math.floor((right?end-s:s-start)*columns.length/(end-start));
    const row=Math.floor((top-y)/.034);
    return row>=0 && row<6 && (columns[x] & (1<<row));
  };
}
const type=stencil('AIRBUS A220-300',26.61,28.92,.055);

export function belly(s,y) {
  if(s<.98 || s>29.48) return false;
  // N3145J from below. Leave white shoulders on both sides.
  // N3121J and N3189J in profile. The fairing widens underneath
  // because of its cross-section. The paint stays at one height.
  const edge=-1.375-.115*(Math.max(0,5-s)/4.02)**2-.235*(Math.max(0,s-26)/3.48)**2;
  return y<edge;
}

function flank(s,y,right) {
  if(y<.06 && type(s,y,right)) return navy;
  if(s>=6.28 && s<=12.62 && y>-.5 && y<1.58) {
    const x=(right?12.55-s:s-6.35)*30;
    if(word(x,(1.52-y)*30)) return navy;
  }
  if(s>26.34 && s<27.04 && y>.96 && y<1.29) {
    const u=(s-26.34)/.7,v=(1.29-y)/.33;
    if(u<.45 && v<7/13) return navy;
    return Math.floor(v*13)%2===0 ? stripe : white;
  }
  if(right && (Math.abs(s-7.8)<.68 || Math.abs(s-25.89)<.69) && Math.abs(y+.34)<.031) return seam;
  // The white nose ends just ahead of the nose wheel. The aft curve
  // closes ahead of the rear doorway. The top of the fairing stays white.
  return belly(s,y) ? navy : white;
}

export function paint(input,out,kit) {
  const surface=barrel(input,out,kit,cabin);
  surface.each(flank);
  return surface.cabin({trim:()=>seam,rim:true});
}
