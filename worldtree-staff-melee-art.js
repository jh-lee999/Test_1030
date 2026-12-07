import {DIRECTIONS} from './worldtree-world.js?v=relic23';
import {drawHeldStaff} from './worldtree-held-staff.js?v=grip177';
import {STAFF} from './worldtree-strikes.js?v=warden138';

const cap=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*(3-2*x);
// Decoration follows the same strike clock as the baked body contact pose.
export function staffPose(swing,clock){
 const u=cap((clock-swing.start)/STAFF.duration),contact=STAFF.wind/STAFF.duration;
 let sweep;
 if(u<.16)sweep=-1.3-.18*Math.sin(u/.16*Math.PI);
 else if(u<contact)sweep=-1.3*(1-ease((u-.16)/(contact-.16)));
 else if(u<.50)sweep=1.3*ease((u-contact)/(.50-contact));
 else sweep=1.3*(1-ease((u-.5)/.5));
 return {u,sweep,contact,frame:u<contact?5:u<(STAFF.wind+.07)/STAFF.duration?6:7};
}
export function drawStaffMelee(c,art,x,feet,face,clock,options,swing){
 const {u,sweep,frame}=staffPose(swing,clock),[dx,dy]=DIRECTIONS[face],side=face==='right'||face==='up'?1:-1;
 const angle=Math.atan2(dy,dx)+sweep,scale=options.size/64;
 const hx=x+side*10*scale,hy=feet-16*scale;
 drawHeldStaff(c,art,x,feet,face,clock,options,frame);
 // A short head trail follows the actual strike; reduced motion retains the
 // same whole poses and contact flash, without trailing decorations.
 if(u>.16&&u<.55&&!options.quiet){
  c.save();c.strokeStyle='#f6dfb5';c.lineWidth=2;c.globalAlpha=.7*(1-cap((u-.4)/.15));
  c.beginPath();c.arc(hx,hy,35*scale,angle-.48,angle);c.stroke();c.restore();
 }
}
