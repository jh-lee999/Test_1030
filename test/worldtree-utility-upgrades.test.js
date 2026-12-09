import test from 'node:test';import assert from 'node:assert/strict';
import {game,progress,tick,quickBow,pressDirection,use,equip,attack,nearby,blocked} from '../worldtree-journey.js';
import {staffStrike,advanceField,prizeFor} from '../worldtree-journey-combat.js';
import {releasePair,advancePulses} from '../worldtree-patrol.js';
import {reflectFieldPulse,crownReturnReady} from '../worldtree-crown-return.js';
import {ropeLootTarget,ropeLootPosition,useRopeLoot} from '../worldtree-rope-loot.js';
import {ropeTarget} from '../worldtree-witch.js';
const owned=['staff','bow','sword','rope','shroud','crown'];
const advance=(s,n,dt=.01)=>{for(let left=n;left>1e-8;){const step=Math.min(dt,left);tick(s,step);left-=step;}};

test('refined bow bends a real ground dash at a joint once, with the original four steps and one cooldown',()=>{
 for(const dt of [1/120,1/60,1/30,.1])for(const upgraded of [false,true]){
  const s=game({v:1,scene:'hub',p:{x:12,y:10},face:'right',owned,upgrades:upgraded?['bow']:[]});s.foes=[];
  assert.ok(quickBow(s));const deadline=s.dashReady;advance(s,.02,dt);pressDirection(s,'up',1);advance(s,.18,dt);
  assert.equal(s.events.filter(e=>e.type==='dash').length,1);assert.equal(s.dashReady,deadline);
  if(upgraded){assert.deepEqual(s.p,{x:13,y:7});assert.equal(s.events.filter(e=>e.type==='dashBend').length,1);assert.equal(s.dashLeft,0);assert.equal(s.motion,null);}
  else{assert.equal(s.p.x,16);assert.equal(s.events.filter(e=>e.type==='dashBend').length,0);}
 }
 const s=game({v:1,scene:'hub',p:{x:12,y:10},face:'right',owned,upgrades:['bow']});s.foes=[];quickBow(s);advance(s,.02);pressDirection(s,'up',1);advance(s,.04);pressDirection(s,'left',2);advance(s,.12);assert.equal(s.events.filter(e=>e.type==='dashBend').length,1);assert.equal(s.p.x,13,'a second bend cannot add a new leg');
});

test('a refined gap dash cannot bend in flight, and a ground bend cannot finish inside the secret-room gap',()=>{
 const seed={v:1,scene:'secretBow',p:{x:12,y:11},face:'up',owned,upgrades:['bow'],secrets:{found:['bow']}};
 for(const elapsed of [.015,.045,.075]){
  const s=game(seed);quickBow(s);advance(s,elapsed);pressDirection(s,'right',1);for(let n=0;n<100&&(s.motion?.dash||s.dashLeft);n++)advance(s,.005);assert.equal(s.events.filter(e=>e.type==='dashBend').length,0);assert.deepEqual(s.p,{x:12,y:7});assert.equal(blocked(s,s.p),false);
 }
 const s=game({...seed,scene:'gallery',p:{x:8,y:9},face:'up',latches:['practice']});s.foes=[];assert.equal(blocked(s,s.p),false);quickBow(s);advance(s,.02);pressDirection(s,'right',1);advance(s,.3);assert.equal(blocked(s,s.p),false,'redirecting toward a real gap must stop at its bank');
});

test('a late ground bend still stops at the actual hub sign instead of gaining a free final step through cover',()=>{
 const s=game({v:1,scene:'hub',p:{x:12,y:10},face:'right',owned,upgrades:['bow']});s.foes=[];assert.ok(blocked(s,{x:15,y:9}));
 quickBow(s);advance(s,.11);pressDirection(s,'up',1);advance(s,.4);assert.deepEqual(s.p,{x:15,y:10});assert.equal(s.motion,null);assert.equal(s.dashLeft,0);assert.equal(s.events.filter(e=>e.type==='dash').length,1);
});

