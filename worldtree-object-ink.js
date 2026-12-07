// One outline treatment for complete world objects, independent of their atlas.
// Cache only the cropped cell; never copy a complete source sheet per object.
export const OBJECT_INK='#5c4b50',OBJECT_EDGE=1.5;
export const OBJECT_INK_BUDGET=4*1024*1024,OBJECT_INK_LIMIT=128;
const entries=new Map(),sources=new WeakMap();let nextId=0,bytes=0;
export function objectInkCacheInfo(){return {entries:entries.size,bytes,budget:OBJECT_INK_BUDGET,limit:OBJECT_INK_LIMIT};}
function outlined(sheet,sx,sy,sw,sh){
 if(!globalThis.document?.createElement||sheet.complete===false||!(sheet.naturalWidth??sheet.width)||sw<=0||sh<=0||sw>320||sh>320)return null;
 let id=sources.get(sheet);if(!id){id=++nextId;sources.set(sheet,id);}
 const key=[id,sheet.currentSrc||sheet.src||'',sx,sy,sw,sh].join('|'),radius=Math.min(2,Math.max(1,Math.max(sw,sh)/64)),pad=Math.ceil(radius)+1,w=sw+pad*2,h=sh+pad*2;
 const cached=entries.get(key);
 if(cached&&cached.canvas.width===w&&cached.canvas.height===h){entries.delete(key);entries.set(key,cached);return cached;}
 if(cached){entries.delete(key);bytes-=cached.bytes;}
 let mask,canvas;
 try{
  mask=document.createElement('canvas');mask.width=sw;mask.height=sh;const m=mask.getContext('2d',{willReadFrequently:true});if(!m)return null;
  m.drawImage(sheet,sx,sy,sw,sh,0,0,sw,sh);const d=m.getImageData(0,0,sw,sh);
  // Faint ground shadows and glows do not acquire a dark outline.
  for(let i=0;i<d.data.length;i+=4){d.data[i]=92;d.data[i+1]=75;d.data[i+2]=80;d.data[i+3]=d.data[i+3]>=160?255:0;}
  m.putImageData(d,0,0);
  canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const g=canvas.getContext('2d');if(!g)return null;
  for(let i=0;i<8;i++){const a=i*Math.PI/4;g.drawImage(mask,pad+Math.cos(a)*radius,pad+Math.sin(a)*radius);}
  // Restore the original colours, internal lines and alpha above the new rim.
  g.drawImage(sheet,sx,sy,sw,sh,pad,pad,sw,sh);
  const cost=w*h*4;
  while(entries.size>=OBJECT_INK_LIMIT||bytes+cost>OBJECT_INK_BUDGET){const [old,e]=entries.entries().next().value;entries.delete(old);bytes-=e.bytes;e.canvas.width=e.canvas.height=0;}
  const entry={canvas,pad,bytes:cost};entries.set(key,entry);bytes+=cost;return entry;
 }catch{if(canvas)canvas.width=canvas.height=0;return null;}
 finally{if(mask)mask.width=mask.height=0;}
}
export function drawWorldObject(c,sheet,sx,sy,sw,sh,x,y,width,height){
 const frame=outlined(sheet,sx,sy,sw,sh);
 if(!frame){c.drawImage(sheet,sx,sy,sw,sh,x,y,width,height);return;}
 const px=frame.pad*width/sw,py=frame.pad*height/sh;
 c.drawImage(frame.canvas,x-px,y-py,width+px*2,height+py*2);
}
