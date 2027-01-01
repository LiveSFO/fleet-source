// (LS-412, main's review) The A321's sharklets as the A321neo's, on this template's image 6; its engines' parts without a texture
// and its inlets' lips as the A320's, the lips on the small picture of the nose's end (image 4); the keel as the A321neo's.
import { KEEL, sharklet } from './a21n-wzz-rb.mjs';
import { keel, lip } from './a320-wzz-rb.mjs';
export { solids } from './a320-wzz-rb.mjs';
// The inlet and wingtip geometry is shared. The keel boxes are specific to Wizz.
export function hardware(atlas, index) {
  if (index === 6) sharklet(atlas);
  if (index !== 4) return;
  if (atlas.w !== 1024 || atlas.h !== 1024) throw new Error("a321-wzz-rb: the lips' picture has another size; place them again");
  lip(atlas, [[10, 19, 19, 26], [1014, 1004, 1004, 997]], [401, 508], [414, 489]);   // (JetBlue's blue starts at column 20)
}

export function restore(atlas, index) {
  hardware(atlas, index);
  if (index === 3) {
    if (atlas.w !== 2048 || atlas.h !== 2048) throw new Error("a321-wzz-rb: the body's picture has another size; place the keel's boxes again");
    keel(atlas, KEEL);
  }
}
