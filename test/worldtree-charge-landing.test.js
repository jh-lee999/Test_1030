import test from 'node:test';
import assert from 'node:assert/strict';
import {game,tick,walk} from '../worldtree-journey.js';
import {foePosition,walkBodyInWay} from '../worldtree-journey-combat.js';
const pass=(s,time,dt=1/120)=>{for(let left=time;left>1e-8;left-=dt)tick(s,Math.min(left,dt));};
function charge(kind,overlap=false){
 const end={x:kind==='raider'?16:13,y:8},s=game({v:1,scene:'works',p:overlap?end:{x:13,y:9},face:'up',owned:['staff','bow','sword'],equipped:'sword',hp:4});
 const source=s.foes.find(e=>e.kind===kind)??s.foes[0],spec={...source.spec,wind:.74,attack:kind==='raider'?.62:.46,reach:5};
 const e={...source,id:'authored-'+kind,kind,spec,hp:4,p:{x:11,y:8},ends:[{x:11,y:8},{x:13,y:8}],face:'right',phase:'strike',since:0,until:spec.attack,strikeAt:0,tip:{...end},targets:kind==='pumpkin'?[{x:12,y:8},end]:[{...end}],connected:false,shove:null,sentry:false,guardian:false,warden:false,awareness:null};
 s.foes=[e];return {s,e,end};
}

test('every ordinary lunge commits its true endpoint and remains there throughout the existing recovery',()=>{
 for(const kind of ['fork','raccoon','raider','pumpkin'])for(const dt of [1/120,1/30,.1]){
  const {s,e,end}=charge(kind);pass(s,e.spec.attack+.02,dt);assert.equal(e.phase,'resting',kind);assert.deepEqual(e.p,end,kind);
  const at=foePosition(e,s.clock);assert.deepEqual(at,end);pass(s,.8,dt);assert.equal(e.phase,'resting');assert.deepEqual(foePosition(e,s.clock),end);
  assert.equal(s.hp,4);assert.deepEqual(e.ends,[{x:11,y:8},{x:13,y:8}],'ordinary future patrol memory remains, without a forced recovery return');
 }
});

test('the landing reserves the living body and frees the old takeoff cell instead of leaving a phantom collider',()=>{
 const {s,e,end}=charge('raccoon');pass(s,.5);assert.deepEqual(e.p,end);
 assert.equal(walkBodyInWay(s,{x:10,y:8},{x:11,y:8},.18),false);assert.equal(walkBodyInWay(s,{x:13,y:9},end,.18),true);
 assert.equal(walk(s,'up'),false);assert.deepEqual(s.p,{x:13,y:9});
});

test('a landed fork sharing the hit player steps clear after recovery and does not become inert or warp home',()=>{
 const {s,e,end}=charge('fork',true);pass(s,.5);assert.deepEqual(e.p,end);const recoveryEnd=e.until;
 pass(s,recoveryEnd-s.clock+.03);assert.deepEqual(e.p,end);assert.equal(e.phase,'rest');pass(s,.4);
 assert.equal(e.phase,'step');assert.ok(e.to.x>=end.x);assert.notDeepEqual(e.to,{x:11,y:8});
 const before=foePosition(e,s.clock);pass(s,.1);const after=foePosition(e,s.clock);assert.ok(Math.hypot(after.x-before.x,after.y-before.y)>0);assert.ok(Math.hypot(after.x-before.x,after.y-before.y)<1);
});
