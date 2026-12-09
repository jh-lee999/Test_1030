import {DIRECTIONS,same,shift} from './worldtree-world.js?v=relic23';
import {firstCover,clearAim} from './worldtree-patrol.js?v=utility204';
import {towards} from './worldtree-facing.js?v=turn11';
import {maxHealth} from './worldtree-health.js?v=foundry68';
import {CRAG_ROLLER} from './worldtree-crag.js?v=crag76';
import {discEntry} from './worldtree-contact-motion.js?v=contact208';

export const SCREE={x:15,y:8};
const clamp=n=>Math.max(0,Math.min(1,n));
const mix=(a,b,u)=>({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u});
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const event=(s,type,fields)=>s.events.push({type,t:s.clock,...fields});
const changing=(e,name,now,duration)=>{e.phase=name;e.since=now;e.until=now+duration;};
export function passField(scene,exit,prop){
 return scene('highpass','정령산 기슭 · 무너진 돌길','foot',
  [[4,3,6,7],[3,6,9,11],[6,10,11,12],[7,6,14,10],[11,8,14,11],[15,8,15,8],[16,6,20,10],[19,4,22,8]],
  [exit(5,3,'foot',[18,11],'up','버드나무 고개'),exit(22,5,'basaltRun',[21,8],'right','가비아의 뜨거운 돌밭',{needs:'sword',trail:'breach'})],
  [prop('passStone',15,8,'금이 간 고갯돌 밀기'),prop('passRoller',CRAG_ROLLER.x,CRAG_ROLLER.y,'비탈 돌판 살펴보기'),prop('passPine',7,6),prop('passVein',17,6),prop('passCrag',9,7),prop('passCrag',12,10),prop('passSpur',13,6)],
  {spawn:{x:5,y:4}});
}
export function openScree(s,cause){
 if(s.scene!=='highpass'||s.trails.breach)return false;
 s.trails.breach=true;s.revision++;event(s,'splitScree',{at:{...SCREE},cause,life:1.2});return true;
}
export function passLead(s){
 if(s.scene!=='highpass')return null;
 if(!s.trails.breach)return ['갈라진 고갯돌 너머 살펴보기','돌 아래에 모래가 흘러내려. 하얀 금을 따라 두 쪽으로 기울었어.','흰 금을 지팡이로 치거나 어깨로 밀어 봐. 활로 들이받거나 이프리트의 검으로도 틈을 낼 수 있어.',15,8];
 if(!s.owned.includes('sword'))return ['버드나무 고개로 돌아가기','돌길이 열렸어. 동굴 턱에는 이프리트의 불씨가 새겨져 있네.','지금은 북서쪽 고갯길로 돌아갈 수 있어. 검을 받은 뒤 이 틈으로 가비아의 돌밭에 드나들어.',5,3];
 return ['동쪽 바위 틈을 지나 가비아의 돌밭으로','저 틈 안쪽이 낯익어. 전에 지나간 뜨거운 돌밭으로 이어져.','동쪽으로 가면 돌밭, 북서쪽으로 가면 버드나무 고개야.',22,5];
}
export function rushPlan(e,hero,solid){
 const dx=hero.x-e.p.x,dy=hero.y-e.p.y,range=Math.abs(dx)+Math.abs(dy);
 if(dx&&dy||range<1||range>4)return null;
 const face=towards(dx,dy,e.face),[mx,my]=DIRECTIONS[face],tiles=[];
 let rock=null;
 for(let n=1;n<=5;n++){
  const next=shift(e.p,mx,my,n);
  if(solid(next)){rock=next;break;}
  tiles.push(next);
 }
 if(!tiles.some(q=>same(q,hero)))return null;
 return {face,tiles,rock};
}
const rushLead=.09,rushTravel=.77;
export function rushBreaks(e){
 return e.kind==='raider'?[e.since+(e.until-e.since)*rushLead,e.since+(e.until-e.since)*(rushLead+rushTravel)]:[];
}
export function rushPosition(e,time){
 if(e.kind!=='raider'||!e.tip)return null;
 if(e.phase==='strike'){
  const u=clamp((time-e.since)/(e.until-e.since));
  return mix(e.p,e.tip,clamp((u-rushLead)/rushTravel));
 }
 return null;
}
export function charmAnchor(e){
 return {x:e.p.x+(['up','right'].includes(e.face)?.26:-.26),y:e.p.y};
}
// A completed bead spends the current visit's charge. In-flight effects keep
// the existing reload-to-before-cast checkpoint instead of being lost in air.
export function packSupport(s){
 const flying=new Set((s.beads??[]).map(b=>b.owner));
 const supportSpent=(s.foes??[]).filter(e=>e.hp>0&&e.kind==='wizard'&&e.spent&&!flying.has(e.id)).map(e=>e.id);
 return supportSpent.length?{supportSpent}:{};
}
export function restoreSupport(s,ids){
 if(!Array.isArray(ids))return;
 const spent=new Set(ids.filter(id=>typeof id==='string'));
 for(const e of s.foes)if(e.hp>0&&e.kind==='wizard'&&spent.has(e.id))e.spent=true;
}
// The wizard carries one coloured bead. Its partner's wound decides when the staff comes up.
export function helpAlly(s,e,hero,solid,loc){
 if(e.kind!=='wizard'||e.hp<=0)return false;
 const t=s.clock;
 if(e.phase==='weave'){
  const ally=s.foes.find(a=>a.id===e.healing&&a.hp>0);
  if(!ally||!clearAim(e.p,loc(ally,t),solid)){
   e.healing=null;e.retry=t+1.8;changing(e,'rest',t,.4);return true;
  }
  const dest=loc(ally,t);e.face=towards(dest.x-e.p.x,dest.y-e.p.y,e.face);
  if(t<e.until)return true;
  e.spent=true;e.healing=null;
  const hand=charmAnchor(e);s.beads.push({owner:e.id,ally:ally.id,p:hand,from:hand,start:t});
  event(s,'looseBead',{at:{...e.p}});changing(e,'resting',t,.78);return true;
 }
 if(e.phase!=='rest'||t<e.until||e.spent||t<(e.retry??0)||distance(e.p,hero)>7.5)return false;
 const allies=s.foes.filter(a=>a!==e&&a.hp>0&&a.hp<a.spec.hp&&clearAim(e.p,loc(a,t),solid));
 allies.sort((a,b)=>a.hp/a.spec.hp-b.hp/b.spec.hp||distance(e.p,loc(a,t))-distance(e.p,loc(b,t)));
 const target=allies[0];if(!target)return false;
 e.healing=target.id;const dest=loc(target,t);e.face=towards(dest.x-e.p.x,dest.y-e.p.y,e.face);
 changing(e,'weave',t,1.22);event(s,'raiseBead',{at:{...e.p},id:e.id,ally:target.id});return true;
}
export function breakWeave(s,e){
 if(e.phase!=='weave')return false;
 e.healing=null;e.retry=s.clock+2.65;changing(e,'stun',s.clock,.72);event(s,'cutBead',{at:{...e.p}});return true;
}
export function flyBeads(s,before,previous,hero,solid,loc){
 if(!s.beads.length)return;
 const live=[];
 for(const bead of s.beads){
  const start=Math.max(bead.start,before),dt=s.clock-start;
  if(dt<=0){live.push(bead);continue;}
  const ally=s.foes.find(a=>a.id===bead.ally&&a.hp>0),from=bead.p;
  if(!ally||s.clock-bead.start>3.4){event(s,'cutBead',{at:{...from}});continue;}
  const target=loc(ally,s.clock),d=distance(from,target),to=d?mix(from,target,Math.min(1,dt*2.9/d)):{...target};
  const a=loc(ally,start),hp0=mix(previous,hero,(start-before)/(s.clock-before));
  const contact=(left,right,r)=>discEntry({x:from.x-left.x,y:from.y-left.y},{x:to.x-right.x,y:to.y-right.y},r);
  const butter=contact(hp0,hero,.39),partner=contact(a,target,.36),wall=firstCover(from,to,solid);
  const cover=wall?distance(from,wall)/Math.max(1e-9,distance(from,to)):Infinity;
  if(cover<Math.min(butter,partner)){event(s,'cutBead',{at:wall});continue;}
  if(butter<=partner&&Number.isFinite(butter)){
   const healed=s.hp<maxHealth(s);if(healed){s.hp++;s.revision++;}
   event(s,'stealBead',{at:mix(from,to,butter),healed});continue;
  }
  if(Number.isFinite(partner)){
   ally.hp=Math.min(ally.spec.hp,ally.hp+1);if(ally.guardian)s.revision++;event(s,'bindBead',{at:mix(from,to,partner),ally:ally.id});continue;
  }
  bead.from=from;bead.p=to;live.push(bead);
 }
 if(live.length!==s.beads.length)s.revision=(s.revision??0)+1;
 s.beads=live;
}
export function rushWall(s,e){
 if(e.kind!=='raider'||!e.rock)return;
 if(e.rock.x===SCREE.x&&e.rock.y===SCREE.y&&openScree(s,'axe'))return;
 event(s,'axeWall',{at:{...e.tip},face:e.face});
}
