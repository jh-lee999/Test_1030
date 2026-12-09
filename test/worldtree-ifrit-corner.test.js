import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,interact,tick} from '../worldtree-journey.js';

// Isolated encounter fixtures, not live campaign edits. Browser verification
// starts from complete actually earned saves and uses ordinary controls.
function hearth(p,face='up'){
 return game({v:1,scene:'hearth',p,face,owned:['staff','bow'],equipped:'staff',previous:'bow',water:{spring:true},hp:5});
}
function pass(s,seconds,dt,observe=()=>{}){
 for(let left=seconds;left>1e-8;left-=dt){tick(s,Math.min(left,dt));observe(s);}
}

test('the active Hearth patrol cannot enter the three approachable sides of Ifrit during a normal reward exchange',()=>{
 for(const dt of [1/120,1/30,.1])for(const [p,face] of [[{x:16,y:6},'up'],[{x:17,y:5},'left'],[{x:16,y:4},'down']]){
  const s=hearth(p,face),before=progress(s);assert.equal(s.scene,'hearth');assert.deepEqual(s.p,p);
  interact(s);assert.deepEqual(s.owned,['staff','bow','sword']);assert.equal(s.foes.length,1);
  let walked=false;pass(s,10,dt,state=>{walked||=state.foes[0].phase==='step';assert.equal(state.hp,before.hp,'reading the reward is safe without freezing the encounter');assert.equal(state.immuneUntil,0,'no invulnerability grant');});
  assert.ok(walked,'the patrol keeps moving');assert.equal(s.foes[0].hp,3);assert.ok(!s.events.some(e=>e.type==='hurt'));
  assert.equal(s.equipped,'sword');assert.equal(s.previous,'staff');assert.deepEqual(progress(s).purse,before.purse);
  assert.deepEqual(progress(game(progress(s))),progress(s));
 }
});

test('the same ordinary stone still notices, approaches and really attacks on the approach to the reward corner',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=hearth({x:7,y:10}),seen=new WeakSet(),events=[];
  pass(s,3.8,dt,state=>{for(const event of state.events)if(!seen.has(event)){seen.add(event);events.push(event);}});
  assert.ok(events.some(e=>e.type==='foeNotice'&&e.id==='basalt'));
  assert.ok(events.some(e=>e.type==='warn'&&e.kind==='stone'));
  assert.ok(events.some(e=>e.type==='foeStrike'&&e.kind==='stone'));
  assert.ok(events.some(e=>e.type==='hurt'&&e.kind==='stone'));assert.ok(s.hp<5&&s.hp>0);
  assert.equal(s.foes[0].hp,3);assert.ok(!s.owned.includes('sword'));
 }
});
