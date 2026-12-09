import test from 'node:test';
import assert from 'node:assert/strict';
import * as journey from '../worldtree-journey.js';
import * as crown from '../worldtree-crown-return.js';
import {releasePair,advancePulses} from '../worldtree-patrol.js';

// Constructed integration cases. No actual campaign or browser state is edited.
const owned=['staff','bow','sword','rope','shroud','crown'];
function fixture({upgrade=true,face='right'}={}){
 const s=journey.game({v:1,scene:'works',p:{x:12,y:8},face,owned,equipped:'crown',upgrades:upgrade?['crown']:[]});
 const e=s.foes.find(e=>e.kind==='drone');s.foes=[e];
 Object.assign(e,{p:{x:14,y:8},face:'left',phase:'strike',since:0,until:10,tip:{...s.p},targets:[{...s.p}],hp:3});
 releasePair(s,e,0);return {s,e};
}
function pass(s,seconds,dt=.005,events=[]){
 const seen=new Set(events);
 while(seconds>1e-8){const d=Math.min(seconds,dt);journey.tick(s,d);seconds-=d;for(const e of s.events)if(!seen.has(e)){seen.add(e);events.push(e);}}
 return events;
}
function raise(s,dt=.005,events=[]){pass(s,.2,dt,events);assert.ok(journey.use(s));return events;}
function afterFirst(s,dt=.005,events=[]){
 raise(s,dt,events);const t=s.pulses[0].start+s.pulses[0].duration;pass(s,t-s.clock+.001,dt,events);return events;
}

test('a real discharge shares its own identity and bounds without changing the two shot clocks',()=>{
 const {s,e}=fixture(),[a,b]=s.pulses;
 assert.ok(a.volley);assert.equal(a.volley,b.volley);assert.equal(a.volley.owner,e.id);assert.equal(a.volley.scene,s.scene);
 assert.equal(a.start,0);assert.equal(b.start,.15);assert.equal(a.volley.end,Math.max(a.start+a.duration,b.start+b.duration));
 releasePair(s,e,0);assert.notEqual(s.pulses[2].volley,a.volley,'even an equal owner and clock is a separate actual discharge');
});

test('one successful Crown return wards the remaining round of that discharge, without a second returned shot or immunity',()=>{
 for(const dt of [1/120,1/60,1/30,.1]){
  const {s,e}=fixture(),events=[];raise(s,dt,events);pass(s,.9,dt,events);
  assert.equal(s.hp,5);assert.equal(e.hp,2);assert.equal(s.immuneUntil,0);
  assert.equal(events.filter(e=>e.type==='returnLight'&&e.normalPulse).length,1);
  assert.equal(events.filter(e=>e.type==='crownGuard').length,1);
  assert.equal(events.filter(e=>e.type==='foeHit'&&e.cause==='crown').length,1);
  assert.equal(events.filter(e=>e.type==='hurt').length,0);assert.equal(s.pulses.length,0);
  assert.equal(crown.crownReturnReady(s),null,'the same facet still returns only one projectile');
 }
});

test('an empty, early, wrong-facing or unrefined raise does not grant any discharge ward',()=>{
 for(const options of [{upgrade:false},{face:'left'},{early:true}]){
  const {s}=fixture(options),events=[];if(!options.early)pass(s,.2,.005,events);assert.ok(journey.use(s));pass(s,1,.005,events);
  assert.equal(s.hp,4);assert.equal(events.filter(e=>e.type==='returnLight'&&e.normalPulse).length,0);
  assert.equal(events.filter(e=>e.type==='crownGuard').length,0);
 }
});

test('another owner fired into the same point keeps its real damage while only the successfully returned discharge is warded',()=>{
 const {s,e}=fixture(),other={...e,id:'constructed-second-drone',p:{x:14,y:9},tip:{...s.p},targets:[{...s.p}],hp:3};
 s.foes.push(other);releasePair(s,other,.02);const events=[];raise(s,.005,events);pass(s,.9,.005,events);
 assert.equal(s.hp,4);assert.equal(events.filter(e=>e.type==='returnLight'&&e.normalPulse).length,1);
 assert.deepEqual(events.filter(e=>e.type==='crownGuard').map(e=>e.owner),[e.id]);
 assert.equal(events.filter(e=>e.type==='hurt').length,1);
});

test('a second discharge with the same owner and timestamp cannot borrow the first discharge ward',()=>{
 const {s,e}=fixture();releasePair(s,e,0);const events=[];raise(s,.005,events);pass(s,.9,.005,events);
 assert.equal(s.hp,4);assert.equal(events.filter(e=>e.type==='returnLight'&&e.normalPulse).length,1);
 assert.equal(events.filter(e=>e.type==='crownGuard').length,1);assert.equal(events.filter(e=>e.type==='hurt').length,1);
});

