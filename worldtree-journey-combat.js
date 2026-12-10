import {dashOpening,launchFoe,rushBarrier,advanceShove,flyingPosition,rushes} from './worldtree-rebound.js?v=combat201';
import {allowsMeleeFollow,recordMeleeContact} from './worldtree-melee-links.js?v=release291';
import {impactGroup} from './worldtree-contact-group.js?v=volley252';
import {rushPlan,rushPosition,rushBreaks,rushWall,helpAlly,breakWeave,flyBeads,openScree} from './worldtree-highpass.js?v=volley252';
import {movingContact} from './worldtree-contact-motion.js?v=contact208';
import {LOCK_TIME,clearAim,firstCover,aimAt,releasePair,advancePulses,shieldFaces} from './worldtree-patrol.js?v=volley252';
import {screenAlong,CLOTH_LINE} from './worldtree-drying.js?v=amberglass44';
import {WIDTH,HEIGHT,DIRECTIONS,dist,same,shift} from './worldtree-world.js?v=relic23';
import {towards} from './worldtree-facing.js?v=turn11';
import {SENTRY,SENTRY_HP,sentryArmoured} from './worldtree-sentry.js?v=foundry68';
import {BASE_HP,maxHealth} from './worldtree-health.js?v=foundry68';
import {staffReach,staffCounterContact,staffCounterCue} from './worldtree-strikes.js?v=release291';
import {staffScale,SHROUD_AMBUSH} from './worldtree-treasure-growth.js?v=volley252';
import {reflectFieldPulse,guardFieldPulse} from './worldtree-crown-return.js?v=crown256';
import {finishReflection} from './worldtree-glass.js?v=reflect247';
import {mobileFoe,noticeFoe,observeFoe,pursuitStep,separateFoeStep} from './worldtree-foe-awareness.js?v=volley252';
import {advanceCrag} from './worldtree-crag.js?v=crag76';
import {advanceWeights,WEIGHT_RAILS} from './worldtree-weight-motion.js?v=sluice82';
import {SLUICE_STONE,SLUICE_HP,sluicePack,outsideSluice,stoneArmoured} from './worldtree-sluice.js?v=sluice82';
import {foeInvulnerable,markFoeHurt} from './worldtree-foe-hurt.js?v=combat201';
import {recoveringContact} from './worldtree-contact-feedback.js?v=combat201';
import {MIST_WARDEN,WARDEN_HP,wardenPending,wardenOpen,wardenArmoured,advanceWarden} from './worldtree-mist-warden.js?v=hop244';
import {firstDashContact,finishDashContact,advanceFinisher,interruptFinisher} from './worldtree-finisher.js?v=contact264';
import {touchdownContact,occupiedTouchdown,returnLanding} from './worldtree-touchdown.js?v=return262';
import {INSPECTOR} from './worldtree-yard.js?v=circuit142';

