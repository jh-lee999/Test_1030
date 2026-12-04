import assert from 'node:assert/strict';
import test from 'node:test';
import {game, progress, pressDirection, equip, use, attack as staffAttack,shoot, tick, walk, nearby, snack} from '../worldtree-journey.js';
import {slingOpening} from '../worldtree-journey-combat.js';

const relics=['staff','bow','sword'];
const gate={v:1,scene:'entry',p:{x:11,y:10},face:'right',owned:relics.slice(0,2),equipped:'bow',latches:['practice'],rig:{open:true}};
const grass={v:1,scene:'hub',p:{x:10,y:9},face:'left',owned:relics,equipped:'sword'};
function advance(s,seconds,dt=1/60,held=null){
 while(seconds>1e-9){const step=Math.min(dt,seconds);tick(s,step,held);seconds-=step;}
}
test('turn and tap X on a moving step: dash from the plate in the intended direction exactly once',()=>{
 for(const dt of [1/120,1/60,1/30,.1])for(const elapsed of [.018,.087,.144]){
  const s=game(gate);pressDirection(s,'right','key');advance(s,elapsed,dt);pressDirection(s,'up','key');use(s);
  assert.ok(!game(progress(s)).latches.has('main'));
  advance(s,.52,dt);
  assert.deepEqual(s.p,{x:12,y:6});assert.ok(s.latches.has('main'));assert.equal(game(progress(s)).latches.has('main'),true);
  assert.deepEqual(s.events.filter(e=>e.type==='dash').map(e=>[e.at,e.face]),[[{x:12,y:10},'up']]);
 }
});
test('the first timed door allows a step to aim before dashing, with either a released or held direction',()=>{
 for(const dt of [1/120,1/60,1/30,.1])for(const held of [null,'up']){
  const s=game({...gate,p:{x:12,y:10},face:'down',hp:1});
  pressDirection(s,'up','key');advance(s,.23,dt,held);use(s);advance(s,.55,dt,held);
  assert.ok(s.latches.has('main'),'aiming then using the new bow must cross the door');
  assert.equal(s.events.filter(e=>e.type==='dash').length,1);
  assert.equal(s.hp,1);assert.deepEqual(s.owned,['staff','bow']);assert.equal(s.purse.gold,0);
  const saved=progress(s),resumed=game(saved);assert.deepEqual(progress(resumed),saved);
  assert.ok(resumed.latches.has('main'));
 }
});
test('ordinary walking still misses the timed door, and a failed attempt can return to the plate and retry',()=>{
 for(const dt of [1/120,1/30,.1])for(const owned of [['staff'],['staff','bow']]){
  const s=game({...gate,p:{x:12,y:10},face:'up',owned,equipped:owned.at(-1)});
  pressDirection(s,'up','key');advance(s,.9,dt,'up');
  assert.deepEqual(s.p,{x:12,y:7});assert.ok(!s.latches.has('main'));
  pressDirection(s,'down','key');advance(s,.45,dt,'down');assert.deepEqual(s.p,{x:12,y:10});
  if(owned.includes('bow')){
   pressDirection(s,'up','key');use(s);advance(s,.4,dt);
   assert.ok(s.latches.has('main'));assert.equal(s.p.y,5);
  }else{assert.ok(use(s));advance(s,.4,dt);assert.ok(!s.latches.has('main'));}
 }
});
test('a sword tap remembers its target until landing and leaves later movement independent',()=>{
 const s=game(grass);
 pressDirection(s,'left',1);advance(s,.045);pressDirection(s,'down',2);use(s);pressDirection(s,'up',3);advance(s,.43);
 assert.deepEqual(s.events.filter(e=>e.type==='swing').map(e=>[e.at,e.face]),[[{x:9,y:10},'down']]);
 assert.ok(s.purse.cut.has('hub/9,10'));assert.deepEqual(s.p,{x:9,y:8});
 const changed=game(grass);pressDirection(changed,'left');pressDirection(changed,'down');use(changed);equip(changed,'bow');advance(changed,.4);
 assert.equal(changed.purse.cut.size,0);assert.ok(!changed.events.some(e=>e.type==='swing'||e.type==='dash'));
});
test('blocking the first dash step costs no cooldown; a real dash still needs its full recovery',()=>{
 const s=game({...gate,scene:'hub',p:{x:15,y:8},face:'down'});assert.equal(use(s),false);assert.equal(s.dashReady,0);
 pressDirection(s,'right');advance(s,.15);assert.equal(use(s),true);advance(s,.25);assert.deepEqual(s.p,{x:20,y:8});
 assert.equal(use(s),false);assert.equal(s.events.filter(e=>e.type==='dash').length,1);
});
test('the glint tracks close melee double damage; shielding and ordinary ranged stones remain distinct',()=>{
 const s=game({v:1,scene:'works',p:{x:6,y:9},face:'down',owned:relics,equipped:'bow',cleared:['yard','yard-drone']});
 const guard=s.foes[0];advance(s,.86);assert.equal(slingOpening(guard),false);shoot(s);advance(s,.14);
 assert.equal(guard.hp,3);assert.equal(s.events.findLast(e=>e.type==='slingImpact').counter,false);
 advance(s,1.12);assert.ok(slingOpening(guard));
 const hurt=s.events.findLast(e=>e.type==='hurt');assert.equal(hurt.attacker,'막을레용');assert.deepEqual(hurt.from,guard.p);assert.ok(hurt.from.y>hurt.at.y);
 staffAttack(s);advance(s,.15);assert.equal(guard.hp,1);assert.equal(s.events.findLast(e=>e.type==='staffSwing').hit,true);
 advance(s,1.21);assert.equal(slingOpening(guard),false);
 const fresh=game({v:1,scene:'works',p:{x:6,y:9},face:'down',owned:relics,cleared:['yard','yard-drone']});
 shoot(fresh);advance(fresh,.12);assert.equal(fresh.foes[0].hp,2);assert.equal(fresh.events.findLast(e=>e.type==='slingImpact').counter,false);
});
test('the drone damage trace uses the barrel that fired and expires with the contact',()=>{
 const s=game({v:1,scene:'works',p:{x:14,y:7},face:'right',owned:relics,equipped:'bow',cleared:['yard','yard-guard']});
 let from,hurt;
 for(let i=0;i<235;i++){
  tick(s,1/60);
  from??=s.events.find(e=>e.type==='dronePulse')?.at;
  hurt??=s.events.find(e=>e.type==='hurt');
 }
 assert.ok(from&&hurt);assert.deepEqual(hurt.from,from);assert.equal(hurt.attacker,'드론 S형');assert.equal(s.hp,4);
 assert.ok(!game(progress(s)).events.some(e=>e.type==='hurt'));
});
test('a defeat gives the player a readable recovery beat, then restores control without losing earned progress',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=game({v:1,scene:'works',p:{x:10,y:9},face:'up',owned:['staff','bow'],hp:1,latches:['main','practice'],returned:true});
  for(let i=0;i<600&&!s.events.some(e=>e.type==='recover');i++)tick(s,dt);
  const recovery=s.events.find(e=>e.type==='recover');assert.ok(recovery);
  assert.deepEqual(recovery.from,{x:10,y:9});assert.deepEqual(s.p,s.checkpoint);assert.equal(s.hp,5);
  const start={...s.p};assert.equal(walk(s,'down'),false);assert.equal(shoot(s),false);assert.equal(use(s),false);assert.equal(nearby(s),null);
  advance(s,.35,dt);assert.deepEqual(s.p,start);assert.equal(walk(s,'down'),false);
  const resumed=game(progress(s));assert.deepEqual(resumed.owned,['staff','bow']);assert.ok(resumed.latches.has('main'));assert.deepEqual(resumed.p,start);
  advance(s,.4,dt);assert.ok(walk(s,'down'));assert.ok(shoot(s));
 }
});
test('field recovery food consumes one parcel, reports actual healing and survives reload without refilling',()=>{
 const s=game({v:1,scene:'hub',p:{x:12,y:8},owned:['staff','bow','sword','rope'],hp:4,purse:{bun:true,spare:true},archive:{water:true,print:true,clasps:3,stair:true}});
 assert.ok(snack(s));assert.equal(s.hp,5);assert.ok(s.purse.bun);assert.equal(s.purse.spare,false);
 assert.equal(s.events.findLast(e=>e.type==='eatBread').healed,1);assert.equal(snack(s),false);
 const resumed=game(progress(s));assert.equal(resumed.hp,5);assert.ok(resumed.purse.bun);assert.equal(resumed.purse.spare,false);
 resumed.hp=2;assert.ok(snack(resumed));assert.equal(resumed.hp,4);assert.equal(resumed.purse.bun,false);assert.equal(snack(resumed),false);
 assert.equal(game(progress(resumed)).purse.bun,false);
});
