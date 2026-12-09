import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,use,attack,shoot,equip,tick,pressDirection,quickBow} from '../worldtree-journey.js';
import {STAFF} from '../worldtree-strikes.js';
import {DIRECTIONS} from '../worldtree-world.js';
import {combatCel} from '../worldtree-combat-fx.js';

const pass=(s,t,dt=1/120)=>{while(t>1e-8){const step=Math.min(t,dt);tick(s,step);t-=step;}};
function fixture(face='right'){
 const s=game({v:1,scene:'works',p:{x:12,y:7},face,owned:['staff','bow','sword'],equipped:'sword'}),e=s.foes[0],[dx,dy]=DIRECTIONS[face];
 // Explicit stationary contact fixture, not a naturally earned enemy route.
 Object.assign(e,{p:{x:s.p.x+dx,y:s.p.y+dy},phase:'rest',since:0,until:100,hp:5});s.foes=[e];return[s,e];
}
test('all four sword facings wait for the shared downward contact, deal the existing two damage once and recover before another same-weapon swing',()=>{
 for(const face of Object.keys(DIRECTIONS))for(const dt of [1/120,1/30,.1]){
  const [s,e]=fixture(face),old=progress(s);assert.ok(use(s));assert.equal(s.melee.weapon,'sword');
  pass(s,STAFF.wind-.001,dt);assert.equal(e.hp,5);assert.equal(s.events.some(e=>e.type==='swing'),false);assert.ok(s.clock<s.attackReady);
  pass(s,.002,dt);assert.equal(e.hp,3);const wind=s.events.find(e=>e.type==='swordWind'),hit=s.events.find(e=>e.type==='swing');assert.ok(Math.abs(hit.t-wind.t-STAFF.wind)<1e-6);assert.equal(s.events.filter(e=>e.type==='foeHit').length,1);
  pass(s,.26,dt);assert.equal(e.hp,3);assert.ok(s.clock<s.attackReady);assert.ok(s.melee,'the original recovery stance remains until another swing is allowed');assert.deepEqual(s.owned,old.owned);assert.equal(s.equipped,'sword');
  pass(s,.06,dt);assert.equal(s.melee,null);assert.ok(use(s));
 }
});
test('a mid-wind save or tool change cannot award an unmade impact, while the committed windup rejects a sling interruption',()=>{
 const make=()=>game({v:1,scene:'witch',p:{x:11,y:4},face:'up',owned:['staff','bow','sword'],equipped:'sword'});
 const s=make();use(s);pass(s,.06);const during=progress(s);assert.equal(during.water.rubble,false);assert.deepEqual(progress(game(during)),during);pass(s,.061);assert.equal(s.water.rubble,true);assert.equal(progress(game(progress(s))).water.rubble,true);
 const changed=make();use(changed);pass(changed,.05);equip(changed,'bow');pass(changed,.5);assert.equal(changed.water.rubble,false);assert.equal(changed.events.some(e=>e.type==='swing'),false);
 const committed=make();use(committed);pass(committed,.05);assert.equal(shoot(committed),false);pass(committed,.1);assert.equal(committed.water.rubble,true);assert.equal(committed.events.some(e=>e.type==='shot'),false);
});
test('a tapped turn survives sword anticipation, while the committed blade keeps its facing and position through contact',()=>{
 const [s,e]=fixture();use(s);assert.ok(pressDirection(s,'up','keys'));pass(s,.08);assert.equal(s.face,'right');assert.equal(s.motion,null);assert.deepEqual(s.p,{x:12,y:7});
 pass(s,.05);assert.equal(e.hp,3);assert.equal(s.events.find(e=>e.type==='swing').face,'right');assert.equal(s.motion?.face,'up');pass(s,.16);assert.deepEqual(s.p,{x:12,y:6});
});
test('the independent bow waits for the sword contact, retains X selection and cannot erase or repeat the earned hit',()=>{
 const [s,e]=fixture(),old=progress(s);use(s);assert.equal(quickBow(s),false);assert.equal(s.buffer?.dash,true);pass(s,.121);assert.equal(e.hp,3);assert.equal(s.events.filter(e=>e.type==='swing').length,1);pass(s,.55);
 assert.equal(s.equipped,'sword');assert.equal(s.previous,old.previous);assert.equal(s.castAt,0);assert.equal(s.events.filter(e=>e.type==='dash').length,1);
});
test('normal and reduced decoration draw the same finite source cel sequence, with no stale or negative-age flashes',()=>{
 const calls=[],c={globalAlpha:1,save(){},restore(){},translate(){},rotate(){},drawImage(...a){calls.push(a.slice(1,5));}};
 for(const kind of ['bladeTrail','staffHit','bladeHit','defeatDust']){
  const normal=[],quiet=[];
  for(const reduced of [false,true])for(const age of [0,.04,.09,.15]){const n=calls.length;assert.ok(combatCel(c,{},kind,age,10,10,30,{quiet:reduced}));(reduced?quiet:normal).push(calls[n]);}
  assert.deepEqual(normal,quiet);assert.equal(combatCel(c,{},kind,-.01,0,0,30),false);assert.equal(combatCel(c,{},kind,1,0,0,30),false);
 }
});
test('a real sword wound and queued bow capture a weak foe, but the finishing slam still waits for its existing hurt protection',()=>{
 for(const face of Object.keys(DIRECTIONS))for(const dt of [1/120,1/30,.1]){
  const [s,e]=fixture(face);e.hp=3;use(s);quickBow(s);pass(s,.121,dt);assert.equal(e.hp,1);const protectedUntil=e.hurtUntil;
  pass(s,.13,dt);assert.ok(s.finisher);assert.equal(e.hp,1);
  pass(s,protectedUntil-s.clock-.001,dt);assert.equal(e.hp,1);
  pass(s,.003,dt);assert.equal(e.hp,0);const slam=s.events.find(e=>e.type==='finishImpact');assert.ok(slam);assert.ok(slam.t+1e-8>=protectedUntil);
  assert.equal(s.equipped,'sword');assert.equal(s.events.filter(e=>e.type==='foeDown'&&e.cause==='finisher').length,1);
 }
});
