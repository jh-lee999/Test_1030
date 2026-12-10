import {drawHeldStaff} from './worldtree-held-staff.js?v=grip282';
import {FINISHER,canFinish,finisherWind,firstDashContact} from './worldtree-finisher.js?v=contact264';
import {DIRECTIONS} from './worldtree-world.js?v=relic23';
import {firstCover} from './worldtree-patrol.js?v=volley252';
import {bowMovesSlab} from './worldtree-cave.js?v=slab289';
import {touchdownContact} from './worldtree-touchdown.js?v=return262';
import {foePosition} from './worldtree-journey-combat.js?v=release291';
import {canQuickBow,position,blocked,bowCrossing,DASH_TILES} from './worldtree-journey.js?v=release291';

const cap=u=>Math.max(0,Math.min(1,u)),ease=u=>u*u*(3-2*u);
export function finisherPose(f,clock){
 const age=Math.max(0,clock-f.start),windTime=finisherWind(f),wind=cap(age/windTime),recovery=cap((age-windTime)/(FINISHER.duration-FINISHER.impact));
 const lift=age<windTime?Math.sin(Math.PI*wind)*18:Math.sin(Math.PI*recovery)*2;
 const sway=age<windTime&&f.face==='up'?-Math.sin(Math.PI*wind)*12:0;
 return {age,windTime,lift,sway,strike:ease(cap((wind-.36)/.64)),recovery,attack:wind<.36?.22:wind<1?.12:.025};
}
export function drawFinisher(c,s,art,p,x,feet,options){
 const f=s.finisher,pose=finisherPose(f,s.clock),face=f.face;
 x+=pose.sway;
 const y=feet-pose.lift,frame=pose.age<pose.windTime?5:pose.recovery<.4?6:7;
 drawHeldStaff(c,art,x,y,face,s.clock,{...options,moving:false},frame);
 if(!options.quiet&&pose.age<pose.windTime){
  c.save();c.globalAlpha=.6*pose.strike;c.strokeStyle='#fff0c8';c.lineWidth=2;
  for(const dx of [-8,8]){c.beginPath();c.moveTo(x+dx,y-30);c.lineTo(x+dx,feet-5);c.stroke();}c.restore();
 }
}
export function finisherBearing(s,e,p){
 const face=s.turn?.face??s.face;
 if(!canQuickBow(s)||bowMovesSlab(s)||!canFinish(s,e,face))return null;
 const from=position(s),[dx,dy]=DIRECTIONS[face],x=p.x-from.x,y=p.y-from.y;
 if(Math.hypot(x,y)>DASH_TILES+FINISHER.radius)return null;
 const forward=x*dx+y*dy,side=x*dy-y*dx;
 const solid=q=>blocked(s,q),crossing=bowCrossing(s,s.p,face);
 if(crossing)return touchdownContact(s,crossing.to,foePosition,solid)?.target===e?'aligned':'turn';
 if(!(forward>.05&&forward<=DASH_TILES+FINISHER.radius&&Math.abs(side)<FINISHER.radius)||firstCover(from,p,solid))return 'turn';
 // Read the first currently supported body with combat's existing sweep. The
 // temporary motion advances no actor or clock; later moving contacts still
 // resolve along the real dash. A nearer body must not advertise a finish
 // through it before the dash has dealt with that first contact.
 const to={x:from.x+dx*DASH_TILES,y:from.y+dy*DASH_TILES};
 const contact=firstDashContact({...s,motion:{dash:true,face}},from,to,foePosition,solid);
 return contact?.target===e?'aligned':'turn';
}
export function finisherMark(c,s,e,p,bodyTop){
 if(!Number.isFinite(bodyTop))return;
 const bearing=finisherBearing(s,e,p);if(!bearing)return;
 const x=Math.round((p.x+.5)*32),y=Math.round(bodyTop-14);
 c.save();c.fillStyle='#766052';c.beginPath();c.moveTo(x-5,y-3);c.lineTo(x,y+3);c.lineTo(x+5,y-3);c.closePath();c.fill();
 c.fillStyle=bearing==='aligned'?'#f6ce8b':'#c6c3b4';c.beginPath();c.moveTo(x-3,y-3);c.lineTo(x,y+1);c.lineTo(x+3,y-3);c.closePath();c.fill();c.restore();
}
