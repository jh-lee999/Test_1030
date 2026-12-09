import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,tick,quickBow,attack,use} from '../worldtree-journey.js';
import {hurtFoe} from '../worldtree-journey-combat.js';
import {FOE_HURT_SECONDS} from '../worldtree-foe-hurt.js';
import {STAFF} from '../worldtree-strikes.js';
import {DIRECTIONS} from '../worldtree-world.js';

// Authored stationary timing fixtures. Separate whole-save browser replays
// and the persistent normal-start campaign are not edited by these tests.
const intervals=[1/120,1/60,1/30,.1,.12];
const pass=(s,time,dt=1/120)=>{for(let left=time;left>1e-8;left-=dt)tick(s,Math.min(left,dt));};
const hits=s=>s.events.filter(e=>e.type==='foeHit'||e.type==='foeDown');
function encounter(face='right',hp=4){
 const s=game({v:1,scene:'works',p:{x:12,y:8},face,owned:['staff','bow','sword'],equipped:'sword',hp:4,purse:{gold:17,huntGold:17}});
 const e=s.foes.find(e=>e.kind==='drone'),[dx,dy]=DIRECTIONS[face];
 Object.assign(e,{p:{x:s.p.x+dx,y:s.p.y+dy},hp,spec:{...e.spec,hp},phase:'rest',since:0,until:99,awareness:null});s.foes=[e];return {s,e};
}
function settleDash(s,dt=1/120){for(let n=0;n<20&&(s.motion||s.dashLeft);n++)tick(s,dt);assert.equal(s.motion,null);assert.equal(s.dashLeft,0);}
function dashHit(s,dt=1/120){assert.ok(quickBow(s));pass(s,.18,dt);assert.equal(hits(s).filter(e=>e.cause==='bow').length,1);settleDash(s,dt);}

test('a real ground dash lets Z hit once through that ordinary target protection in all directions and frame intervals',()=>{
 for(const dt of intervals)for(const face of Object.keys(DIRECTIONS)){
  const {s,e}=encounter(face),before=progress(s);dashHit(s,dt);const originalUntil=e.hurtUntil;
  assert.equal(e.hp,3);assert.ok(attack(s));const start=s.clock;pass(s,.16,dt);
  assert.equal(e.hp,2);assert.deepEqual(hits(s).map(e=>e.cause),['bow','staff']);const contact=hits(s)[1];
  assert.equal(contact.linked,true);assert.ok(contact.t<originalUntil);assert.ok(contact.t-start>=STAFF.wind-1e-8);
  assert.equal(s.attackReady,start+STAFF.recovery);assert.equal(e.hurtUntil,contact.t+FOE_HURT_SECONDS);
  assert.equal(s.hp,before.hp);assert.deepEqual(progress(s).purse,before.purse);assert.equal(s.equipped,'sword');
 }
});

test('X can use the same earned ground contact for one ordinary Sword follow without changing its damage or equipment',()=>{
 for(const dt of intervals){
  const {s,e}=encounter();dashHit(s,dt);const until=e.hurtUntil;assert.ok(use(s));const start=s.clock;pass(s,.16,dt);
  assert.equal(e.hp,1);assert.deepEqual(hits(s).map(e=>[e.cause,e.power]),[['bow',1],['sword',2]]);
  assert.equal(hits(s)[1].linked,true);assert.ok(hits(s)[1].t<until);assert.equal(s.attackReady,start+STAFF.recovery);assert.equal(s.equipped,'sword');
 }
});

test('ground contact alone never attacks; additional taps pay full recovery and preserve pellet/body protection',()=>{
 const {s,e}=encounter('right',5);dashHit(s);assert.equal(s.melee,null);assert.equal(hits(s).length,1);
 assert.ok(attack(s));pass(s,.16);assert.equal(e.hp,3);const until=e.hurtUntil,ready=s.attackReady;
 assert.ok(attack(s));assert.equal(s.attackReady,ready);
 for(const cause of ['staff','sword','sling','collision','bow'])hurtFoe(s,e,1,'right',cause);
 assert.equal(e.hp,3);assert.equal(e.hurtUntil,until);assert.equal(hits(s).length,2);
 pass(s,ready-s.clock-.001);assert.equal(hits(s).length,2);pass(s,.14);assert.equal(e.hp,2);assert.equal(hits(s).filter(e=>e.linked).length,1);assert.ok(hits(s)[2].t-hits(s)[1].t>=FOE_HURT_SECONDS-1e-8);
});

