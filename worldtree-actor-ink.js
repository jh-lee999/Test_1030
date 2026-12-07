// A faint moving ink edge, drawn UNDER the unchanged complete source cell.
// The face, body, feet and pose remain at their normal coordinates. This is
// presentation only: its clock is the paused simulation clock, never RNG/rAF.
export const INK_HZ=6;
export const INK_BUDGET=4*1024*1024;
export const INK_LIMIT=128;
const offsets=[[-.75,0],[0,-.75],[.75,0],[0,.6]];
const sources=new WeakMap(),entries=new Map();let nextId=0,bytes=0;
export function inkOffset(clock=0,seed=0){
 const phase=((Math.floor(clock*INK_HZ)+seed)%offsets.length+offsets.length)%offsets.length;
 return {phase,x:offsets[phase][0],y:offsets[phase][1]};
}
export function actorInkCacheInfo(){return {entries:entries.size,bytes,limit:INK_LIMIT,budget:INK_BUDGET};}
function inkMask(sheet,sx,sy,sw,sh){
 if(!globalThis.document?.createElement||!sheet.naturalWidth||!sheet.complete||sw>160||sh>160)return null;
 let id=sources.get(sheet);if(!id){id=++nextId;sources.set(sheet,id);}
 const key=[id,sheet.currentSrc||sheet.src,sx,sy,sw,sh].join('|');
 const cached=entries.get(key);
 if(cached&&cached.canvas.width===sw&&cached.canvas.height===sh){entries.delete(key);entries.set(key,cached);return cached.canvas;}
 if(cached){entries.delete(key);bytes-=cached.bytes;}
 const cost=sw*sh*4;if(cost>INK_BUDGET)return null;
 try{
  const canvas=document.createElement('canvas');canvas.width=sw;canvas.height=sh;
  const c=canvas.getContext('2d');if(!c)return null;
  c.imageSmoothingEnabled=false;c.drawImage(sheet,sx,sy,sw,sh,0,0,sw,sh);
  c.globalCompositeOperation='source-in';c.fillStyle='#69515a';c.fillRect(0,0,sw,sh);
  c.globalCompositeOperation='source-over';
  while(entries.size>=INK_LIMIT||bytes+cost>INK_BUDGET){
   const [old,entry]=entries.entries().next().value;entries.delete(old);bytes-=entry.bytes;entry.canvas.width=entry.canvas.height=0;
  }
  entries.set(key,{canvas,bytes:cost});bytes+=cost;return canvas;
 }catch{return null;}
}
export function drawActorFrame(c,sheet,sx,sy,sw,sh,x,y,width,height,{clock=0,quiet=true,smooth=false,seed=0}={}){
 const smoothing=c.imageSmoothingEnabled;c.imageSmoothingEnabled=smooth;
 if(!quiet){
  const mask=inkMask(sheet,sx,sy,sw,sh);
  if(mask){
   const edge=inkOffset(clock,seed+Math.floor(sx/sw)+Math.floor(sy/sh)*7);
   c.save();c.globalAlpha*=.32;
   c.drawImage(mask,x+edge.x*width/sw,y+edge.y*height/sh,width,height);c.restore();
  }
 }
 c.drawImage(sheet,sx,sy,sw,sh,x,y,width,height);c.imageSmoothingEnabled=smoothing;
}
