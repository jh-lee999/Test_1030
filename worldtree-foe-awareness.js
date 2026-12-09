import {DIRECTIONS,dist,same,shift} from './worldtree-world.js?v=relic23';
import {clearAim} from './worldtree-patrol.js?v=utility204';

const LEASH=6,MEMORY=3.2,SEARCH=.75;
const profiles={
 fork:{sight:4.5,step:.27},raccoon:{sight:5,step:.24},
 stone:{sight:3.2,step:.43},bear:{sight:5,step:.30},
 drop:{sight:4.5,step:.29},pumpkin:{sight:4.5,step:.32},
 raider:{sight:5.5,step:.29},guard:{sight:4.5,step:.32},
 drone:{sight:5.5,step:.34},wizard:{sight:3,step:.38}
};
// These two encounters depend on their authored firing positions.
export const mobileFoe=e=>!e.sentry&&e.id!=='inspection-drone';
const cell=p=>({x:Math.round(p.x),y:Math.round(p.y)});
const homeDistance=(e,p)=>Math.min(...e.ends.map(q=>dist(p,q)));
const key=p=>p.x+','+p.y;
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function noticeFoe(s,e,source,wake=true){
 if(!mobileFoe(e)||!source)return;
 const fresh=!e.awareness||e.awareness.mode==='return';
 e.awareness={...e.awareness,target:cell(source),until:s.clock+MEMORY,mode:'hunt',searchAt:null,
  noticedAt:fresh?s.clock:e.awareness.noticedAt,visible:false};
 if(fresh)s.events.push({type:'foeNotice',id:e.id,at:{...e.p},t:s.clock});
 // A hit wakes a resting patrol; it does not cancel a committed attack or step.
 if(wake&&fresh&&e.phase==='rest')e.until=Math.min(e.until,s.clock+.16);
}
export function observeFoe(s,e,hero,solid,at){
 if(!mobileFoe(e)||s.clock<(e.lookAt??-1)&&!(e.phase==='rest'&&s.clock>=e.until))return;
 e.lookAt=s.clock+.12;
 const profile=profiles[e.kind],a=e.awareness,[dx,dy]=DIRECTIONS[e.face];
 const distance=Math.hypot(hero.x-at.x,hero.y-at.y);
 // A support caster watches its partner instead of joining every contact rush.
 // Taking a real hit still records the attacker's point through noticeFoe.
 if(e.kind==='wizard'&&(!a||a.mode==='return')&&distance>1.6){if(a)a.visible=false;return;}
 if(a?.mode==='return'&&distance>1.6){a.visible=false;return;}
 const forward=(hero.x-at.x)*dx+(hero.y-at.y)*dy;
 const visible=homeDistance(e,hero)<=LEASH&&(!s.worn||distance<1.1)&&
  (a?.mode==='hunt'||e.kind==='drone'||distance<=2||forward>=-.2)&&clearAim(at,hero,solid,profile.sight);
 if(a)a.visible=false;
 if(!visible)return;
 if(!a||a.mode==='return')noticeFoe(s,e,hero,false);
 const target=cell(hero),changed=!same(e.awareness.target,target);
 Object.assign(e.awareness,{target,until:s.clock+MEMORY,visible:true});
 if(changed)e.awareness.searchAt=null;
}
// Cardinal floor navigation, bounded to this patrol's territory. Bodies reserve
// their next cell, and door/prop/water obstruction comes from the live engine.
function route(e,target,good,solid,reserved){
 const start=e.p,queue=[{p:start,first:null,depth:0}],seen=new Set([key(start)]);
 // A knockback may leave the creature outside its normal leash. It can walk
 // back through that existing distance without extending its territory again.
 const territory=Math.max(LEASH,homeDistance(e,start));
 let best=null,bestGap=dist(start,target);
 for(let i=0;i<queue.length&&i<256;i++){
  const {p,first,depth}=queue[i];
  if(good(p))return {next:first,arrived:true};
  if(depth>=12)continue;
  const neighbours=Object.values(DIRECTIONS).map(d=>shift(p,...d)).sort((a,b)=>dist(a,target)-dist(b,target));
  for(const q of neighbours){
   const id=key(q);if(seen.has(id))continue;seen.add(id);
   if(homeDistance(e,q)>territory||solid(q)||reserved.has(id))continue;
   const firstStep=first??q,gap=dist(q,target);
   if(gap<bestGap){bestGap=gap;best=firstStep;}
   queue.push({p:q,first:firstStep,depth:depth+1});
  }
 }
 return {next:best,arrived:false};
}
function bodyCells(s,e,loc,hero){
 const reserved=new Set();
 // Reserve the player's step for navigation only. Passing these cells to the
 // wall/line-of-sight predicate would also hide the actual attack target.
 for(const p of [s.p,s.leap,s.motion?.from,s.motion?.to,hero&&cell(hero)])if(p)reserved.add(key(p));
 for(const other of s.foes){
  if(other===e||other.hp<=0)continue;
  reserved.add(key(cell(loc(other,s.clock))));
  if(other.phase==='step')reserved.add(key(other.to));
 }
 return reserved;
}
export function separateFoeStep(s,e,hero,solid,loc){
 if(gap(e.p,hero)>=.68)return null;
 const reserved=bodyCells(s,e,loc,hero),[dx,dy]=DIRECTIONS[e.face],territory=Math.max(LEASH,homeDistance(e,e.p));
 const options=Object.values(DIRECTIONS).map(d=>shift(e.p,...d)).filter(p=>
  !solid(p)&&!reserved.has(key(p))&&homeDistance(e,p)<=territory);
 options.sort((a,b)=>(b.x-e.p.x)*dx+(b.y-e.p.y)*dy-((a.x-e.p.x)*dx+(a.y-e.p.y)*dy)||homeDistance(e,a)-homeDistance(e,b));
 return options.length?{to:options[0],duration:profiles[e.kind].step}:null;
}
export function pursuitStep(s,e,solid,plan,loc,hero=s.p){
 const a=e.awareness;if(!a)return null;
 if(s.clock>=a.until)a.mode='return';
 const reserved=bodyCells(s,e,loc,hero);
 const home=[...e.ends].sort((p,q)=>dist(p,e.p)-dist(q,e.p))[0];
 const returning=a.mode==='return';let target=returning?home:a.target;
 let good=returning?p=>e.ends.some(q=>same(p,q)):
  a.visible?p=>!!plan({...e,p},target,solid):p=>same(p,target);
 if(e.kind==='wizard'&&!returning){
  if(gap(e.p,a.target)<2.4){
   target=home;good=p=>gap(p,a.target)>=2.4;
  }else{
   const ally=!e.spent&&s.foes.find(other=>other!==e&&other.hp>0&&other.hp<other.spec.hp&&gap(e.p,loc(other,s.clock))<=5.5);
   if(ally){
    target=loc(ally,s.clock);good=p=>gap(p,a.target)>=2.4&&clearAim(p,target,solid,4.3);
   }else{
    // Keep the space just gained while the threat is remembered. Immediate
    // homing would walk straight back into the same waiting melee swing.
    target=e.p;good=p=>same(p,e.p);
   }
  }
 }
 const support=e.kind==='wizard'&&!returning;
 const clearance=support?Math.min(1.6,gap(e.p,a.target)+.01):0;
 const navSolid=support?p=>solid(p)||gap(p,a.target)<clearance:solid;
 const path=route(e,target,good,navSolid,reserved);
 if(support&&!path.arrived)path.next=null;
 if(e.kind==='wizard'&&!returning&&path.arrived&&!path.next){a.searchAt=null;return null;}
 if(returning&&path.arrived&&!path.next){e.awareness=null;return null;}
 if(!returning&&!path.next){
  a.searchAt??=s.clock;
  if(s.clock-a.searchAt>=SEARCH){a.mode='return';a.visible=false;}
 }else if(path.next)a.searchAt=null;
 return path.next?{to:path.next,duration:returning ? .43 : profiles[e.kind].step}:null;
}
