import {CAVES,onSlab,slideCells} from './worldtree-cave.js?v=foundry68';
import {butterBounds} from './worldtree-actor-density.js?v=focus187';

const hero=butterBounds;
// Show only the impulse Butter can actually make. No solution path, future
// turns or unexplored exit is included in the composition.
export function slabComposition(s,p){
 if(!CAVES[s.scene]||!s.owned.includes('bow'))return null;
 const trip=s.glide;
 if(!trip&&(s.motion||!onSlab(s)))return null;
 const from=trip?.from??s.p,cells=trip?.cells??slideCells(s.scene,from,s.face),to=cells.at(-1);
 if(!to)return null;
 const horizontal=from.y===to.y;
 return {id:'slab-run',landmarks:[hero(p),
  {id:'slab-rider',left:Math.min(from.x,to.x)-.55,right:Math.max(from.x,to.x)+1.55,
   top:Math.min(from.y,to.y)-.9,bottom:Math.max(from.y,to.y)+1.2},
  // The slab's departure and the first rock beyond its stop stay in view
  // throughout a ride, rather than following the hero past each one.
  {id:'slab-lane',left:Math.min(from.x,to.x)-.05,right:Math.max(from.x,to.x)+1.05,
   top:Math.min(from.y,to.y)+.2,bottom:Math.max(from.y,to.y)+.95},
  {id:'slab-stop',left:to.x+(horizontal?(to.x>from.x?.6:-.9):-.3),
   right:to.x+(horizontal?(to.x>from.x?1.9:.4):1.3),
   top:to.y+(horizontal?-.9:to.y>from.y?.65:-1),
   bottom:to.y+(horizontal?1.2:to.y>from.y?1.85:.3)}]};
}

export function slabClear(frame,space,composition){
 const {width,height}=space.viewport;
 const controls=Object.values(space.controls).filter(c=>c?.width>0&&c.bottom>c.top);
 return composition.landmarks.every(b=>{
  const r={left:(b.left-frame.left)*frame.tile,right:(b.right-frame.left)*frame.tile,
   top:(b.top-frame.top)*frame.tile,bottom:(b.bottom-frame.top)*frame.tile};
  return r.left>=8&&r.right<=width-8&&r.top>=8&&r.bottom<=height-8&&
   !controls.some(c=>r.left<c.right+6&&r.right>c.left-6&&r.top<c.bottom+6&&r.bottom>c.top-6);
 });
}
