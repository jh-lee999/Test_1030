import {DIRECTIONS,same,shift} from './worldtree-world.js?v=relic23';

// A loose slab on the west shoulder uses the same sword leverage as the lake
// weights. The ordinary southern footpath stays open without it.
export const CRAG_ROLLER={x:7,y:8};
const END={x:14,y:8},PREP=.24,TRAVEL=.86;
const clamp=n=>Math.min(1,Math.max(0,n));
const mix=(a,b,u)=>({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u});
const lastRoll=s=>s.scene==='highpass'?s.events.findLast(e=>e.type==='cragRoll'):null;
export function cragPrompt(s){
 if(s.scene!=='highpass'||s.trails.roller||s.motion)return null;
 const front=shift(s.p,...DIRECTIONS[s.face]);
 if(!same(front,CRAG_ROLLER))return null;
 const ready=s.owned.includes('sword')&&s.face==='right';
 return {...CRAG_ROLLER,kind:'passRoller',label:ready?'검으로 비탈 돌판 밀기':'돌판 아래 홈 살피기',useTool:ready?'sword':null};
}
export function rollCrag(s,notify){
 if(!cragPrompt(s)?.useTool)return false;
 s.trails.roller=true;s.revision++;
 s.events.push({type:'cragRoll',at:{...CRAG_ROLLER},to:{...END},t:s.clock,prep:PREP,travel:TRAVEL,touched:[],landed:false,life:2});
 notify(s,'검을 홈에 받치자 돌판이 들렸다. 비탈을 따라 굴러간다.',2.5);return true;
}
export function cragPosition(s,time=s.clock){
 const e=lastRoll(s);if(!e||time<e.t||time>e.t+e.prep+e.travel)return null;
 return mix(e.at,e.to,clamp((time-e.t-e.prep)/e.travel));
}
export function cragSolid(s,p){
 const rock=cragPosition(s);return !!rock&&same({x:Math.round(rock.x),y:Math.round(rock.y)},p);
}
function meets(a,b,p,q){
 const x=a.x-p.x,y=a.y-p.y,dx=b.x-a.x-q.x+p.x,dy=b.y-a.y-q.y+p.y;
 const speed=dx*dx+dy*dy,u=speed?clamp(-(x*dx+y*dy)/speed):0;
 return Math.hypot(x+dx*u,y+dy*u)<.77;
}
export function advanceCrag(s,before,loc,launch,solid,open){
 const e=lastRoll(s);if(!e||e.landed||s.clock<e.t+e.prep)return;
 const start=Math.max(before,e.t+e.prep),end=Math.min(s.clock,e.t+e.prep+e.travel);
 const at=t=>mix(e.at,e.to,clamp((t-e.t-e.prep)/e.travel)),a=at(start),b=at(end);
 for(const foe of s.foes){
  if(foe.hp<=0||foe.shove||e.touched.includes(foe.id))continue;
  if(!meets(a,b,loc(foe,start),loc(foe,end)))continue;
  e.touched.push(foe.id);launch(s,foe,'right',loc(foe,end),solid,'scree');
 }
 if(s.clock+1e-8>=e.t+e.prep+e.travel){
  e.landed=true;const opened=open(s,'roller');s.events.push({type:'cragCrash',at:{...END},opened,t:s.clock,life:.7});
 }
}
