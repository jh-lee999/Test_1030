export const STONE_SECONDS=.18,LIFT_SECONDS=.16;
const cell=(x,y)=>({x,y});
export const WEIGHT_RAILS={
 hearth:{groove:[[17,10],[18,10]].map(([x,y])=>cell(x,y)),gate:cell(17,11)},
 lake:{groove:[[11,11],[10,11],[9,11],[9,10]].map(([x,y])=>cell(x,y)),gate:cell(5,11)}
};
const unit=n=>Math.max(0,Math.min(1,n));
export function weightAt(push,t){
 const u=unit((t-push.t)/STONE_SECONDS),ease=u*u*(3-2*u);
 return {x:push.from.x+(push.at.x-push.from.x)*ease,y:push.from.y+(push.at.y-push.from.y)*ease};
}
export function advanceWeights(s,before,loc,launch,solid){
 if(s.scene!=='lake'&&s.scene!=='hearth')return;
 const push=s.events.findLast(e=>e.type==='push');if(!push||s.clock<=push.t||before>=push.t+STONE_SECONDS)return;
 const at=t=>weightAt(push,t);
 const start=Math.max(before,push.t),end=Math.min(s.clock,push.t+STONE_SECONDS),a=at(start),b=at(end);
 const face=push.at.x!==push.from.x?push.at.x>push.from.x?'right':'left':push.at.y>push.from.y?'down':'up';
 const touched=push.touched??=[];
 for(const foe of s.foes){
  if(foe.hp<=0||foe.shove||touched.includes(foe.id))continue;
  const p=loc(foe,start),q=loc(foe,end),x=a.x-p.x,y=a.y-p.y,dx=b.x-a.x-q.x+p.x,dy=b.y-a.y-q.y+p.y;
  const speed=dx*dx+dy*dy,u=speed?unit(-(x*dx+y*dy)/speed):0;
  if(Math.hypot(x+dx*u,y+dy*u)>=.77)continue;
  touched.push(foe.id);launch(s,foe,face,q,solid,'weight');s.events.push({type:'weightHit',at:q,face,t:s.clock,life:.4});
 }
}
