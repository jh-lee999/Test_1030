import {barriers,bridgeFall} from './worldtree-rebound.js?v=grounded104';
import {rect,polygon,stroke} from './worldtree-fieldcraft-art.js?v=openways51';
import {DIRECTIONS} from './worldtree-world.js?v=relic23';

const timber='#866b52',cut='#dfbb83',ink='#62594e',iron='#647584';
export function tiedBarrier(c,s,o,x,y,quiet){
 const ore=s.scene==='gallery',m=s.motion;
 const pressure=m?.impact===o&&!m.recoil?(s.clock-m.start)/m.duration:0;
 // Narrow upright bundle: open grass or mine floor is visible between the slats.
 c.save();c.translate(Math.round(x),Math.round(y));
 rect(c,-14,-3,31,4,ore?'#4c5056':'#8e956e');
 if(pressure&&!quiet){
  const [dx,dy]=DIRECTIONS[m.face];
  c.transform(1,0,-dx*pressure*.14,1-dy*pressure*.09,0,0);
 }
 for(let i=0;i<4;i++){
  const xx=-14+i*7,top=[-20,-23,-21,-18][i];
  polygon(c,[[xx,-2],[xx+1,top+2],[xx+4,top],[xx+6,top+1],[xx+5,-2]],ore?'#ae8b69':'#bea16e',ink);
  rect(c,xx+2,top+3,1,8,cut);
 }
 for(const [a,b] of [[[-15,-8],[-1,-11]],[[3,-13],[14,-16]]]){
  stroke(c,[a,b],ore?iron:timber,4);stroke(c,[[a[0],a[1]-1],[b[0],b[1]-1]],ore?'#b4b6ad':'#e4ca96');
 }
 stroke(c,[[1,-22],[-1,-17],[2,-15],[-1,-10],[1,-7]],'#685748',3);
 stroke(c,[[2,-21],[0,-17],[3,-15],[1,-12]],'#e6c997',1.5);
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
  const release=s.events.findLast(e=>e.type==='breakBarrier'),age=release?s.clock-release.t:1;
  const roll=open?Math.min(1,age/.55):0,wx=x+26+27*roll*roll,wy=y+18-roll*7;
  if(roll<1){
   stroke(c,[[wx+1,wy-6],[wx+5,wy-9],[x+58,y+6]],'#9d9275',1.5);
   polygon(c,[[wx-7,wy-1],[wx-6,wy-6],[wx-2,wy-9],[wx+3,wy-8],[wx+6,wy-4],[wx+6,wy],[wx+1,wy+2],[wx-4,wy+1]],'#81877f','#515854');
   stroke(c,[[wx-5,wy-5],[wx-2,wy-7],[wx+2,wy-6]],'#d3b783',2);
  }
  if(open){
   for(const side of [-1,1]){
    const t=Math.min(age/.28,1),xx=x+15+t*12,yy=y+15+side*t*12;
    c.save();c.translate(xx,yy);c.rotate(side*(.12+t*1.1));
    polygon(c,[[-3,-8],[2,-9],[3,-2],[1,0],[3,3],[-2,6]],'#ac8965',ink);stroke(c,[[-1,-7],[0,-3]],cut);c.restore();
   }
   stroke(c,[[x+36,y+12],[x+42,y+16],[x+36,y+20]],'#e7cb8b',2);
  }
 }else{
  for(const xx of [x+1,x+95])for(const yy of [y+3,y+26]){rect(c,xx,yy,4,6,timber);rect(c,xx,yy-1,4,2,cut);}
  if(!open)return;
  const width=Math.round(96*bridgeFall(s));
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
 const [along,down]=DIRECTIONS[e.face]??[0,0];
 for(let i=0;i<6;i++){
  const dx=(i%3-1)*12+(i<3?-5:5)+(wood?along*13:0),dy=(i<3?-7:3)+(wood?down*9:0),px=x+dx*u,py=y+dy*u-10*Math.sin(u*Math.PI);
  if(wood)stroke(c,[[px,py],[px+3-i%2,py-2]],i%2?cut:timber,2);
  else rect(c,px,py,Math.max(1,4-Math.floor(u*3)),2,i%2?'#fff0be':'#c79672');
 }
}
