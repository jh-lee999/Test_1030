import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,shoot,walk,tick,use,interact,blocked,exitLocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {foePosition} from '../worldtree-journey-combat.js';
import {barriers,catchesRush,facesRush,dashOpening} from '../worldtree-rebound.js';

const orchard={v:1,scene:'southwall',p:{x:5,y:10},face:'right',owned:['staff'],hp:4};
const gallery={v:1,scene:'gallery',p:{x:16,y:8},face:'right',equipped:'bow',owned:['staff','bow'],latches:['practice']};
function advance(s,seconds,dt=1/60){
 for(let left=seconds;left>1e-8;left-=dt)tick(s,Math.min(left,dt));
}
function step(s,face){assert.ok(walk(s,face));advance(s,.18);}
const foe=(s,id)=>s.foes.find(e=>e.id===id);

test('an early sling interrupts, a missed tell costs a heart, and a head-on shot launches in the visible window',()=>{
 const early=game(orchard);advance(early,.92);assert.equal(catchesRush(foe(early,'orchard-run'),early.clock),false);
 shoot(early);advance(early,.3);assert.equal(foe(early,'orchard-run').hp,1);assert.equal(early.trails.orchardSpan,false);
 const missed=game(orchard);advance(missed,2.12);assert.equal(missed.hp,3);assert.equal(missed.trails.orchardSpan,false);
 for(const dt of [1/120,1/30,.09]){
  const s=game(orchard);advance(s,1.36,dt);const runner=foe(s,'orchard-run');
  assert.ok(catchesRush(runner,s.clock));assert.ok(facesRush(runner,'right',s.clock));assert.ok(!facesRush(runner,'up',s.clock));
  assert.ok(shoot(s));advance(s,.17,dt);assert.equal(runner.phase,'tumble');
  assert.ok(foePosition(runner,s.clock).x>7);assert.equal(s.trails.orchardSpan,false);
  advance(s,.46,dt);assert.ok(s.trails.orchardSpan);assert.equal(s.hp,4);
  assert.equal(foe(s,'fruit-pit').hp,1);assert.ok(s.cleared.has('orchard-run'));assert.ok(s.purse.treats.has('orchard-run'));
  assert.deepEqual(s.purse.drops.get('orchard-run'),{x:9,y:10});assert.equal(s.purse.gold,0);
 }
});

test('the fall opens real ground and leaves one saved healing pickup; walking across, reloading and returning cannot pay twice',()=>{
 let s=game(orchard);assert.ok([10,11,12].every(x=>blocked(s,{x,y:10})));assert.ok(!blocked(s,{x:11,y:8}));
 advance(s,1.36);shoot(s);advance(s,.15);const interrupted=game(progress(s));
 assert.ok(!interrupted.trails.orchardSpan&&!interrupted.purse.treats.size);assert.equal(foe(interrupted,'orchard-run').phase,'rest');
 advance(s,.5);s=game(progress(s));assert.equal(foe(s,'orchard-run'),undefined);
 assert.ok([10,11,12].every(x=>!blocked(s,{x,y:10})));assert.ok(s.purse.treats.has('orchard-run'));
 for(let i=0;i<4;i++)step(s,'right');assert.equal(s.hp,5);assert.equal(s.purse.gold,1);assert.equal(s.purse.treats.size,0);
 s=game(progress(s));for(let i=0;i<4;i++)step(s,'right');assert.deepEqual(s.p,{x:13,y:10});
 const stale=progress(s);stale.purse.drops=[['orchard-run',{x:9,y:10}]];stale.purse.treats=['orchard-run'];
 assert.equal(game(stale).purse.treats.size,0);
});

test('the first bow jump stays safe, the winch wakes both inhabitants just once, and the ordinary north stairs remain usable',()=>{
 const s=game({...gallery,p:{x:9,y:8},latches:[]});assert.deepEqual(s.foes,[]);advance(s,2.5);use(s);advance(s,.3);
 assert.deepEqual(s.p,{x:13,y:8});assert.deepEqual(s.foes,[]);step(s,'right');step(s,'down');interact(s);
 advance(s,.5);assert.equal(s.foes.length,0);advance(s,.3);assert.ok(s.latches.has('practice'));assert.equal(s.foes.length,2);
 const runner=foe(s,'ore-runner');advance(s,.35);assert.equal(foe(s,'ore-runner'),runner);
 const bypass=game({...gallery,p:{x:20,y:5},face:'up'});assert.equal(bypass.trails.oreChute,false);step(bypass,'up');
 assert.equal(bypass.scene,'entry');assert.deepEqual(bypass.p,{x:5,y:9});
});

test('bow contact sweeps the active dash, pushes an open enemy through its partner, and cuts travel to the near side of the time gate',()=>{
 const door=SCENES.gallery.exits.find(e=>e.trail==='oreChute');
 for(const dt of [1/120,1/30,.09]){
  const s=game(gallery),runner=foe(s,'ore-runner');assert.ok(exitLocked(s,door));
  assert.equal(dashOpening(runner,s.clock,'right'),false);advance(s,1.32,dt);assert.ok(use(s));advance(s,.62,dt);
  assert.ok(s.trails.oreChute);assert.equal(exitLocked(s,door),false);assert.equal(foe(s,'ore-pebble').hp,1);
  assert.ok(s.cleared.has('ore-runner'));assert.ok(!s.latches.has('main'));const again=game(progress(s));
  step(again,'right');step(again,'right');assert.equal(again.scene,'entry');assert.deepEqual(again.p,{x:13,y:10});
  advance(again,.5);assert.ok(blocked(again,{x:12,y:6}));
 }
 const recovering=game(gallery);advance(recovering,2.47);assert.equal(foe(recovering,'ore-runner').phase,'resting');
 use(recovering);advance(recovering,.65);assert.ok(recovering.trails.oreChute);
});

test('late arrivals with the sword can open both obstacles after clearing the patrol, including old saves on the new footprint',()=>{
 for(const [scene,bar] of Object.entries(barriers)){
  const legacy=game({v:1,scene,p:{x:bar.x,y:bar.y},owned:['staff','bow','sword'],equipped:'sword',latches:['practice']});
  assert.ok(!blocked(legacy,legacy.p));assert.equal(legacy.equipped,'sword');assert.equal(legacy.trails[bar.key],false);
  const s=game({...progress(legacy),p:{x:bar.x-1,y:bar.y},face:'right'});use(s);assert.ok(s.trails[bar.key]);
  assert.ok(!blocked(game(progress(s)),bar));assert.equal(s.purse.treats.size,0);
 }
});
