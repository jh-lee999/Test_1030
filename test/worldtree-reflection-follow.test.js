import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,equip,use,interact,tick,pressDirection} from '../worldtree-journey.js';
import {TREASURES} from '../worldtree-journey-world.js';

// Authored integration fixtures; the earned-campaign replay is kept separately.
const owned=TREASURES.map(t=>t.id);
const battle=(p={x:12,y:10},face='up')=>game({v:1,scene:'heartwell',p,face,owned,equipped:'rope',
 veil:{stitches:3,hemmed:true,reached:true,latch:true},court:{met:true,glass:true,procession:true},witch:{ring:true,ties:['reeds','rootspan']},
 root:{altar:true,shown:true,valve:'north',cooled:true,crossed:true},battleHp:8});
function pass(s,time){while(time>1e-8){const dt=Math.min(time,1/60);tick(s,dt);time-=dt;}}
function until(s,predicate){for(let n=0;n<720&&!predicate();n++)tick(s,1/60);assert.ok(predicate(),'ordinary simulation must reach the requested event');}
function prepare(s,context=false){until(s,()=>s.uros.phase==='aim');if(context)interact(s);else{equip(s,'crown');use(s);}assert.ok(s.focus);}

test('a successful golden return releases aiming so the next direction approaches from every quadrant',()=>{
 for(const [face,p] of [['up',{x:12,y:10}],['right',{x:8,y:6}],['down',{x:11,y:4}],['left',{x:16,y:6}]]){
  const s=battle(p,face);prepare(s,face==='up');const before=progress(s);
  until(s,()=>s.uros.hp===7);
  assert.equal(s.uros.phase,'stun');assert.ok(Math.abs(s.uros.until-s.uros.since-2)<1e-9);
  assert.equal(s.focus,false,'a real returned-arrow hit must hand control back without an extra X');
  const rest=s.events.filter(e=>e.type==='crownRest');assert.equal(rest.length,1);assert.equal(rest[0].keepHeld,true,'the held direction must survive the combat handoff');
  assert.equal(s.equipped,'crown');assert.equal(s.previous,'rope');assert.equal(s.face,face);assert.equal(s.hp,before.hp);
  assert.deepEqual(s.owned,before.owned);assert.deepEqual(progress(s).purse,before.purse);
  assert.ok(pressDirection(s,face,'regression'));assert.ok(s.motion,'the direction moves instead of only rotating the Crown');
  pass(s,.18);assert.notDeepEqual(s.p,p);assert.ok(s.uros.hp===7&&s.uros.phase==='stun');
 }
});
test('a reflection sent away from Uros keeps normal aiming until the player deliberately lowers it',()=>{
 const s=battle({x:12,y:10},'left');prepare(s);until(s,()=>s.events.some(e=>e.type==='returnLight'));pass(s,.6);
 assert.equal(s.uros.hp,8);assert.ok(s.focus);
 assert.equal(s.events.some(e=>e.type==='crownRest'),false);
 const p={...s.p};pressDirection(s,'right','regression');assert.equal(s.face,'right');assert.deepEqual(s.p,p);assert.equal(s.motion,null);
 use(s);assert.equal(s.focus,false);assert.ok(pressDirection(s,'right','regression'));assert.ok(s.motion);
});
test('a player who already lowered the Crown keeps their committed and queued walk when the arrow hits',()=>{
 const s=battle();prepare(s);
 until(s,()=>s.events.some(e=>e.type==='returnLight'));use(s);assert.equal(s.focus,false);
 pressDirection(s,'right','right');pressDirection(s,'down','down');
 until(s,()=>s.uros.hp===7);pass(s,.22);
 assert.deepEqual(s.p,{x:13,y:11});assert.equal(s.focus,false);assert.equal(s.equipped,'crown');
 assert.equal(s.events.some(e=>e.type==='crownRest'),false,'the combat helper must not clear a deliberate existing walk');
 const saved=progress(s);assert.deepEqual(progress(game(saved)),saved);
});
