import {facingColumn} from './worldtree-facing.js?v=turn11';
import {drawActorFrame} from './worldtree-actor-ink.js?v=ground205';

// Whole-body frames: front, left, right, back; idle, blink, gesture.
// Butter and Erpin retain their approved sheets. The other residents share
// the same layout and foot anchor, including cutscenes and relief carts.
export const NPC_ROWS={gabia:0,naia:3,ifrit:6,belita:9,posher:12,maison:15,sari:18,veroo:21,mistletoe:24,eshur:27};
export function npcFrame(c,art,name,x,feet,face,pose=0,size=46){
 const row=NPC_ROWS[name]+pose,layout=art.npcLayout??{cell:64,unit:64,foot:59,scale:1,smooth:false,inkSize:128};
 size*=layout.scale;
 c.save();c.imageSmoothingEnabled=layout.smooth;
 drawActorFrame(c,art.npcs,facingColumn[face]*layout.cell,row*layout.cell,layout.cell,layout.cell,Math.round(x-size/2),Math.round(feet-size*layout.foot/layout.unit),size,size,{clock:art.actorClock,quiet:art.actorQuiet??true,smooth:layout.smooth,inkSize:layout.inkSize});
 c.restore();
}
