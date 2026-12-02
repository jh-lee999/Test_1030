import {rect,stroke,polygon} from './worldtree-fieldcraft-art.js?v=openways51';
import {DIRECTIONS} from './worldtree-world.js?v=relic23';
import {journeyEmblem,enamelNames,roadMarks} from './worldtree-waymarks.js?v=waymarks53b';

// Enamel designs keep their upright silhouettes on a floor tile, in a memory,
// and in the notebook. Direction comes from the metal tongue beside the tile.
const ink='#494f4a',milk='#f5dfa8',palette={cart:'#bc805c',falls:'#80b8b6',arch:'#a997ac',lantern:'#9abbb1',spool:'#bf8d9b',crown:'#d7ae60',glass:'#91b9ad',root:'#a9b97e'};
const tiles=new Map();
function enamel(id){
 if(tiles.has(id))return tiles.get(id);
 const cv=document.createElement('canvas');cv.width=24;cv.height=21;const c=cv.getContext('2d'),paint=palette[id]??'#ae9477';
 const box=(x,y,w,h,col)=>rect(c,x,y,w,h,col),line=(points,col,w=1)=>stroke(c,points,col,w),shape=(points,col)=>polygon(c,points,col,ink);
 if(id==='cart'){
  shape([[4,8],[6,5],[9,5],[11,2],[14,3],[17,5],[20,6],[20,9]],'#898d84');box(11,4,3,2,'#d2cfb2');
  shape([[2,8],[22,8],[19,15],[6,15]],paint);box(3,8,18,2,milk);box(8,11,3,2,'#d6a578');
  for(const x of [6,16]){box(x,15,4,4,ink);box(x+1,16,2,1,'#d6b58a');}
  line([[3,19],[21,19]],'#6f6b60');
 }else if(id==='falls'){
  shape([[2,4],[9,4],[9,2],[19,2],[19,5],[16,6],[16,14],[19,16],[16,18],[13,16],[10,18],[6,17],[4,18],[2,16],[7,13],[7,7],[2,7]],paint);
  line([[11,4],[10,7],[10,13],[7,15]],'#eaf0d0',2);line([[15,5],[14,7],[14,14]],'#c7e4d4');
 }else if(id==='arch'){
  shape([[2,18],[2,9],[6,4],[11,2],[16,3],[22,8],[22,18],[17,18],[17,9],[12,6],[7,9],[7,18]],paint);
  line([[4,9],[8,5],[12,4],[16,5]],'#e5d7b7',2);
  for(const [x,y] of [[6,13],[11,11],[13,15]])shape([[x-2,y+3],[x,y-1],[x+3,y-2],[x+5,y+2],[x+3,y+4]],'#907b73');
 }else if(id==='lantern'){
  line([[9,6],[9,3],[11,1],[14,1],[16,3],[16,6]],ink,2);
  shape([[5,6],[19,6],[17,9],[16,16],[12,19],[8,16],[7,9]],paint);box(6,6,13,2,'#debc8e');
  shape([[9,10],[15,10],[14,15],[12,17],[10,15]],'#edf1b9');box(9,17,7,2,ink);
 }else if(id==='spool'){
  shape([[6,3],[17,3],[16,6],[15,7],[15,13],[18,15],[18,17],[5,17],[5,15],[8,13],[8,7],[6,6]],paint);
  for(const y of [7,10,13])line([[8,y+1],[15,y-1]],milk,1);line([[17,14],[20,16],[21,19],[23,18]],ink);
 }else if(id==='crown'){
  shape([[2,5],[7,9],[11,3],[13,3],[17,9],[22,5],[19,16],[5,16]],paint);box(5,15,15,3,'#eccf91');
  shape([[9,10],[12,7],[15,10],[12,13]],'#c17f86');box(11,8,2,2,'#ffe3aa');
 }else if(id==='glass'){
  shape([[11,17],[5,15],[2,9],[3,4],[8,6],[12,11],[17,5],[22,4],[21,11],[17,15]],paint);
  line([[4,7],[12,16],[19,7]],milk,2);line([[12,16],[12,20]],ink,2);box(16,9,3,3,'#ceb0b7');
 }else{
  shape([[10,12],[5,10],[2,5],[6,4],[11,6],[13,9],[15,4],[21,2],[21,7],[16,11],[14,12],[14,15],[20,19],[16,19],[12,16],[10,19],[7,20],[8,16],[3,18],[6,15],[10,14]],paint);
  line([[5,6],[9,8]],milk);line([[15,8],[19,5]],milk);
 }
 tiles.set(id,cv);return cv;
}
export function seal(c,id,x,y,size){const im=enamel(id),w=Math.round(size),h=Math.round(w*im.height/im.width);c.drawImage(im,Math.round(x-w/2),Math.round(y-h/2),w,h);}
function setStone(c,m,id,live,t,quiet){
 const [dx,dy]=DIRECTIONS[m.face],x=Math.round((m.x+.5)*32),y=Math.round((m.y+.63)*32);
 if(!live){
  // Ordinary destinations are worn engravings. A shut door never grows a
  // trail of lights, and never competes with the indented brass wheel ruts.
  stroke(c,[[x-9,y+4],[x-7,y+7],[x+7,y+7],[x+9,y+5]],'#ad9e82',1);
  c.save();c.globalAlpha=.66;seal(c,id,x,y,15);c.restore();return;
 }
 polygon(c,[[x-13,y-7],[x-9,y-10],[x+10,y-10],[x+13,y-7],[x+13,y+6],[x+9,y+9],[x-10,y+9],[x-13,y+6]],'#dac99e','#827457');
 stroke(c,[[x-11,y-7],[x-9,y-8],[x+9,y-8]],'#f4d698',2);
 const sx=x+dx*15,sy=y+dy*11;
 polygon(c,[[sx-dy*3,sy+dx*3],[sx+dx*5,sy+dy*4],[sx+dy*3,sy-dx*3]],'#d5a05d','#827457');
 seal(c,id,x,y,20);
 const pulse=quiet?0:Math.floor(t*2)%3;
 for(let i=0;i<3;i++){
  const d=21+i*6;rect(c,x+dx*d-dy,y+dy*d*.78+dx,i===pulse?3:2,2,i===pulse?milk:'#bb9c67');
 }
}
export function roadEnamel(c,s,lead,quiet){
 for(const sign of roadMarks[s.scene]??[]){
  const active=lead===sign,id=active?journeyEmblem(s):sign.stamp;
  if(!sign.fork||Math.hypot(sign.foot.x-sign.fork.x,sign.foot.y-sign.fork.y)>2.7)setStone(c,sign.foot,id,active,s.clock,quiet);
  if(sign.fork)setStone(c,sign.fork,id,active,s.clock,quiet);
 }
}
function thought(c,x,y,id){
 polygon(c,[[x-16,y-7],[x-12,y-11],[x+10,y-11],[x+16,y-6],[x+16,y+6],[x+11,y+10],[x-10,y+10],[x-16,y+6]],'#f6ecd0','#938877');
 rect(c,x-9,y+11,4,3,'#f5e8c8');rect(c,x-13,y+15,2,2,'#f5e8c8');seal(c,id,x,y,23);
}
export function destinationMemory(c,s,p,quiet){
 const e=s.events.findLast(a=>a.type==='roadMemory');if(!e)return;
 const age=s.clock-e.t,delay=e.delay??.12;if(age<delay||age>delay+2.8)return;
 c.save();c.globalAlpha=Math.min(1,(age-delay)*6,(delay+2.8-age)*4);
 thought(c,Math.round((p.x+.5)*32+22),Math.round((p.y+.82)*32-45+(quiet?0:Math.sin(age*3))),journeyEmblem(s));c.restore();
}
export function notebookSeal(canvas,s){
 const id=journeyEmblem(s),c=canvas.getContext('2d');c.clearRect(0,0,canvas.width,canvas.height);c.imageSmoothingEnabled=false;
 seal(c,id,canvas.width/2,canvas.height/2,canvas.width-4);canvas.setAttribute('aria-label',enamelNames[id]+' 길표');
}
