import {DIRECTIONS} from './worldtree-world.js?v=relic23';
import {firstCover,shieldFaces} from './worldtree-patrol.js?v=foundry68';
import {foeInvulnerable} from './worldtree-foe-hurt.js?v=quickstaff101';

export const FINISHER={impact:.12,duration:.36,radius:.68};
const cap=u=>Math.max(0,Math.min(1,u));
export function canFinish(s,e,face=s.face){
 return s.owned.includes('staff')&&s.owned.includes('bow')&&e.hp===1&&!e.sentry&&!e.guardian&&!e.warden&&
  !e.shove&&!e.finishAt&&!e.finishReturn&&!foeInvulnerable(e,s.clock)&&!shieldFaces(e,face);
}
export function finishDashContact(s,from,to,loc,solid){
 const m=s.motion;if(!m?.dash||m.impact||m.exit||s.leap||s.finisher)return false;
 const [dx,dy]=DIRECTIONS[m.face],vx=to.x-from.x,vy=to.y-from.y,length=vx*vx+vy*vy;
 let target,at,best=Infinity;
 for(const e of s.foes){
  if(!canFinish(s,e,m.face))continue;
  const p=loc(e,s.clock),forward=(p.x-from.x)*dx+(p.y-from.y)*dy;
  if(forward<.05||firstCover(from,p,solid))continue;
  const ax=from.x-p.x,ay=from.y-p.y,b=ax*vx+ay*vy,c=ax*ax+ay*ay-FINISHER.radius**2;
  const discriminant=b*b-length*c;
  if(c>0&&(!length||discriminant<0))continue;
  const entry=c<=0?0:(-b-Math.sqrt(discriminant))/length;
  if(entry<0||entry>1||entry>=best)continue;
  target=e;at=p;best=entry;
 }
 if(!target)return false;
 s.finisher={id:target.id,face:m.face,start:s.clock,from:{...to},home:{...s.p},at:{...at},struck:false};
 const rounded={x:Math.round(at.x),y:Math.round(at.y)};
 target.finishHome=solid(rounded)?{...target.p}:rounded;
 target.finishAt={...at};target.phase='finishing';target.tip=null;target.targets=[];target.connected=true;
 s.motion=null;s.dashLeft=0;s.turn=null;s.buffer=null;s.melee=null;
 s.attackReady=Math.max(s.attackReady,s.clock+FINISHER.duration);
 s.events.push({type:'finishWind',id:target.id,at:{...at},face:m.face,t:s.clock,life:FINISHER.duration});
 return true;
}
function releaseTarget(s,f){
 const e=s.foes.find(e=>e.id===f.id);if(!e?.finishAt)return;
 if(e.hp>0){
  e.finishReturn={from:{...e.finishAt},to:{...(e.finishHome??e.p)}};e.p={...e.finishReturn.to};
  e.phase='finishRecover';e.since=s.clock;e.until=s.clock+.12;
 }
 delete e.finishAt;delete e.finishHome;
}
export function interruptFinisher(s){
 const f=s.finisher;if(!f)return;
 releaseTarget(s,f);s.finisher=null;
}
export function advanceFinisher(s,hurt){
 const f=s.finisher;if(!f)return;
 if(s.p.x!==f.home.x||s.p.y!==f.home.y){interruptFinisher(s);return;}
 const age=s.clock-f.start;
 if(!f.struck&&age+1e-8>=FINISHER.impact){
  f.struck=true;const e=s.foes.find(e=>e.id===f.id),before=e?.hp??0;
  if(before>0)hurt(s,e,1,f.face,'finisher',f.from);
  const hit=!!e&&e.hp<before;
  if(hit)s.events.push({type:'finishImpact',id:f.id,at:{...f.at},face:f.face,t:s.clock,down:e.hp===0,life:.42});
  releaseTarget(s,f);
 }
 if(age+1e-8>=FINISHER.duration){releaseTarget(s,f);s.finisher=null;}
}
export function finisherPosition(s){
 const f=s.finisher;if(!f)return null;
 const u=cap((s.clock-f.start-FINISHER.impact)/(FINISHER.duration-FINISHER.impact)),ease=u*u*(3-2*u);
 return {x:f.from.x+(f.home.x-f.from.x)*ease,y:f.from.y+(f.home.y-f.from.y)*ease};
}
export function finisherBeat(s){
 const f=s.finisher;return f?f.start+(f.struck?FINISHER.duration:FINISHER.impact)-s.clock:Infinity;
}

// Hit pause is wall time withheld by the UI. It does not rewrite game time,
// immunity, damage or saves, and cannot stack from the same contact each frame.
export function contactPause(events,seen){
 let pause=0;
 for(const e of events){
  if(seen.has(e))continue;seen.add(e);
  if(e.type==='finishImpact')pause=Math.max(pause,.065);
  else if((e.type==='foeHit'||e.type==='foeDown')&&e.cause!=='sling')pause=Math.max(pause,e.type==='foeDown'?.045:.032);
 }
 return pause;
}
