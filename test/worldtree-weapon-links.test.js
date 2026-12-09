import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,tick,attack,use,equip} from '../worldtree-journey.js';
import {hurtFoe} from '../worldtree-journey-combat.js';
import {FOE_HURT_SECONDS} from '../worldtree-foe-hurt.js';
import {STAFF} from '../worldtree-strikes.js';

// Explicit stationary timing fixtures. Whole-earned-save browser and retained
// campaign input are separate evidence; these do not modify a live campaign.
const pass=(s,time,dt=1/120)=>{for(let left=time;left>1e-8;left-=dt)tick(s,Math.min(left,dt));};
function fixture(hp=3){
 const s=game({v:1,scene:'works',p:{x:13,y:8},face:'right',owned:['staff','bow','sword','rope'],equipped:'sword',hp:4,purse:{gold:17,huntGold:17}});
 const e=s.foes.find(e=>e.kind==='drone');Object.assign(e,{p:{x:14,y:8},ends:[{x:14,y:8},{x:14,y:8}],hp,spec:{...e.spec,hp},phase:'rest',since:0,until:99});s.foes=[e];return {s,e};
}
const hits=s=>s.events.filter(e=>e.type==='foeHit'||e.type==='foeDown');

test('a fast Staff then Sword tap waits for the real first contact and links one second hit through ordinary protection',()=>{
 for(const dt of [1/120,1/30,.1]){
  const {s,e}=fixture();assert.ok(attack(s));pass(s,.025,dt);assert.ok(use(s));
  assert.equal(e.hp,3);assert.equal(s.melee.weapon,'staff');
  pass(s,.65,dt);const events=hits(s);assert.deepEqual(events.map(e=>e.cause),['staff','sword']);assert.deepEqual(events.map(e=>e.power),[1,2]);
  assert.equal(events[0].linked,undefined);assert.equal(events[1].linked,true);assert.ok(events[1].t-events[0].t<FOE_HURT_SECONDS);
  assert.ok(events[1].t-events[0].t>=STAFF.wind-1e-8);assert.equal(e.hp,0);assert.equal(events.filter(e=>e.type==='foeDown').length,1);
  assert.equal(s.hp,4);assert.equal(s.purse.gold,17);assert.equal(s.purse.drops.size,1);
 }
});

test('Sword then Staff also links, and a deliberate opposite tap after contact works without an early queued tap',()=>{
 for(const early of [true,false]){
  const {s,e}=fixture();assert.ok(use(s));pass(s,early?.025:.16);assert.ok(attack(s));pass(s,.65);
  assert.equal(e.hp,0);assert.deepEqual(hits(s).map(e=>e.cause),['sword','staff']);assert.equal(hits(s)[1].linked,true);
 }
});

test('a link pays full recovery and cannot arm a third fast melee, while a normal later attack remains available',()=>{
 const {s,e}=fixture(4);assert.ok(use(s));pass(s,.02);assert.ok(attack(s));pass(s,.34);
 assert.equal(e.hp,1);assert.equal(hits(s).length,2);const ready=s.attackReady;
 assert.ok(use(s),'remember the tap without an early third hit');assert.equal(s.attackReady,ready);pass(s,ready-s.clock-.001);assert.equal(hits(s).length,2);
 pass(s,.14);assert.equal(e.hp,0);assert.equal(hits(s).filter(e=>e.linked).length,1);
});

test('same-weapon taps, sling pellets and collisions keep the original protection and never refresh it',()=>{
 const {s,e}=fixture(4);assert.ok(attack(s));pass(s,.14);const until=e.hurtUntil;
 assert.ok(attack(s));hurtFoe(s,e,1,'right','staff');hurtFoe(s,e,1,'right','sling');hurtFoe(s,e,2,'right','collision');
 assert.equal(e.hp,3);assert.equal(e.hurtUntil,until);assert.equal(hits(s).length,1);
 pass(s,.40);assert.equal(hits(s).length,1);pass(s,.03);assert.equal(e.hp,2);assert.equal(hits(s)[1].linked,undefined);assert.ok(hits(s)[1].t-hits(s)[0].t>=STAFF.recovery-1e-8);
 const b=fixture(4);attack(b.s);pass(b.s,.14);assert.ok(use(b.s));hurtFoe(b.s,b.e,1,'right','sling');assert.equal(b.e.hp,3);pass(b.s,.2);assert.equal(b.e.hp,1);assert.equal(hits(b.s)[1].linked,true);
});

test('whiffed and shielded openers cannot turn the second tap into an early attack',()=>{
 for(const blocked of [false,true]){
  const {s,e}=fixture();if(blocked)Object.assign(e,{kind:'guard',face:'left',phase:'wind',since:0,until:99,targets:[{...s.p}],tip:{...s.p}});else s.foes=[];
  assert.ok(attack(s));pass(s,.02);assert.ok(use(s));pass(s,.35);
  assert.equal(hits(s).length,0);assert.equal(s.events.filter(e=>e.type==='swordWind').length,0);assert.ok(s.lastMelee.follow);
  if(blocked)assert.equal(e.hp,3);assert.ok(use(s));pass(s,.1);
  const normal=s.events.filter(e=>e.type==='swordWind');assert.equal(normal.length,1);assert.ok(normal[0].t>=STAFF.recovery);assert.equal(s.melee.sequence.linked,false);
 }
});

test('actual open hits on the three protected encounters cannot arm the ordinary weapon link',()=>{
 for(const kind of ['sentry','guardian','warden']){
  const {s,e}=fixture(8);e[kind]=true;e.phase=kind==='guardian'?'stun':'resting';e.until=99;
  if(kind==='guardian')e.kind='stone';if(kind==='warden'){e.kind='pumpkin';e.openBudget=2;}
  assert.ok(attack(s));pass(s,.02);assert.ok(use(s));pass(s,.35);
  assert.equal(hits(s).length,1);assert.ok(e.hp<8);assert.equal(s.events.filter(e=>e.type==='swordWind').length,0);pass(s,.1);
  assert.equal(s.melee.sequence.linked,false,'an elite can only receive the ordinary fully recovered next swing');
 }
});

test('changing equipment cancels a pending follow, and a changed aim keeps the real weapon reach instead of homing',()=>{
 const a=fixture();assert.ok(attack(a.s));pass(a.s,.02);assert.ok(use(a.s));equip(a.s,'rope');pass(a.s,.35);
 assert.equal(hits(a.s).length,1);assert.equal(a.s.events.filter(e=>e.type==='swordWind').length,0);
 const b=fixture();assert.ok(attack(b.s));pass(b.s,.14);b.s.face='up';assert.ok(use(b.s));pass(b.s,.14);
 assert.equal(b.e.hp,2);assert.equal(hits(b.s).length,1);assert.equal(b.s.melee.face,'up');
});

test('a whole ordinary reload retains earned player data but never resumes a queued or armed follow',()=>{
 const {s}=fixture();assert.ok(attack(s));pass(s,.02);assert.ok(use(s));const saved=progress(s),loaded=game(saved);
 assert.deepEqual(progress(loaded),saved);assert.equal(loaded.melee,null);assert.equal(loaded.lastMelee,undefined);pass(loaded,.7);
 assert.equal(hits(loaded).length,0);assert.equal(loaded.hp,4);assert.equal(loaded.purse.gold,17);
});
