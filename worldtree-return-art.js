import {rect,stroke,polygon,craft} from './worldtree-fieldcraft-art.js?v=openways51';
import {townKeepsakes} from './worldtree-return.js?v=firstleaf54';
const ink='#655451',gold='#ddb882',paper='#e9d4aa';
function light(c,x,y,t){
 stroke(c,[[x-5,y-7],[x-3,y-11],[x+2,y-11],[x+4,y-7]],ink,1.5);
 polygon(c,[[x-7,y-7],[x+6,y-7],[x+4,y+4],[x,y+8],[x-5,y+4]],'#bf8780',ink);
 rect(c,x-3,y-5,6,8,'#f0cc97');rect(c,x-1,y-2+Math.floor(t)%2,2,5,'#fff0c4');rect(c,x-6,y-8,12,2,gold);
}
export function stallGoods(c,s,art,x,y,quiet){
 const g=townKeepsakes(s),t=quiet?0:s.clock;
 if(g.cart){craft(c,art,'oreCrate',x-20,y+3,.38);rect(c,x-24,y-5,8,4,ink);rect(c,x-22,y-6,5,2,'#acaaa0');}
 if(g.water){
  const a=x+15,b=y-5;
  stroke(c,[[a-4,b-6],[a-4,b-11],[a-1,b-13],[a+3,b-12],[a+5,b-7]],ink,2);
  polygon(c,[[a-5,b-8],[a+4,b-8],[a+7,b-5],[a+10,b-7],[a+9,b-3],[a+6,b-2],[a+3,b+1],[a-4,b+1],[a-7,b-2]],'#8ca09c',ink);rect(c,a-4,b-9,8,2,gold);
  if(!quiet){const age=(t*.6)%1;stroke(c,[[a,b-12-age*9],[a+2,b-15-age*9],[a+1,b-17-age*9]],'#e9e6cb');}
 }
 if(g.lamps){rect(c,x-17,y-37,2,12,ink);light(c,x-17,y-23,t);}
 if(g.stitch){
  polygon(c,[[x-6,y-36],[x+4,y-37],[x+7,y-29],[x-4,y-28]],'#b5b79c','#918879');
  for(let i=0;i<3;i++)rect(c,x-4+i*3,y-29,1,2,paper);
 }
 if(g.light){
  for(const d of [-1,1])polygon(c,[[x+10,y-37],[x+10+d*6,y-40],[x+10+d*5,y-34],[x+10,y-31]],d<0?'#97bfaa':'#c8a2a3',ink);
 }
 if(g.bloom){for(const [dx,dy] of [[-19,-6],[-14,-8],[11,-17]]){rect(c,x+dx,y+dy,2,4,'#8b9972');rect(c,x+dx-2,y+dy-2,5,3,'#edd4ad');rect(c,x+dx,y+dy-2,2,2,'#dca4a0');}}
}
export function shelterWeather(c,s,quiet){
 if(!['witch','refuge','ashmarket','stackroom'].includes(s.scene))return;
 const quietStreet=s.archive.clasps===3,t=quiet?0:s.clock;
 if(s.scene==='refuge'){
  if(quietStreet){light(c,14.65*32,7.1*32,t);light(c,11.2*32,10.2*32,t);}
  if(s.archive.stair){const x=9.65*32,y=5.22*32;polygon(c,[[x-8,y],[x-5,y-6],[x,y-5],[x+7,y-7],[x+9,y-1],[x+4,y+3],[x-5,y+4]],'#aeb6a0',ink);stroke(c,[[x-5,y+1],[x+6,y-2]],paper,2);}return;
 }
 const center=s.scene==='witch'?[11.5,3.4]:s.scene==='stackroom'?[20.4,5.25]:[6.5,5.8],x=center[0]*32,y=center[1]*32;
 if(quietStreet){if(s.scene==='ashmarket')light(c,x+13,y-9,t);return;}
 for(let i=0;i<5;i++){
  const u=(t*.28+i*.21)%1,a=x-19+i*8+Math.cos(u*5+i)*4,b=y-u*25;
  rect(c,a,b,2+(i%2),2,i%3?'#aa8f8e':'#d6aa8f');
 }
 if(s.scene==='witch'){
  const a=x+14,b=y+10;
  polygon(c,[[a-5,b-1],[a,b-4],[a+7,b-3],[a+4,b+2],[a-4,b+4]],'#d6c09e','#927d76');rect(c,a,b,3,1,'#a67678');
 }
}
