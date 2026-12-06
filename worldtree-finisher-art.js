import {drawButter} from './worldtree-sprites.js?v=lantern39';
import {FINISHER,canFinish,finisherWind} from './worldtree-finisher.js?v=link176';
import {canQuickBow} from './worldtree-journey.js?v=link176';

const cap=u=>Math.max(0,Math.min(1,u)),ease=u=>u*u*(3-2*u);
export function finisherPose(f,clock){
 const age=Math.max(0,clock-f.start),windTime=finisherWind(f),wind=cap(age/windTime),recovery=cap((age-windTime)/(FINISHER.duration-FINISHER.impact));
 const lift=age<windTime?Math.sin(Math.PI*wind)*18:Math.sin(Math.PI*recovery)*2;
 const sway=age<windTime&&f.face==='up'?-Math.sin(Math.PI*wind)*12:0;
 return {age,windTime,lift,sway,strike:ease(cap((wind-.36)/.64)),recovery,attack:wind<.36?.22:wind<1?.12:.025};
}
export function drawFinisher(c,s,art,p,x,feet,options){
 const f=s.finisher,pose=finisherPose(f,s.clock),face=f.face,side=face==='right'||face==='up'?1:-1;
 x+=pose.sway;
 const y=feet-pose.lift,hx=x+side*9,hy=y-16;
 const aim=Math.atan2((f.at.y-p.y)*32+6,(f.at.x-p.x)*32-side*9-pose.sway)+Math.PI/2;
 const raised=-side*.78,angle=raised+(aim-raised)*pose.strike*(1-pose.recovery*.25);
 function staff(){
  c.save();c.translate(hx,hy);c.rotate(angle);c.scale(1.03,1.03);c.imageSmoothingEnabled=false;
  c.drawImage(art.staff,-(art.staffGripX??20),-40);c.restore();
 }
 if(face==='up')staff();
 drawButter(c,art.butter,x,y,face,s.clock,{...options,moving:false,attack:pose.attack,attackFrames:[3,4,2]});
 if(face!=='up')staff();
 if(!options.quiet&&pose.age<pose.windTime){
  c.save();c.globalAlpha=.6*pose.strike;c.strokeStyle='#fff0c8';c.lineWidth=2;
  for(const dx of [-8,8]){c.beginPath();c.moveTo(x+dx,y-30);c.lineTo(x+dx,feet-5);c.stroke();}c.restore();
 }
}
export function finisherMark(c,s,e,p,bodyTop){
 if(!canQuickBow(s)||!canFinish(s,e)||!Number.isFinite(bodyTop))return;
 if(Math.hypot(p.x-s.p.x,p.y-s.p.y)>3.5)return;
 const x=Math.round((p.x+.5)*32),y=Math.round(bodyTop-14);
 c.save();c.fillStyle='#766052';c.beginPath();c.moveTo(x-5,y-3);c.lineTo(x,y+3);c.lineTo(x+5,y-3);c.closePath();c.fill();
 c.fillStyle='#f6ce8b';c.beginPath();c.moveTo(x-3,y-3);c.lineTo(x,y+1);c.lineTo(x+3,y-3);c.closePath();c.fill();c.restore();
}
