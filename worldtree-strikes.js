import {DIRECTIONS} from './worldtree-world.js?v=relic23';
import {firstCover} from './worldtree-patrol.js?v=volley252';
import {catchesRush,facesRush} from './worldtree-rebound.js?v=combat201';

export const STAFF={wind:.12,active:.21,duration:.34,recovery:.43,reach:1.42,contactHold:.07,handoff:.04};
export const SLING_RECOVERY=.85;
export const SLING_POSE_DURATION=.22;
const COUNTER_EARLY=.20,COUNTER_LATE=.10;
export function staffCounterContact(e,face,t){
 if(!facesRush(e,face,t))return false;
 return e.phase==='wind'?t>=e.until-COUNTER_EARLY&&t<=e.until+COUNTER_LATE:t-e.since<=COUNTER_LATE;
}
// The mark advertises when to PRESS. Contact follows the same short windup as
// the normal swing; the bow's wider contact window remains independent.
export function staffCounterCue(e,t){
 return catchesRush(e,t)&&!e.shove&&e.phase==='wind'&&
  t>=e.until-COUNTER_EARLY-STAFF.wind&&t<=e.until+COUNTER_LATE-STAFF.wind;
}
export function staffReach(from,to,face,solid,scale=1){
 const [dx,dy]=DIRECTIONS[face],x=to.x-from.x,y=to.y-from.y;
 const forward=x*dx+y*dy,side=x*dy-y*dx;
 const distance=Math.hypot(x,y);
 return (forward>=.08||distance<.48)&&forward<=1.36*scale&&Math.abs(side)<=1.02&&distance<=STAFF.reach*scale&&!firstCover(from,to,solid);
}

// A cosmetic tap uses the first real obstruction on the held facing. Unknown
// bodies still occlude: callers may leave people, grass and gaps silent, but
// must never look through them for a farther prop to strike.
export function staffObstacle(origin,face,solid){
 const [dx,dy]=DIRECTIONS[face],end={x:origin.x+dx*1.36,y:origin.y+dy*1.36},edge=firstCover(origin,end,solid);
 if(!edge)return null;
 const cell={x:Math.round(edge.x+dx*.025),y:Math.round(edge.y+dy*.025)};
 // Put the response near the swung head, within the existing reach, rather
 // than under Butter's soles at the floor-level near face.
 const forward=Math.min(1.36,Math.max(.95,(edge.x-origin.x)*dx+(edge.y-origin.y)*dy));
 return {cell,at:{x:origin.x+dx*forward,y:origin.y+dy*forward}};
}
