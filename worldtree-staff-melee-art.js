import {drawHeldStaff,drawArmedButter} from './worldtree-held-staff.js?v=focus187';
import {STAFF} from './worldtree-strikes.js?v=secrets194b';
import {drawButter} from './worldtree-sprites.js?v=focus187';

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
 const {u,frame}=staffPose(swing,clock);
 if(swing.weapon==='sword'&&art.swordBody){
  const pose=frame-5;
  drawButter(c,art.swordBody,x,feet,face,clock,{...options,moving:false,sourceLayout:art.swordLayout??{columns:3,cell:128,unit:64,center:64,foot:100},attack:.1,attackFrames:[pose,pose,pose]});return;
 }
 if(swing.weapon==='sword'){drawArmedButter(c,art,x,feet,face,clock,options,'sword',u);return;}
 drawHeldStaff(c,art,x,feet,face,clock,{...options,weaponPhase:u},frame);
}
