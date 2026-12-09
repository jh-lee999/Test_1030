import test from 'node:test';
import assert from 'node:assert/strict';
import {game,tick,attack,use,equip,progress} from '../worldtree-journey.js';
import {staffPose} from '../worldtree-staff-melee-art.js';
import {FOE_HURT_SECONDS} from '../worldtree-foe-hurt.js';
import {STAFF} from '../worldtree-strikes.js';

// Isolated stationary timing fixtures, not edited live or earned campaigns.
const logs=new WeakMap();
function events(s){let a=logs.get(s);if(!a){a={seen:new WeakSet(),all:[]};logs.set(s,a);}for(const e of s.events)if(!a.seen.has(e)){a.seen.add(e);a.all.push(e);}return a.all;}
const pass=(s,time,dt=1/120)=>{events(s);for(let left=time;left>1e-8;left-=dt){tick(s,Math.min(left,dt));events(s);}};
const hits=s=>events(s).filter(e=>e.type==='foeHit'||e.type==='foeDown');
function fixture(){
 const s=game({v:1,scene:'works',p:{x:12,y:8},face:'right',owned:['staff','bow','sword','rope'],equipped:'sword',hp:4,purse:{gold:17,huntGold:17}});
 const e=s.foes.find(e=>e.kind==='drone');Object.assign(e,{p:{x:13,y:8},ends:[{x:13,y:8},{x:13,y:8}],hp:8,spec:{...e.spec,hp:8},phase:'rest',since:0,until:99});s.foes=[e];return {s,e};
}
test('the first actual contact stays visible before an early opposite-weapon follow',()=>{
 for(const dt of [1/120,1/30,.1,.12]){
  const {s}=fixture();assert.ok(attack(s));pass(s,.02,dt);assert.ok(use(s));pass(s,.145-s.clock,dt);
  assert.equal(hits(s).length,1);assert.equal(s.melee.weapon,'staff');assert.equal(staffPose(s.melee,s.clock).frame,6,'show the first whole-body contact pose');
  pass(s,.35-s.clock,dt);const h=hits(s);assert.equal(h.length,2);assert.deepEqual(h.map(e=>e.cause),['staff','sword']);assert.ok(h[1].t-h[0].t>=STAFF.wind+.05);assert.ok(h[1].t-h[0].t<FOE_HURT_SECONDS);
 }
});
test('three rapid alternating taps retain a normal third attack after the linked recovery',()=>{
 for(const dt of [1/120,1/30,.1,.12]){
  const {s,e}=fixture(),saved=progress(s);assert.ok(attack(s));pass(s,.02,dt);assert.ok(use(s));pass(s,.02,dt);assert.ok(attack(s));
  pass(s,.36-s.clock,dt);assert.equal(hits(s).length,2);const ready=s.attackReady;pass(s,ready-s.clock-.001,dt);assert.equal(hits(s).length,2);
  pass(s,.14,dt);const h=hits(s);assert.deepEqual(h.map(e=>e.cause),['staff','sword','staff']);assert.deepEqual(h.map(e=>!!e.linked),[false,true,false]);assert.ok(h[2].t-h[1].t>=FOE_HURT_SECONDS-1e-8);
  assert.equal(e.hp,4);assert.equal(s.hp,saved.hp);assert.deepEqual(progress(s).purse,saved.purse);
 }
});
test('a repeated same-weapon tap is remembered without shortening recovery or hurt protection',()=>{
 const {s}=fixture();assert.ok(attack(s));pass(s,.02);assert.ok(attack(s));pass(s,.52);assert.equal(hits(s).length,1);pass(s,.03);
 const h=hits(s);assert.equal(h.length,2);assert.ok(h[1].t-h[0].t>=STAFF.recovery-1e-8);assert.ok(h.every(e=>!e.linked));
});
test('the bounded continuation keeps the next input and only replaces the later tail',()=>{
 const {s}=fixture();assert.ok(attack(s));pass(s,.02);assert.ok(use(s));assert.ok(attack(s));assert.ok(use(s));pass(s,1.3);
 const h=hits(s);assert.deepEqual(h.map(e=>e.cause),['staff','sword','sword']);assert.deepEqual(h.map(e=>!!e.linked),[false,true,false]);assert.equal(events(s).filter(e=>e.type==='staffWind'||e.type==='swordWind').length,3);
});
test('recovery keeps the original whole-body stance until the next normal attack can start',()=>{
 const {s}=fixture();assert.ok(attack(s));pass(s,.37);assert.ok(s.melee);assert.equal(staffPose(s.melee,s.clock).frame,7);pass(s,.07);assert.equal(s.melee,null);
});
test('changing equipment cancels both pending continuations, while a whiff still pays full intervals',()=>{
 const a=fixture();attack(a.s);pass(a.s,.02);use(a.s);attack(a.s);equip(a.s,'rope');pass(a.s,1.2);assert.equal(hits(a.s).length,1);assert.equal(events(a.s).filter(e=>e.type==='swordWind').length,0);
 const b=fixture();b.s.foes=[];attack(b.s);pass(b.s,.02);use(b.s);attack(b.s);pass(b.s,1.2);const w=events(b.s).filter(e=>e.type==='staffWind'||e.type==='swordWind');assert.equal(w.length,3);assert.ok(w[1].t-w[0].t>=STAFF.recovery-1e-8);assert.ok(w[2].t-w[1].t>=STAFF.recovery-1e-8);assert.equal(hits(b.s).length,0);
});
test('a continued swing uses the existing recovery cell before raising the same body again',()=>{
 const fresh={start:0,weapon:'staff'},continued={...fresh,continued:true};
 assert.equal(staffPose(fresh,.02).frame,5);assert.equal(staffPose(continued,.02).frame,7);assert.equal(staffPose(continued,.06).frame,5);assert.equal(staffPose(continued,STAFF.wind+.01).frame,6);
});
