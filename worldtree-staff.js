import {DIRECTIONS,dist,same,shift} from './worldtree-world.js?v=relic23';
import {firstCover} from './worldtree-patrol.js?v=surefoot50';

export const GAZE_REACH=3, GAZE_LIFE=2.8;
export function castGaze(s,origin,face,obstacle,loc,receiver){
 if(!s.foes.some(e=>e.hp))return null;
 const from={x:Math.round(origin.x),y:Math.round(origin.y)},[dx,dy]=DIRECTIONS[face];
 let at=from;
 for(let i=1;i<=GAZE_REACH;i++){
  const next=shift(from,dx,dy,i);if(obstacle(next))break;at=next;if(receiver(s,next))break;
 }
 const listeners=new Set();
 for(const e of s.foes){
  if(!e.hp)continue;
  const p=loc(e,s.clock);
  if(Math.hypot(at.x-p.x,at.y-p.y)<=5&&!firstCover(p,at,obstacle))listeners.add(e.id);
 }
 s.gaze={from:{...origin},at,listeners,since:s.clock,until:s.clock+GAZE_LIFE};
 return s.gaze;
}
export const noticedGaze=(s,e)=>s.gaze?.until>s.clock&&s.gaze.listeners.has(e.id)?s.gaze.at:null;

// Seek a square from which this particular attack can reach the light. The
// fork needs a two-cell runway, while a raccoon needs a straight line.
export function seekSquare(start,target,good,obstacle,budget){
 const queue=[{p:start,first:null,steps:0}],seen=new Set([start.x+','+start.y]);
 for(let i=0;i<queue.length;i++){
  const {p,first,steps}=queue[i];if(steps>=budget)continue;
  const next=Object.values(DIRECTIONS).map(d=>shift(p,...d)).sort((a,b)=>dist(a,target)-dist(b,target));
  for(const q of next){
   const key=q.x+','+q.y;if(seen.has(key))continue;seen.add(key);if(obstacle(q))continue;
   const step=first??q;if(good(q))return step;
   queue.push({p:q,first:step,steps:steps+1});
  }
 }
 return null;
}
export function gazeFootstep(e,mark,plan,obstacle){
 if(mark){
  const next=seekSquare(e.p,mark,q=>plan({...e,p:q},mark,obstacle),obstacle,5);
  if(next&&!e.beat)e.beat={...e.p};return next;
 }
 if(!e.beat)return null;
 if(same(e.p,e.beat)){e.beat=null;return null;}
 return seekSquare(e.p,e.beat,q=>same(q,e.beat),obstacle,25);
}
