import {firstCover} from './worldtree-patrol.js?v=utility204';

// Only bodies overlapping the first impact share it. This is a single bounded
// group, never a chain to nearby enemies or extra projectile penetration.
export const OVERLAP_RADIUS=.68;
export function impactGroup(s,first,at,loc,time=s.clock,solid=()=>false,{grounded=true}={}){
 return s.foes.flatMap(target=>{
  if(target.hp<=0)return [];
  if(target!==first&&grounded&&(target.finishAt||target.shove&&['tumble','righting'].includes(target.phase)))return [];
  const p=target===first?{...at}:loc(target,time);
  if(Math.hypot(p.x-at.x,p.y-at.y)>OVERLAP_RADIUS+1e-8||firstCover(at,p,solid))return [];
  return [{target,at:{...p}}];
 });
}