test('refined staff spends a frontal shield hit to open an ordinary guard, not deal bonus damage or bypass elite armor',()=>{
 for(const upgraded of [false,true]){
  const s=game({v:1,scene:'works',p:{x:12,y:8},face:'right',owned,upgrades:upgraded?['staff']:[]}),e=s.foes.find(e=>e.kind==='guard');s.foes=[e];Object.assign(e,{p:{x:13,y:8},face:'left',phase:'wind',since:0,until:2,hp:3});
  staffStrike(s,s.p,'right',()=>false);assert.equal(e.hp,3);
  if(upgraded){assert.equal(e.phase,'stun');assert.equal(s.events.filter(e=>e.type==='guardBreak').length,1);s.clock+=.13;staffStrike(s,s.p,'right',()=>false);assert.equal(e.hp,2,'the second actual contact can use the opening');}
  else{assert.equal(e.phase,'wind');assert.ok(s.events.some(e=>e.type==='guardBlock'));}
 }
 for(const elite of ['sentry','guardian','warden']){
  const s=game({v:1,scene:'works',p:{x:12,y:8},face:'right',owned,upgrades:['staff']}),e=s.foes.find(e=>e.kind==='guard');
  s.foes=[e];Object.assign(e,{[elite]:true,p:{x:13,y:8},face:'left',phase:'wind',since:0,until:2,hp:3,openBudget:0});
  staffStrike(s,s.p,'right',()=>false);assert.equal(e.hp,3);assert.equal(e.phase,'wind');assert.equal(s.events.some(e=>e.type==='guardBreak'),false);assert.ok(s.events.some(e=>e.type==='guardBlock'));
 }
});

function loot(upgraded=true){
 const s=game({v:1,scene:'works',p:{x:12,y:8},face:'right',owned,equipped:'rope',upgrades:upgraded?['rope']:[]});s.foes=[];
 s.cleared.add('yard');s.purse.drops.set('yard',{x:15,y:8});return s;
}
test('refined rope visibly retrieves a real drop, pays the shared ledger once and preserves a mid-pull reload without granting loot',()=>{
 const s=loot(),initial=progress(s),gold=s.purse.gold;assert.equal(nearby(s)?.kind,'ropeLoot');assert.ok(use(s));assert.equal(s.purse.gold,gold);advance(s,.18);assert.ok(s.lootRope);
 const before=structuredClone(s),drawn=ropeLootPosition(s,'yard',s.purse.drops.get('yard'));assert.ok(drawn.x>12&&drawn.x<15);assert.deepEqual(s,before,'drawing never moves the actual saved drop');
 const resumed=game(progress(s));assert.equal(resumed.purse.gold,gold);assert.equal(resumed.lootRope,undefined);assert.deepEqual(resumed.purse.drops.get('yard'),{x:15,y:8});
 advance(s,.5);assert.equal(s.purse.gold,gold+prizeFor('yard').gold);assert.equal(s.purse.drops.has('yard'),false);assert.ok(s.purse.paid.has('yard'));advance(s,1);assert.equal(s.purse.gold,gold+prizeFor('yard').gold);assert.deepEqual(progress(game(progress(s))),progress(s));
 const base=loot(false);assert.notEqual(nearby(base)?.kind,'ropeLoot');assert.ok(use(base));advance(base,1);assert.equal(base.purse.gold,initial.purse.gold);assert.ok(base.purse.drops.has('yard'));
});

test('rope cannot collect other scenes, behind the player, through cover or after losing its real target',()=>{
 const s=loot();assert.equal(ropeLootTarget(s,p=>p.x===14),null);s.face='left';assert.equal(ropeLootTarget(s,()=>false),null);s.face='right';s.purse.drops.clear();s.purse.drops.set('canal-drone',{x:14,y:8});assert.equal(ropeLootTarget(s,()=>false),null);
 const pending=loot();use(pending);pending.purse.drops.clear();advance(pending,.5);assert.equal(pending.lootRope,null);assert.equal(pending.purse.gold,0);
 const switched=loot();use(switched);equip(switched,'sword');advance(switched,.5);assert.equal(switched.lootRope,null);assert.ok(switched.purse.drops.has('yard'));assert.equal(switched.purse.gold,0);
});

