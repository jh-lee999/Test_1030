import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,equip,use,nearby,interact,tick,pressDirection,attack} from '../worldtree-journey.js';
import {crownGuardPrompt} from '../worldtree-crown-guard.js';
import {nearbyToolMark} from '../worldtree-landmark-art.js';
import {TREASURES} from '../worldtree-journey-world.js';

// Authored rule fixtures. Native earned-campaign verification is separate.
const owned=TREASURES.map(t=>t.id);
const battle=(more={})=>game({v:1,scene:'heartwell',p:{x:12,y:10},face:'up',owned,equipped:'rope',
 veil:{stitches:3,hemmed:true,reached:true,latch:true},court:{met:true,glass:true,procession:true},witch:{ring:true,ties:['reeds','rootspan']},
 root:{altar:true,shown:true,valve:'north',cooled:true,crossed:true},battleHp:8,...more});
function pass(s,time,dt=1/60){while(time>1e-8){const n=Math.min(time,dt);tick(s,n);time-=n;}}
function gold(s,dt=1/60){for(let n=0;n<1200&&s.uros.phase!=='aim';n++)tick(s,dt);assert.equal(s.uros.phase,'aim');}

test('the golden context action is exactly equip crown plus ordinary X from every selected treasure',()=>{
 for(const equipped of owned){
  const s=battle({equipped});gold(s);const manual=structuredClone(s),before=progress(s);
  const frozen=structuredClone(s);assert.equal(nearby(s)?.kind,'crownGuard');assert.deepEqual(s,frozen,'query is pure');
  interact(s);equip(manual,'crown');use(manual);assert.deepEqual(s,manual);
  assert.ok(s.focus);assert.equal(s.equipped,'crown');assert.deepEqual(s.p,before.p);assert.equal(s.face,before.face);
  assert.deepEqual(s.owned,before.owned);assert.deepEqual(progress(s).purse,before.purse);assert.equal(s.hp,before.hp);assert.equal(s.uros.hp,8);
  assert.equal(s.events.filter(e=>e.type==='facet').length,1);assert.equal(nearby(s),null);
  const raised=structuredClone(s);interact(s);assert.deepEqual(s,raised,'repeated E cannot lower the stance');
  assert.equal(nearbyToolMark(s),null,'a combat shortcut never lays a crown on the floor');
 }
});
test('the shortcut keeps manual bearing: only the correct quadrant returns the arrow to Uros',()=>{
 for(const dt of [1/120,1/30,.1])for(const face of ['up','right','down','left']){
  const s=battle({face});gold(s,dt);interact(s);pass(s,3,dt);
  assert.equal(s.face,face);assert.equal(s.uros.hp,face==='up'?7:8);assert.equal(s.hp,5);
  assert.deepEqual(s.p,{x:12,y:10});assert.deepEqual(s.owned,owned);
 }
});
test('only a real golden aim or unreturned projectile offers the shortcut, including a travelling late arrow',()=>{
 const s=battle();assert.equal(crownGuardPrompt(s),null);gold(s);assert.ok(crownGuardPrompt(s));
 for(const phase of ['loose','open','rain']){
  s.uros.phase=phase;s.uros.shots=[];assert.equal(crownGuardPrompt(s),null);
  s.uros.shots=[{turned:false,gone:false}];assert.ok(crownGuardPrompt(s));
  s.uros.shots[0].turned=true;assert.equal(crownGuardPrompt(s),null);
  s.uros.shots[0]={turned:false,gone:true};assert.equal(crownGuardPrompt(s),null);
 }
});
test('ownership, recovery, current stance and committed movement guards never equip or create an action',()=>{
 const start=battle();gold(start);
 for(const condition of ['scene','dead','defeated','missing','intro','focus','finisher','glide','leap','thread','dash','impact','exit','hooked','recovering','cooldown']){
  const s=structuredClone(start);
  if(condition==='scene')s.scene='hub';if(condition==='dead')s.uros.hp=0;if(condition==='defeated')s.root.defeated=true;
  if(condition==='missing')s.owned=s.owned.filter(id=>id!=='crown');if(condition==='intro')s.intro=0;if(condition==='focus')s.focus=true;
  if(['finisher','glide','leap','thread'].includes(condition))s[condition]={fixture:true};
  if(['dash','impact','exit'].includes(condition))s.motion={[condition]:{fixture:true}};
  if(condition==='hooked')s.uros.pin={hooked:true};if(condition==='recovering')s.recoveryUntil=s.clock+.2;if(condition==='cooldown')s.castAt=s.clock;
  const before=structuredClone(s);assert.equal(crownGuardPrompt(s),null,condition);assert.deepEqual(s,before,condition);
 }
});
test('a walking shortcut preserves the latest requested aim and prepares only at the real landing',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=battle();gold(s,dt);assert.ok(pressDirection(s,'right','ArrowRight'));pass(s,.02,dt);
  pressDirection(s,'up','ArrowUp');const manual=structuredClone(s);assert.equal(nearby(s)?.kind,'crownGuard');interact(s);
  equip(manual,'crown');pressDirection(manual,'up','ArrowUp');use(manual);assert.deepEqual(s,manual);
  assert.equal(s.focus,false);assert.equal(s.buffer.item,'crown');assert.equal(s.buffer.face,'up');
  assert.equal(s.events.filter(e=>e.type==='facet').length,0);pass(s,.2,dt);
  assert.ok(s.focus);assert.deepEqual(s.p,{x:13,y:10});assert.equal(s.face,'up');assert.equal(s.buffer,null);
  assert.equal(s.events.filter(e=>e.type==='facet').length,1);
  const before={...s.p};pressDirection(s,'left','ArrowLeft');assert.deepEqual(s.p,before);assert.equal(s.face,'left');
  assert.ok(attack(s));assert.equal(s.focus,false,'normal Z still releases the crown for a staff attack');
 }
});
test('an abandoned walking stance and normal reload keep existing cancellation and save rules',()=>{
 const s=battle();gold(s);pressDirection(s,'right','ArrowRight');pass(s,.02);interact(s);assert.ok(s.buffer);
 equip(s,'sword');pass(s,.2);assert.equal(s.focus,false);assert.equal(s.equipped,'sword');assert.equal(s.buffer,null);
 assert.equal(s.events.some(e=>e.type==='facet'),false);
 const active=battle();gold(active);interact(active);const save=progress(active),reloaded=game(save);
 assert.deepEqual(progress(reloaded),save);assert.equal(reloaded.focus,false);assert.equal(reloaded.buffer,null);assert.equal(reloaded.uros.hp,8);
});
test('a physical object keeps the same interaction priority during the golden tell',()=>{
 const s=battle({p:{x:12,y:5}});gold(s);assert.equal(nearby(s)?.kind,'heartBud');assert.ok(crownGuardPrompt(s));
 interact(s);assert.equal(s.focus,false);assert.equal(s.equipped,'rope');assert.equal(s.root.defeated,false);
});