test('remaining in the same raised stance does not passively ward the next ordinary volley',()=>{
 const {s,e}=fixture(),events=[];raise(s,.005,events);pass(s,.65,.005,events);assert.equal(s.hp,5);
 const before=events.length;releasePair(s,e,s.clock);pass(s,.75,.005,events);
 assert.equal(s.hp,4);assert.equal(events.slice(before).filter(e=>e.type==='crownGuard').length,0);
 assert.equal(events.filter(e=>e.type==='returnLight'&&e.normalPulse).length,1);
});

test('lowering the Crown by changing tools retains only the already earned discharge ward and leaves real melee damage intact',()=>{
 const {s}=fixture(),events=[];afterFirst(s,.005,events);assert.ok(journey.equip(s,'staff'));assert.equal(s.focus,false);
 const stone=journey.game({v:1,scene:'freightCut',intro:3,owned}).foes.find(e=>e.kind==='stone');
 s.foes.push({...stone,id:'constructed-melee',p:{x:12,y:9},face:'up',phase:'strike',since:s.clock,strikeAt:s.clock,until:s.clock+1,targets:[{...s.p}],connected:false});
 pass(s,.35,.005,events);assert.equal(s.hp,4);assert.equal(events.filter(e=>e.type==='hurt'&&e.kind==='stone').length,1);
 assert.equal(events.filter(e=>e.type==='crownGuard').length,1);
});

test('the ward still goes through the real cover/contact checks before a pulse can touch the hero',()=>{
 const {s}=fixture();afterFirst(s);let hits=0;const before=s.clock;s.clock+=.4;
 advancePulses(s,before,s.p,s.p,p=>p.x===12,()=>{hits++;return false;},{reflect:crown.reflectFieldPulse,guard:crown.guardFieldPulse});
 assert.equal(hits,0);assert.equal(s.events.filter(e=>e.type==='crownGuard').length,0);
 assert.ok(s.events.some(e=>e.type==='pulseLand'&&e.cover));
});

test('existing direct pulse callers that supply only reflection keep their old damage behavior',()=>{
 const {s}=fixture();s.clock=.2;journey.use(s);let hits=0,returns=0;
 for(let n=0;n<100;n++){const before=s.clock;s.clock+=.01;advancePulses(s,before,s.p,s.p,()=>false,()=>{hits++;return false;},{reflect:crown.reflectFieldPulse,returned:()=>{returns++;}});}
 assert.equal(hits,1);assert.equal(returns,1);assert.equal(s.events.filter(e=>e.type==='crownGuard').length,0);
});

test('separate successful facet turns can ward two overlapping discharges without overwriting the first earned ward',()=>{
 const {s,e}=fixture(),other={...e,id:'constructed-second-drone',p:{x:14,y:9},tip:{...s.p},targets:[{...s.p}],hp:3};
 s.foes.push(other);releasePair(s,other,.08);const events=[];afterFirst(s,.005,events);
 journey.pressDirection(s,'up','constructed-turn-up');journey.pressDirection(s,'right','constructed-turn-right');assert.equal(s.face,'right');
 pass(s,.9,.005,events);
 assert.equal(s.hp,5);assert.equal(s.immuneUntil,0);
 assert.equal(events.filter(e=>e.type==='returnLight'&&e.normalPulse).length,2);
 assert.deepEqual(new Set(events.filter(e=>e.type==='crownGuard').map(e=>e.owner)),new Set([e.id,other.id]));
 assert.equal(events.filter(e=>e.type==='crownGuard').length,2);
});

test('a three-round discharge keeps its actual final arrival bound and still returns only one projectile',()=>{
 const {s,e}=fixture();s.pulses=[];e.sentry=true;e.hp=1;e.targets=[{...s.p},{...s.p},{...s.p}];releasePair(s,e,0);
 assert.equal(s.pulses.length,3);assert.ok(s.pulses.every(p=>p.volley===s.pulses[0].volley));
 assert.equal(s.pulses[0].volley.end,Math.max(...s.pulses.map(p=>p.start+p.duration)));
 const events=[];raise(s,.005,events);pass(s,.9,.005,events);
 assert.equal(s.hp,5);assert.equal(events.filter(e=>e.type==='returnLight'&&e.normalPulse).length,1);
 assert.equal(events.filter(e=>e.type==='crownGuard').length,2);
});
