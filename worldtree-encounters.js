import {cue} from './worldtree-reactions.js?v=mobs14';
import {towards} from './worldtree-facing.js?v=turn11';
import {WIDTH,HEIGHT,REGIONS,DIRECTIONS,point,shift,same,dist} from './worldtree-world.js?v=props3';

// For each trail choose a clearing near one of its authored landmarks. Towns,
// dungeon entrances and tool crossings are safe places to read and experiment.
const ranges={
 stonebridge:[[13,7],[16,11],[8,5]],orchard:[[7,6],[18,9],[12,11]],heath:[[7,8],[18,10],[11,12]],
 pasture:[[7,5],[13,10],[17,11]],ridge:[[8,9],[16,8]],apple:[[9,8],[16,5],[14,12]],
 hedgewalk:[[7,9],[13,7],[16,11]],oldcanal:[[13,7],[11,5],[18,9]],
 wagons:[[8,8],[14,10],[10,5]],sleepers:[[9,7],[14,8],[19,6]],sideline:[[6,8],[13,10]],
 slate:[[6,8],[14,9],[17,6]],scree:[[10,8],[14,6],[16,10]],orewash:[[10,7],[14,9]],
 moraine:[[8,9],[15,7]],flue:[[9,8],[17,10]],fern:[[9,10],[14,11]],seedstore:[[12,8],[16,9]],
 willows:[[9,7],[14,11]],saltsteps:[[9,10],[15,7]],slipway:[[11,6],[15,8]],reedcut:[[10,7],[14,6]],
 bellpath:[[10,7],[15,9]],talus:[[9,8],[15,10]],pebble:[[13,8],[17,9]],lastbranch:[[10,7],[14,10]]
};
const regionOf={meadow:0,grove:0,rail:1,mine:2,glass:3,coast:4,heights:5,root:5};
const traits=[
 {hp:2,gold:2,step:.62,reach:1},{hp:2,gold:3,step:.50,reach:2},{hp:3,gold:4,step:.77,reach:1},
 {hp:2,gold:3,step:.66,reach:1},{hp:3,gold:4,step:.60,reach:1},{hp:2,gold:3,step:.54,reach:2}
];
export const WINDUP=.57,RECOVERY=.66;
const validCell=p=>p&&Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.x<WIDTH&&p.y>=0&&p.y<HEIGHT;
export function restoreEncounters(rows){
 const log=new Map();
 if(!Array.isArray(rows))return log;
 for(const row of rows){
  if(!Array.isArray(row))continue;
  const [key,r]=row;
  if(typeof key!=='string'||(!Object.hasOwn(ranges,key)&&!/^vault-[0-5]$/.test(key))||!validCell(r?.origin))continue;
  if(!Number.isInteger(r.hp)||r.hp<0||r.hp>3||!Number.isInteger(r.reward)||r.reward<1||r.reward>8)continue;
  if(!Number.isSafeInteger(r.clearedAt)||r.clearedAt<0||!(r.drop===null||validCell(r.drop))||r.hp&&r.drop)continue;
  log.set(key,{origin:point(r.origin.x,r.origin.y),hp:r.hp,reward:r.reward,drop:r.drop?point(r.drop.x,r.drop.y):null,clearedAt:r.clearedAt});
 }
 return log;
}
function spawnSites(s,anchors,solid){
 const map=s.map,queue=[s.p],seen=new Set(),candidates=[];
 const reserved=[map.start,...map.fixtures,...map.exits,...map.doors.flatMap(d=>[d.door,d.apron])];
 for(let i=0;i<queue.length;i++){
  const p=queue[i],k=p.y*WIDTH+p.x;if(seen.has(k))continue;seen.add(k);
  for(const d of Object.values(DIRECTIONS)){const n=shift(p,...d);if(!solid(s,n))queue.push(n);}
  if(map.terrain[p.y][p.x]==='grass'&&!map.grass.has(k)&&dist(s.p,p)>=3&&reserved.every(q=>dist(q,p)>1))candidates.push(p);
 }
 const sites=[];
 for(const [x,y] of anchors){
  const center=point(x,y),nearby=candidates.filter(p=>dist(p,center)<=4&&!sites.some(q=>dist(q,p)<3));
  nearby.sort((a,b)=>dist(a,center)-dist(b,center));if(nearby.length)sites.push(nearby[0]);
 }
 return sites;
}
export function enterEncounter(s,solid){
 s.enemy=null;s.encounter=null;
 const field=s.place==='village'&&Object.hasOwn(ranges,s.site);
 if(!field&&!s.map.watch)return;
 const key=field?s.site:'vault-'+s.r,kind=field?regionOf[s.map.site.biome]:s.r,traitsHere=traits[kind];
 let record=s.bestiary.get(key);
 if(!record||(!record.hp&&!record.drop&&s.journey-record.clearedAt>=4)){
  const sites=field?spawnSites(s,ranges[key],solid):[s.map.watch];
  if(!sites.length)return;
  const origin=sites[Math.floor(Math.random()*sites.length)];
  record={origin:{...origin},hp:field?traitsHere.hp:2,reward:field?traitsHere.gold:5,drop:null,clearedAt:0};s.bestiary.set(key,record);
 }
 s.encounter=record;
 if(record.hp)s.enemy={p:{...record.origin},home:{...record.origin},hp:record.hp,maxHp:field?traitsHere.hp:2,
  kind,field,next:1.15,dir:1,face:towards(s.p.x-record.origin.x,s.p.y-record.origin.y),phase:'roam',turn:0,hitAt:-3,targets:[]};
}
function roamingTile(s,p,solid){
 const terrain=s.map.terrain[p.y]?.[p.x];
 return (terrain==='grass'||terrain==='path')&&!solid(s,p)&&dist(p,s.enemy.home)<=3&&
  !s.map.grass.has(p.y*WIDTH+p.x)&&s.map.fixtures.every(q=>dist(q,p)>1)&&
  s.map.exits.every(q=>dist(q,p)>1)&&s.map.doors.every(d=>dist(d.apron,p)>1);
}
function missedStep(s,e,solid){
 const mark=e.targets[0];
 if(!e.missed||!mark||(e.kind!==1&&e.kind!==5))return null;
 const dx=mark.x-e.p.x,dy=mark.y-e.p.y;
 // The drone changes firing lanes. The fan skips back along the line of its shout.
 const side=e.turn%2?1:-1;
 const choices=e.kind===1?[[-dy*side,dx*side],[dy*side,-dx*side]]:[[-dx,-dy]];
 for(const d of choices){
  const p=shift(e.p,...d);
  if(!same(p,s.p)&&roamingTile(s,p,solid))return p;
 }
 return null;
}
// Snapshot the resolved lane before the guardian moves or the target list is
// cleared by a counterattack. Visuals and sound consume the same release.
export function releaseFoeAttack(s,e,from,to){
 const face=towards(to.x-from.x,to.y-from.y,e.face);
 e.struckAt=s.clock;
 cue(s,'foeStrike',{kind:e.kind,from,to,face});
}
// A monster commits to the marked cells. Stepping aside during the wind-up
// avoids the attack; waiting beside the same monster never deals per-frame damage.
export function fieldBeat(s,dt,solid,relocate,harm){
 const e=s.enemy,t=traits[e.kind];e.next-=dt;if(e.next>0)return;
 if(e.phase==='warn'){
  releaseFoeAttack(s,e,e.p,e.targets.at(-1));
  e.missed=!e.targets.some(p=>same(p,s.p));
  if(!e.missed)harm(s);
  e.phase='recover';e.next=RECOVERY;return;
 }
 if(e.phase==='recover'){
  const footwork=missedStep(s,e,solid);
  e.phase='roam';e.targets=[];e.next=footwork?t.step:.25;e.missed=false;
  if(footwork){e.face=towards(footwork.x-e.p.x,footwork.y-e.p.y,e.face);relocate(e,footwork,s.clock);}
  return;
 }
 const dx=s.p.x-e.p.x,dy=s.p.y-e.p.y,d=Math.abs(dx)+Math.abs(dy);
 if(d&&d<=t.reach&&(!dx||!dy)){
  const targets=[];
  for(let n=1;n<=t.reach;n++){
   const p=shift(e.p,Math.sign(dx),Math.sign(dy),n);if(solid(s,p))break;targets.push(p);
  }
  if(targets.some(p=>same(p,s.p))){e.targets=targets;e.phase='warn';e.face=towards(dx,dy,e.face);e.next=WINDUP;return;}
 }
 const near=d<=4&&dist(s.p,e.home)<=5;
 const dirs=Object.values(DIRECTIONS),offset=(e.turn++ + e.home.x)%dirs.length;
 const open=dirs.map((_,i)=>shift(e.p,...dirs[(i+offset)%dirs.length])).filter(p=>!same(p,s.p)&&roamingTile(s,p,solid));
 const verge=open.filter(p=>s.map.terrain[p.y][p.x]==='grass');
 const steps=near||!verge.length?open:verge;
 const target=near?s.p:e.home;
 if(near||dist(e.p,e.home)>=2)steps.sort((a,b)=>dist(a,target)-dist(b,target));
 if(steps.length){
  const next=steps[0];e.face=towards(next.x-e.p.x,next.y-e.p.y,e.face);relocate(e,next,s.clock);
 }
 e.next=t.step;
}
export function damageEnemy(s,amount,melee){
 const e=s.enemy;e.hp=Math.max(0,e.hp-amount);e.hitAt=s.clock;
 const dx=Math.sign(e.p.x-s.p.x),dy=Math.sign(e.p.y-s.p.y);
 e.knock=dx||dy?[dx,dy]:DIRECTIONS[s.face];
 if(s.encounter){s.encounter.hp=e.hp;s.revision++;}
 if(e.hp){
  if(e.field){e.phase='recover';e.targets=[];e.next=.32;}
  return;
 }
 s.defeatedAt=s.clock;s.fallen=e;
 if(s.encounter){s.encounter.drop={...e.p};s.encounter.clearedAt=s.journey;}
 if(melee&&!e.field)s.hp=Math.min(5,s.hp+1);
 s.enemy=null;s.notice++;s.message=REGIONS[e.kind??s.r].resident+' 격퇴 · '+(s.encounter?.reward??0)+'골드';
}
