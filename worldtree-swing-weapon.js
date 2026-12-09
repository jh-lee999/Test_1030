import {SWING_MASK} from './worldtree-swing-mask241.js?v=weapon241';
import {drawActorFrame} from './worldtree-actor-ink.js?v=ground205';
import {facingColumn} from './worldtree-facing.js?v=turn11';

// Same existing whole attack cell for both weapons. Only the baked staff
// pixels are hidden for a sword; no new face, body, limb rig or pose sheet.
const sources=new WeakMap(),LIMIT=12;
const project=(p,l)=>[(p[0]-SWING_MASK.center)*l.unit/SWING_MASK.unit+l.center,(p[1]-SWING_MASK.foot)*l.unit/SWING_MASK.unit+l.foot];
function cutRuns(c,mark,layout){
 const k=layout.unit/SWING_MASK.unit;
 for(const [y,x,w]of mark.runs){const p=project([x,y],layout);c.rect(p[0],p[1],w*k,k);}
}
export function commonSwingCell(face,stage,layout){
 const pose=layout.staffFrames[stage],mark=SWING_MASK.cells[face+':'+(6+stage)];
 return {pose,mark,sx:pose*layout.cell,sy:(facingColumn[face]??0)*(layout.height??layout.cell),width:layout.cell,height:layout.height??layout.cell};
}
export function swingBodyLayer(sheet,layout,face,stage){
 if(!globalThis.document?.createElement||!sheet?.naturalWidth||!sheet.complete)return null;
 let entries=sources.get(sheet);if(!entries){entries=new Map();sources.set(sheet,entries);}
 const key=[face,stage,layout.cell,layout.height,layout.unit,layout.center,layout.foot].join(':');
 const old=entries.get(key);if(old?.width&&old?.height){entries.delete(key);entries.set(key,old);return old;}
 try{
  const cell=commonSwingCell(face,stage,layout),canvas=document.createElement('canvas');canvas.width=cell.width;canvas.height=cell.height;
  const c=canvas.getContext('2d');if(!c)return null;c.imageSmoothingEnabled=false;
  c.drawImage(sheet,cell.sx,cell.sy,cell.width,cell.height,0,0,cell.width,cell.height);
  c.globalCompositeOperation='destination-out';c.fillStyle='#000';c.beginPath();cutRuns(c,cell.mark,layout);c.fill();c.globalCompositeOperation='source-over';
  while(entries.size>=LIMIT){const [id,old]=entries.entries().next().value;entries.delete(id);old.width=old.height=0;}
  entries.set(key,canvas);return canvas;
 }catch{return null;}
}
export function prepareSwingBody(art){
 if(!art.butterLayout?.staffFrames)return;
 for(const face of ['down','left','right','up'])for(let stage=0;stage<3;stage++)swingBodyLayer(art.butter,art.butterLayout,face,stage);
}
function sword(c,art,mark,x,feet,layout,size){
 const scale=size/layout.unit,grip=project(mark.grip,layout),dx=mark.tip[0]-mark.grip[0],dy=mark.tip[1]-mark.grip[1];
 c.save();c.translate(x+(grip[0]-layout.center)*scale,feet+(grip[1]-layout.foot)*scale);c.rotate(Math.atan2(dy,dx)-Math.atan2(-37,30));
 // Existing Ifrit treasure image; its pommel sits between the unchanged hands.
 const k=(33/57)*(size/52);c.drawImage(art.treasures,133,3,51,57,-18*k,-40*k,51*k,57*k);c.restore();
}
export function drawSwordSwing(c,art,x,feet,face,clock,options,stage){
 const layout=art.butterLayout,size=options.size??52;
 if(!layout?.staffFrames)return false;
 const cell=commonSwingCell(face,stage,layout),body=swingBodyLayer(art.butter,layout,face,stage),scale=size/layout.unit;
 const left=Math.round(x-layout.center*scale),top=Math.round(feet-layout.foot*scale);
 c.save();if(options.hurt&&Math.floor(clock*12)%2)c.globalAlpha*=.6;
 sword(c,art,cell.mark,x,feet,layout,size);
 if(body)drawActorFrame(c,body,0,0,cell.width,cell.height,left,top,cell.width*scale,cell.height*scale,{clock,quiet:options.quiet,smooth:layout.smooth??false,seed:cell.pose+(facingColumn[face]??0)*7});
 else{
  // Allocation failure keeps exactly the same source body and weapon mask.
  // Clip the original cell directly; never load an alternate character.
  c.save();c.translate(left,top);c.scale(scale,scale);c.beginPath();c.rect(0,0,cell.width,cell.height);cutRuns(c,cell.mark,layout);c.clip('evenodd');
  c.imageSmoothingEnabled=layout.smooth??false;
  c.drawImage(art.butter,cell.sx,cell.sy,cell.width,cell.height,0,0,cell.width,cell.height);c.restore();
 }
 c.restore();return true;
}
