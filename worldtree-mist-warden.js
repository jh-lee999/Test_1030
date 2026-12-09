import {DIRECTIONS,shift,same,dist} from './worldtree-world.js?v=relic23';
import {towards} from './worldtree-facing.js?v=turn11';

// A regional use of the approved Pumpkin cast, on the bank outside the eyes.
export const MIST_WARDEN='mist-warden',WARDEN_HP=8;
export const wardenPending=s=>s.owned.includes('shroud')&&!s.owned.includes('crown')&&!s.veil.reached&&!s.veil.latch&&!s.veil.guardianPassed&&!s.cleared.has(MIST_WARDEN);
export const wardenOf=s=>s.scene==='watchmere'?s.foes?.find(e=>e.warden&&e.hp>0)??null:null;
export const wardenOpen=e=>e.warden&&e.hp>0&&e.phase==='resting'&&e.openBudget>0;
export const wardenArmoured=e=>e.warden&&e.hp>0&&!wardenOpen(e);
export const wardClothClosed=s=>s.scene==='watchmere'&&(wardenPending(s)||(s.events??[]).some(e=>e.type==='wardenFall'&&s.clock-e.t<.55));
// The bound cloth occupies the same four gate rows that stop walking.
// Return the first physical crossing along a light ray, in tile distances.
export function wardClothDistance(a,b){
 const dx=b.x-a.x,dy=b.y-a.y;if(!dx)return Infinity;
 const u=(10-a.x)/dx,y=a.y+dy*u;
 return u>=0&&u<=1&&y>=6.5&&y<=10.5?u*Math.hypot(dx,dy):Infinity;
}
export function wardenPosture(e){
 if(wardenOpen(e))return e.fooled?'버터를 놓침 · 긴 빈틈':'착지 뒤 빈틈';
 return {wind:e.fooled?'버터를 놓침':e.locked?'도약할 곳 고정':'발소리를 쫓는 중',strike:'두 번 도약',resting:'매듭을 여미는 중'}[e.phase]??'매듭 닫힘';
}
export function retainOldPassage(data,owned,veil,validPoint=()=>false){
 if(!owned.includes('shroud'))return;
 if(data.veil?.guardianPassed===true){veil.guardianPassed=true;return;}
 if(veil.reached||veil.latch||Array.isArray(data.cleared)&&data.cleared.includes(MIST_WARDEN))return;
 const east=p=>Number.isInteger(p?.x)&&Number.isInteger(p?.y)&&p.x>=10&&p.x<=22&&p.y>=3&&p.y<=12;
 if(data.scene==='watchmere'&&east(data.p)&&validPoint(data.p))veil.guardianPassed=true;
}
const phase=(e,name,t,duration)=>{e.phase=name;e.since=t;e.until=t+duration;};
const directions=Object.values(DIRECTIONS),key=p=>p.x+','+p.y;
const bank=p=>p.x>=2&&p.x<=9&&p.y>=4&&p.y<=13;
function occupied(s,e,p){
 return s.foes.some(other=>other!==e&&other.hp>0&&Math.hypot(other.p.x-p.x,other.p.y-p.y)<.8);
}
function paths(s,e,obstacle){
 const free=p=>bank(p)&&!obstacle(p)&&!occupied(s,e,p),out=[];
 for(const [dx,dy] of directions){
  const one=shift(e.p,dx,dy);if(!free(one))continue;
  out.push([one,one]);
  for(const [vx,vy] of directions){
   const two=shift(one,vx,vy);if(same(two,e.p)||!free(two))continue;
   out.push([one,two]);
  }
 }
 return out;
}
function aim(s,e,hero,obstacle,lost){
 const choices=paths(s,e,obstacle);
 const candidates=lost?choices.filter(path=>path.every(p=>Math.hypot(p.x-hero.x,p.y-hero.y)>=1.4)):choices;
 // Both hops are real cardinal floor segments. Nothing jumps through the
 // ward, water, a door, scenery or another creature to reach a target.
 candidates.sort((a,b)=>dist(a[1],hero)-dist(b[1],hero)||dist(a[0],hero)-dist(b[0],hero));
 return candidates[0]??null;
}
function pursue(s,e,hero,obstacle){
 const queue=[{p:e.p,first:null}],seen=new Set([key(e.p)]),choices=[];
 const player=[s.p,s.motion?.from,s.motion?.to].filter(Boolean);
 for(const node of queue){
  if(node.first)choices.push(node);
  for(const [dx,dy] of directions){
   const p=shift(node.p,dx,dy),id=key(p);
   if(seen.has(id)||!bank(p)||obstacle(p)||occupied(s,e,p)||player.some(q=>same(p,q)))continue;
   seen.add(id);queue.push({p,first:node.first??p});
  }
 }
 choices.sort((a,b)=>dist(a.p,hero)-dist(b.p,hero));
 const next=choices[0];return next&&dist(next.p,hero)<dist(e.p,hero)?next.first:null;
}
function commit(s,e,hero,obstacle){
 const hidden=s.worn&&!s.motion&&Math.hypot(hero.x-e.p.x,hero.y-e.p.y)>=1.6;
 const chosen=aim(s,e,hero,obstacle,hidden);
 e.fooled=hidden&&!!chosen;e.locked=true;
 if(chosen){e.targets=chosen;e.tip=chosen[1];e.face=towards(chosen[0].x-e.p.x,chosen[0].y-e.p.y,e.face);}
 s.events.push({type:e.fooled?'wardenLost':'wardenLock',at:{...e.tip},t:s.clock,life:.7});
}
export function advanceWarden(s,e,hero,obstacle){
 const t=s.clock;
 if(e.phase==='rest'){
  if(t<e.until)return;
  // A connected landing can share Butter's feet. Step clear before aiming
  // again, so standing on the landing never leaves an inert armoured body.
  if(Math.hypot(hero.x-e.p.x,hero.y-e.p.y)<.8){
   const next=directions.map(([dx,dy])=>shift(e.p,dx,dy)).filter(p=>bank(p)&&!obstacle(p)&&!occupied(s,e,p)&&Math.hypot(p.x-hero.x,p.y-hero.y)>=.9).sort((a,b)=>dist(b,hero)-dist(a,hero))[0];
   if(next){e.to=next;e.face=towards(next.x-e.p.x,next.y-e.p.y,e.face);phase(e,'step',t,.4);return;}
  }
  if(Math.hypot(hero.x-e.p.x,hero.y-e.p.y)>5.5){phase(e,'rest',t,.25);return;}
  const path=aim(s,e,hero,obstacle,false);
  if(path&&Math.hypot(path[1].x-hero.x,path[1].y-hero.y)<.8){
   e.targets=path;e.tip=path[1];e.face=towards(path[0].x-e.p.x,path[0].y-e.p.y,e.face);
   e.connected=false;e.locked=false;e.fooled=false;e.openBudget=0;
   phase(e,'wind',t,e.spec.wind);s.events.push({type:'warn',at:{...e.p},t,kind:e.kind});return;
  }
  const next=pursue(s,e,hero,obstacle);
  if(next){e.to=next;e.face=towards(next.x-e.p.x,next.y-e.p.y,e.face);phase(e,'step',t,.4);}
  else phase(e,'rest',t,.22);
  return;
 }
 if(e.phase==='step'){
  if(t>=e.until){e.p=e.to;phase(e,'rest',t,.18);}return;
 }
 if(e.phase==='wind'){
  if(!e.locked){
   if(t>=e.since+.5)commit(s,e,hero,obstacle);
   else{
    const tracking=aim(s,e,hero,obstacle,false);
    if(tracking){e.targets=tracking;e.tip=tracking[1];}
   }
  }
  if(t>=e.until){e.strikeAt=t;phase(e,'strike',t,e.spec.attack);s.events.push({type:'foeStrike',at:{...e.tip},t,kind:e.kind});}
  return;
 }
 if(e.phase==='strike'&&e.targets.length===2){
  // Follow the same half-flight boundary as the two committed floor hops.
  // Keep the final heading after landing, including a frame that skips ahead.
  const second=t-e.since>=(e.until-e.since)/2,from=second?e.targets[0]:e.p,to=e.targets[second?1:0];
  e.face=towards(to.x-from.x,to.y-from.y,e.face);
 }
 if(t<e.until)return;
 if(e.phase==='strike'){
  e.p={...e.tip};e.openBudget=e.fooled?4:2;
  phase(e,'resting',t,e.fooled?2.25:1.55);
  s.events.push({type:'wardenLand',at:{...e.p},t,life:.6});
 }else{
  e.tip=null;e.targets=[];e.openBudget=0;e.fooled=false;
  phase(e,'rest',t,.38);
 }
}
