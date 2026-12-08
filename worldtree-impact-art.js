import {DIRECTIONS} from './worldtree-world.js?v=relic23';
import {droneImpactPoint} from './worldtree-patrol-geometry.js?v=utility204';
import {combatCel} from './worldtree-combat-fx.js?v=secrets194b';
const T=32,cap=u=>Math.max(0,Math.min(1,u));
const pixel=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
function contactStar(c,x,y,r){
 c.beginPath();
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8-Math.PI/2,d=i%2?r*.34:r,px=Math.round(x+Math.cos(a)*d),py=Math.round(y+Math.sin(a)*d);
  if(i)c.lineTo(px,py);else c.moveTo(px,py);
 }c.closePath();c.fillStyle='#fff1cb';c.fill();c.strokeStyle='#ca9b76';c.lineWidth=1;c.stroke();
 pixel(c,x-1,y-2,3,4,'#fffbe5');
}

// Small contact marks sit on the struck body; defeat dust stays below the face.
// Damage and protected contacts use their own real events. Drawing never
// advances an actor or its clock.
function hullPoint(event,quiet,foes){
 if(!event.id||foes?.find(e=>e.id===event.id)?.kind!=='drone')return null;
 return droneImpactPoint(event.at,event.t,quiet,event.type==='foeDown');
}
export function foeImpact(c,event,age,quiet=false,foes=null,sheet=null){
 if(event.type==='recoverContact'){
  if(age<0||age>=.16)return;
  const u=age/.16,[dx,dy]=DIRECTIONS[event.face??'down'];
  const hull=hullPoint(event,quiet,foes);
  const x=(hull?.x??(event.at.x+.5)*T)-dx*7,y=(hull?.y??(event.at.y+.6)*T-6-(event.boss?18:0))-dy*4;
  const r=quiet?6:4+u*6;
  c.save();c.globalAlpha*=1-u;
  for(const side of [-1,1]){
   pixel(c,x+dy*side*r-1,y-dx*side*r-1,4,3,'#696672');
   pixel(c,x+dy*side*r,y-dx*side*r-1,2,2,'#dedbc8');
  }
  pixel(c,x-dx*3-1,y-dy*3-1,2,2,'#b7b5b2');
  c.restore();return;
 }
 if(event.type==='finishImpact'){
  if(age<0||age>=.4)return;
  const u=age/.4,x=(event.at.x+.5)*T,y=(event.at.y+.88)*T;
  if(sheet){
   combatCel(c,sheet,'staffHit',age,x,y-9,quiet?30:40,{quiet});
   combatCel(c,sheet,'defeatDust',age,x,y-2,quiet?32:43,{quiet,alpha:.8});return;
  }
  c.save();c.globalAlpha*=1-u;c.strokeStyle='#e9ca91';c.lineWidth=quiet?1:2;
  c.beginPath();c.ellipse(x,y,quiet?11:5+u*22,quiet?4:2+u*7,0,0,Math.PI*2);c.stroke();
  if(age<.1){pixel(c,x-1,y-29,3,20,'#fff2ce');contactStar(c,x,y-12,quiet?8:12);}
  for(const side of [-1,1]){
   const spread=quiet?11:7+u*24,lift=quiet?2:Math.sin(u*Math.PI)*9;
   pixel(c,x+side*spread-2,y-5-lift,4,3,'#e8b28d');pixel(c,x+side*(spread+4),y-1,3,2,'#f4e2b7');
  }c.restore();return;
 }
 const down=event.type==='foeDown',hit=event.type==='foeHit'&&event.cause!=='sling';
 const duration=down?.38:.22;
 if((!down&&!hit)||age<0||age>=duration)return;
 const u=cap(age/duration),x=(event.at.x+.5)*T,y=(event.at.y+.6)*T;
 const hull=hullPoint(event,quiet,foes),hitX=hull?.x??x,hitY=hull?.y??y-5;
 if(sheet){
  if(down){
   combatCel(c,sheet,'defeatDust',age,x,y-3,quiet?27:34,{quiet});
   if(event.cause!=='finisher')combatCel(c,sheet,event.cause==='sword'?'bladeHit':'staffHit',age,hitX,hitY,quiet?20:26,{quiet,alpha:.8});
  }else combatCel(c,sheet,event.cause==='sword'?'bladeHit':'staffHit',age,hitX,hitY,quiet?23:29,{quiet});
  return;
 }
 c.save();c.globalAlpha*=Math.min(1,(1-u)*2.3);
 if(down){
  const spread=quiet?7:3+u*11,lift=quiet?2:Math.sin(u*Math.PI)*4;
  for(const [dx,dy] of [[-1,0],[1,0],[-.55,1],[.55,1]]){
   const xx=x+dx*spread,yy=y+dy*3-lift;
   pixel(c,xx-3,yy-2,6,4,'#c3b399');pixel(c,xx-2,yy-3,4,5,'#e8d9b6');
   pixel(c,xx-1,yy-3,2,2,'#f8eccd');
  }
  if(u<.38){pixel(c,x-1,y-6,3,9,'#fff0c7');pixel(c,x-4,y-3,9,3,'#fff0c7');}
 }else{
  const r=quiet?5:4+Math.sin(u*Math.PI)*3;
  for(const [dx,dy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
   pixel(c,hitX+dx*r-1,hitY+dy*r-1,3,3,'#b98761');
   pixel(c,hitX+dx*r,hitY+dy*r,2,2,'#ffe5ae');
  }
  pixel(c,hitX-1,hitY-5,3,11,'#fff3cd');pixel(c,hitX-5,hitY-1,11,3,'#fff3cd');
 }
 if(event.cause!=='finisher'){
  const [dx,dy]=DIRECTIONS[event.face??'down'],travel=quiet?0:u*7,length=down?15:10;
  c.save();c.translate(hitX+dx*travel,hitY+dy*travel);c.rotate(Math.atan2(dy,dx));
  c.fillStyle='#c99679';c.beginPath();c.moveTo(-length,-4);c.lineTo(7,0);c.lineTo(-length,4);c.lineTo(-length+4,0);c.closePath();c.fill();
  pixel(c,-length+3,-1,length+6,2,'#fff4d2');c.restore();
 }
 if(hit&&u<.7)contactStar(c,hitX,hitY,quiet?6:7+Math.sin(u*Math.PI)*2);
 c.restore();
}
