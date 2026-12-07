import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,walk,tick} from '../worldtree-journey.js';
import {hurtFoe,repeatableFoe,renewPatrol,enterField,remainingPatrol} from '../worldtree-journey-combat.js';
import {pickGold} from '../worldtree-journey-forage.js';
const pass=s=>{for(let i=0;i<25;i++)tick(s,.01);};
const seed={v:1,scene:'works',p:{x:2,y:6},face:'left',owned:['staff','bow'],cleared:['yard'],purse:{gold:1,paid:['yard']}};
test('a real room round trip respawns an ordinary patrol but reload alone preserves its defeat and earned money',()=>{
 const s=game(seed);assert.ok(!s.foes.some(e=>e.id==='yard'));assert.ok(s.patrolDown.has('yard'));
 const before=progress(s);assert.deepEqual(progress(game(before)),before);
 assert.ok(walk(s,'left'));pass(s);assert.equal(s.scene,'millRace');
 assert.ok(walk(s,'right'));pass(s);assert.equal(s.scene,'works');
 assert.ok(s.foes.some(e=>e.id==='yard'&&e.hp===2));assert.ok(s.cleared.has('yard'));assert.equal(s.patrolDown.has('yard'),false);
 assert.equal(s.purse.gold,1);assert.equal(s.purse.huntGold,1);assert.equal(s.purse.paid.has('yard'),false);
 assert.deepEqual(progress(game(progress(s))),progress(s));
 assert.ok(remainingPatrol('works',s.cleared,'small',s),'respawned art is still requested after an old clear');
});
test('repeated real rewards survive reload without an unbounded collection of per-life IDs',()=>{
 let s=game(seed);
 for(let life=0;life<12;life++){
  renewPatrol(s,'works');enterField(s);const e=s.foes.find(e=>e.id==='yard');hurtFoe(s,e,2,'up','sword');
  assert.ok(s.patrolDown.has('yard'));const at=s.purse.drops.get('yard');assert.ok(at);
  // Model-only collection position; browser playthroughs exercise real walks.
  s.p={...at};pickGold(s,{id:'works',props:[]},()=>{});
  assert.equal(s.purse.gold,life+2);assert.equal(s.purse.paid.size,1);assert.equal(s.purse.drops.size,0);
  const saved=progress(s);s=game(saved);assert.deepEqual(progress(s),saved);
  assert.ok(!s.foes.some(e=>e.id==='yard'),'saving cannot create another reward');
 }
 assert.equal(s.purse.huntGold,12);assert.equal(s.cleared.size,1);
});
test('unique guardians and the battery encounter never respawn or have their rewards recycled',()=>{
 for(const id of ['foundry-sentry','sluice-stone','mist-warden','inspection-drone'])assert.equal(repeatableFoe(id),false);
 assert.equal(repeatableFoe('yard'),true);assert.equal(repeatableFoe('invented'),false);
 const s=game({v:1,scene:'works',owned:['staff','bow'],cleared:['inspection-drone'],purse:{gold:2,paid:['inspection-drone']}});
 renewPatrol(s,'switchyard');assert.ok(s.cleared.has('inspection-drone'));assert.ok(s.purse.paid.has('inspection-drone'));assert.equal(s.purse.huntGold,0);
});
test('uncollected old-life drops expire on reentry while the reload keeps the current visit intact',()=>{
 const s=game({...seed,purse:{gold:0,drops:[['yard',{x:10,y:7}]]}});assert.ok(s.purse.drops.has('yard'));
 assert.deepEqual(progress(game(progress(s))),progress(s));renewPatrol(s,'works');enterField(s);
 assert.equal(s.purse.gold,0);assert.equal(s.purse.huntGold,0);assert.equal(s.purse.drops.size,0);assert.ok(s.foes.some(e=>e.id==='yard'));
});
