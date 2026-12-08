import {DIRECTIONS} from './worldtree-world.js?v=relic23';
import {refined} from './worldtree-treasure-growth.js?v=utility204';

// Spend the SAME four dash steps. A deliberate perpendicular input redirects
// only at the next landed ground joint, once. Never steer a leap over a gap.
export function bendDash(s,m,blocked){
 const turn=s.turn?.face;
 if(!m.dash||m.impact||!s.dashLeft||s.leap||s.dashAirborne||s.glide||s.dashBendUsed||!refined(s,'bow')||!turn)return false;
 const a=DIRECTIONS[m.face],b=DIRECTIONS[turn];
 if(!a||!b||a[0]*b[0]+a[1]*b[1]!==0)return false;
 for(let i=1;i<=s.dashLeft;i++){
  const p={x:s.p.x+b[0]*i,y:s.p.y+b[1]*i};
  if(blocked(p,true))break; // the normal next step will stop at this wall
  if(blocked(p,false))return false; // no redirect into a partly crossed gap
 }
 s.dashFace=turn;s.face=turn;s.turn=null;s.dashBendUsed=true;s.revision++;
 s.events.push({type:'dashBend',at:{...s.p},face:turn,t:s.clock,life:.3});return true;
}
