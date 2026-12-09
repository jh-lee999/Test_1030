import {drawHeldStaff,drawArmedButter} from './worldtree-held-staff.js?v=ground205';
import {STAFF} from './worldtree-strikes.js?v=volley252';
import {drawSwordSwing} from './worldtree-swing-weapon.js?v=weapon241';

const cap=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*(3-2*x);
// Decoration follows the same strike clock as the baked body contact pose.
export function staffPose(swing,clock){
 const u=cap((clock-swing.start)/STAFF.duration),contact=STAFF.wind/STAFF.duration;
 let sweep;
 if(u<.16)sweep=-1.3-.18*Math.sin(u/.16*Math.PI);
 else if(u<contact)sweep=-1.3*(1-ease((u-.16)/(contact-.16)));
 else if(u<.50)sweep=1.3*ease((u-contact)/(.50-contact));
 else sweep=1.3*(1-ease((u-.5)/.5));
 const handoff=swing.continued&&clock-swing.start<STAFF.handoff;
 return {u,sweep,contact,frame:handoff?7:u<contact?5:u<(STAFF.wind+STAFF.contactHold)/STAFF.duration?6:7};
}
export function drawStaffMelee(c,art,x,feet,face,clock,options,swing){
 const {u,frame}=staffPose(swing,clock);
 if(swing.weapon==='sword'&&drawSwordSwing(c,art,x,feet,face,clock,options,frame-5))return;
 if(swing.weapon==='sword'){drawArmedButter(c,art,x,feet,face,clock,options,'sword',u);return;}
 drawHeldStaff(c,art,x,feet,face,clock,{...options,weaponPhase:u},frame);
}