test('a missed or shielded dash and a counter launch open no free melee contact',()=>{
 for(const kind of ['miss','shield','launch']){
  const {s,e}=encounter();
  if(kind==='miss')e.p={x:20,y:8};
  else Object.assign(e,{kind:kind==='shield'?'guard':'raccoon',phase:'wind',since:0,until:kind==='shield'?99:.3,face:'left',targets:[{...s.p}],tip:{...s.p}});
  assert.ok(quickBow(s));pass(s,.18);settleDash(s);assert.equal(s.lastMelee?.weapon==='bow',false);
  assert.ok(attack(s));assert.equal(s.melee.sequence.linked,false);
  if(kind==='shield'){assert.equal(e.hp,4);assert.ok(s.events.some(e=>e.type==='guardBlock'));}
  if(kind==='launch'){assert.ok(e.shove);assert.equal(e.phase,'tumble');assert.equal(e.hp,4);}
 }
});

test('real open Sentry and Warden body hits still keep their original protection instead of an ordinary link',()=>{
 for(const flag of ['sentry','warden']){
  const {s,e}=encounter('right',8);e[flag]=true;e.phase='resting';e.until=99;
  if(flag==='warden'){e.kind='pumpkin';e.openBudget=2;}
  dashHit(s);assert.equal(e.hp,7);const until=e.hurtUntil;assert.ok(attack(s));pass(s,.16);
  assert.equal(e.hp,7);assert.equal(e.hurtUntil,until);assert.equal(hits(s).length,1);assert.equal(s.melee.sequence.linked,false);
 }
});

test('a follow keeps real facing and reach, and an unstruck protected bystander cannot inherit the contact',()=>{
 const {s,e}=encounter();dashHit(s);const until=e.hurtUntil;
 const bystander={...e,id:'unstruck',p:{x:12,y:7},hurtAt:s.clock-.1,hurtUntil:s.clock+.32};s.foes.push(bystander);
 s.face='up';assert.ok(attack(s));pass(s,.16);
 assert.equal(e.hp,3);assert.equal(e.hurtUntil,until);assert.equal(bystander.hp,3);assert.equal(hits(s).length,1);assert.equal(s.melee.face,'up');
});

test('the hurt deadline and a normal whole reload both retire the temporary ground-dash opportunity',()=>{
 const a=encounter();dashHit(a.s);pass(a.s,a.e.hurtUntil-a.s.clock+.01);assert.ok(attack(a.s));pass(a.s,.14);
 assert.equal(a.e.hp,2);assert.equal(hits(a.s).filter(e=>e.linked).length,0);
 const b=encounter();dashHit(b.s);const saved=progress(b.s),loaded=game(saved);
 assert.deepEqual(progress(loaded),saved);assert.equal(loaded.lastMelee,undefined);assert.equal(loaded.melee,null);pass(loaded,.5);assert.equal(hits(loaded).length,0);
});

test('overlapping ordinary bodies each keep one earned follow, without a global or recursive protection bypass',()=>{
 const {s,e}=encounter(),second={...e,id:'overlap',p:{...e.p},spec:{...e.spec}};s.foes.push(second);
 assert.ok(quickBow(s));pass(s,.18);assert.deepEqual([e.hp,second.hp],[3,3]);
 assert.ok(attack(s));pass(s,.16);assert.deepEqual([e.hp,second.hp],[2,2]);assert.equal(hits(s).filter(e=>e.linked).length,2);
 const ready=s.attackReady;assert.ok(use(s));pass(s,ready-s.clock-.001);assert.deepEqual([e.hp,second.hp],[2,2]);pass(s,.14);assert.deepEqual([e.hp,second.hp],[0,0]);assert.equal(hits(s).filter(e=>e.linked).length,2);assert.equal(s.hp,4);assert.equal(s.purse.gold,17);
});
