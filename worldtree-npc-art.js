import {facingColumn} from './worldtree-facing.js?v=turn11';
import {drawActorFrame} from './worldtree-actor-ink.js?v=actors183';

// Whole-body frames: front, left, right, back; idle, blink, gesture.
// Butter and Erpin retain their approved sheets. The other residents share
// this 64px cell and foot anchor, including cutscenes and relief carts.
export const NPC_ROWS={gabia:0,naia:3,ifrit:6,belita:9,posher:12,maison:15,sari:18,veroo:21,mistletoe:24,eshur:27};
export function npcFrame(c,art,name,x,feet,face,pose=0,size=46){
 const row=NPC_ROWS[name]+pose;
 c.save();c.imageSmoothingEnabled=false;
 drawActorFrame(c,art.npcs,facingColumn[face]*64,row*64,64,64,Math.round(x-size/2),Math.round(feet-size*59/64),size,size,{clock:art.actorClock,quiet:art.actorQuiet??true});
 c.restore();
}
