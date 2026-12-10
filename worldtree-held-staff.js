import {DIRECTIONS} from './worldtree-world.js?v=relic23';
import {drawButter} from './worldtree-sprites.js?v=ground205';

// One round-cheeked whole-body sheet serves every action. The new two-hand
// staff poses are baked whole cells; held props share the walking body's palm.
export const HELD_STAFF={columns:9,rows:4,width:64,height:64,foot:59,center:32,unit:64};
export const TWO_HAND_BODY=Object.freeze({cell:128,unit:64,center:64,foot:100,staffFrames:[6,7,8]});
export const heldStaffFrame=(moving,phase=0)=>moving?1+((Math.floor(phase)%4+4)%4):0;
const cap=u=>Math.max(0,Math.min(1,u)),ease=u=>u*u*(3-2*u),mix=(a,b,u)=>a+(b-a)*ease(cap(u));
const palms={down:[[23,47],[23,47],[23,46],[24,47],[23,46],[22,47]],left:[[22,46],[22,46],[22,47],[21,45],[22,46],[22,46]],right:[[41,46],[41,46],[41,47],[42,45],[41,46],[41,46]],up:[[41,47],[41,47],[41,47],[42,46],[42,47],[41,47]]};
const ready={down:-.45,left:-.45,right:.45,up:.35},wind={down:.5,left:.7,right:-.7,up:1},contact={down:-Math.PI+.15,left:-Math.PI/2-.15,right:Math.PI/2+.15,up:-.3};
export function heldWeaponPose(face,u=null,weapon='staff'){
 const [dx,dy]=DIRECTIONS[face],side=face==='left'||face==='down'?-1:1,follow=face==='right'?1:-1;
 if(u===null)return {x:0,y:0,lean:0,angle:ready[face],phase:null};
 u=cap(u);
 const weight=weapon==='sword'?1-ease(u):u<.25?mix(-.45,1,u/.25):1-ease((u-.25)/.75);
 const angle=weapon==='sword'?Math.atan2(dy,dx)+.89+side*.8*ease(u):u<.12?mix(ready[face],wind[face],u/.12):u<.25?mix(wind[face],contact[face],(u-.12)/.13):u<.55?mix(contact[face],contact[face]+follow*.55,(u-.25)/.30):mix(contact[face]+follow*.55,ready[face],(u-.55)/.45);
 return {x:dx*3*weight,y:dy*1.2*weight,lean:dx*.075*weight,angle,phase:u};
}

export function carriesStaff(s,{offered=false,shooting=false,casting=false}={}){
 // A retrieved coin can still be on the rope after the short casting pose.
 // Keep that hand occupied until the actual pull completes or is cancelled.
 return !offered&&s.owned.includes('staff')&&!s.thread&&!s.glide&&!shooting&&!s.tether&&!s.lootRope&&!s.focus&&
  !s.motion?.dash&&!s.leap&&(!casting||s.equipped==='staff');
}
export function drawHeldStaff(c,art,x,feet,face,clock,options={},frame=heldStaffFrame(options.moving,options.walkPhase??clock*10)){
 if(frame>=5&&art.butterLayout?.staffFrames){
  const pose=art.butterLayout.staffFrames[frame-5];
  drawButter(c,art.butter,x,feet,face,clock,{...options,sourceLayout:art.butterLayout,attack:.1,attackFrames:[pose,pose,pose]});return;
 }
 const phase=options.weaponPhase??(frame===5?.08:frame===6?.25:frame===7?.65:null);
 drawArmedButter(c,art,x,feet,face,clock,options,'staff',phase);
}
export function drawArmedButter(c,art,x,feet,face,clock,options={},weapon='staff',phase=null){
 const {size=64,moving=false,walkPhase=clock*10,hurt=false}=options,unit=size/64,p=heldWeaponPose(face,phase,weapon);
 const pose=moving?2+((Math.floor(walkPhase)%4+4)%4):phase===null?Number(clock%3.8>3.65):weapon==='sword'?(phase<.35?4:2):phase<.25?3:phase<.55?4:2;
 const [handX,handY]=palms[face][pose];
 c.save();c.translate(x+p.x*unit,feet+p.y*unit);c.rotate(p.lean);
 function held(){
  const grip=art.butterLayout?(face==='left'||face==='down'?-4:4):0;
  c.save();c.translate((handX-32+grip)*unit,(handY-59)*unit);c.rotate(p.angle);c.scale(unit,unit);c.imageSmoothingEnabled=false;
  if(hurt&&Math.floor(clock*12)%2)c.globalAlpha*=.6;
  if(phase!==null&&!options.quiet&&(weapon==='sword'?phase<.4:phase>.16&&phase<.55)){
   const sign=weapon==='sword'?(face==='left'||face==='down'?-1:1):face==='right'?1:-1,end=weapon==='sword'?-.89:-1.72;
   c.save();c.globalAlpha*=.5;c.strokeStyle='#f6dfb5';c.lineWidth=2;c.beginPath();c.arc(0,0,37,end-sign*.45,end,sign<0);c.stroke();c.restore();
  }
  if(weapon==='sword')c.drawImage(art.treasures,133,3,51,57,-12*.9,-45*.9,51*.9,57*.9);
  else c.drawImage(art.staff,-20,-40,30,54);
  c.restore();
 }
 if(face==='up')held();
 drawButter(c,art.butter,0,0,face,clock,{...options,size,moving,walkPhase,sourceLayout:art.butterLayout,attack:phase===null?0:.1,attackFrames:[pose,pose,pose]});
 if(face!=='up')held();
 c.restore();
}
