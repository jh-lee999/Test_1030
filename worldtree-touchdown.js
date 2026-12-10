import {OVERLAP_RADIUS} from './worldtree-contact-group.js?v=volley252';
import {firstCover} from './worldtree-patrol.js?v=volley252';

const airborne=e=>!!e.shove&&['tumble','righting'].includes(e.phase);
const cell=p=>({x:Math.round(p.x),y:Math.round(p.y)});
// A leap has no ground sweep over the gap. Only the supported endpoint may
// meet a body, including one which walked onto the bank during the flight.
export function touchdownContact(s,at,loc,solid){
 let contact=null,best=OVERLAP_RADIUS+1e-8;
 for(const target of s.foes){
  if(target.hp<=0||airborne(target)||target.finishAt)continue;
  const p=loc(target,s.clock),distance=Math.hypot(p.x-at.x,p.y-at.y);
  if(distance>=best||solid(cell(p))||firstCover(at,p,solid))continue;
  best=distance;contact={target,at:{...p},hero:{...at},u:1};
 }
 return contact;
}
export function occupiedTouchdown(s,at,loc,solid){
 if(solid(at))return true;
 return s.foes.some(e=>{
  if(e.hp<=0)return false;
  // Like walking, reserve a flying creature's destination rather than its
  // vacated takeoff point. A successful counter can therefore clear the bank.
  const p=e.shove&&e.phase==='tumble'?e.shove.end:loc(e,s.clock);
  return Math.hypot(p.x-at.x,p.y-at.y)<OVERLAP_RADIUS;
 });
}
export function finishLanding(s,at){
 s.leap=null;s.events.push({type:'land',at:{...at},t:s.clock});
}
export function returnLanding(s,from,home,face,reason='occupied'){
 const distance=Math.hypot(home.x-from.x,home.y-from.y);
 s.p={...home};s.leap={...home};s.dashLeft=0;s.turn=null;s.buffer=null;s.melee=null;s.revision++;
 s.motion={from:{...from},to:{...home},face,dash:true,impact:true,recoil:true,landingReturn:true,start:s.clock,duration:.12+.04*distance};
 s.events.push({type:'landingReturn',at:{...from},to:{...home},face,reason,t:s.clock,life:s.motion.duration});
}
