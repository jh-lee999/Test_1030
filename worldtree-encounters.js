import {cue} from './worldtree-reactions.js?v=mobs14';
import {towards} from './worldtree-facing.js?v=turn11';
import {WIDTH,HEIGHT,REGIONS,DIRECTIONS,center,point,shift,same,dist} from './worldtree-world.js?v=props3';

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
// The outlying roads mix local wildlife with a neighbour from the adjoining district.
export const SMALL_FOES=[
 {name:'도토리쥐',hp:1,gold:1,step:.58,reach:1},
 {name:'볼트딱정벌레',hp:1,gold:1,step:.82,reach:1},
 {name:'불씨도마뱀',hp:2,gold:2,step:.64,reach:1},
 {name:'실타래거미',hp:1,gold:1,step:.52,reach:1},
 {name:'조개집게',hp:2,gold:2,step:.89,reach:1},
 {name:'방울박쥐',hp:1,gold:1,step:.56,reach:1}
];
const mixed={
 orchard:[6,9],oldcanal:[6,10],ridge:[6,11],sideline:[7,8,7],orewash:[8,7],flue:[8,11,8],
 seedstore:[9,6,9],slipway:[10,7],reedcut:[10,9,10],talus:[11,8],lastbranch:[11,9,11]
};
const profile=kind=>kind<6?traits[kind]:SMALL_FOES[kind-6];
const packSize=site=>1+(mixed[site]?.length??2);
const slotKey=(site,slot)=>slot?site+':'+slot:site;
export function trailRecords(log,site){
 return Array.from({length:packSize(site)},(_,slot)=>log.get(slotKey(site,slot)));
}
export const WINDUP=.57,RECOVERY=.66;
const validCell=p=>p&&Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.x<WIDTH&&p.y>=0&&p.y<HEIGHT;
export function restoreEncounters(rows){
 const log=new Map();
 if(!Array.isArray(rows))return log;
 for(const row of rows){
  if(!Array.isArray(row))continue;
  const [key,r]=row;
  if(typeof key!=='string'||!validCell(r?.origin))continue;
  const match=/^([a-z]+)(?::([1-3]))?$/.exec(key);
  if(!/^vault-[0-5]$|^hall-[0-5](?::1)?$/.test(key)&&!(match&&Object.hasOwn(ranges,match[1])&&Number(match[2]??0)<packSize(match[1])))continue;
  if(!Number.isInteger(r.hp)||r.hp<0||r.hp>3||!Number.isInteger(r.reward)||r.reward<1||r.reward>8)continue;
  if(!Number.isSafeInteger(r.clearedAt)||r.clearedAt<0||!(r.drop===null||validCell(r.drop))||r.hp&&r.drop)continue;
  log.set(key,{origin:point(r.origin.x,r.origin.y),hp:r.hp,reward:r.reward,drop:r.drop?point(r.drop.x,r.drop.y):null,clearedAt:r.clearedAt});
 }
 return log;
}
function spawnCells(s,solid){
 const map=s.map,queue=[s.p],seen=new Set([s.p.y*WIDTH+s.p.x]),cells=[];
 const reserved=[map.start,...map.fixtures,...map.exits,...map.doors.flatMap(d=>[d.door,d.apron])];
 for(let i=0;i<queue.length;i++){
  const p=queue[i],k=p.y*WIDTH+p.x;
  for(const d of Object.values(DIRECTIONS)){
   const n=shift(p,...d),key=n.y*WIDTH+n.x;
   if(!seen.has(key)&&!solid(s,n)){seen.add(key);queue.push(n);}
  }
  if(map.terrain[p.y][p.x]==='grass'&&!map.grass.has(k)&&dist(s.p,p)>=3&&reserved.every(q=>dist(q,p)>1))cells.push(p);
 }
 return cells;
}
function clearing(cells,anchor,taken){
 // Prefer separate pockets of grass. A narrow verge may only have two tiles
 // between homes, but never put two actors or an unpaid drop on the same tile.
 let best=null,score=-Infinity;
 for(const p of cells){
  const gap=taken.reduce((n,q)=>Math.min(n,dist(p,q)),5);
  if(gap<2)continue;
  const rank=Math.min(4,gap)*5-dist(p,anchor);
  if(rank>score){score=rank;best=p;}
 }
 return best;
}
// Workshop patrols occupy the broad part of a chamber. Corridors, puzzle
// landing cells and the working space around the equipment chest stay open.
function workshopCells(map){
 const props=[map.start,map.end,map.chest,...map.gates.flatMap(g=>[g.p,g.target,g.plate,g.block,...g.fires,g.resonator,...(g.anchors??[])])].filter(Boolean);
 const cells=[];
 for(const room of map.rooms){
  const c=center(room);
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   const p=shift(c,dx,dy);
   if(props.every(q=>dist(q,p)>2)&&map.fixtures.every(q=>!same(q,p)))cells.push(p);
  }
 }
 return cells;
}
export function enterEncounter(s,solid){
 s.enemies=[];s.encounters=[];s.fallen=[];s.patrolFloor=null;
 const field=s.place==='village'&&Object.hasOwn(ranges,s.site);
 const workshop=s.place==='dungeon'&&s.l===1;
 if(!field&&!workshop&&!s.map.watch)return;
 const lead=field?regionOf[s.map.site.biome]:s.r,site=field?s.site:(workshop?'hall-':'vault-')+s.r;
 const kinds=field?[lead,...(mixed[site]??[lead+6,lead+6])]:workshop?[lead+6,lead+6]:[lead];
 const saved=kinds.map((_,i)=>s.bestiary.get(slotKey(site,i)));
 const renew=r=>!r||(!r.hp&&!r.drop&&s.journey-r.clearedAt>=4);
 const taken=saved.filter(r=>r&&!renew(r)).map(r=>r.drop??r.origin);
 const drops=saved.filter(r=>r?.drop).map(r=>r.drop);
 const conflicts=(r,i)=>r?.hp&&(same(r.origin,s.p)||drops.some(p=>same(p,r.origin))||
  saved.slice(0,i).some(other=>other?.hp&&same(other.origin,r.origin)));
 let cells=[],anchors=[];
 if(field&&(saved.some(renew)||saved.some(conflicts))){
  cells=spawnCells(s,solid);anchors=ranges[site].map(([x,y])=>point(x,y));
 }else if(workshop){
  const floor=workshopCells(s.map);
  s.patrolFloor=new Set(floor.map(p=>p.y*WIDTH+p.x));cells=floor.filter(p=>dist(s.p,p)>=3);
  anchors=[center(s.map.rooms[1]),center(s.map.rooms.at(-2))];
 }
 const start=field&&anchors.length?Math.floor(Math.random()*anchors.length):0;
 const roams=field||workshop;
 for(const [slot,kind] of kinds.entries()){
  const stats=profile(kind),hp=roams?stats.hp:2;
  let r=saved[slot];
  if(renew(r)){
   const origin=roams?clearing(cells,anchors[(start+slot)%anchors.length],taken):s.map.watch;
   if(!origin)continue;
   r={origin:{...origin},hp,reward:roams?stats.gold:5,drop:null,clearedAt:0};
   s.bestiary.set(slotKey(site,slot),r);taken.push(origin);
  }
  s.encounters.push(r);
  if(!r.hp)continue;
  // A defeated patrol can leave its coin on a different patrol's home tile.
  // On re-entry let the survivor start beside it so the saved coin stays reachable.
  const at=roams&&conflicts(r,slot)?clearing(cells,r.origin,taken)??r.origin:r.origin;
  if(at!==r.origin)taken.push(at);
  s.enemies.push({p:{...at},home:{...at},record:r,slot,hp:r.hp,maxHp:hp,
   kind,field:roams,next:1.15+slot*.33,dir:1,face:towards(s.p.x-at.x,s.p.y-at.y),phase:'roam',turn:slot,hitAt:-3,targets:[]});
 }
}
function roamingTile(s,e,p,solid){
 if(solid(s,p)||dist(p,e.home)>(e.kind>=6?2:3)||s.encounters?.some(r=>r.drop&&same(r.drop,p)))return false;
 if(s.patrolFloor)return s.patrolFloor.has(p.y*WIDTH+p.x);
 const terrain=s.map.terrain[p.y]?.[p.x];
 return (terrain==='grass'||terrain==='path')&&!s.map.grass.has(p.y*WIDTH+p.x)&&s.map.fixtures.every(q=>dist(q,p)>1)&&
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
  if(!same(p,s.p)&&roamingTile(s,e,p,solid))return p;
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
export function fieldBeat(s,e,dt,solid,relocate,harm){
 const t=profile(e.kind);e.next-=dt;if(e.next>0)return;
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
  if(e.kind>=6&&s.enemies.some(other=>other!==e&&other.phase==='warn')){e.next=.24;return;}
  const targets=[];
  for(let n=1;n<=t.reach;n++){
   const p=shift(e.p,Math.sign(dx),Math.sign(dy),n);if(solid(s,p))break;targets.push(p);
  }
  if(targets.some(p=>same(p,s.p))){e.targets=targets;e.phase='warn';e.face=towards(dx,dy,e.face);e.next=WINDUP;return;}
 }
 const near=d<=(e.kind>=6?3:4)&&dist(s.p,e.home)<=(e.kind>=6?3:5);
 const dirs=Object.values(DIRECTIONS),offset=(e.turn++ + e.home.x)%dirs.length;
 const open=dirs.map((_,i)=>shift(e.p,...dirs[(i+offset)%dirs.length])).filter(p=>!same(p,s.p)&&roamingTile(s,e,p,solid));
 const verge=open.filter(p=>s.map.terrain?.[p.y]?.[p.x]==='grass');
 const steps=near||!verge.length?open:verge;
 const target=near?s.p:e.home;
 if(near||dist(e.p,e.home)>=2)steps.sort((a,b)=>dist(a,target)-dist(b,target));
 if(steps.length){
  const next=steps[0];e.face=towards(next.x-e.p.x,next.y-e.p.y,e.face);relocate(e,next,s.clock);
 }
 e.next=t.step;
}
export function damageEnemy(s,e,amount,melee){
 e.hp=Math.max(0,e.hp-amount);e.hitAt=s.clock;
 const dx=Math.sign(e.p.x-s.p.x),dy=Math.sign(e.p.y-s.p.y);
 e.knock=dx||dy?[dx,dy]:DIRECTIONS[s.face];
 if(e.record){e.record.hp=e.hp;s.revision++;}
 if(e.hp){
  if(e.field){e.phase='recover';e.targets=[];e.next=.32;}
  return;
 }
 e.fellAt=s.clock;s.fallen.push(e);
 if(e.record){e.record.drop={...e.p};e.record.clearedAt=s.journey;}
 if(melee&&!e.field)s.hp=Math.min(5,s.hp+1);
 s.enemies.splice(s.enemies.indexOf(e),1);
 const name=e.kind>=6?SMALL_FOES[e.kind-6].name:REGIONS[e.kind??s.r].resident;
 s.notice++;s.message=name+' 격퇴 · '+(e.record?.reward??0)+'골드';
}
