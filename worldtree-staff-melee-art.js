import {DIRECTIONS} from './worldtree-world.js?v=relic23';
import {drawButter} from './worldtree-sprites.js?v=lantern39';
import {STAFF} from './worldtree-strikes.js?v=quickstaff101';

const cap=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*(3-2*x);
// The approved whole body and existing treasure sprite stay intact. Only the
// held staff rotates. Contact crosses the facing direction at STAFF.wind.
export function staffPose(swing,clock){
 const u=cap((clock-swing.start)/STAFF.duration),contact=STAFF.wind/STAFF.duration;
 let sweep;
 if(u<.16)sweep=-1.3-.18*Math.sin(u/.16*Math.PI);
 else if(u<contact)sweep=-1.3*(1-ease((u-.16)/(contact-.16)));
 else if(u<.50)sweep=1.3*ease((u-contact)/(.50-contact));
 else sweep=1.3*(1-ease((u-.5)/.5));
 return {u,sweep,contact};
}
export function drawStaffMelee(c,art,x,feet,face,clock,options,swing){
 const {u,sweep}=staffPose(swing,clock),[dx,dy]=DIRECTIONS[face],side=face==='right'||face==='up'?1:-1;
 const angle=Math.atan2(dy,dx)+sweep,scale=options.size/64;
 const hx=x+side*10*scale,hy=feet-16*scale;
 const attack=Math.max(.001,(1-u)*.23);
 function weapon(){
  c.save();c.translate(hx,hy);c.rotate(angle+Math.PI/2);c.scale(1.06*scale,1.06*scale);
  c.imageSmoothingEnabled=false;c.drawImage(art.staff,-(art.staffGripX??20),-40);c.restore();
 }
 if(face==='up')weapon();
 drawButter(c,art.butter,x,feet,face,clock,{...options,attack:options.moving?0:attack,attackFrames:[3,4,2]});
 if(face!=='up')weapon();
 // A short head trail follows the actual strike; reduced motion retains the
 // same weapon/body poses and contact flash, without trailing decorations.
 if(u>.16&&u<.55&&!options.quiet){
  c.save();c.strokeStyle='#f6dfb5';c.lineWidth=2;c.globalAlpha=.7*(1-cap((u-.4)/.15));
  c.beginPath();c.arc(hx,hy,35*scale,angle-.48,angle);c.stroke();c.restore();
 }
}
