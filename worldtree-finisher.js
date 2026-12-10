import {DIRECTIONS} from './worldtree-world.js?v=relic23';
import {firstCover,shieldFaces} from './worldtree-patrol.js?v=volley252';
import {foeInvulnerable,FOE_HURT_SECONDS} from './worldtree-foe-hurt.js?v=combat201';
import {impactGroup} from './worldtree-contact-group.js?v=volley252';
import {movingContact} from './worldtree-contact-motion.js?v=contact208';
import {occupiedTouchdown,returnLanding,finishLanding} from './worldtree-touchdown.js?v=return262';

export const FINISHER={impact:.12,duration:.36,radius:.68};
const cap=u=>Math.max(0,Math.min(1,u));
export const finisherWind=f=>f?.wind??FINISHER.impact;
export const finisherDuration=f=>finisherWind(f)+FINISHER.duration-FINISHER.impact;
function windFor(s,e){
 if(!foeInvulnerable(e,s.clock))return FINISHER.impact;
 // A grounded one-heart target has the same finish regardless of what
 // wounded it. Capture may start now; damage still waits for its hurt beat.
 if(!Number.isFinite(e.hurtAt)||e.hurtAt>s.clock+1e-8||Math.abs(e.hurtUntil-e.hurtAt-FOE_HURT_SECONDS)>1e-6)return null;
 return Math.max(FINISHER.impact,e.hurtUntil-s.clock);
}
const airborne=e=>!!e.shove&&['tumble','righting'].includes(e.phase);
export function canFinish(s,e,face=s.face){
 return s.owned.includes('staff')&&s.owned.includes('bow')&&e.hp===1&&!e.sentry&&!e.guardian&&!e.warden&&
  !airborne(e)&&!e.finishAt&&!e.finishReturn&&windFor(s,e)!==null&&!shieldFaces(e,face);
}
export function firstDashContact(s,from,to,loc,solid,before=s.clock){
 const m=s.motion;if(!m?.dash||m.impact||m.exit||s.leap||s.finisher)return false;
 const [dx,dy]=DIRECTIONS[m.face],hx=to.x-from.x,hy=to.y-from.y;
 let target,at,best=Infinity;
 for(const e of s.foes){
  if(e.hp<=0||airborne(e)||e.finishAt)continue;
  const a=loc(e,before),p=loc(e,s.clock);
  if(Math.max((a.x-from.x)*dx+(a.y-from.y)*dy,(p.x-from.x)*dx+(p.y-from.y)*dy)<.05)continue;
  // Sweep both bodies over this actual part of the dash. A moving foe may
  // cross the route between frames even when its final point is off the line.
  const overlap=movingContact(from,to,a,p,FINISHER.radius);
  if(!overlap||overlap.u>=best)continue;
  const {u:entry,foe:contact,hero}=overlap;
  if(solid({x:Math.round(hero.x),y:Math.round(hero.y)})||solid({x:Math.round(contact.x),y:Math.round(contact.y)})||firstCover(hero,contact,solid))continue;
  target=e;at=contact;best=entry;
 }
 return target?{target,at,u:best,hero:{x:from.x+hx*best,y:from.y+hy*best}}:null;
}
export function finishDashContact(s,from,to,loc,solid,before=s.clock,contact=firstDashContact(s,from,to,loc,solid,before)){
 const m=s.motion;
 if(!contact||!canFinish(s,contact.target,m.face))return false;
 const {target,at,hero}=contact;
 s.finisher={id:target.id,face:m.face,start:s.clock,wind:windFor(s,target),from:{...hero},home:{...s.p},at:{...at},struck:false};
 const rounded={x:Math.round(at.x),y:Math.round(at.y)};
 target.finishHome=solid(rounded)?{...target.p}:rounded;
 target.finishAt={...at};target.shove=null;target.phase='finishing';target.tip=null;target.targets=[];target.connected=true;
 s.motion=null;s.dashLeft=0;s.turn=null;s.buffer=null;s.melee=null;
 const duration=finisherDuration(s.finisher);
 s.attackReady=Math.max(s.attackReady,s.clock+duration);
 s.events.push({type:'finishWind',id:target.id,at:{...at},face:m.face,t:s.clock,life:duration});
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
export function interruptFinisher(s,reason=null){
 const f=s.finisher;if(!f)return;
 const foot=finisherPosition(s);
 if(reason==='hurt'&&!f.struck&&!f.landing)
  s.events.push({type:'finishInterrupted',id:f.id,at:{...foot},face:f.face,reason,t:s.clock,life:.24});
 releaseTarget(s,f);s.finisher=null;
 if(f.landing&&!f.landing.landed)returnLanding(s,foot,f.landing.home,f.face,'interrupted');
}
export function advanceFinisher(s,hurt,loc=e=>e.finishAt??e.p,solid=()=>false){
 const f=s.finisher;if(!f)return;
 if(s.p.x!==f.home.x||s.p.y!==f.home.y){interruptFinisher(s);return;}
 const age=s.clock-f.start;
 if(!f.struck&&age+1e-8>=finisherWind(f)){
  f.struck=true;const e=s.foes.find(e=>e.id===f.id),before=e?.hp??0;
  if(before>0){
   const group=impactGroup(s,e,f.at,loc,s.clock,solid);
   for(const {target} of group)hurt(s,target,1,f.face,'finisher',f.from);
  }
  const hit=!!e&&e.hp<before;
  if(hit)s.events.push({type:'finishImpact',id:f.id,at:{...f.at},face:f.face,t:s.clock,down:e.hp===0,life:.42});
  releaseTarget(s,f);
  if(f.landing){
   if(occupiedTouchdown(s,f.landing.at,loc,solid)){
    s.p={...f.landing.home};f.home={...s.p};s.revision++;
   }else{f.landing.landed=true;finishLanding(s,f.home);}
  }
 }
 if(age+1e-8>=finisherDuration(f)){
  releaseTarget(s,f);s.finisher=null;
  if(f.landing&&!f.landing.landed)finishLanding(s,f.home);
 }
}
export function finisherPosition(s){
 const f=s.finisher;if(!f)return null;
 const u=cap((s.clock-f.start-finisherWind(f))/(FINISHER.duration-FINISHER.impact)),ease=u*u*(3-2*u);
 return {x:f.from.x+(f.home.x-f.from.x)*ease,y:f.from.y+(f.home.y-f.from.y)*ease};
}
export function finisherBeat(s){
 const f=s.finisher;return f?f.start+(f.struck?finisherDuration(f):finisherWind(f))-s.clock:Infinity;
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
