import {facingColumn} from './worldtree-facing.js?v=turn11';
import {drawStaffButter} from './worldtree-sprites.js?v=lantern39';

// Whole, baked hand/arm/body/weapon poses. All cells use one world scale and
// one planted-foot origin; no per-frame fitting, limb masks or prop rotation.
export const HELD_STAFF={columns:8,rows:4,width:128,height:160,foot:121,center:64,unit:74};
export const heldStaffFrame=(moving,phase=0)=>moving?1+((Math.floor(phase)%4+4)%4):0;

export function carriesStaff(s,{offered=false,shooting=false,casting=false}={}){
 return !offered&&s.owned.includes('staff')&&!s.thread&&!shooting&&!s.tether&&!s.focus&&
  !s.motion?.dash&&!s.leap&&(!casting||s.equipped==='staff');
}
export function drawHeldStaff(c,art,x,feet,face,clock,options={},frame=heldStaffFrame(options.moving,options.walkPhase??clock*10)){
 const atlas=art.heldStaff,{size=64,hurt=false}=options;
 if(!atlas){
  // The already decoded original character remains playable if the optional
  // new sheet fails. Keep just one legacy fallback rather than three rigs.
  drawStaffButter(c,art,x,feet,face,clock,{...options,attack:frame===5?.22:frame===6?.12:frame===7?.025:0});return;
 }
 const a=HELD_STAFF,scale=size/a.unit;
 c.save();c.imageSmoothingEnabled=false;
 if(hurt&&Math.floor(clock*12)%2)c.globalAlpha*=.6;
 c.drawImage(atlas,frame*a.width,(facingColumn[face]??0)*a.height,a.width,a.height,
  Math.round(x-a.center*scale),Math.round(feet-a.foot*scale),a.width*scale,a.height*scale);
 c.restore();
}
