import test from 'node:test';
import assert from 'node:assert/strict';
import {game,walk,tick,position,progress} from '../worldtree-journey.js';
import {foePosition} from '../worldtree-journey-combat.js';
import {discEntry,movingContact} from '../worldtree-contact-motion.js';
import {rushBreaks,rushPosition} from '../worldtree-highpass.js';

// Authored attack/movement fixtures; actual whole-save browser input is tested
// separately. No fixture is imported into either persistent native campaign.
const steps=[1/120,1/60,1/30,.05,.1,.12];
function pass(s,time,dt){for(let left=time;left>1e-8;left-=dt)tick(s,Math.min(left,dt));}
function thief({p={x:4,y:10},origin={x:5,y:10},tip={x:7,y:10},since=-.04,until=.28,hp=4}={}){
 const s=game({v:1,scene:'freightCut',p,face:'right',owned:['staff'],hp}),e=s.foes.find(e=>e.id==='ticket-thief');s.foes=[e];
 Object.assign(e,{p:{...origin},ends:[{...origin},{...origin}],phase:'strike',face:tip.x>origin.x?'right':'left',since,until,strikeAt:since,tip:{...tip},targets:[origin,tip],connected:false});
 return {s,e};
}

test('walking behind an already departing raccoon never hits its old trail, including a100ms frame',()=>{
 for(const dt of steps){
  const {s,e}=thief(),before=progress(s);assert.ok(walk(s,'right'));
  const a=position(s),b=foePosition(e,s.clock);assert.ok(b.x-a.x>1.2);
  pass(s,.1,dt);
  assert.ok(foePosition(e,s.clock).x-position(s).x>1.2);
  assert.equal(s.hp,before.hp);assert.equal(e.connected,false);assert.ok(!s.events.some(e=>e.type==='hurt'));
  assert.deepEqual(progress(s).purse,before.purse);
 }
});

test('the raider uses the same-time body path, including its delayed start and early landing',()=>{
 for(const dt of steps){
  const s=game({v:1,scene:'highpass',p:{x:9,y:8},face:'right',owned:['staff'],hp:4}),e=s.foes.find(e=>e.kind==='raider');s.foes=[e];
  Object.assign(e,{p:{x:10,y:8},phase:'strike',since:-.08,until:.54,strikeAt:-.08,tip:{x:14,y:8},targets:[{x:14,y:8}],face:'right',connected:false});
  assert.ok(walk(s,'right'));pass(s,.1,dt);assert.equal(s.hp,4);assert.equal(e.connected,false);
 }
 const e={kind:'raider',phase:'strike',p:{x:10,y:8},tip:{x:14,y:8},since:2,until:2.62};
 const [start,land]=rushBreaks(e);
 assert.deepEqual(rushPosition(e,2),e.p);assert.deepEqual(rushPosition(e,start),e.p);
 assert.ok(Math.hypot(rushPosition(e,land).x-e.tip.x,rushPosition(e,land).y-e.tip.y)<1e-10);
 assert.deepEqual(rushPosition(e,e.until),e.tip);
 for(const t of [2.01,2.10,2.4,2.6]){
  const a=2+(2.62-2)*.09,b=2+(2.62-2)*.86;
  const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
  assert.ok(Math.abs(rushPosition(e,t).x-(10+4*u))<1e-10);
 }
});

test('a real incoming charge still hits exactly once from all four directions at every tested frame interval',()=>{
 for(const kind of ['raccoon','raider'])for(const dt of steps)for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){
  const s=game({v:1,scene:'highpass',p:{x:10,y:9},owned:['staff'],hp:4}),base=thief().e;
  const e={...base,kind,p:{x:10+2*dx,y:9+2*dy},tip:{x:10-dx,y:9-dy},since:0,until:.32,strikeAt:0,connected:false};
  s.foes=[e];pass(s,.25,dt);
  assert.equal(s.hp,3);assert.equal(s.events.filter(e=>e.type==='hurt').length,1);assert.ok(e.connected);
 }
});

test('committing the landing inside a long frame retains the path and hits a body crossed before landing',()=>{
 for(const kind of ['raccoon','raider'])for(const dt of steps){
  const {s,e}=thief({origin:{x:6,y:10},tip:{x:3,y:10},since:-.24,until:.08});e.kind=kind;
  pass(s,.12,dt);
  assert.deepEqual(e.p,{x:3,y:10});assert.notEqual(e.phase,'strike');
  assert.equal(s.hp,3);assert.equal(s.events.filter(e=>e.type==='hurt').length,1);assert.ok(e.connected);
 }
});

test('a charge that has passed during immunity cannot hurt after protection expires at the end of a long frame',()=>{
 for(const dt of steps)for(const immunity of [.06,.18]){
  const {s,e}=thief({origin:{x:5,y:10},tip:{x:2,y:10},since:0,until:.32});s.immuneUntil=immunity;
  pass(s,.24,dt);
  assert.equal(s.hp,immunity===.18?4:3);
  assert.equal(s.events.filter(e=>e.type==='hurt').length,immunity===.18?0:1);
  assert.equal(e.connected,immunity!==.18);
  if(immunity===.18)assert.equal(s.immuneUntil,.18,'no invented new grace interval');
 }
});

test('shared moving-circle contact finds crossing bodies, rejects parallel misses and preserves inclusive dash/bead edges',()=>{
 const a={x:-2,y:0},b={x:2,y:0},p={x:0,y:-2},q={x:0,y:2},before=JSON.stringify([a,b,p,q]);
 const hit=movingContact(a,b,p,q,.61,true),swapped=movingContact(p,q,a,b,.61,true);
 assert.ok(hit&&hit.u>0&&hit.u<1);assert.equal(hit.u,swapped.u);
 assert.ok(Math.abs(Math.hypot(hit.hero.x-hit.foe.x,hit.hero.y-hit.foe.y)-.61)<1e-10);
 assert.equal(movingContact({x:0,y:0},{x:1,y:0},{x:1.2,y:0},{x:2.2,y:0},.61,true),null);
 assert.equal(discEntry({x:0,y:.61},{x:1,y:.61},.61,true),Infinity);
 assert.equal(discEntry({x:0,y:.61},{x:1,y:.61},.61),0);
 assert.equal(discEntry({x:2,y:0},{x:1,y:0},1,true),Infinity);
 assert.equal(discEntry({x:2,y:0},{x:1,y:0},1),1);
 assert.equal(JSON.stringify([a,b,p,q]),before,'geometry is read-only');
});

test('a lethal real rush still uses the existing recovery and retains earned inventory and money',()=>{
 const {s}=thief({origin:{x:6,y:10},tip:{x:3,y:10},since:0,until:.32,hp:1}),before=progress(s);
 pass(s,.25,.1);
 assert.equal(s.events.filter(e=>e.type==='hurt').length,1);assert.equal(s.events.filter(e=>e.type==='recover').length,1);
 assert.equal(s.hp,5);assert.deepEqual(s.owned,before.owned);assert.deepEqual(progress(s).purse,before.purse);
 assert.deepEqual(s.p,before.checkpoint);
});
