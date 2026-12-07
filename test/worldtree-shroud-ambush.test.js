import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,tick,walk,attack,quickBow,use} from '../worldtree-journey.js';
import {hurtFoe} from '../worldtree-journey-combat.js';
import {SHROUD_AMBUSH,shroudAmbushTargets} from '../worldtree-treasure-growth.js';
import {FOE_HURT_SECONDS} from '../worldtree-foe-hurt.js';

// Authored timing fixtures. The approach uses actual sight, walking, staff
// contact and dash simulation; separate whole-earned-save browser play follows.
const pass=(s,t,dt=1/120)=>{for(let left=t;left>1e-8;left-=dt)tick(s,Math.min(left,dt));};
function approach({upgrade=true,extra=false,dt=1/120,startOnly=false}={}){
 const s=game({v:1,scene:'works',p:{x:11,y:8},face:'right',owned:['staff','bow','sword','rope','shroud'],
  upgrades:upgrade?['shroud']:[],equipped:'shroud',worn:true,witch:{ring:true,ties:['reeds']}});
 const e=s.foes.find(e=>e.kind==='drone');
 Object.assign(e,{p:{x:13,y:8},ends:[{x:13,y:8},{x:13,y:8}],hp:3,phase:'rest',until:99,awareness:null});s.foes=[e];
 if(extra)s.foes.push({...e,id:'authored-neighbour',p:{x:13,y:9},ends:[{x:13,y:9},{x:13,y:9}],spec:{...e.spec}});
 if(startOnly)return {s,e};
 pass(s,.5,dt);assert.equal(e.awareness,null,'the real shroud hides the initial two-tile approach');
 assert.ok(walk(s,'right'));pass(s,.2,dt);assert.deepEqual(s.p,{x:12,y:8});
 pass(s,.14,dt); // allow the patrol's real 0.12-second look cadence to observe the close step
 assert.ok(e.awareness?.visible,'the patrol actually notices the final close step');
 assert.ok(s.clock-e.awareness.noticedAt<=SHROUD_AMBUSH.noticeGrace);
 return {s,e};
}

test('an earned cloak turns a real hidden approach into one two-damage staff contact and a legal dash finish',()=>{
 for(const dt of [1/120,1/60,.1]){
  const {s,e}=approach({dt}),before=progress(s);assert.ok(attack(s));assert.equal(s.worn,false);
  pass(s,.119,dt);assert.equal(e.hp,3,'the existing two-hand windup still precedes damage');
  pass(s,.021,dt);assert.equal(e.hp,1);assert.equal(s.events.filter(a=>a.ambush).length,1);
  assert.equal(s.events.filter(a=>a.type==='foeHit').length,1);assert.ok(Math.abs(e.hurtUntil-e.hurtAt-FOE_HURT_SECONDS)<1e-8);
  assert.equal(s.purse.gold,before.purse.gold);assert.ok(quickBow(s));pass(s,.8,dt);
  assert.equal(e.hp,0);assert.equal(s.events.filter(a=>a.type==='finishImpact').length,1);assert.equal(s.events.filter(a=>a.type==='foeDown').length,1);
 }
});

test('ordinary cloth and a patrol that already remembers Butter retain ordinary staff damage even after concealment',()=>{
 for(const condition of ['unrefined','remembered','seen']){
  const {s,e}=approach({upgrade:condition!=='unrefined'});
  if(condition!=='unrefined')pass(s,SHROUD_AMBUSH.noticeGrace+.05);
  if(condition==='remembered'){
   assert.ok(walk(s,'left'));pass(s,.34);use(s);pass(s,.31);use(s);pass(s,.5);
   assert.equal(e.awareness.visible,false);assert.equal(e.awareness.mode,'hunt');assert.equal(shroudAmbushTargets(s),null);
   assert.ok(walk(s,'right'));pass(s,.34);
  }
  assert.equal(shroudAmbushTargets(s),null);assert.ok(attack(s));pass(s,.15);assert.equal(e.hp,2);assert.ok(!s.events.some(a=>a.ambush));
 }
});

test('a genuinely unseen moving approach can attack immediately without an invisible charging timer',()=>{
 const {s,e}=approach({startOnly:true});assert.ok(walk(s,'right'));assert.ok(attack(s));pass(s,.14);
 assert.equal(e.hp,1);assert.equal(s.events.filter(a=>a.ambush).length,1);assert.equal(s.worn,false);
});

test('the first reachable body gets the ambush; neighbouring bodies and later swings do not receive a damage aura',()=>{
 const {s,e}=approach({extra:true}),other=s.foes[1];s.foes.reverse();assert.ok(attack(s));pass(s,.15);
 assert.equal(e.hp,1);assert.equal(other.hp,2);assert.equal(s.events.filter(a=>a.ambush).length,1);
 pass(s,.4);assert.ok(attack(s));pass(s,.15);assert.equal(other.hp,1);assert.equal(s.events.filter(a=>a.ambush).length,1);
});

test('a protected body cannot take an extra stealth hit or refresh its original protection',()=>{
 const {s,e}=approach();hurtFoe(s,e,1,'right','staff');const until=e.hurtUntil;
 assert.ok(attack(s));pass(s,.15);assert.equal(e.hp,2);assert.equal(e.hurtUntil,until);assert.ok(!s.events.some(a=>a.ambush));
});

test('a frontal shield blocks stealth, and the three authored armoured encounters cannot become ambush targets',()=>{
 const {s,e}=approach();Object.assign(e,{kind:'guard',face:'left',phase:'wind',until:99,targets:[{...s.p}],tip:{...s.p}});
 assert.ok(attack(s));pass(s,.15);assert.equal(e.hp,3);assert.ok(s.events.some(a=>a.type==='guardBlock'));assert.ok(!s.events.some(a=>a.ambush));
 for(const kind of ['sentry','guardian','warden']){
  const {s,e}=approach();e[kind]=true;assert.equal(shroudAmbushTargets(s),null);
 }
});

test('a timed normal counter keeps its body launch instead of stacking stealth damage on the same contact',()=>{
 const {s,e}=approach();Object.assign(e,{kind:'pumpkin',face:'left',phase:'wind',since:s.clock-.5,until:s.clock+.2,tip:{...s.p},targets:[{...s.p},{x:11,y:8}]});
 assert.ok(attack(s));pass(s,.15);assert.equal(e.hp,3);assert.equal(e.phase,'tumble');assert.equal(s.events.filter(a=>a.type==='rebound').length,1);assert.ok(!s.events.some(a=>a.ambush));
});

test('reload retains the earned upgrade and wounds without retaining a pending stealth swing or granting a free hit',()=>{
 const {s,e}=approach();assert.ok(attack(s));const saved=progress(s),loaded=game(saved);
 assert.ok(loaded.upgrades.has('shroud'));assert.equal(loaded.melee,null);assert.equal(loaded.worn,false);assert.equal(shroudAmbushTargets(loaded),null);
 assert.deepEqual(progress(loaded),saved);assert.equal(e.hp,3);assert.ok(!loaded.events.some(a=>a.ambush));
});
