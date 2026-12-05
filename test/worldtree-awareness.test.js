import test from 'node:test';
import assert from 'node:assert/strict';
import {game,tick,shoot,progress,blocked,walk} from '../worldtree-journey.js';
import {foePosition,hurtFoe} from '../worldtree-journey-combat.js';
import {observeFoe,noticeFoe,pursuitStep} from '../worldtree-foe-awareness.js';
import {firstCover} from '../worldtree-patrol.js';
import {dist,same} from '../worldtree-world.js';

function pass(s,time,dt=1/60,events=new Set()){
 for(let left=time;left>1e-8;left-=dt){tick(s,Math.min(left,dt));for(const e of s.events)events.add(e);}return events;
}
test('a genuinely wounded orchard bear approaches and threatens the shooter without adding health or projectile stun',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=game({v:1,scene:'southwall',p:{x:19,y:12},face:'up',owned:['staff']});
  const bear=s.foes.find(e=>e.id==='apple-bear'),events=new Set();assert.ok(shoot(s));pass(s,7,dt,events);
  assert.equal(bear.hp,bear.spec.hp-1);
  assert.ok(dist(bear.p,bear.ends[0])>=2);assert.ok(s.hp<5);
  assert.ok([...events].some(e=>e.type==='foeNotice'&&e.id===bear.id));
  assert.ok([...events].some(e=>e.type==='warn'&&e.kind==='bear'));
  assert.ok(!blocked(s,bear.p));
 }
});
test('soft grass permits the direct three-shot lane, while the surviving orchard flanker still threatens stationary fire',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=game({v:1,scene:'southwall',p:{x:19,y:12},face:'up',owned:['staff']}),bear=s.foes.find(e=>e.id==='apple-bear'),events=new Set();let shots=0;
  for(let t=0;t<7;t+=dt){if(shots<3&&shoot(s))shots++;pass(s,dt,dt,events);}
  assert.equal(shots,3);assert.equal(bear.hp,0);assert.ok(s.hp<5);assert.ok(s.foes.find(e=>e.id==='wall-track').hp>0);
  assert.ok([...events].some(e=>e.type==='warn'&&e.kind==='raccoon'));assert.ok(s.cleared.has('apple-bear'));
 }
});
function fixture(){
 const e={id:'bear',kind:'bear',hp:3,p:{x:2,y:3},face:'right',ends:[{x:2,y:3},{x:2,y:5}],phase:'rest',until:1};
 return {clock:0,foes:[e],events:[],p:{x:6,y:3}};
}
const loc=e=>e.p;
const plan=(e,p,solid)=>dist(e.p,p)===1&&!firstCover(e.p,p,solid);
test('pursuit takes a cardinal detour around real cover, reserves other bodies and never crosses a door or its territory',()=>{
 const s=fixture(),e=s.foes[0],solid=p=>p.x<1||p.x>8||p.y<1||p.y>7||p.x===4&&p.y<6;
 noticeFoe(s,e,s.p);e.awareness.visible=true;
 const positions=[];
 for(let n=0;n<16;n++){
  const step=pursuitStep(s,e,solid,plan,loc);if(!step)break;
  assert.ok(dist(step.to,e.p)===1&&!solid(step.to));e.p=step.to;positions.push({...e.p});
 }
 assert.ok(positions.some(p=>p.x===4&&p.y===6),'the route uses the only actual gap');
 assert.ok(plan(e,s.p,solid));
 const occupied=fixture(),guard={id:'guard',kind:'guard',hp:3,p:{x:3,y:4},phase:'step',to:{x:3,y:3}};
 occupied.foes.push(guard);noticeFoe(occupied,occupied.foes[0],occupied.p);occupied.foes[0].awareness.visible=true;
 const first=pursuitStep(occupied,occupied.foes[0],solid,plan,loc);
 assert.ok(first&&!same(first.to,guard.p)&&!same(first.to,guard.to));
 const closed=fixture();noticeFoe(closed,closed.foes[0],closed.p);closed.foes[0].awareness.visible=true;
 const sealed=p=>solid(p)||p.x===4&&p.y>=6;
 for(let n=0;n<20;n++){const next=pursuitStep(closed,closed.foes[0],sealed,plan,loc);if(next)closed.foes[0].p=next.to;closed.clock+=.2;}
 assert.ok(closed.foes[0].p.x<4);
});
test('lost sight preserves the last seen square, searches there, and returns by walking without healing',()=>{
 const s=fixture(),e=s.foes[0],wall=p=>p.x<1||p.x>8||p.y<1||p.y>7||p.x===4;
 s.p={x:3,y:3};observeFoe(s,e,s.p,wall,e.p);assert.deepEqual(e.awareness.target,s.p);
 e.hp=2;s.p={x:6,y:2};s.clock=.2;observeFoe(s,e,s.p,wall,e.p);
 assert.equal(e.awareness.visible,false);assert.deepEqual(e.awareness.target,{x:3,y:3});
 const next=pursuitStep(s,e,wall,plan,loc);assert.deepEqual(next.to,{x:3,y:3});e.p=next.to;
 s.clock=.6;pursuitStep(s,e,wall,plan,loc);assert.equal(e.awareness.searchAt,.6);
 s.clock=1.5;observeFoe(s,e,s.p,wall,e.p);pursuitStep(s,e,wall,plan,loc);assert.equal(e.awareness.mode,'return');
 const home=pursuitStep(s,e,wall,plan,loc);assert.equal(dist(home.to,e.p),1);e.p=home.to;
 pursuitStep(s,e,wall,plan,loc);assert.equal(e.awareness,null);assert.equal(e.hp,2);
});
test('visible but body-blocked pursuit can give up and walk home instead of renewing an impossible search forever',()=>{
 const s=fixture(),e=s.foes[0],solid=p=>p.x<1||p.x>8||p.y<1||p.y>7;
 for(const p of [{x:1,y:3},{x:3,y:3},{x:2,y:2},{x:2,y:4}])s.foes.push({id:'block'+p.x+','+p.y,hp:3,p,phase:'rest'});
 for(let n=0;n<6;n++){
  s.clock=n*.2;observeFoe(s,e,s.p,solid,e.p);pursuitStep(s,e,solid,plan,loc);
  if(e.awareness?.mode==='return')break;
 }
 assert.equal(e.awareness.mode,'return');s.clock+=.2;observeFoe(s,e,s.p,solid,e.p);
 assert.equal(e.awareness.mode,'return');assert.equal(e.awareness.visible,false);
});
test('a committed real attack keeps its marked tiles when the visible player leaves the lane',()=>{
 const s=game({v:1,scene:'highpass',p:{x:13,y:8},face:'left',owned:['staff']});
 pass(s,.84);const e=s.foes[0],targets=structuredClone(e.targets),end={...e.tip};assert.equal(e.phase,'wind');
 walk(s,'up');pass(s,.4);assert.deepEqual(e.targets,targets);assert.deepEqual(e.tip,end);
 assert.ok(e.awareness);const reset=game(progress(s));
 assert.equal(reset.foes[0].awareness,undefined);assert.deepEqual(reset.owned,['staff']);
 assert.equal(reset.hp,s.hp);assert.deepEqual(reset.purse.drops,s.purse.drops);
});
test('the sentry and relay inspector retain their authored anchors when hit, and a close guard still raises its directional shield',()=>{
 for(const [scene,p,owned] of [['serviceHall',{x:12,y:10},['staff','bow']],['switchyard',{x:8,y:10},['staff','bow']]]){
  const s=game({v:1,scene,p,owned}),e=s.foes[0];hurtFoe(s,e,1,'up','sling',p);pass(s,3);
  assert.equal(e.awareness,undefined);assert.ok(e.ends.some(p=>dist(p,e.p)<=1));
 }
 const s=game({v:1,scene:'works',p:{x:6,y:9},face:'down',owned:['staff','bow'],cleared:['yard','yard-drone']});
 pass(s,.84);const e=s.foes[0];assert.equal(e.phase,'wind');const hp=e.hp;
 shoot(s);pass(s,.15);assert.equal(e.hp,hp);assert.ok(s.events.some(e=>e.type==='guardBlock'));
});
