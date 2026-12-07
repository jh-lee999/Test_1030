import {rect,stroke,polygon,sideDoor} from './worldtree-fieldcraft-art.js?v=secrets194b';
import {SENTRY} from './worldtree-sentry.js?v=foundry68';
const T=32,ink='#4b5154',brass='#c4a274';
export function sentryUnder(c,s){
 if(s.scene!=='serviceHall')return;
 const x=12.5*T,y=7.7*T,on=!s.cleared.has(SENTRY);
 stroke(c,[[x,y-4],[18.8*T,y-4],[20*T,6.6*T],[21.5*T,6.6*T]],'#555d59',5);
 stroke(c,[[x,y-4],[18.8*T,y-4],[20*T,6.6*T],[21.5*T,6.6*T]],on?'#aa8970':'#b0c89e',2);
 c.beginPath();c.ellipse(x,y,26,10,0,0,Math.PI*2);c.fillStyle='#747a6c';c.fill();
 c.beginPath();c.ellipse(x,y-1,21,7,0,0,Math.PI*2);c.strokeStyle='#b1ad8d';c.lineWidth=2;c.stroke();
 for(const d of [-1,1]){rect(c,x+d*24-3,y-4,6,6,ink);rect(c,x+d*24-2,y-3,4,2,on?'#d39c82':'#c2d1a3');}
}
export function sentryDoor(c,s,door,locked){
 if(!door.sentry&&door.to!=='serviceHall'&&s.scene!=='serviceHall')return false;
 const x=(door.x+.5)*T,y=(door.y+.77)*T;
 if(door.face==='left'||door.face==='right'){
  sideDoor(c,x,y,door.face,false,{floor:'#b3a283',edge:ink,stone:'#929986',shade:'#465651',light:'#d0bf9a'});
  if(locked){
   const down=s.events.findLast(e=>e.type==='foeDown'&&e.id===SENTRY),rise=down?Math.min(1,(s.clock-down.t)/.5):0,sign=door.face==='left'?-1:1;
   c.save();c.translate(x,y);c.scale(sign,1);c.beginPath();c.rect(-2,-29,23,41);c.clip();
   for(const a of [2,8,14]){stroke(c,[[a,-14-(a>>2)-rise*40],[a,8-(a>>1)-rise*40]],'#929986',3);}
   c.restore();
  }
  return true;
 }
 const down=s.events.findLast(e=>e.type==='foeDown'&&e.id===SENTRY),lift=down?Math.min(1,(s.clock-down.t)/.5):locked?0:1;
 rect(c,x-19,y-38,38,40,'#565953');rect(c,x-15,y-35,30,38,'#3e4a46');
 for(const d of [-1,1]){rect(c,x+d*18-2,y-37,4,40,'#a9a386');rect(c,x+d*18-1,y-36,1,38,'#d1c29b');}
 rect(c,x-22,y-40,44,5,'#897463');rect(c,x-21,y-40,42,1,'#cfac81');
 if(lift<1){
  c.save();c.beginPath();c.rect(x-15,y-35,30,38);c.clip();
  for(let i=0;i<5;i++)rect(c,x-15,y-33+i*7-lift*39,30,5,i%2?'#818b7c':'#737e73');c.restore();
 }else{rect(c,x-15,y+1,30,3,'#c5b38f');stroke(c,[[x-10,y+4],[x,y+2],[x+10,y+4]],'#958c72');}
 rect(c,x+21,y-23,6,8,ink);rect(c,x+22,y-22,4,5,locked?'#ce927d':'#bdd0a4');
 return true;
}
export function sentryPlaque(c,s,o,x,y){
 if(o.kind!=='sentryNotice')return false;
 rect(c,x-2,y-6,4,8,'#847157');rect(c,x-14,y-29,28,24,ink);rect(c,x-12,y-27,24,20,'#c4b38c');
 polygon(c,[[x-8,y-21],[x-5,y-24],[x-2,y-21],[x+1,y-24],[x+4,y-21],[x+4,y-17],[x-2,y-11],[x-8,y-17]],'#b77870');
 rect(c,x+8,y-23,2,7,'#685d52');rect(c,x+8,y-14,2,2,'#685d52');
 return true;
}
