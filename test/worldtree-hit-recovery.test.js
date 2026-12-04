import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,attack,walk,tick} from '../worldtree-journey.js';
import {hurtFoe,staffStrike} from '../worldtree-journey-combat.js';
import {STAFF} from '../worldtree-strikes.js';
import {FOE_HURT_SECONDS,SENTRY_HURT_SECONDS,foeInvulnerable,foeHitAlpha,foeHitRecoil} from '../worldtree-foe-hurt.js';
import {strikeUros} from '../worldtree-uros.js';

const pass=(s,time,dt=1/60)=>{for(let left=time;left>1e-8;left-=dt)tick(s,Math.min(left,dt));};
function duel(){
 const s=game({v:1,scene:'highpass',p:{x:11,y:8},face:'left',owned:['staff','bow'],equipped:'bow'}),e=s.foes[0];
 // Deliberately controlled contact fixture, not an authored encounter win.
 s.foes=[e];Object.assign(e,{p:{x:10,y:8},phase:'wind',since:0,until:5,face:'down',tip:{x:10,y:9},targets:[{x:10,y:9}]});
 return {s,e};
}
test('quick staff swings start again after .28 seconds, hit at .06, and never add a second contact in one swing',()=>{
 for(const dt of [1/120,1/30,.1]){
  const {s,e}=duel();assert.ok(attack(s));pass(s,STAFF.wind-.001,dt);assert.equal(e.hp,4);
  pass(s,.002,dt);assert.equal(e.hp,3);assert.ok(foeInvulnerable(e,s.clock));
  pass(s,STAFF.recovery-s.clock-.001,dt);assert.equal(attack(s),false);
  pass(s,.002,dt);assert.ok(attack(s));pass(s,STAFF.wind+.001,dt);assert.equal(e.hp,3,'the fast follow-up is inside the same target’s protection');
  assert.equal(s.events.filter(e=>e.type==='foeHit').length,1);assert.equal(e.until,5);assert.deepEqual(e.targets,[{x:10,y:9}]);
  pass(s,STAFF.recovery-STAFF.wind,dt);assert.ok(attack(s));pass(s,STAFF.wind+.001,dt);assert.equal(e.hp,2);
  assert.equal(s.events.filter(e=>e.type==='foeHit').length,2);assert.deepEqual(s.owned,['staff','bow']);assert.equal(s.equipped,'bow');
 }
});
test('protection is per actor across staff, pellets and body collisions; ignored contacts do not extend it or award a drop',()=>{
 for(const cause of ['staff','sling','sword','collision']){
  const {s,e}=duel(),other={...e,id:'other',p:{x:10,y:7}};s.foes.push(other);
  assert.ok(hurtFoe(s,e,1,'left','staff'));const until=e.hurtUntil;
  for(const t of [.01,.10,FOE_HURT_SECONDS-.001]){
   s.clock=t;assert.ok(hurtFoe(s,e,99,'left',cause));assert.equal(e.hp,3);assert.equal(e.hurtUntil,until);
   assert.equal(s.purse.drops.size,0);assert.equal(s.cleared.size,0);
  }
  assert.ok(hurtFoe(s,other,1,'left',cause));assert.equal(other.hp,3,'a neighbouring enemy has its own recovery');
  s.clock=until;assert.ok(hurtFoe(s,e,1,'left',cause));assert.equal(e.hp,2);assert.equal(e.hurtUntil,until+FOE_HURT_SECONDS);
 }
});
test('a moving swing can meet an enemy after its first contact instant, at different frame rates, without repeated damage',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=game({v:1,scene:'works',p:{x:10,y:9},face:'up',owned:['staff']}),e=s.foes[0];
  assert.ok(walk(s,'up'));assert.ok(attack(s));pass(s,STAFF.wind,dt);assert.equal(e.hp,2,'still outside the unchanged reach at first contact');
  pass(s,STAFF.active-STAFF.wind,dt);assert.equal(e.hp,1,'the walking feet enter reach during the same short sweep');
  const at=e.hitAt;pass(s,.12,dt);assert.equal(e.hp,1);assert.equal(e.hitAt,at);assert.equal(s.events.filter(e=>e.type==='foeHit').length,1);
 }
});
test('one sweep contacts each body once, including armour; an immune contact cannot be retried after its protection ends mid-swing',()=>{
 const {s,e}=duel(),seen=new Set();hurtFoe(s,e,1,'left','staff');s.clock=FOE_HURT_SECONDS-.01;
 staffStrike(s,s.p,'left',()=>false,seen);assert.ok(seen.has(e.id));const hp=e.hp;s.clock+=.02;staffStrike(s,s.p,'left',()=>false,seen);assert.equal(e.hp,hp);
 e.kind='guard';e.face='right';seen.clear();staffStrike(s,s.p,'left',()=>false,seen);staffStrike(s,s.p,'left',()=>false,seen);
 assert.equal(s.events.filter(e=>e.type==='guardBlock').length,1);
});
test('a shield contact never starts damage protection, and an immune target cannot be launched by a staff counter',()=>{
 const {s,e}=duel();Object.assign(e,{kind:'guard',phase:'wind',face:'right'});
 hurtFoe(s,e,1,'left','staff');assert.equal(e.hp,4);assert.equal(e.hurtUntil,undefined);
 e.face='left';hurtFoe(s,e,1,'left','staff');assert.equal(e.hp,3);
 Object.assign(e,{kind:'raider',face:'right',until:.15});s.clock=.06;
 staffStrike(s,s.p,'left',()=>false);assert.equal(e.hp,3);assert.equal(e.shove,undefined);assert.equal(e.until,.15);
});
test('sentry keeps its longer protection; ordinary enemy movement and the player’s escape remain live during recovery',()=>{
 const {s,e}=duel();hurtFoe(s,e,1,'left','staff');const target={...e.targets[0]},due=e.until;
 assert.ok(walk(s,'down'));pass(s,.18);assert.deepEqual(s.p,{x:11,y:9});assert.ok(foeInvulnerable(e,s.clock));assert.equal(e.until,due);assert.deepEqual(e.targets,[target]);
 e.sentry=true;e.phase='resting';s.clock=e.hurtUntil;hurtFoe(s,e,1,'left','staff');assert.ok(Math.abs(e.hurtUntil-s.clock-SENTRY_HURT_SECONDS)<1e-8);
});
test('the same damage interval drives all enemy blinking and steady reduced-motion feedback; rendering consumes no recovery',()=>{
 const {s,e}=duel();hurtFoe(s,e,1,'left','staff');const before=structuredClone(e),values=[];
 for(const age of [0,.08,.14,.20,.26,.32,.38]){
  values.push(foeHitAlpha(e,age));assert.equal(foeInvulnerable(e,age),true);
  assert.equal(foeHitAlpha(e,age,true),age<.06?1:.65);
 }
 assert.ok(values.includes(.45)&&values.includes(1));assert.equal(foeHitAlpha(e,FOE_HURT_SECONDS),1);
 assert.deepEqual(foeHitRecoil(e,0),{x:-6,y:0});assert.deepEqual(foeHitRecoil(e,.18),{x:-0,y:0});
 assert.deepEqual(foeHitRecoil({...e,kind:'drone'},0),{x:-0,y:0},'drone flinch/blink leaves the real barrel/aim origin aligned');
 assert.deepEqual(foeHitRecoil(e,0,true),{x:-0,y:0});assert.deepEqual(e,before);
});
test('Uros shares post-hit protection without spending another opening hit or producing false shield feedback',()=>{
 const owned=['staff','bow','sword','rope','shroud','crown'];
 const s=game({v:1,scene:'heartwell',owned,equipped:'crown',court:{met:true,glass:true,procession:true},witch:{ring:true,ties:['reeds','rootspan']},root:{altar:true,shown:true,valve:'north',cooled:true,crossed:true}}),b=s.uros;
 Object.assign(b,{phase:'open',since:0,until:3});assert.ok(strikeUros(s,1,b.p,()=>{}));assert.equal(b.hp,7);assert.equal(b.openHits,1);
 s.clock=.2;assert.ok(strikeUros(s,1,b.p,()=>{}));assert.equal(b.hp,7);assert.equal(b.openHits,1);assert.equal(s.events.filter(e=>e.type==='urosShield').length,0);
 s.clock=FOE_HURT_SECONDS;strikeUros(s,1,b.p,()=>{});assert.equal(b.hp,6);assert.equal(b.openHits,2);
 assert.equal(s.events.filter(e=>e.type==='urosHit').length,2);const saved=progress(s),resumed=game(saved);assert.deepEqual(progress(resumed),saved);assert.equal(resumed.uros.hurtUntil,undefined);
});
