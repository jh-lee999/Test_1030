import test from 'node:test';
import {contactSword} from './helpers/worldtree-contact.js';
import assert from 'node:assert/strict';
import {game,progress,use,interact,attack,shoot,tick,walk,blocked} from '../worldtree-journey.js';
import {hurtFoe,foePosition} from '../worldtree-journey-combat.js';
import {SLUICE_STONE,SLUICE_HP,stoneArmoured,outsideSluice} from '../worldtree-sluice.js';
import {weightAt} from '../worldtree-weight-motion.js';
import {supplyCaches} from '../worldtree-journey-forage.js';
import {SCENES} from '../worldtree-journey-world.js';
import {FOE_HURT_SECONDS} from '../worldtree-foe-hurt.js';

// Explicit rule fixtures. Earned native saves exercise the real encounter too.
const make=(p={x:12,y:11},extra={})=>game({v:1,scene:'lake',p,face:'left',owned:['staff','bow','sword'],equipped:'sword',hp:5,...extra});
const guardian=s=>s.foes.find(e=>e.guardian);
function wait(s,time,dt=1/60){while(time>1e-8){const n=Math.min(time,dt);tick(s,n);time-=n;}}
function step(s,face){assert.ok(walk(s,face));wait(s,.17);}

test('the stone shell blocks ordinary hits, then real recovery admits the wider staff counterattack',()=>{
 const s=make({x:11,y:12}),e=guardian(s);s.foes=[e];e.p={x:10,y:12};e.phase='wind';e.since=0;e.until=1.2;e.targets=[s.p];e.face='right';
 assert.ok(stoneArmoured(e));assert.ok(use(s));assert.equal(e.hp,SLUICE_HP);assert.equal(e.until,1.2);
 wait(s,.31);s.face='left';attack(s);wait(s,.14);assert.equal(e.hp,SLUICE_HP);assert.equal(e.until,1.2);
 assert.ok(s.events.some(e=>e.type==='guardBlock'));
 e.phase='resting';e.since=s.clock;e.until=s.clock+1.05;s.attackReady=s.clock;attack(s);wait(s,.13);
 assert.equal(e.hp,SLUICE_HP-2);assert.equal(stoneArmoured(e),false);
});
test('moving a real lake weight sweeps a committed foe once, delivers a heavy impact and opens its shell at different frame rates',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=make(),e=guardian(s);s.foes=[e];e.p={x:10,y:11};e.phase='wind';e.until=4;e.targets=[s.p];
  use(s);contactSword(s);const revision=s.revision,push=s.events.find(e=>e.type==='push');assert.deepEqual(weightAt(push,push.t+.09),{x:10.5,y:11});
  wait(s,.65,dt);assert.equal(push.touched.filter(id=>id===e.id).length,1);assert.equal(e.hp,6);assert.equal(e.phase,'stun');assert.equal(stoneArmoured(e),false);assert.deepEqual(e.shove.end,{x:8,y:11});
  assert.equal(s.events.filter(e=>e.type==='rebound'&&e.cause==='weight').length,1);
  assert.ok(s.revision>revision,'the delayed impact dirties the actual autosave');
  wait(s,.12,dt);assert.equal(e.hp,6,'the seated weight does not keep dealing damage');assert.equal(s.water.lake,1);
  wait(s,1.5,dt);assert.equal(blocked(s,{x:Math.round(foePosition(e,s.clock).x),y:Math.round(foePosition(e,s.clock).y)}),false,'the creature does not return inside the seated weight');
 }
});
test('a stationary neighbouring row is a miss while a moving body can enter the weight path',()=>{
 for(const moving of [false,true]){
  const s=make(),e=guardian(s);s.foes=[e];e.p={x:10,y:12};e.until=4;
  if(moving){e.phase='step';e.to={x:10,y:11};e.since=0;e.until=.43;}
  use(s);contactSword(s);wait(s,.18);assert.equal(s.events.some(e=>e.type==='weightHit'),moving);
 }
});
test('the first safe hearth weight also hits a real ordinary creature, without introducing a mandatory clear',()=>{
 const s=game({v:1,scene:'hearth',p:{x:16,y:10},face:'right',owned:['staff','bow','sword'],equipped:'sword'}),e=s.foes[0];
 e.p={x:18,y:10};e.phase='wind';e.until=3;use(s);wait(s,.65);
 assert.ok(e.hp<e.spec.hp);assert.equal(s.water.hearth,1);assert.equal(blocked(s,{x:17,y:11}),false);
});
test('the western pack cannot walk into the northern cave path, while an actual stomp can still cross its walking boundary',()=>{
 const s=make({x:7,y:9});wait(s,15);assert.equal(s.hp,5);
 for(const e of s.foes)assert.equal(outsideSluice(foePosition(e,s.clock)),false);
 const near=make({x:8,y:10}),e=guardian(near);near.foes=[e];e.p={x:8,y:11};e.ends=[{...e.p},{...e.p}];
 wait(near,2.7);assert.equal(near.hp,4,'navigation bounds are not invisible walls for an adjacent attack');
});
test('half health widens the committed stomp, and an unfinished current-room battle resumes without a free victory',()=>{
 const s=make({x:9,y:11}),e=guardian(s);s.foes=[e];e.p={x:10,y:12};e.hp=4;e.until=0;
 wait(s,.1);assert.equal(e.phase,'wind');assert.ok(e.targets.length>=7);assert.ok(e.targets.some(p=>p.x===9&&p.y===11),'diagonal recovery tiles join the low-health stomp');assert.ok(e.targets.every(p=>!blocked(s,p)));const targets=structuredClone(e.targets);
 s.p={x:12,y:10};wait(s,.2);assert.deepEqual(e.targets,targets,'the committed tell does not follow a dodge');
 const saved=progress(s),restored=game(saved);assert.equal(guardian(restored).hp,4);assert.equal(restored.cleared.has(SLUICE_STONE),false);assert.equal(restored.purse.gold,s.purse.gold);
 s.beads.push({owner:'sluice-bead',ally:e.id,p:{...e.p},from:{...e.p},start:s.clock-.01});wait(s,.1);
 assert.equal(e.hp,5);assert.deepEqual(e.targets,targets,'support healing across half health does not change an already committed stomp');
 const old=game({...saved,guardianHp:undefined});assert.equal(guardian(old).hp,8);
 const invalid=game({...saved,guardianHp:0});assert.equal(guardian(invalid).hp,8);assert.equal(invalid.cleared.has(SLUICE_STONE),false);
 const seated=game({...saved,water:{lake:1},p:{x:9,y:12}});assert.equal(blocked(seated,guardian(seated).p),false);assert.notDeepEqual(guardian(seated).p,seated.p);
});
test('a support bead that restores guardian HP also updates the saved current battle',()=>{
 const s=make(),e=guardian(s);e.hp=5;e.p={x:9,y:12};e.phase='rest';e.until=4;
 s.beads.push({owner:'sluice-bead',ally:e.id,p:{...e.p},from:{...e.p},start:-.01});
 const revision=s.revision;wait(s,.1);assert.equal(e.hp,6);assert.ok(s.revision>revision);assert.equal(progress(s).guardianHp,6);
});
test('the optional chest is physically on the new bank and opens once after the actual death event without requiring the support kill',()=>{
 const s=make({x:10,y:8}),cache=supplyCaches('lake').find(c=>c.id==='sluice-bank');
 assert.equal(SCENES.lake.tiles[cache.y][cache.x],'.');assert.ok(blocked(s,cache));interact(s);assert.equal(s.purse.gold,0);assert.equal(s.purse.caches.has(cache.id),false);
 // This chest rule fixture supplies four separate damage contacts, rather
 // than bypassing the new per-enemy immunity with four calls at one instant.
 const e=guardian(s);e.phase='resting';for(let n=0;n<4;n++){hurtFoe(s,e,2);s.clock+=FOE_HURT_SECONDS;}
 assert.ok(s.cleared.has(SLUICE_STONE));assert.ok(s.foes.find(e=>e.id==='sluice-bead').hp>0);assert.ok(s.events.some(e=>e.type==='sluiceSeal'));
 interact(s);assert.equal(s.purse.gold,4);interact(s);assert.equal(s.purse.gold,4);
 const next=game(progress(s));assert.equal(guardian(next),undefined);interact(next);assert.equal(next.purse.gold,4);
});
test('the open ford and the original foot exit remain a real route while the stone and support are both alive',()=>{
 const s=make({x:6,y:10},{water:{lake:3}});step(s,'left');step(s,'left');step(s,'left');step(s,'down');step(s,'left');step(s,'left');
 assert.equal(s.scene,'foot');assert.equal(s.cleared.has(SLUICE_STONE),false);assert.equal(s.cleared.has('sluice-bead'),false);
 const saved=game(progress(s));assert.equal(saved.scene,'foot');assert.equal(saved.water.lake,3);
});
