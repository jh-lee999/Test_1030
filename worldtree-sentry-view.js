import {PATROL_SIZE,PATROL_FOOT} from './worldtree-patrol-geometry.js?v=utility204';
import {SENTRY} from './worldtree-sentry.js?v=foundry68';
import {fitLandmarks} from './worldtree-reflection-view.js?v=reflect247';
import {duelClear,advanceDuelView} from './worldtree-duel-view.js?v=landing249b';
import {blocked,DASH_STEP} from './worldtree-journey.js?v=landing249b';
import {SCENES} from './worldtree-journey-world.js?v=landing249b';
import {DIRECTIONS,shift,same} from './worldtree-world.js?v=relic23';
import {wardenOf} from './worldtree-mist-warden.js?v=hop244';
import {foePosition} from './worldtree-journey-combat.js?v=landing249b';
import {mobileFoe} from './worldtree-foe-awareness.js?v=landing249b';
import {butterBounds} from './worldtree-actor-density.js?v=focus187';

const hero=butterBounds;
// The unchanged 51px drone cell, floating rotor, armour wings and hit recoil.
// Include the whole figure, rather than its ground point behind the equipment.
const drone=p=>{
 const side=Math.max(.4,PATROL_SIZE.drone/64-.5+.03);
 const head=Math.max(.85,(PATROL_SIZE.drone*PATROL_FOOT+7.5)/32-.88);
 return {id:'sentry',left:p.x-side,right:p.x+1+side,top:p.y-head,bottom:p.y+1.08};
};
const mark=p=>({id:'aim',left:p.x-.2,right:p.x+1.2,top:p.y+.4,bottom:p.y+1.3});
export function encounterArrival(s){
 const m=s.motion;if(!m)return null;
 let to=m.to,seconds=Math.max(0,m.start+m.duration-s.clock);
 if(!m.dash||m.impact||m.exit)return {to,seconds:0};
 const direction=DIRECTIONS[s.dashFace??m.face],map=SCENES[s.scene];
 // A bow dash is four ordinary short steps. Reserve the actual remaining
 // run now, rather than discovering its last step beside a touch button.
 // Observe the same walls/props/gates and stop at a room boundary; this does
 // not move the player, spend a cooldown, or speculate through an obstacle.
 for(let n=0;n<s.dashLeft;n++){
  if(map.exits.some(door=>same(door,to)))break;
  const next=shift(to,...direction),time=m.start+m.duration+(n+1)*DASH_STEP;
  const door=map.exits.find(door=>same(door,next));
  if(blocked(s,next,time,true)||door&&!door.road&&!door.groundEntry&&door.face!==m.face)break;
  to=next;seconds+=DASH_STEP;
 }
 return {to,seconds};
}
const fieldDrone=e=>e.kind==='drone'&&mobileFoe(e);
// Keep the room in the follow path after a kill, so its established offset
// can ease back to ordinary exploration instead of disappearing in one frame.
// The root bridge already frames its runner and scout together as one encounter.
export const fieldDroneRoom=s=>s.scene!=='rootLift'&&(s.foes??[]).some(fieldDrone);
const ordinaryFoe=e=>mobileFoe(e)&&!e.sentry&&!e.guardian&&!e.warden&&e.kind!=='drone';
export const ordinaryEncounterRoom=s=>(s.foes??[]).some(ordinaryFoe);
// Use the established combat follow for a nearby, actually noticed creature.
// Reserve its full head/label envelope before damage, so a hit does not start
// a new zoom. Unseen patrols behind a wall must not pull the camera toward them.
export function ordinaryEncounterComposition(s,p){
 const foes=(s.foes??[]).filter(e=>ordinaryFoe(e)&&e.hp>0&&e.phase!=='tumble'&&
  (e.awareness?.visible||s.clock-e.hitAt<.42)&&Math.hypot(foePosition(e,s.clock).x-p.x,foePosition(e,s.clock).y-p.y)<=3.6);
 if(!foes.length)return null;
 const live=[{...hero(p),top:p.y-1.45}];
 for(const e of foes){
  const at=foePosition(e,s.clock);
  live.push({id:'ordinary:'+e.id,left:at.x-.45,right:at.x+1.45,top:at.y-1.95,bottom:at.y+1.10});
  if(['wind','strike'].includes(e.phase))for(const at of e.targets)live.push({...mark(at),id:'ordinary-aim:'+e.id});
 }
 const landmarks=[...live],landing=encounterArrival(s);
 if(landing)landmarks.push({...hero(landing.to),top:landing.to.y-1.45,id:'arrival'});
 return {id:'sentry-fight',landmarks,liveLandmarks:live,dashSeconds:landing?.seconds??0,
  dashDistance:landing?Math.hypot(landing.to.x-p.x,landing.to.y-p.y):0};
}
export function fieldDroneComposition(s,p){
 if(!fieldDroneRoom(s))return null;
 const pack=(s.foes??[]).filter(fieldDrone);
 const shots=(s.pulses??[]).filter(shot=>pack.some(e=>e.id===shot.owner&&
  (shot.fired||e.hp>0&&e.phase==='strike')));
 const foes=pack.filter(e=>e.hp>0?e.awareness?.visible||['wind','strike'].includes(e.phase):s.clock-e.hitAt<.4);
 if(!foes.length&&!shots.length)return null;
 const live=[hero(p)];
 for(const e of foes){
  live.push({...drone(foePosition(e,s.clock)),id:'drone:'+e.id});
  if(e.tip&&['wind','strike'].includes(e.phase))live.push({...mark(e.tip),id:'aim:'+e.id});
 }
 for(const shot of shots){
  live.push({...mark(shot.to),id:'pulse:'+shot.owner});
  // A fired pulse can outlive the shooter. Keep its visible flight origin
  // and impact mark in view until it lands, including during a retreat.
  if(!foes.some(e=>e.id===shot.owner))live.push({...drone(shot.base),id:'source:'+shot.owner});
 }
 const landmarks=[...live],landing=encounterArrival(s);
 if(landing)landmarks.push({...hero(landing.to),id:'arrival'});
 return {id:'sentry-fight',landmarks,liveLandmarks:live,dashSeconds:landing?.seconds??0,
  dashDistance:landing?Math.hypot(landing.to.x-p.x,landing.to.y-p.y):0};
}
export function sentryComposition(s,p){
 const warden=wardenOf(s);
 if(s.scene!=='serviceHall'&&!warden)return null;
 const e=warden??s.foes.find(e=>e.id===SENTRY&&(e.hp>0||s.clock-e.hitAt<.8));
 if(!e)return null;
 const shots=(s.pulses??[]).filter(shot=>shot.owner===SENTRY);
 if(Math.hypot(e.p.x-p.x,e.p.y-p.y)>7.5&&!['wind','strike'].includes(e.phase)&&!shots.length)return null;
 const live=[hero(p),drone(warden?foePosition(e,s.clock):e.p)];
 if(['wind','strike'].includes(e.phase))live.push(...e.targets.map(mark));
 live.push(...shots.map(shot=>mark(shot.to)));
 const landmarks=[...live];
 // Prepare for the player's committed walk/dash without putting the current
 // actor under a button while the camera follows that destination.
 const landing=encounterArrival(s);if(landing)landmarks.push({...hero(landing.to),id:'arrival'});
 return {id:'sentry-fight',landmarks,liveLandmarks:live,dashSeconds:landing?.seconds??0,
  dashDistance:landing?Math.hypot(landing.to.x-p.x,landing.to.y-p.y):0};
}
export function fitSentry(base,space,composition,previous=null){
 if(!composition)return base;
 if(previous&&duelClear(previous,space,composition))return previous;
 const start=previous?{...previous,tile:Math.min(base.tile,previous.tile)}:base;
 return fitLandmarks(start,space,composition,{margin:12,gap:8,minRatio:.4,centerPortrait:false});
}
export function advanceSentryView(previous,target,dt,space,composition){
 if(!previous||!composition.dashSeconds||dt<=0||Math.abs(target.tile/previous.tile-1)>.01)return advanceDuelView(previous,target,dt,space,composition);
 const {width,height}=space.viewport,tile=target.tile;
 const from={tile,left:previous.left+width/previous.tile/2-width/tile/2,top:previous.top+height/previous.tile/2-height/tile/2};
 const live={landmarks:composition.liveLandmarks};
 // A straight diagonal pan can sweep the drone through the boss meter even
 // when both endpoints are clear. Test the entire swept envelope, then use
 // a clear horizontal/vertical corner instead of repeatedly snapping out.
 const clear=(a,b)=>{
  const dx=b.left-a.left,dy=b.top-a.top;
  return duelClear(a,space,{landmarks:live.landmarks.map(r=>({...r,
   left:r.left-Math.max(0,dx),right:r.right-Math.min(0,dx),
   top:r.top-Math.max(0,dy),bottom:r.bottom-Math.min(0,dy)}))},8,4);
 };
 let path;
 if(clear(from,target))path=[target];
 else{
  const corners=[{...from,left:target.left},{...from,top:target.top}]
   .filter(c=>clear(from,c)&&clear(c,target))
   .sort((a,b)=>Math.hypot(b.left-from.left,b.top-from.top)-Math.hypot(a.left-from.left,a.top-from.top));
  if(corners.length)path=[corners[0],target];
 }
 if(!path)return advanceDuelView(previous,target,dt,space,composition);
 // Follow the real remaining dash speed with a small lead. The fixed spatial
 // budget prevents a late whole-corner correction; no gameplay time advances.
 let budget=1.5*composition.dashDistance/composition.dashSeconds*Math.min(.1,dt),next=from;
 for(const to of path){
  const distance=Math.hypot(to.left-next.left,to.top-next.top);
  if(distance<=budget){next=to;budget-=distance;continue;}
  const u=budget/distance;next={tile,left:next.left+(to.left-next.left)*u,top:next.top+(to.top-next.top)*u};break;
 }
 return duelClear(next,space,live,8,4)?next:advanceDuelView(previous,target,dt,space,composition);
}
