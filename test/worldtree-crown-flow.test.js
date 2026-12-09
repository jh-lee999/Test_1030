import test from 'node:test';
import assert from 'node:assert/strict';
import * as journey from '../worldtree-journey.js';
import {releasePair} from '../worldtree-patrol.js';
import {markFoeHurt} from '../worldtree-foe-hurt.js';

// Constructed integration fixtures, separate from earned native play.
const owned=['staff','bow','sword','rope','shroud','crown'];
function fixture(upgrade=true){
 const s=journey.game({v:1,scene:'works',p:{x:12,y:8},face:'right',owned,equipped:'crown',upgrades:upgrade?['crown']:[]});
 const e=s.foes.find(e=>e.kind==='drone');s.foes=[e];
 Object.assign(e,{p:{x:14,y:8},face:'left',phase:'strike',since:0,until:10,tip:{...s.p},targets:[{...s.p}],hp:3});
 releasePair(s,e,0);return {s,e,events:[],seen:new Set()};
}
function pass(f,time,dt=1/120,held=null){
 while(time>1e-9){const d=Math.min(time,dt);journey.tick(f.s,d,held);time-=d;
  for(const e of f.s.events)if(!f.seen.has(e)){f.seen.add(e);f.events.push(e);}
 }
}
function firstReturn(f,dt=1/120){
 pass(f,.2,dt);assert.ok(journey.use(f.s));
 const landing=f.s.pulses[0].start+f.s.pulses[0].duration;
 pass(f,landing-f.s.clock+.001,dt);
 assert.equal(f.events.filter(e=>e.type==='returnLight'&&e.normalPulse).length,1);
 assert.equal(f.e.hp,3);return f;
}

test('a confirmed ordinary Crown hit releases aiming and the next direction walks without another tool press',()=>{
 for(const dt of [1/120,1/60,1/30,.1]){
  const f=firstReturn(fixture(),dt),before=journey.progress(f.s);pass(f,.65,dt);
  assert.equal(f.s.hp,5);assert.equal(f.e.hp,2);assert.equal(f.s.immuneUntil,0);
  assert.equal(f.s.focus,false,'a real returned-pulse hit must finish its own stance');
  assert.equal(f.events.filter(e=>e.type==='crownRest'&&e.keepHeld).length,1);
  assert.equal(f.events.filter(e=>e.type==='crownGuard').length,1);
  assert.equal(f.events.filter(e=>e.type==='foeHit'&&e.cause==='crown').length,1);
  assert.deepEqual(journey.progress(f.s),before,'ending the transient aim must not change saved progress');
  assert.ok(journey.pressDirection(f.s,'up','after-return'));pass(f,.2,dt);
  assert.deepEqual(f.s.p,{x:12,y:7});assert.equal(f.s.equipped,'crown');
 }
});

test('ordinary aiming stays raised during return flight and releases only after actual damage',()=>{
 const f=firstReturn(fixture());assert.equal(f.s.focus,true);assert.equal(f.e.hp,3);
 assert.equal(f.events.some(e=>e.type==='crownRest'),false);
 pass(f,.65);assert.equal(f.e.hp,2);assert.equal(f.s.focus,false);
 assert.equal(f.events.filter(e=>e.type==='crownRest').length,1);
});

test('a held unchanged facing continues into walking after its own confirmed return',()=>{
 const f=firstReturn(fixture());pass(f,.65,1/120,'right');
 assert.equal(f.e.hp,2);assert.equal(f.s.hp,5);assert.equal(f.s.focus,false);
 assert.deepEqual(f.s.p,{x:13,y:8});
 assert.equal(f.events.filter(e=>e.type==='crownRest'&&e.keepHeld).length,1);
});

test('a return to an empty old launch point leaves ordinary aiming under player control',()=>{
 const f=firstReturn(fixture());f.e.p={x:15,y:8};
 pass(f,.65);assert.equal(f.e.hp,3);assert.equal(f.s.hp,5);assert.equal(f.s.focus,true);
 assert.equal(f.events.some(e=>e.type==='crownRest'),false);
});

test('an invulnerable contact without real returned damage does not finish aiming',()=>{
 const f=firstReturn(fixture());markFoeHurt(f.e,f.s.clock);
 pass(f,.65);assert.equal(f.e.hp,3);assert.equal(f.s.focus,true);
 assert.equal(f.events.some(e=>e.type==='crownRest'),false);
});

test('an older return cannot lower a newly turned facet while its actual damage still applies',()=>{
 const f=firstReturn(fixture());
 journey.pressDirection(f.s,'up','new-up');journey.pressDirection(f.s,'right','new-right');
 pass(f,.65);assert.equal(f.e.hp,2);assert.equal(f.s.hp,5);assert.equal(f.s.focus,true);
 assert.equal(f.events.some(e=>e.type==='crownRest'),false);
});

test('a deliberately lowered Crown keeps the existing committed and queued walk when its old pulse hits',()=>{
 const f=firstReturn(fixture());assert.ok(journey.equip(f.s,'staff'));
 journey.pressDirection(f.s,'up','walk-up');journey.pressDirection(f.s,'left','walk-left');
 pass(f,.65);assert.equal(f.e.hp,2);assert.equal(f.s.focus,false);
 assert.deepEqual(f.s.p,{x:11,y:7});assert.equal(f.s.equipped,'staff');
 assert.equal(f.events.some(e=>e.type==='crownRest'),false);
 const saved=journey.progress(f.s);assert.deepEqual(journey.progress(journey.game(saved)),saved);
});

test('an unrefined ordinary Crown retains manual aiming and real pulse damage',()=>{
 const f=fixture(false);pass(f,.2);assert.ok(journey.use(f.s));pass(f,.95);
 assert.equal(f.s.hp,4);assert.equal(f.e.hp,3);assert.equal(f.s.focus,true);
 assert.equal(f.events.some(e=>e.type==='crownRest'||e.type==='returnLight'&&e.normalPulse),false);
});