export const MAX_HP=BASE_HP;
// Numbers index the approved Trickcal field cast. Patrols leave a way around each encounter.
const species={
 raider:{name:'수인 광전사',sheet:'companions',row:1,hp:4,reach:4,wind:1.02,attack:.62},
 wizard:{name:'지원할레용',sheet:'companions',row:0,hp:2,reach:1,wind:.83,attack:.27},
 fork:{name:'불효자손',row:0,hp:2,reach:2,wind:.74,attack:.46},
 raccoon:{name:'라쿤아치',row:1,hp:2,reach:3,wind:.76,attack:.32},
 stone:{name:'동석',row:2,hp:3,reach:1,wind:1.02,attack:.24},
 bear:{name:'머곰',row:4,hp:3,reach:2,wind:1.04,attack:.63},
 drop:{name:'루파루',row:5,hp:2,reach:3,wind:.9,attack:.22},
 drone:{name:'드론 S형',sheet:'patrols',row:0,hp:3,reach:4.65,wind:1.06,attack:.98},
 guard:{name:'막을레용',sheet:'patrols',row:1,hp:3,reach:1,wind:.85,attack:.34},
 pumpkin:{name:'호바깅',row:3,hp:2,reach:2,wind:.89,attack:.66}
};
const patrols={
 serviceHall:[[SENTRY,'drone',[[12,7],[12,7]]]],
 highpass:[['crag-axe','raider',[[10,8],[10,9]]],['crag-bead','wizard',[[9,10],[8,10]]]],
 basaltRun:[['cave-pebble','stone',[[7,3],[9,3]]],['cave-skewer','bear',[[20,8],[21,8]]],['cave-bead','wizard',[[20,7],[22,7]]]],
 southwall:[['fruit-fork','fork',[[7,7],[7,9]]],['wall-track','raccoon',[[15,9],[17,9]]],['orchard-run','raccoon',[[7,10],[7,11]]],['orchard-lookout','raccoon',[[12,5],[13,5]]],['fruit-pit','stone',[[9,10],[8,10]]],['apple-bear','bear',[[19,8],[19,7]]]],
 gallery:[['ore-runner','raccoon',[[18,8],[18,9]]],['ore-pebble','stone',[[20,8],[19,8]]]],
 freightCut:[['ticket-thief','raccoon',[[6,10],[6,12]]],['pier-stone','stone',[[16,11],[16,13]]],['rail-fork','fork',[[8,5],[10,5]]],['canal-drone','drone',[[14,5],[16,5]]]],
 millRace:[['mill-drop','drop',[[15,8],[17,8]]],['bank-bear','bear',[[9,12],[13,12]]],['white-fork','fork',[[5,6],[7,6]]]],
 fenroad:[['dock-wick','pumpkin',[[6,12],[9,12]]],['lamp-drop','drop',[[13,6],[15,6]]],['reed-bear','bear',[[16,11],[18,11]]]],
 switchyard:[['inspection-drone','drone',[[13,9],[14,9]]]],
 works:[['yard','raccoon',[[10,7],[13,7]]],['yard-drone','drone',[[17,7],[19,7]]],['yard-guard','guard',[[6,10],[6,12]]]],
 falls:[['reeds','drop',[[16,7],[18,7]]],['shelf','stone',[[7,10],[9,10]]]],
 // The existing six-cell pursuit territory covers the approach, then ends
 // before Ifrit's reward corner. Dialogue needs no combat freeze or immunity.
 hearth:[['basalt','stone',[[7,7],[8,7]]]],
 // The weight points at the first resting place: its physical use is visible
 // on arrival, before the guardian starts working around it.
 lake:[[SLUICE_STONE,'stone',[[10,11],[9,12]]],['sluice-bead','wizard',[[8,12],[8,13]]]],
 foot:[['willow','drop',[[15,7],[15,9]]],['pass-guard','guard',[[8,6],[10,6]]],['willow-axe','raider',[[17,11],[19,11]]]],
 ashmarket:[['ash-wick','pumpkin',[[4,11],[6,11]]],['ash-eaves','pumpkin',[[20,12],[21,12]]]],
 stackroom:[['fallen-type','stone',[[15,7],[17,7]]]],
 reedgate:[['alder-drop','drop',[[5,11],[7,11]]],['leaning-wick','pumpkin',[[18,8],[20,8]]],['alder-axe','raider',[[6,12],[8,12]]]],
 dyeYard:[['dye-forager','bear',[[13,11],[15,11]]]],
 watchmere:[['watch-wick','pumpkin',[[14,9],[15,9]]],[MIST_WARDEN,'pumpkin',[[7,8],[7,8]]]],
 // The west cleat stays safe. Crossing opens the scout's firing lane;
 // the runner can flank the landing cover without locking either exit.
 rootLift:[['root-runner','raccoon',[[17,6],[17,7]]],['root-scout','drone',[[18,8],[18,6]]]]
};
const prizes=new Map();
for(const [scene,pack] of Object.entries(patrols))for(const [id,kind,[home]] of pack){
 prizes.set(id,{scene,gold:id===MIST_WARDEN?3:species[kind].hp>=3?2:1,home:{x:home[0],y:home[1]}});
}
export const prizeFor=id=>prizes.get(id);
const fixedEncounters=new Set([SENTRY,SLUICE_STONE,MIST_WARDEN,INSPECTOR]);
export const repeatableFoe=id=>prizes.has(id)&&!fixedEncounters.has(id);
export const patrolDefeats=(raw,cleared)=>new Set((Array.isArray(raw)?raw:[...cleared]).filter(repeatableFoe));
const absent=(s,id)=>repeatableFoe(id)?(s.patrolDown??s.cleared).has(id):s.cleared.has(id);
export const remainingPatrol=(scene,cleared,sheet='small',s=null)=>(patrols[scene]??[]).some(([id,kind])=>!(s?absent(s,id):cleared.has(id))&&(id!==MIST_WARDEN||s&&wardenPending(s))&&(species[kind].sheet??'small')===sheet);
export const clearedFoes=values=>new Set(Array.isArray(values)?values.filter(id=>prizes.has(id)):[]);
export function renewPatrol(s,scene){
 for(const [id] of patrols[scene]??[]){
  if(!repeatableFoe(id))continue;
  s.patrolDown.delete(id);
  // Keep prior earned money in a bounded ledger when this life's pickup
  // flags are reused. Old uncollected drops disappear with the room visit.
  if(s.purse.paid.delete(id))s.purse.huntGold+=prizes.get(id).gold;
  s.purse.drops.delete(id);s.purse.treats.delete(id);
 }
}
function freeArrival(candidates,reserved,solid){
 const key=p=>p.x+','+p.y,inside=p=>p.x>=0&&p.x<WIDTH&&p.y>=0&&p.y<HEIGHT;
 const free=p=>inside(p)&&!reserved.has(key(p))&&!solid(p);
 for(const p of candidates)if(free(p))return p;
 // A stationary patrol can have the same two anchors. Search the connected
 // paving around its anchor rather than putting its body on a resumed player.
 const queue=candidates.map(p=>({...p})),seen=new Set(queue.map(key));
 for(const p of queue)for(const direction of Object.values(DIRECTIONS)){
  const q=shift(p,...direction),id=key(q);
  if(!inside(q)||seen.has(id)||solid(q))continue;
  seen.add(id);if(free(q))return q;queue.push(q);
 }
 // Current rooms all have free paving (covered by the full-room arrival audit).
 // Keep the existing actor if a future fully occupied room has no alternative.
 return candidates[0];
}
export function enterField(s,solid=()=>false){
 s.pellet=null;s.pulses=[];s.beads=[];
 const weight=WEIGHT_RAILS[s.scene]?.groove[s.water[s.scene]],reserved=new Set([s.p,s.motion?.from,s.motion?.to,weight].filter(Boolean).map(p=>p.x+','+p.y));
 s.foes=(s.scene==='gallery'&&!s.latches.has('practice')?[]:patrols[s.scene]||[]).filter(([id])=>!absent(s,id)&&(id!==MIST_WARDEN||wardenPending(s))).map(([id,kind,route])=>{
  const ends=route.map(([x,y])=>({x,y}));
  const sentry=id===SENTRY,guardian=id===SLUICE_STONE,spec=sentry?{...species[kind],name:'폭주한 드론 S형',hp:SENTRY_HP,reach:6.5,wind:1.2,attack:1.15}:guardian?{...species[kind],name:'돌수문 동석',hp:SLUICE_HP,reach:2,wind:1.2,attack:.28}:species[kind];
  const warden=id===MIST_WARDEN;
  const actorSpec=warden?{...spec,name:'방죽의 호바깅',hp:WARDEN_HP,wind:1.15,attack:.92}:spec;
  const hp=warden&&Number.isInteger(s.wardenHp)?s.wardenHp:guardian&&Number.isInteger(s.guardianHp)?s.guardianHp:actorSpec.hp;
  const alternatives=guardian?[...ends,{x:9,y:11},{x:8,y:11}]:ends;
  const spawn=freeArrival(alternatives,reserved,solid);reserved.add(spawn.x+','+spawn.y);
  // The lake pack already used alternate perches; keep its old patrol cadence.
  const end=!sluicePack({id})&&!same(ends[0],ends[1])&&same(spawn,ends[1])?0:1;
  return {id,kind,sentry,guardian,spec:actorSpec,...(warden?{warden:true,openBudget:0}:{}),p:spawn,ends,end,hp,face:'down',phase:'rest',since:s.clock,until:s.clock+.8,targets:[],hitAt:-5};
 });
 s.guardianHp=null;s.wardenHp=null;
}
const mix=(a,b,u)=>({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u});
const unit=n=>Math.min(1,Math.max(0,n));
export function foePosition(e,time){
 if(e.finishAt)return e.finishAt;
 if(e.finishReturn)return mix(e.finishReturn.from,e.finishReturn.to,unit((time-e.since)/(e.until-e.since)));
 const flying=flyingPosition(e,time);if(flying)return flying;
 const u=unit((time-e.since)/(e.until-e.since));
 if(e.phase==='step')return mix(e.p,e.to,u);
 const charging=rushPosition(e,time);if(charging)return charging;
 if(e.kind==='fork'&&e.tip){
  if(e.phase==='strike')return mix(e.p,e.tip,unit(u/.73));
 }
 if(e.kind==='pumpkin'&&e.tip){
  if(e.phase==='strike'){
   const [one,two]=e.targets;return u<.5?mix(e.p,one,u*2):mix(one,two,(u-.5)*2);
  }
 }
 if(e.kind==='raccoon'&&e.tip){
  if(e.phase==='strike')return mix(e.p,e.tip,u);
 }
 return e.p;
}
// Ordinary walking stops at a living body. Keep this separate from world walls:
// an enemy must remain a valid weapon target, and bow impacts use their own sweep.
export function walkBodyInWay(s,from,to,duration){
 const radius2=.68**2,origin={x:0,y:0};
 for(const e of s.foes){
  if(e.hp<=0)continue;
  if(!e.shove&&e.phase==='strike'&&rushes(e)){
   const now=foePosition(e,s.clock),end=foePosition(e,s.clock+duration),dx=to.x-from.x,dy=to.y-from.y;
   // An incoming attack is resolved by its original damage clock. Predicting
   // its body into the first part of an escape must not pin the player on its
   // target. Start only away from the current body and finish clear of it.
   if((from.x-now.x)*dx+(from.y-now.y)*dy>=-1e-8&&(to.x-end.x)**2+(to.y-end.y)**2>=radius2)continue;
  }
  const relative=u=>{
   // Airborne bodies leave their takeoff ground free, but their landing is
   // reserved. A grounded stun keeps the same body as any other living foe.
   const hero=mix(from,to,u),foe=e.shove&&e.phase==='tumble'?e.shove.end:foePosition(e,s.clock+duration*u);
   return {x:hero.x-foe.x,y:hero.y-foe.y};
  };
  let a=relative(0);const initial=a.x*a.x+a.y*a.y,escaping=initial<radius2;
  // Include relative motion rather than only checking the destination. Short
  // segments also follow the bent/recoiling attack paths without changing them.
  for(let n=1;n<=8;n++){
   const b=relative(n/8),near=nearestPoint(a,b,origin),distance=near.x*near.x+near.y*near.y;
   if(distance<(escaping?initial-1e-8:radius2))return true;
   a=b;
  }
  // An old overlap or a committed enemy attack must never trap the player.
  if(escaping&&a.x*a.x+a.y*a.y<=initial+1e-8)return true;
 }
 return false;
}
function phase(e,name,time,duration){e.phase=name;e.since=time;e.until=time+duration;}
function planStrike(e,p,solid){
 if(e.kind==='raider')return rushPlan(e,p,solid);
 if(e.kind==='drone')return clearAim(e.p,p,solid,e.spec.reach)?{face:towards(p.x-e.p.x,p.y-e.p.y,e.face),tiles:[{...p}]}:null;
 const dx=p.x-e.p.x,dy=p.y-e.p.y,d=Math.abs(dx)+Math.abs(dy);
 if(d>e.spec.reach||e.kind==='raccoon'&&dx!==0&&dy!==0)return null;
 const face=towards(dx,dy,e.face);let tiles;
 if(e.kind==='fork'){
  const one=shift(e.p,...DIRECTIONS[face]),two=shift(e.p,...DIRECTIONS[face],2);
  if(!same(p,two)||solid(one)||solid(two))return null;
  tiles=[two];
 }else if(e.kind==='bear'){
  const [fx,fy]=DIRECTIONS[face],front=shift(e.p,fx,fy);
  if(solid(front))return null;
  tiles=[shift(front,fy,-fx),front,shift(front,-fy,fx)].filter(q=>!solid(q));
 }else if(e.kind==='pumpkin'){
  const one=shift(e.p,...DIRECTIONS[face]);if(solid(one))return null;
  const nextFace=towards(p.x-one.x,p.y-one.y,face),two=shift(one,...DIRECTIONS[nextFace]);
  tiles=[one,solid(two)?one:two];
 }else if(e.kind==='guard'||e.kind==='wizard'){
  const q=shift(e.p,...DIRECTIONS[face]);if(solid(q))return null;tiles=[q];
 }else if(e.kind==='drop')tiles=[{...p}];
 else if(e.kind==='stone'){
  const offsets=e.guardian&&e.hp<=SLUICE_HP/2?[[0,0],[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]]:[[0,0],...Object.values(DIRECTIONS)];
  tiles=offsets.map(([x,y])=>shift(e.p,x,y)).filter(q=>!solid(q));
 }
 else{
  tiles=[e.p];for(let n=1;n<=e.spec.reach;n++){
   const next=shift(e.p,...DIRECTIONS[face],n);if(solid(next))break;tiles.push(next);
  }
 }
 if(!tiles.some(q=>same(q,p)))return null;
 return {face,tiles};
}
function visibleStrike(e,target,solid){
 return clearAim(e.p,target,solid,e.spec.reach)?planStrike(e,target,solid):null;
}
function pursue(s,e,obstacle,hero){
 const step=pursuitStep(s,e,obstacle,visibleStrike,foePosition,hero);if(!step)return false;
 e.to=step.to;e.face=towards(e.to.x-e.p.x,e.to.y-e.p.y,e.face);
 e.pursuing=e.awareness?.mode==='hunt';phase(e,'step',s.clock,step.duration);return true;
}
function updateFoe(s,e,solid,hero,obstacle,droneSight=obstacle){
 const t=s.clock;
 if(e.hp<=0)return;
 if(e.finishReturn){
  if(t>=e.until){e.p={...e.finishReturn.to};delete e.finishReturn;phase(e,'stun',t,.15);}
  return;
 }
 if(e.warden){advanceWarden(s,e,hero,obstacle);return;}
 const navigation=sluicePack(e)?p=>obstacle(p)||outsideSluice(p):obstacle;
 observeFoe(s,e,hero,e.kind==='drone'?droneSight:obstacle,foePosition(e,t));
 if(helpAlly(s,e,hero,obstacle,foePosition))return;
 if(e.phase==='rest'){
  if(t<e.until)return;
  const clear=rushes(e)&&separateFoeStep(s,e,hero,navigation,foePosition);
  if(clear){
   e.to=clear.to;e.face=towards(e.to.x-e.p.x,e.to.y-e.p.y,e.face);e.pursuing=false;
   phase(e,'step',t,clear.duration);return;
  }
  const target=e.kind==='drone'?hero:s.p;
  const visible=!mobileFoe(e)||e.awareness?.visible;
  const plan=visible?visibleStrike(e,target,e.kind==='drone'?droneSight:obstacle):null;
  if(e.kind==='wizard'&&e.awareness&&pursue(s,e,navigation,hero))return;
  if(plan){
   // A second pack member can patrol nearby; overlapping attacks give the first
   // tell a beat to resolve before another threatens that same patch of ground.
   if(s.foes.some(other=>other!==e&&other.phase==='wind'&&other.targets.some(a=>plan.tiles.some(b=>same(a,b))))){
    phase(e,'rest',t,.28);return;
   }
   e.face=plan.face;e.targets=plan.tiles;e.tip=e.targets.at(-1);e.connected=false;e.locked=false;e.catchSign=false;
   if(e.kind==='raider'){e.rock=plan.rock;e.smashed=false;}
   if(e.kind==='drone')aimAt(e,target);
   phase(e,'wind',t,e.spec.wind*((e.sentry&&e.hp<=SENTRY_HP/2)||(e.guardian&&e.hp<=SLUICE_HP/2)?.85:1));s.events.push({type:'warn',at:e.p,t,kind:e.kind});return;
  }
  if(e.sentry){phase(e,'rest',t,.2);return;}
  if(e.awareness){
   if(e.kind!=='wizard'&&pursue(s,e,navigation,hero))return;
   if(e.awareness){phase(e,'rest',t,.2);return;}
  }
  if(same(e.p,e.ends[e.end]))e.end=1-e.end;
  const dest=e.ends[e.end];e.face=towards(dest.x-e.p.x,dest.y-e.p.y,e.face);
  e.to=shift(e.p,...DIRECTIONS[e.face]);
  const playerCells=[s.p,s.leap,s.motion?.from,s.motion?.to,{x:Math.round(hero.x),y:Math.round(hero.y)}];
  if(navigation(e.to)||playerCells.some(p=>p&&same(p,e.to))){e.end=1-e.end;phase(e,'rest',t,.5);return;}
  e.pursuing=false;
  phase(e,'step',t,.43);return;
 }
 if(!e.catchSign&&staffCounterCue(e,t)){e.catchSign=true;s.events.push({type:'catchReady',at:{...e.p},t});}
 if(e.kind==='drone'&&e.phase==='wind'&&!e.locked){
  if(t-e.since<LOCK_TIME){
   const target=hero;
    if(!clearAim(e.p,target,droneSight,e.spec.reach)){e.tip=null;e.targets=[];phase(e,'rest',t,.42);return;}
   e.face=towards(target.x-e.p.x,target.y-e.p.y,e.face);aimAt(e,target);
  }else{e.locked=true;s.events.push({type:'droneLock',at:{...e.tip},t});}
 }
 if(e.phase==='strike'&&(t-e.since)/(e.until-e.since)>=.9)rushBarrier(s,e);
 if(e.kind==='raider'&&e.phase==='strike'&&!e.smashed&&(t-e.since)/(e.until-e.since)>=.82){
  e.smashed=true;rushWall(s,e);
 }
 if(t<e.until)return;
 if(e.phase==='step'){e.p=e.to;phase(e,'rest',t,e.pursuing ? .07 : .25);}
 else if(e.phase==='wind'){
  e.strikeAt=t;phase(e,'strike',t,e.spec.attack);
  if(e.kind==='drone')releasePair(s,e,t);else s.events.push({type:'foeStrike',at:e.tip,t,kind:e.kind});
 }
 else if(e.phase==='strike'){
  // Commit the real landing before recovery, collision and the next attack.
  if(rushes(e)&&e.tip)e.p={...e.tip};
  phase(e,'resting',t,e.sentry?1.65:e.kind==='raider'?1.65:e.kind==='bear'?1.36:1.05);
 }
 else {e.tip=null;e.targets=[];phase(e,'rest',t,.37);}
}
export const meleeOpening=e=>e.warden?wardenOpen(e):e.hp>0&&(e.phase==='resting'||e.guardian&&e.phase==='stun');
export const slingOpening=meleeOpening;
export function hurtFoe(s,e,power,face=s.face,cause='sword',source=s.p){
 if(!e||e.hp<=0)return false;
 const linked=allowsMeleeFollow(s,e,cause);
 if(foeInvulnerable(e,s.clock)&&!linked)return true;
 const at=foePosition(e,s.clock);
 if(wardenArmoured(e)){s.events.push({type:'guardBlock',id:e.id,at:{...at},t:s.clock});return true;}
 if(e.warden){power=Math.min(power,e.openBudget);e.openBudget-=power;}
 if(cause!=='collision'&&stoneArmoured(e)){s.events.push({type:'guardBlock',id:e.id,at:{...at},t:s.clock});noticeFoe(s,e,source);return true;}
 if(cause!=='collision')noticeFoe(s,e,source);
 if(sentryArmoured(e)){s.events.push({type:'guardBlock',id:e.id,at:{...at},t:s.clock});return true;}
 if(e.phase==='tumble'&&cause!=='collision')return true;
 if(cause!=='collision'&&shieldFaces(e,face)){
  if(cause==='staff'&&staffScale(s)>1){
   // This spends the shielded hit, not HP or an invulnerability window. The
   // follow-up must still be a real contact; elite armor remains above this.
   e.p={...at};e.tip=null;e.targets=[];phase(e,'stun',s.clock,.7);
   s.events.push({type:'guardBreak',id:e.id,at:{...at},face,t:s.clock});
  }else s.events.push({type:'guardBlock',id:e.id,at:{...at},t:s.clock});
  return true;
 }
 e.hp=Math.max(0,e.hp-power);e.hitAt=s.clock;e.hitFace=face;markFoeHurt(e,s.clock);
 recordMeleeContact(s,e,cause);
 if(linked)s.melee.linkTargets.delete(e.id);
 if((e.guardian||e.warden)&&e.hp>0)s.revision++;
 s.events.push({type:e.hp?'foeHit':'foeDown',id:e.id,cause,face,power,at,t:s.clock,...(linked?{linked:true}:{})});
 if(!e.hp){
  if(e.healing){s.events.push({type:'cutBead',at:{...at},t:s.clock});e.healing=null;}
  s.cleared.add(e.id);if(repeatableFoe(e.id))s.patrolDown?.add(e.id);s.purse.drops.set(e.id,{x:Math.round(at.x),y:Math.round(at.y)});
  if(e.sentry){
   s.hp=maxHealth(s);s.events.push({type:'vigor',at:{...at},t:s.clock,life:3});
   s.message='최대 체력 +1 · 체력이 모두 회복됐다. 정비반 옆문이 열린다.';s.messageUntil=s.clock+4;s.notice++;
  }
  if(e.guardian){
   s.events.push({type:'sluiceSeal',at:{x:9,y:8},t:s.clock,life:1.2});
   s.message='돌수문의 문양이 꺼지고 북쪽 동전함의 빗장이 풀렸다.';s.messageUntil=s.clock+3.8;s.notice++;
  }
  if(e.warden){
   s.hp=maxHealth(s);s.watchGrace=Math.max(s.watchGrace,s.clock+1.25);s.events.push({type:'wardenFall',at:{x:10,y:9},t:s.clock,life:1.2});
   s.message='매듭이 풀리고 체력이 회복됐다. 수의를 여미면 천막을 지날 수 있다.';s.messageUntil=s.clock+4.5;s.notice++;
  }
  s.revision++;e.p=at;e.tip=null;e.shove=null;e.phase='gone';delete e.finishReturn;delete e.finishHome;
 }
 else if(breakWeave(s,e))return true;
 else if(e.sentry){e.tip=null;e.targets=[];phase(e,'rest',s.clock,.55);}
 else if(e.phase==='wind'&&cause!=='sling'&&cause!=='staff'){
  e.tip=null;e.targets=[];phase(e,'stun',s.clock,.68);
 }
 return true;
}
export function nearestPoint(a,b,p){
 const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy;
 return mix(a,b,len?unit(((p.x-a.x)*dx+(p.y-a.y)*dy)/len):0);
}
function rushContact(e,before,now,fromHero,hero,immuneUntil){
 const start=Math.max(before,e.since,immuneUntil??-Infinity),end=Math.min(now,e.until);
 if(start>end)return null;
 const times=[start,...rushBreaks(e).filter(t=>t>start&&t<end),end];
 const player=t=>mix(fromHero,hero,unit((t-before)/(now-before||1)));
 for(let i=1;i<times.length;i++){
  const a=times[i-1],b=times[i],hit=movingContact(player(a),player(b),foePosition(e,a),foePosition(e,b),.61,true);
  if(hit)return hit;
 }
 return null;
}
function advancePellet(s,t0,obstacle){
 const shot=s.pellet;if(!shot)return;
 const a=mix(shot.from,shot.to,unit((t0-shot.t)/shot.flight));
 const b=mix(shot.from,shot.to,unit((s.clock-shot.t)/shot.flight));
 let first,point,best=Infinity;
 for(const e of s.foes){
  if(!e.hp)continue;const p=foePosition(e,s.clock),at=nearestPoint(a,b,p),d=Math.hypot(at.x-a.x,at.y-a.y);
  if(Math.hypot(at.x-p.x,at.y-p.y)<=.48&&d<best){best=d;first=e;point=at;}
 }
 if(first){
  const guarded=shieldFaces(first,shot.face);
  shot.counter=false;
  const group=impactGroup(s,first,foePosition(first,s.clock),foePosition,s.clock,obstacle,{grounded:false});
  for(const {target} of group)hurtFoe(s,target,1,shot.face,'sling',shot.from);
  shot.surface=guarded||first.kind==='drone'?'metal':first.kind==='stone'?'stone':first.kind==='drop'?'water':'foe';
  if(s.pending?.shot===shot)s.pending=null;
  shot.to=point;shot.flight=Math.max(.001,Math.hypot(point.x-shot.from.x,point.y-shot.from.y)*.038);s.pellet=null;
 }else if(s.clock>=shot.t+shot.flight)s.pellet=null;
}
function fieldHit(s,hero,fall,kind,from){
 if(s.clock<s.immuneUntil)return false;
 interruptFinisher(s,'hurt');
 s.hp--;s.revision++;s.immuneUntil=s.clock+1.35;s.events.push({type:'hurt',at:{...hero},kind,attacker:species[kind].name,from:{...from},t:s.clock});
 if(s.hp)return false;fall();return true;
}
// Both a grounded sweep and an actual supported touchdown use this one contact
// resolver: same bounded group, damage, shields, counter and hurt protection.
function resolveDashContact(s,contact,fromHero,toHero,obstacle,t0,landing=false){
 const e=contact.target,m=s.motion;
 if(finishDashContact(s,fromHero,toHero,foePosition,obstacle,t0,contact))return s.finisher.from;
 const atContact=other=>mix(foePosition(other,t0),foePosition(other,s.clock),contact.u);
 const group=impactGroup(s,e,contact.at,atContact,s.clock,obstacle);let launched=false;
 for(const hit of group){
  const target=hit.target;
  if(!foeInvulnerable(target,s.clock)&&dashOpening(target,s.clock,m.face)&&!shieldFaces(target,m.face)){
   launchFoe(s,target,m.face,hit.at,obstacle,'bow');if(target===e)launched=true;
  }else if(foeInvulnerable(target,s.clock))recoveringContact(s,target,hit.at,m.face);
  else hurtFoe(s,target,1,m.face,'bow',fromHero);
 }
 if(!launched&&!landing){
  s.motion={from:{...contact.hero},to:{...s.p},face:m.face,dash:false,impact:true,recoil:true,start:s.clock,duration:.10};
  s.dashLeft=0;
 }
 // A countered foe leaves the dash moving. Other attacks must still see the
 // hero's actual end of this tick, not the earlier point of contact.
 return launched?toHero:contact.hero;
}
export function settleDashLanding(s,at,obstacle){
 const home={...s.leap},face=s.motion.face,contact=touchdownContact(s,at,foePosition,obstacle);
 if(contact)resolveDashContact(s,contact,at,at,obstacle,s.clock,true);
 if(s.finisher){
  // Keep the departure as the only resumable position until damage actually
  // clears the bank. The ordinary finisher still takes place at the contact.
  s.finisher.landing={home,at:{...at}};s.dashLeft=0;return true;
 }
 if(occupiedTouchdown(s,at,foePosition,obstacle)){returnLanding(s,at,home,face);return true;}
 return false;
}
export function advanceField(s,t0,hero,solid,fall,fromHero=hero,obstacle=solid,{projectile=solid,droneSight=obstacle}={}){
 advanceCrag(s,t0,foePosition,launchFoe,obstacle,openScree);
 advanceWeights(s,t0,foePosition,launchFoe,obstacle);
 if(!s.foes.length){advanceFinisher(s,hurtFoe,foePosition,obstacle);return;}
 advancePellet(s,t0,obstacle);
 advanceFinisher(s,hurtFoe,foePosition,obstacle);
 // Resolve the already flying body's swept collision before a charge meets
 // its now-wounded ground target in this same tick. Otherwise a long mobile
 // frame can reverse those contacts and make the combo depend on frame rate.
 for(const e of s.foes)if(e.hp&&e.shove&&!e.finishAt)advanceShove(s,e,t0,foePosition,hurtFoe);
 const contact=firstDashContact(s,fromHero,hero,foePosition,obstacle,t0);
 if(contact)hero=resolveDashContact(s,contact,fromHero,hero,obstacle,t0);
 for(const e of s.foes){
  if(!e.hp)continue;
  if(e.finishAt)continue;
  if(e.shove)continue;
  const was=e.phase;
  const rush=(e.kind==='raccoon'||e.kind==='raider')&&(was==='wind'||was==='strike')?{...e,p:{...e.p}}:null;
  updateFoe(s,e,solid,hero,obstacle,droneSight);
  if(e.kind==='drone'||!e.hp||e.connected||s.clock<s.immuneUntil||e.phase!=='strike'&&was!=='strike')continue;
  let hit,contact=null;
  if(e.kind==='fork'||e.kind==='bear'){
   const a=(t0-e.strikeAt)/e.spec.attack,b=(s.clock-e.strikeAt)/e.spec.attack;
   hit=e.targets.some((q,i)=>{
    const contact=e.kind==='fork'?.73:(i+.5)/e.targets.length;
    return b>=contact-.075&&a<=contact+.075&&Math.hypot(q.x-hero.x,q.y-hero.y)<.63;
   });
  }else if(e.kind==='raccoon'||e.kind==='raider'){
   // Compare both bodies at the SAME times. The old swept trail against
   // Butter's final point could hit her while she safely followed behind.
   // Preserve the pre-update origin if this tick committed the real landing.
   if(was==='wind')Object.assign(rush,{phase:'strike',since:e.since,until:e.until});
   contact=rushContact(rush,t0,s.clock,fromHero,hero,s.immuneUntil);hit=!!contact;
  }else if(e.kind==='pumpkin'){
   // Large or irregular frames still include either short contact with the ground.
   const start=was==='strike'?e.strikeAt:s.clock,duration=e.spec.attack;
   const a=(t0-start)/duration,b=(s.clock-start)/duration;
   hit=e.warden?e.targets.some((q,i)=>{
    const first=Math.max(t0,e.strikeAt+duration*(i?.90:.42)),last=Math.min(s.clock,e.strikeAt+duration*(i?1:.53));
    if(first>last)return false;
    const elapsed=s.clock-t0,at=t=>mix(fromHero,hero,elapsed?unit((t-t0)/elapsed):1);
    const near=nearestPoint(at(first),at(last),q);return Math.hypot(near.x-q.x,near.y-q.y)<.63;
   }):e.targets.some((q,i)=>b>=(i?.90:.42)&&a<=(i?1:.53)&&Math.hypot(q.x-hero.x,q.y-hero.y)<.63);
  }else hit=e.targets.some(q=>Math.abs(q.x-hero.x)<.65&&Math.abs(q.y-hero.y)<.65);
  if(!hit)continue;
  const at=contact?.hero??hero,source=contact?.foe??foePosition(e,s.clock);
  const cover=firstCover(source,at,obstacle);
  if(cover){
   e.connected=true;
   const cloth=s.scene==='dyeYard'&&Math.abs(cover.y-CLOTH_LINE.y)<.9&&Math.abs(cover.x-screenAlong(s))<.8;
   s.events.push({type:'foeCover',id:e.id,at:cover,t:s.clock,surface:cloth?'cloth':'solid'});continue;
  }
  e.connected=true;if(fieldHit(s,at,fall,e.kind,contact?.foe??e.p))return;
 }
 advancePulses(s,t0,fromHero,hero,projectile,(at,shot)=>fieldHit(s,at,fall,'drone',shot.from),fieldPulseActions);
 flyBeads(s,t0,fromHero,hero,solid,foePosition);
}
function returnedPulseHit(s,at,shot,time,solid){
 let damaged=false;
 for(const e of s.foes){
  if(!e.hp||e.finishAt)continue;
  const p=foePosition(e,time);
  if(Math.hypot(p.x-at.x,p.y-at.y)<.60&&!firstCover(at,p,solid)){
   const before=e.hp;hurtFoe(s,e,1,shot.face,'crown',shot.from);damaged||=e.hp<before;
  }
 }
 // Finish only this successful counter, never a newer raise/turn or an
 // already lowered stance. Misses and protected contacts keep manual aim.
 const facet=s.events.findLast(e=>e.type==='facet');
 if(damaged&&s.equipped==='crown'&&facet&&facet.t===shot.crownFacet)finishReflection(s,{keepHeld:true});
}
const fieldPulseActions={reflect:reflectFieldPulse,returned:returnedPulseHit,guard:guardFieldPulse};
export function swordStrike(s,front){
 const targets=s.foes.filter(e=>e.hp&&dist(foePosition(e,s.clock),front)<.8);
 for(const e of targets)hurtFoe(s,e,2);
 return targets.length>0;
}
export function swordCleave(s,origin,face,solid){
 for(const e of s.foes){
  const at=foePosition(e,s.clock);
  if(e.hp&&staffReach(origin,at,face,solid,1.18))hurtFoe(s,e,2,face,'sword',origin);
 }
}
export function staffStrike(s,origin,face,solid,contacts=null){
 let hit=false;
 const swing=s.melee,ambush=swing?.ambush;
 const distance=e=>{const at=foePosition(e,s.clock);return (at.x-origin.x)**2+(at.y-origin.y)**2;};
 const foes=ambush?[...s.foes].sort((a,b)=>distance(a)-distance(b)):s.foes;
 for(const e of foes){
  const at=foePosition(e,s.clock);
  if(!e.hp||contacts?.has(e.id)||!staffReach(origin,at,face,solid,staffScale(s)))continue;
  contacts?.add(e.id);
  hit=true;
  if(foeInvulnerable(e,s.clock)&&!allowsMeleeFollow(s,e,'staff')){recoveringContact(s,e,at,face);continue;}
  if(!e.shove&&staffCounterContact(e,face,s.clock)){
   launchFoe(s,e,face,at,solid,'staff');
   if(ambush?.has(e.id))delete swing.ambush;
  }else{
   const opening=!!swing?.ambush?.has(e.id),before=e.hp;
   hurtFoe(s,e,opening?SHROUD_AMBUSH.power:meleeOpening(e)?2:1,face,'staff',origin);
   if(opening&&e.hp<before){
    delete swing.ambush;
    // Mark the original contact; do not emit a second hit, sound or reward.
    const event=s.events.findLast(a=>(a.type==='foeHit'||a.type==='foeDown')&&a.id===e.id&&a.t===s.clock);
    if(event)event.ambush=true;
   }
  }
 }
 return hit;
}
