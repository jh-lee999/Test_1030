import {barriers} from './worldtree-rebound.js?v=rebound52';
import {rect,polygon,stroke} from './worldtree-fieldcraft-art.js?v=openways51';
import {DIRECTIONS} from './worldtree-world.js?v=relic23';

const timber='#866b52',cut='#dfbb83',ink='#62594e',iron='#647584';
export function tiedBarrier(c,scene,x,y){
 const ore=scene==='gallery';
 // Narrow upright bundle: open grass or mine floor is visible between the slats.
 c.save();c.translate(Math.round(x),Math.round(y));
 rect(c,-14,-3,31,4,ore?'#4c5056':'#8e956e');
 for(let i=0;i<4;i++){
  const xx=-14+i*7,top=[-20,-23,-21,-18][i];
  polygon(c,[[xx,-2],[xx+1,top+2],[xx+4,top],[xx+6,top+1],[xx+5,-2]],ore?'#ae8b69':'#bea16e',ink);
  rect(c,xx+2,top+3,1,8,cut);
 }
 stroke(c,[[-15,-7],[-4,-10],[4,-12],[14,-15]],ore?iron:timber,4);
 stroke(c,[[-13,-8],[-3,-11],[4,-13],[13,-16]],ore?'#b4b6ad':'#e4ca96',2);
 stroke(c,[[1,-21],[0,-17],[3,-15],[0,-11],[2,-8]],'#fff0b2',2);
 for(const xx of [-16,14]){rect(c,xx,-8,4,9,ink);rect(c,xx,-9,4,2,ore?'#aaa8a0':cut);}
 c.restore();
}
export function crossingFloor(c,s){
 const bar=barriers[s.scene];if(!bar)return;
 const x=bar.x*32,y=bar.y*32,open=s.trails[bar.key];
 if(s.scene==='gallery'){
  // The east chute is cut into the rock. Its rails descend into the back wall.
  polygon(c,[[x+12,y+4],[x+60,y+1],[x+60,y+25],[x+12,y+30]],'#494b56','#666977');
  for(let n=0;n<5;n++)stroke(c,[[x+18+n*8,y+7],[x+20+n*8,y+24]],'#786d67',2);
  for(const h of [5,24]){stroke(c,[[x+10,y+h+2],[x+59,y+h-1]],iron,4);stroke(c,[[x+10,y+h],[x+59,y+h-3]],'#b8b39c',1);}
  if(open)stroke(c,[[x+36,y+12],[x+42,y+16],[x+36,y+20]],'#e7cb8b',2);
 }else{
  for(const xx of [x+1,x+95])for(const yy of [y+3,y+26]){rect(c,xx,yy,4,6,timber);rect(c,xx,yy-1,4,2,cut);}
  if(!open)return;
  const broken=s.events.findLast(e=>e.type==='breakBarrier');
  const laid=broken?Math.min(1,(s.clock-broken.t)/.28):1;
  const width=Math.round(96*laid);
  rect(c,x,y+7,width,22,timber);
  for(let i=0;i<width;i+=8){
   const w=Math.min(7,width-i);rect(c,x+i,y+6,w,20,i%3===0?'#bf9e71':'#cba979');rect(c,x+i,y+6,w,2,cut);
   rect(c,x+i+2,y+12+i%5,1,5,'#b08d63');
  }
  for(const h of [7,25])stroke(c,[[x,y+h],[x+width*.5,y+h+1],[x+width,y+h]],'#8b7659',2);
 }
 if(open)for(const i of [-9,9]){rect(c,x+15+i,y+27,4,2,timber);rect(c,x+16+i,y+25,2,2,cut);}
}
export function wrappedCandy(c,x,y){
 c.save();c.translate(Math.round(x),Math.round(y));
 for(const sign of [-1,1])polygon(c,[[sign*3,0],[sign*9,-4],[sign*8,0],[sign*9,3]],'#ebbd9e','#9e725e');
 polygon(c,[[-5,-2],[-2,-5],[3,-4],[5,-1],[4,3],[0,5],[-4,3]],'#df997d','#9a685c');
 stroke(c,[[-3,1],[-1,-2],[2,-3]],'#ffe9af',2);c.restore();
}
export function catchMark(c,at,face){
 const [dx,dy]=DIRECTIONS[face],x=Math.round((at.x+.5)*32+dx*10),y=Math.round((at.y+.88)*32-23+dy*3);
 stroke(c,[[x-8,y-3],[x-5,y],[x-8,y+3]],'#795a53',3);stroke(c,[[x+8,y-3],[x+5,y],[x+8,y+3]],'#795a53',3);
 stroke(c,[[x-8,y-3],[x-5,y],[x-8,y+3]],'#fff1bc',2);stroke(c,[[x+8,y-3],[x+5,y],[x+8,y+3]],'#fff1bc',2);
 polygon(c,[[x,y-6],[x+2,y-2],[x+5,y],[x+2,y+2],[x,y+5],[x-2,y+2],[x-4,y],[x-2,y-2]],'#ffefb4','#ad7758');
}
export function tumblePose(c,e,at,t,quiet){
 if(e.phase!=='tumble'||quiet)return;
 const u=Math.min(1,Math.max(0,(t-e.since)/(e.until-e.since))),arc=Math.sin(Math.PI*u),[dx,dy]=DIRECTIONS[e.shove.face];
 const x=(at.x+.5)*32,y=(at.y+.85)*32;
 c.translate(x,y-arc*8);c.rotate(arc*(dx||-dy)*.47);c.translate(-x,-y);
}
export function splinters(c,e,age,quiet){
 if(age<0||age>.4)return;
 const x=(e.at.x+.5)*32,y=(e.at.y+.7)*32,u=age/.4,wood=e.type==='breakBarrier';
 if(quiet){if(age<.18)stroke(c,[[x-7,y+2],[x-3,y-4],[x,y],[x+5,y-7]],cut,2);return;}
 for(let i=0;i<6;i++){
  const dx=(i%3-1)*12+(i<3?-5:5),dy=i<3?-7:3,px=x+dx*u,py=y+dy*u-10*Math.sin(u*Math.PI);
  if(wood)stroke(c,[[px,py],[px+3-i%2,py-2]],i%2?cut:timber,2);
  else rect(c,px,py,Math.max(1,4-Math.floor(u*3)),2,i%2?'#fff0be':'#c79672');
 }
}
