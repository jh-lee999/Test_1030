import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,nearby,interact,quickBow,pressDirection,attack,use,equip,tick} from '../worldtree-journey.js';
import {STAFF} from '../worldtree-strikes.js';

// Isolated timing/physics fixtures. Browser verification uses complete actually
// earned saves once per independent context, never live actor/HP/clock writes.
const pass=(s,time,dt=1/120)=>{for(let left=time;left>1e-8;left-=dt)tick(s,Math.min(left,dt));};
function bank(p={x:13,y:8},face='left',selected='staff'){
 const s=game({v:1,scene:'gallery',p,face,owned:['staff','bow','sword','rope'],equipped:selected,previous:selected==='rope'?'sword':'rope',lanternOn:true,hp:4,purse:{gold:7},latches:[]});
 s.foes=[];assert.deepEqual(s.p,p);return s;
}
const dashEvents=s=>s.events.filter(e=>e.type==='dash');

test('a visible Bow crossing and the dedicated ability have the same landing, equipment history and complete saved result',()=>{
 for(const dt of [1/120,1/30,.1])for(const selected of ['staff','sword','rope'])for(const [p,face,to]of [[{x:9,y:8},'right',{x:13,y:8}],[{x:13,y:8},'left',{x:9,y:8}]]){
  const context=bank(p,face,selected),before=progress(context),direct=game(before);direct.foes=[];
  assert.equal(nearby(context)?.kind,'jumpBank');assert.equal(nearby(context)?.useTool,'bow');interact(context);assert.ok(quickBow(direct));
  assert.equal(context.equipped,before.equipped);assert.equal(context.previous,before.previous);
  pass(context,.6,dt);pass(direct,.6,dt);assert.deepEqual(context.p,to);assert.deepEqual(progress(context),progress(direct));
  assert.equal(dashEvents(context).length,1);assert.equal(context.hp,before.hp);assert.deepEqual(progress(context).purse,before.purse);assert.equal(context.lanternOn,before.lanternOn);
  assert.deepEqual(progress(game(progress(context))),progress(context));
 }
});

test('an early contextual crossing waits for the real Bow recovery without swapping X or executing the lamp instead',()=>{
 for(const delay of [.04,.3])for(const dt of [1/120,1/30,.1]){
  const s=bank(),before=progress(s);s.dashReady=s.clock+delay;interact(s);
  assert.equal(s.equipped,before.equipped);assert.equal(s.previous,before.previous);
  pass(s,delay-.001,dt);assert.equal(dashEvents(s).length,0);assert.deepEqual(s.p,before.p);assert.equal(s.lanternOn,true);
  pass(s,.55,dt);assert.deepEqual(s.p,{x:9,y:8});assert.equal(dashEvents(s).length,1);assert.ok(dashEvents(s)[0].t>=delay);assert.equal(s.equipped,before.equipped);assert.equal(s.previous,before.previous);assert.equal(s.lanternOn,true);
 }
});

test('turning away, changing equipment, a newer attack or a whole reload abandons an unmade contextual crossing',()=>{
 for(const cancel of [s=>pressDirection(s,'right','keys'),s=>equip(s,'rope'),attack]){
  const s=bank();s.dashReady=.3;interact(s);assert.equal(s.equipped,'staff');cancel(s);pass(s,.8);assert.equal(dashEvents(s).length,0);assert.notDeepEqual(s.p,{x:9,y:8});
 }
 const s=bank();s.dashReady=.3;interact(s);const saved=progress(s),loaded=game(saved);assert.deepEqual(progress(loaded),saved);pass(loaded,.8);assert.equal(dashEvents(loaded).length,0);assert.deepEqual(loaded.p,saved.p);assert.equal(loaded.equipped,'staff');assert.equal(loaded.previous,'rope');
});

test('a moving E request uses the committed bank and aim once while preserving a different selected treasure',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=bank({x:14,y:8},'left','sword'),before=progress(s);pressDirection(s,'left','keys');pass(s,.04,dt);interact(s);
  assert.equal(s.equipped,before.equipped);pass(s,.7,dt);assert.deepEqual(s.p,{x:9,y:8});assert.equal(dashEvents(s).length,1);assert.equal(s.face,'left');assert.equal(s.previous,before.previous);
 }
});

test('the contextual movement cannot erase a committed Staff or Sword contact before its existing windup finishes',()=>{
 for(const weapon of ['staff','sword'])for(const dt of [1/120,1/30,.1]){
  const s=bank({x:13,y:8},'left',weapon),before=progress(s);assert.ok(weapon==='staff'?attack(s):use(s));pass(s,.03,dt);interact(s);
  assert.equal(s.equipped,before.equipped);pass(s,STAFF.wind-s.clock-.001,dt);assert.equal(dashEvents(s).length,0);assert.ok(s.melee);
  pass(s,.25,dt);const hit=s.events.find(e=>e.type===(weapon==='staff'?'staffSwing':'swing')),dash=dashEvents(s)[0];assert.ok(hit);assert.ok(dash);assert.ok(Math.abs(hit.t-STAFF.wind)<1e-7);assert.ok(hit.t<=dash.t);assert.ok(s.events.indexOf(hit)<s.events.indexOf(dash));assert.deepEqual(s.p,{x:9,y:8});assert.equal(s.equipped,before.equipped);assert.equal(s.previous,before.previous);
 }
});
