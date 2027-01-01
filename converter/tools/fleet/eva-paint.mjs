import { mendBelly } from './belly.mjs';
import { barrel } from './trace/cabin-paint.mjs';

// The 787-9 donor has its own plugged panes and cargo hatches. Keep its
// paint and door outlines. The -10 has different window stations.
export function evaPaint(source,out) {
  const {each,put,rgb,cabin,T}=barrel(source,out,'b787-10');
  each((s,y,right,v,q)=>{
    const u=s*2048/T.L;
    // Continue the port white/orange/green paint through both blank
    // cargo hatches, without cloning the port registration or stencils.
    if(right && ((u>256 && u<360) || (u>1380 && u<1512)) && v>50 && v<123)
      put(q,rgb(u,v));
    // Preserve the small lettering and the aft green sweep. Repaint the
    // source window band and the doubled door outlines on each side.
    if(u>=142 && u<1616 && v>=131 && v<162)put(q,[254,254,254]);
    if([[150,199],[567,626],[1133,1191]].some(([a,b])=>u>=a && u<b) && v>113 && v<183)
      put(q,[254,254,254]);
  });
  // The live layer covers just one of two donor serials per side.
  // Leave both stations blank on the detailed mesh, including when
  // metadata is private. The crowd texture retains both inscriptions.
  const bare=cabin();
  const detail=barrel(source,bare,'b787-10');
  detail.each((s,y,right,v,q)=>{
    const u=s*2048/T.L;
    if(u>=225 && u<273 && v>=118 && v<131)detail.put(q,[254,254,254]);
    if(u>=1707 && u<1756 && v>=99 && v<121)detail.put(q,[0,152,65]);
  });
  // The detailed copy leaves bake.mjs before its crowd-only pass.
  mendBelly(bare, 'b787-10|EVA');
  return bare;
}