test('interrupting a loot pull drops it at its reachable drawing position and preserves that exact unpaid pickup on reload',()=>{
 for(const [cancel,elapsed]of [[s=>equip(s,'sword'),.23],[s=>use(s),.31]]){
  const s=loot();use(s);advance(s,elapsed);const drawn=ropeLootPosition(s,'yard',s.purse.drops.get('yard'));assert.ok(drawn.x<14.5);
  cancel(s);advance(s,.01);const at=s.purse.drops.get('yard');assert.ok(at.x<15,'no jump back to the corpse');assert.equal(blocked(s,at),false);assert.equal(s.purse.gold,0);assert.equal(s.purse.paid.has('yard'),false);
  const resumed=game(progress(s));assert.deepEqual(progress(resumed),progress(s));assert.deepEqual(resumed.purse.drops.get('yard'),at);
 }
});

test('a real moving-platform ring or held tether keeps priority over optional loot retrieval',()=>{
 const s=game({v:1,scene:'ashmarket',p:{x:7,y:8},face:'right',owned,equipped:'rope',upgrades:['rope']});
 assert.ok(ropeTarget(s));assert.equal(useRopeLoot(s,()=>false,()=>{}),false);assert.equal(s.lootRope,undefined);
 const held=loot();held.tether={id:'west',end:'low',t:0,offset:0};assert.equal(useRopeLoot(held,()=>false,()=>{}),false);assert.equal(held.lootRope,undefined);
});

function pulseFixture(upgraded=true,face='right'){
 const s=game({v:1,scene:'works',p:{x:12,y:8},face,owned,equipped:'crown',upgrades:upgraded?['crown']:[]}),e=s.foes.find(e=>e.kind==='drone');s.foes=[e];Object.assign(e,{p:{x:14,y:8},face:'left',phase:'strike',since:0,until:10,tip:{...s.p},targets:[{...s.p}],hp:3});releasePair(s,e,0);return {s,e};
}
test('a fresh refined Crown returns exactly one ordinary pulse to its old source through the real pulse pipeline',()=>{
 for(const dt of [1/120,1/60,1/30,.1]){
  const {s,e}=pulseFixture();advance(s,.2,dt);assert.ok(use(s));const first=s.pulses[0].start+s.pulses[0].duration;advance(s,first-s.clock+.001,dt);
  assert.equal(s.hp,5);assert.equal(s.events.filter(e=>e.type==='returnLight'&&e.normalPulse).length,1);const reply=s.pulses.find(p=>p.returned);assert.ok(reply);assert.deepEqual(reply.to,{x:14,y:8});assert.equal(crownReturnReady(s),null,'one facet cannot passively return both bullets');
  advance(s,.7,dt);assert.equal(e.hp,2);assert.equal(s.hp,5,'a successful return wards the remaining round of the same discharge');
 }
 for(const [upgraded,face,early]of [[false,'right',false],[true,'left',false],[true,'right',true]]){
  const {s}=pulseFixture(upgraded,face);if(!early)advance(s,.2);use(s);advance(s,.75);assert.ok(!s.events.some(e=>e.type==='returnLight'&&e.normalPulse));assert.equal(s.hp,4);
 }
});

test('returned ordinary pulses cannot home, recurse, or ignore newly closed cover',()=>{
 const {s,e}=pulseFixture();advance(s,.2);use(s);advance(s,.16);const reply=s.pulses.find(p=>p.returned);assert.ok(reply);e.p={x:14,y:9};advance(s,.6);assert.equal(e.hp,3,'the old source tile is not a homing target');
 const {s:covered}=pulseFixture();advance(covered,.2);use(covered);advance(covered,.16);const returning=covered.pulses.find(p=>p.returned);assert.ok(returning);
 covered.clock+=.5;let landed=false;advancePulses(covered,.36,covered.p,covered.p,p=>p.x===13,()=>false,{reflect:reflectFieldPulse,returned:()=>{landed=true;}});assert.equal(landed,false);assert.ok(covered.events.some(e=>e.type==='pulseLand'&&e.returned&&e.cover));
});
