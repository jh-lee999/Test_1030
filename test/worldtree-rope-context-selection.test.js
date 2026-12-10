import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,tick,interact,nearby,walk,use,equip} from '../worldtree-journey.js';
import {carriesStaff} from '../worldtree-held-staff.js';

// Constructed offline action fixtures, not replacements for any live campaign.
const owned=['staff','bow','sword','rope','shroud','crown'];
const advance=(s,seconds)=>{for(let left=seconds;left>1e-8;){const dt=Math.min(.005,left);tick(s,dt);left-=dt;}};
function fixture(equipped='sword',more={}){
 const s=game({v:1,scene:'basaltRun',p:{x:20,y:6},face:'up',intro:3,
  owned,equipped,previous:equipped==='sword'?'crown':'sword',upgrades:['rope'],
  cleared:['cave-skewer'],patrolDown:['cave-skewer'],
  purse:{gold:0,drops:[['cave-skewer',{x:20,y:3}]]},...more});
 s.foes=[];return s;
}
const slots=s=>({equipped:s.equipped,previous:s.previous});

test('contextual loot retrieval keeps both selected slots, pays once and releases the primary hand after the actual pull',()=>{
 for(const item of owned){
  const s=fixture(item),before=progress(s),selected=slots(s);
  assert.equal(nearby(s)?.kind,'ropeLoot');interact(s);
  assert.ok(s.lootRope,item);assert.deepEqual(slots(s),selected,item+' is not a deliberate gear selection');
  assert.equal(s.purse.gold,0);advance(s,.26);assert.ok(s.lootRope);assert.equal(carriesStaff(s),false);
  assert.deepEqual(progress(game(progress(s))),progress(s),'normal reload cannot award an unfinished pull');
  advance(s,.3);assert.equal(s.lootRope,null);assert.equal(s.purse.gold,2);assert.ok(s.purse.paid.has('cave-skewer'));assert.equal(s.purse.drops.size,0);
  assert.deepEqual(slots(s),selected);assert.equal(s.hp,before.hp);assert.deepEqual(s.p,before.p);assert.ok(carriesStaff(s));
  interact(s);advance(s,.5);assert.equal(s.purse.gold,2);assert.deepEqual(slots(s),selected);
 }
});

test('one loot interaction queued at a walking landing also keeps the chosen weapon and return slot',()=>{
 const s=fixture('sword',{p:{x:20,y:7}}),selected=slots(s);
 assert.ok(walk(s,'up'));advance(s,.04);interact(s);assert.ok(s.buffer?.inspect);assert.deepEqual(slots(s),selected);
 advance(s,.8);assert.deepEqual(s.p,{x:20,y:6});assert.equal(s.purse.gold,2);assert.deepEqual(slots(s),selected);
 assert.equal(s.events.filter(e=>e.type==='throwRope').length,1);
});

test('a loot request during cast recovery remembers the target rather than replacing X or replaying after reload',()=>{
 const s=fixture(),selected=slots(s);s.castAt=s.clock;interact(s);
 assert.ok(s.buffer?.inspect);assert.deepEqual(slots(s),selected);assert.equal(s.lootRope,undefined);
 const resumed=game(progress(s));advance(resumed,.8);assert.equal(resumed.purse.gold,0);
 advance(s,.29);assert.equal(s.lootRope,undefined);advance(s,.5);
 assert.equal(s.purse.gold,2);assert.deepEqual(slots(s),selected);
});

test('a deliberate gear choice cancels the waiting loot request and is never overwritten later',()=>{
 const s=fixture();s.castAt=s.clock;interact(s);assert.ok(s.buffer?.inspect);
 equip(s,'crown');assert.equal(s.buffer,null);advance(s,.9);
 assert.deepEqual(slots(s),{equipped:'crown',previous:'sword'});assert.equal(s.purse.gold,0);assert.ok(s.purse.drops.has('cave-skewer'));
});

test('using the retained sword during a pull starts a real sword swing and drops the unpaid coin at its reachable position',()=>{
 const s=fixture();interact(s);advance(s,.31);assert.ok(s.lootRope);
 assert.ok(use(s));assert.equal(s.melee?.weapon,'sword');advance(s,.01);
 assert.equal(s.lootRope,null);assert.equal(s.purse.gold,0);assert.equal(s.purse.paid.has('cave-skewer'),false);
 assert.deepEqual(s.purse.drops.get('cave-skewer'),{x:20,y:5});assert.equal(s.equipped,'sword');
 assert.deepEqual(progress(game(progress(s))),progress(s));
});

test('retaining the shroud slot does not keep its concealment while the hands pull loot',()=>{
 const s=fixture('shroud',{worn:true}),selected=slots(s);assert.equal(s.worn,true);
 interact(s);assert.ok(s.lootRope);assert.equal(s.worn,false);assert.deepEqual(slots(s),selected);
 advance(s,.5);assert.equal(s.purse.gold,2);assert.equal(s.worn,false);
});
