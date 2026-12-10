import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,tick,interact,nearby,shoot,quickBow,use,walk} from '../worldtree-journey.js';

// Isolated mechanics fixtures. Never replace an actor, resource or timer in
// the continuing UI-born campaign with these constructed model states.
const owned=['staff','bow','sword','rope','shroud','crown'];
const advance=(s,time)=>{for(let left=time;left>1e-8;){const dt=Math.min(.005,left);tick(s,dt);left-=dt;}};
function fixture(more={},begin=true){
 const s=game({v:1,scene:'basaltRun',p:{x:20,y:6},face:'up',intro:3,
  owned,equipped:'sword',previous:'crown',upgrades:['rope'],cleared:['cave-skewer'],patrolDown:['cave-skewer'],
  purse:{gold:0,drops:[['cave-skewer',{x:20,y:3}]]},...more});
 s.foes=[];assert.equal(nearby(s)?.kind,'ropeLoot');if(begin){interact(s);assert.ok(s.lootRope);}return s;
}
const slots=s=>[s.equipped,s.previous];

test('a successful sling, dedicated dash or selected Bow releases the live loot rope before taking the hands',()=>{
 for(const [action,selected]of [[shoot,'sword'],[quickBow,'sword'],[use,'bow']]){
  const s=fixture({equipped:selected}),chosen=slots(s);advance(s,.08);
  assert.ok(action(s));assert.equal(s.lootRope.cancelled,true);advance(s,.005);
  assert.equal(s.lootRope,null);assert.equal(s.purse.gold,0);assert.equal(s.purse.paid.has('cave-skewer'),false);
  assert.deepEqual(s.purse.drops.get('cave-skewer'),{x:20,y:3});assert.deepEqual(slots(s),chosen);
 }
});

test('rejected cooldown inputs keep the ongoing pull and do not spend a shot or dash',()=>{
 for(const action of [shoot,quickBow]){
  const s=fixture();s.shotReady=s.attackReady=s.dashReady=.8;advance(s,.08);
  const shotAt=s.shotAt,before=slots(s);assert.equal(action(s),false);assert.ok(s.lootRope);assert.equal(s.lootRope.cancelled,undefined);
  assert.equal(s.shotAt,shotAt);assert.equal(s.motion,null);advance(s,.5);
  assert.equal(s.purse.gold,2);assert.deepEqual(slots(s),before);
 }
});

test('a buffered Bow request releases the rope only when its real dash begins',()=>{
 const s=fixture();s.dashReady=.14;advance(s,.08);
 assert.equal(quickBow(s),false);assert.ok(s.buffer?.dash);assert.equal(s.lootRope.cancelled,undefined);
 advance(s,.045);assert.ok(s.lootRope);assert.equal(s.motion,null);
 advance(s,.025);assert.ok(s.motion?.dash);assert.equal(s.lootRope,null);assert.equal(s.purse.gold,0);
});

test('a real wall rejects the Bow without discarding the coin being retrieved',()=>{
 const s=fixture({p:{x:22,y:6},purse:{gold:0,drops:[['cave-skewer',{x:22,y:3}]]}});advance(s,.08);
 assert.equal(walk(s,'right'),false);assert.equal(quickBow(s),false);assert.equal(s.motion,null);assert.equal(s.lootRope.cancelled,undefined);
 advance(s,.5);assert.equal(s.purse.gold,2);assert.equal(s.purse.drops.size,0);
});

test('boarding the slab during a pull then using either Bow path releases the rope for the actual slab glide',()=>{
 for(const action of [quickBow,use]){
  const s=fixture({p:{x:7,y:11},face:'right',equipped:'bow',earth:{met:true,basaltRun:{stone:{x:8,y:11},trail:[283,284,285,286,287,288,289,290]}},purse:{gold:0,drops:[['cave-skewer',{x:10,y:11}]]}});
  advance(s,.02);assert.ok(walk(s,'right'));advance(s,.16);assert.deepEqual(s.p,{x:8,y:11});assert.ok(s.lootRope);
  assert.ok(action(s));assert.ok(s.glide);assert.equal(s.lootRope.cancelled,true);advance(s,.005);assert.equal(s.lootRope,null);assert.equal(s.purse.gold,0);
 }
});

test('an interrupted sling pull leaves an unpaid reachable coin that can be deliberately retrieved once later',()=>{
 const s=fixture();advance(s,.18);assert.ok(shoot(s));advance(s,.005);assert.equal(s.lootRope,null);assert.equal(s.purse.gold,0);
 assert.deepEqual(s.purse.drops.get('cave-skewer'),{x:20,y:4});assert.deepEqual(progress(game(progress(s))),progress(s));
 advance(s,.2);assert.equal(nearby(s)?.kind,'ropeLoot');interact(s);advance(s,.5);
 assert.equal(s.purse.gold,2);assert.equal(s.purse.drops.size,0);assert.ok(s.purse.paid.has('cave-skewer'));advance(s,1);assert.equal(s.purse.gold,2);
});

test('a loot request after firing waits for the existing sling hand pose instead of drawing both tools',()=>{
 const s=fixture({},false);assert.ok(shoot(s));advance(s,.08);interact(s);
 assert.ok(s.buffer?.inspect);assert.equal(s.lootRope,undefined);const selected=slots(s);
 advance(s,.13);assert.equal(s.lootRope,undefined);advance(s,.02);assert.ok(s.lootRope);
 assert.deepEqual(slots(s),selected);advance(s,.5);assert.equal(s.purse.gold,2);assert.equal(s.purse.drops.size,0);
});
