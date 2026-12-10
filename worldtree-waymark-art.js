import {drawWorldObject} from './worldtree-object-ink.js?v=focus187';
import {rect,stroke,polygon} from './worldtree-fieldcraft-art.js?v=secrets194b';
import {journeyEmblem,enamelNames} from './worldtree-waymarks.js?v=release291';
import {signpostLayout} from './worldtree-signposts.js?v=sign288';

// Painted destinations are shared with the notebook; the arrow belongs to the wooden arm.
const ink='#494f4a',milk='#f5dfa8',palette={cart:'#bc805c',falls:'#80b8b6',ridge:'#9da599',arch:'#a997ac',lantern:'#9abbb1',spool:'#bf8d9b',glass:'#91b9ad',root:'#a9b97e'};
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
 }else if(id==='ridge'){
  shape([[2,17],[8,6],[12,11],[17,3],[23,17]],paint);
  line([[7,9],[9,12],[7,14]],'#cdd0b3');
  line([[3,19],[10,18],[13,14],[19,13]],milk,2);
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
 }else if(id==='palace'){
  shape([[3,10],[8,10],[8,6],[16,6],[16,10],[21,10],[21,18],[3,18]],'#f3d6aa');
  box(2,8,5,3,'#8ba592');box(17,8,5,3,'#8ba592');box(3,12,2,3,'#9f8175');box(19,12,2,3,'#9f8175');
  shape([[1,8],[4,3],[8,8]],'#748c78');shape([[16,8],[19,3],[23,8]],'#748c78');
  shape([[6,8],[12,2],[18,8]],'#668878');box(11,1,2,3,'#d8b477');
  shape([[9,18],[9,13],[11,10],[13,10],[15,13],[15,18]],'#665c54');box(1,18,22,2,'#b79a79');
 }else if(id==='thatched'){
  shape([[4,11],[12,6],[20,11],[20,19],[4,19]],'#ecdbb5');
  shape([[2,12],[4,6],[10,2],[13,1],[19,5],[22,11],[20,13],[12,7],[4,13]],'#ba9b69');
  line([[11,2],[11,6]],'#e1c486');line([[6,7],[4,10]],'#dfc18b');
  box(10,12,5,7,'#685b4e');box(3,19,18,1,'#b29a76');
 }else if(id==='plaza'){
  shape([[3,10],[12,4],[21,10],[19,12],[19,17],[5,17],[5,11]],'#dec39a');
  shape([[1,10],[11,3],[14,3],[23,10],[21,12],[12,7],[3,12]],'#8ea18a');
  box(8,12,3,3,'#8bb2a4');box(13,12,4,6,'#75685b');line([[2,18],[21,18]],'#9c8163',2);
 }else if(id==='book'){
  shape([[2,5],[10,4],[12,6],[15,4],[22,5],[22,16],[14,17],[12,19],[9,17],[2,16]],'#a97675');
  shape([[3,5],[9,5],[12,7],[15,5],[21,5],[20,14],[15,14],[12,16],[9,14],[4,14]],'#eed7a7');
  line([[12,7],[12,15]],'#967768');line([[5,8],[9,9]],'#bc9d7b');line([[16,8],[19,7]],'#bc9d7b');
 }else if(id==='spire'){
  shape([[6,17],[8,10],[6,10],[10,6],[14,1],[14,6],[19,9],[17,10],[18,17],[21,18],[21,19],[3,19],[4,17]],'#9c889d');
  box(11,12,3,6,'#675867');box(15,10,2,3,'#efca88');line([[8,9],[16,7]],'#d2b198');
 }else if(id==='bell'){
  shape([[3,14],[6,10],[7,5],[10,3],[14,3],[17,6],[18,11],[21,14],[21,16],[3,16]],'#d4ae76');
  box(9,16,5,3,'#8f6f56');box(8,7,2,5,'#f2d59c');line([[5,14],[19,14]],'#8c705d');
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
const arrows={
 up:['...##...','..####..','.######.','########','...##...','...##...','...##...'],
 down:['...##...','...##...','...##...','########','.######.','..####..','...##...'],
 left:['..#....','.##....','#######','#######','.##....','..#....'],
 right:['....#..','....##.','#######','#######','....##.','....#..']
};
const postSprites=new WeakMap();
function signArm(c,arm,y,live){
 const west=arm.face==='left',east=arm.face==='right',x=23;
 const l=x-16,r=x+16,tip=6;
 const edge=[[l+(west?tip:2),y-7],[r-(east?tip:2),y-7],[r,y-(east?1:5)],[r,y+(east?1:5)],[r-(east?tip:2),y+7],[l+(west?tip:2),y+7],[l,y+(west?1:5)],[l,y-(west?1:5)]];
 polygon(c,edge.map(([a,b])=>[a,b+2]),'#89654f','#57474b');
 polygon(c,edge,live?'#d3a473':'#c2946e','#674f4b');
 stroke(c,[[l+5,y-6],[x-1,y-6],[x+2,y-5],[r-5,y-6]],live?'#f5d29a':'#e5bf91');
 rect(c,l+5,y+5,8,1,'#a9795d');rect(c,r-7,y+4,3,1,'#a9795d');
 const ax=west?l+3:r-10,emblemX=west?x+5:x-5;
 for(const [row,line] of arrows[arm.face].entries())for(let col=0;col<line.length;col++){
  if(line[col]==='#')rect(c,ax+col,y-3+row,1,1,'#594941');
 }
 seal(c,arm.stamp,emblemX,y,15);
 // The ribbon is nailed to the current arm. It never trails across the player's route.
 if(live){
  const pin=west?r-4:l+3;
  polygon(c,[[pin,y+3],[pin+4,y+3],[pin+4,y+12],[pin+2,y+10],[pin,y+12]],'#d99652','#875c4d');
  rect(c,pin+1,y+5,1,4,'#f1c87e');rect(c,pin+1,y+2,2,2,'#f2d79e');
 }
}
function makePost(post,active){
 const layout=signpostLayout(post),extra=layout.extra;
 const cv=document.createElement('canvas');cv.width=layout.width;cv.height=layout.height;
 const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
 const top=post.arms.length===1?25:8;
 // Shadow, split footing and exposed length below the planks give the post a ground plane.
 c.fillStyle='rgba(72,64,54,.30)';c.beginPath();c.ellipse(25,50+extra,10,2.5,0,0,Math.PI*2);c.fill();
 polygon(c,[[19,50+extra],[21,46+extra],[20,top],[22,top-6],[25,top-7],[27,top-3],[26,46+extra],[29,50+extra],[26,51+extra]],'#976e54','#5d4a48');
 stroke(c,[[22,46+extra],[23,34+extra],[22,top-2]],'#d0a375',1);
 rect(c,25,37+extra,1,10,'#755749');rect(c,21,46+extra,3,2,'#b88f68');
 stroke(c,[[21,44+extra],[24,45+extra],[26,44+extra]],'#715948');
 for(const [i,arm] of post.arms.entries())signArm(c,arm,top+7+i*17,i===active);
 return cv;
}
export function drawSignpost(c,post,lead,x,feet){
 const active=lead?post.arms.findIndex(arm=>arm.door===lead.door):-1;
 let variants=postSprites.get(post);if(!variants){variants=new Map();postSprites.set(post,variants);}
 let sprite=variants.get(active);if(!sprite){sprite=makePost(post,active);variants.set(active,sprite);}
 const layout=signpostLayout(post);
 drawWorldObject(c,sprite,0,0,sprite.width,sprite.height,Math.round(x-layout.center),Math.round(feet-layout.foot),sprite.width,sprite.height);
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
