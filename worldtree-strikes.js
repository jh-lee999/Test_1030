import {DIRECTIONS} from './worldtree-world.js?v=relic23';
import {firstCover} from './worldtree-patrol.js?v=foundry68';
import {catchesRush,facesRush} from './worldtree-rebound.js?v=grounded104';

export const STAFF={wind:.06,active:.14,duration:.24,recovery:.28,reach:1.42};
export const SLING_RECOVERY=.85;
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
export function staffReach(from,to,face,solid){
 const [dx,dy]=DIRECTIONS[face],x=to.x-from.x,y=to.y-from.y;
 const forward=x*dx+y*dy,side=x*dy-y*dx;
 const distance=Math.hypot(x,y);
 return (forward>=.08||distance<.48)&&forward<=1.36&&Math.abs(side)<=1.02&&distance<=STAFF.reach&&!firstCover(from,to,solid);
}
