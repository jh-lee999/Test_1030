import {DIRECTIONS} from './worldtree-world.js?v=relic23';
import {firstCover} from './worldtree-patrol.js?v=foundry68';

export const STAFF={wind:.12,duration:.38,recovery:.52,reach:1.42};
export const SLING_RECOVERY=.85;
export function staffReach(from,to,face,solid){
 const [dx,dy]=DIRECTIONS[face],x=to.x-from.x,y=to.y-from.y;
 const forward=x*dx+y*dy,side=x*dy-y*dx;
 const distance=Math.hypot(x,y);
 return (forward>=.08||distance<.48)&&forward<=1.36&&Math.abs(side)<=1.02&&distance<=STAFF.reach&&!firstCover(from,to,solid);
}
