import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,attack,shoot,walk,tick,use,interact,blocked,exitLocked,position,gateOpen,clue} from '../worldtree-journey.js';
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

test('a distant stone chips, a missed tell costs a heart, and a close staff counter launches in the visible window',()=>{
 const early=game(orchard);advance(early,.92);assert.equal(catchesRush(foe(early,'orchard-run'),early.clock),false);
 shoot(early);advance(early,.3);assert.equal(foe(early,'orchard-run').hp,1);assert.equal(early.trails.orchardSpan,false);
 const missed=game(orchard);advance(missed,2.12);assert.equal(missed.hp,3);assert.equal(missed.trails.orchardSpan,false);
 for(const dt of [1/120,1/30,.09]){
  const s=game({...orchard,p:{x:6,y:10}});advance(s,1.36,dt);const runner=foe(s,'orchard-run');
  assert.ok(catchesRush(runner,s.clock));assert.ok(facesRush(runner,'right',s.clock));assert.ok(!facesRush(runner,'up',s.clock));
  assert.ok(attack(s));advance(s,.17,dt);assert.equal(runner.phase,'tumble');
  assert.ok(foePosition(runner,s.clock).x>7);assert.equal(s.trails.orchardSpan,false);
  advance(s,.46,dt);assert.ok(s.trails.orchardSpan);assert.equal(s.hp,4);
  assert.equal(foe(s,'fruit-pit').hp,1);assert.ok(s.cleared.has('orchard-run'));assert.ok(s.purse.treats.has('orchard-run'));
  assert.deepEqual(s.purse.drops.get('orchard-run'),{x:9,y:10});assert.equal(s.purse.gold,0);
 }
});

test('the fall opens real ground and leaves one saved healing pickup; walking across, reloading and returning cannot pay twice',()=>{
 let s=game({...orchard,p:{x:6,y:10}});assert.ok([10,11,12].every(x=>blocked(s,{x,y:10})));assert.ok(!blocked(s,{x:11,y:8}));
 advance(s,1.36);attack(s);advance(s,.15);const interrupted=game(progress(s));
 assert.ok(!interrupted.trails.orchardSpan&&!interrupted.purse.treats.size);assert.equal(foe(interrupted,'orchard-run').phase,'rest');
 advance(s,.5);s=game(progress(s));assert.equal(foe(s,'orchard-run'),undefined);
 assert.ok([10,11,12].every(x=>!blocked(s,{x,y:10})));assert.ok(s.purse.treats.has('orchard-run'));
 for(let i=0;i<2;i++)step(s,'right');
 assert.equal(walk(s,'right'),false,'the separate pit stone still has a living body');
 for(let n=0;n<3;n++){assert.ok(attack(s));advance(s,.55);}
 assert.ok(s.cleared.has('fruit-pit'));step(s,'right');
 assert.equal(s.hp,5);assert.equal(s.purse.gold,3);assert.equal(s.purse.treats.size,0);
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
  assert.equal(dashOpening(runner,s.clock,'right'),false);advance(s,1.32,dt);assert.ok(use(s));advance(s,1,dt);
  assert.ok(s.trails.oreChute);assert.equal(exitLocked(s,door),false);assert.equal(foe(s,'ore-pebble').hp,0,'the grounded collateral one-heart body can now be finished');
  assert.ok(s.cleared.has('ore-runner'));assert.ok(!s.latches.has('main'));const again=game(progress(s));
  // A physical finish lands on its last safe tile rather than continuing
  // through the victim. Walk the remaining open approach to the same exit.
  for(let n=0;n<5&&again.scene==='gallery';n++)step(again,'right');
  assert.equal(again.scene,'entry');assert.deepEqual(again.p,{x:5,y:8});
  advance(again,.5);assert.ok(blocked(again,{x:12,y:6}));
 }
 const recovering=game(gallery);advance(recovering,2.47);assert.equal(foe(recovering,'ore-runner').phase,'resting');
 const runner=foe(recovering,'ore-runner');assert.deepEqual(runner.p,{x:15,y:8});
 use(recovering);advance(recovering,.65);
 assert.equal(recovering.trails.oreChute,false,'a dash to the right cannot hit the runner that landed behind Butter');
 assert.equal(runner.hp,2);assert.equal(recovering.cleared.has(runner.id),false);
});

test('late arrivals with the sword can open both obstacles after clearing the patrol, including old saves on the new footprint',()=>{
 for(const [scene,bar] of Object.entries(barriers)){
  const legacy=game({v:1,scene,p:{x:bar.x,y:bar.y},owned:['staff','bow','sword'],equipped:'sword',latches:['practice']});
  assert.ok(!blocked(legacy,legacy.p));assert.equal(legacy.equipped,'sword');assert.equal(legacy.trails[bar.key],false);
  const s=game({...progress(legacy),p:{x:bar.x-1,y:bar.y},face:'right'});use(s);assert.ok(!s.trails[bar.key]);advance(s,.14);assert.ok(s.trails[bar.key]);
  assert.ok(!blocked(game(progress(s)),bar));assert.equal(s.purse.treats.size,0);
 }
});

test('one tap against a cracked surface commits on contact, including in a cleared room and without the bow',()=>{
 const cases=[
  ['gallery',{x:21,y:8},'oreChute',['staff','bow'],['ore-pebble','ore-runner']],
  ['southwall',{x:10,y:10},'orchardSpan',['staff'],['orchard-run','orchard-lookout','fruit-pit','fruit-fork','wall-track','apple-bear']],
  ['highpass',{x:15,y:8},'breach',['staff'],['crag-axe','crag-bead']]
 ];
 for(const [scene,at,flag,owned,cleared] of cases){
  for(const action of ['walk','interact']){
   const before={x:at.x-1,y:at.y},s=game({v:1,scene,p:before,face:'down',owned,equipped:'staff',cleared});
   assert.equal(s.foes.length,0);assert.ok(blocked(s,at));
   if(action==='walk')assert.ok(walk(s,'right'));else interact(s);
   advance(s,.10);assert.ok(position(s).x>before.x&&position(s).x<at.x);
   const early=game(progress(s));assert.ok(!early.trails[flag]);assert.deepEqual(early.p,before);
   advance(s,.19);assert.ok(s.trails[flag]);assert.deepEqual(s.p,before);
   const event=s.events.find(e=>e.type==='breakBarrier'||e.type==='splitScree');
   assert.equal(event.cause,'shoulder');
   const resumed=game(progress(s));assert.ok(!blocked(resumed,at));assert.ok(!resumed.motion);
   assert.equal(resumed.hp,5);assert.equal(resumed.purse.gold,0);assert.equal(resumed.cleared.size,cleared.length);
   advance(s,.4);assert.ok(!blocked(s,at));step(s,'right');assert.deepEqual(s.p,at);
  }
 }
});

test('the dash hits a real barrier on its first or last tile and spends its remaining movement there',()=>{
 for(const dt of [1/120,1/30,.1])for(const x of [17,18,19,20]){
  const s=game({...gallery,p:{x,y:8},latches:[]});
  assert.ok(use(s));advance(s,.6,dt);
  assert.ok(s.trails.oreChute);assert.deepEqual(s.p,{x:20,y:8});assert.equal(s.dashLeft,0);
  assert.equal(s.events.filter(e=>e.type==='breakBarrier'&&e.cause==='dash').length,1);
  assert.equal(s.foes.length,0);
 }
 const short=game({...gallery,p:{x:16,y:8},latches:[]});
 use(short);advance(short,.51);assert.deepEqual(short.p,{x:20,y:8});assert.ok(!short.trails.oreChute);
 const wall=game({...gallery,p:{x:21,y:7},face:'right',latches:[]});
 assert.equal(use(wall),false);advance(wall,.5);assert.ok(!wall.trails.oreChute);
 const locked=game({v:1,scene:'witch',p:{x:11,y:4},face:'up',owned:['staff','bow'],equipped:'bow'});
 assert.equal(use(locked),false);assert.equal(walk(locked,'up'),false);advance(locked,.5);assert.ok(!locked.water.rubble);
});

test('a first visit can return through the chute and beat the time gate without turning the optional winch',()=>{
 const s=game({...gallery,p:{x:9,y:8},latches:[]});use(s);advance(s,.55);assert.equal(s.p.x,13);
 for(let i=0;i<5;i++)step(s,'right');
 use(s);advance(s,.6);assert.ok(s.trails.oreChute&&!s.latches.has('practice'));
 assert.ok(blocked(s,{x:11,y:8}));assert.deepEqual(clue(s),{x:22,y:8});
 step(s,'right');step(s,'right');assert.equal(s.scene,'entry');
 assert.deepEqual(clue(s),{x:12,y:10});for(let i=0;i<7;i++)step(s,'right');step(s,'down');step(s,'down');assert.ok(gateOpen(s));
 step(s,'down');step(s,'up');use(s);advance(s,.30);assert.ok(s.latches.has('main'));
 for(let i=0;i<4;i++)step(s,'up');
 assert.equal(s.scene,'works');assert.ok(s.returned);
 const save=progress(s),next=game(save);assert.deepEqual(progress(next),save);
 assert.equal(next.latches.has('practice'),false);assert.ok(next.trails.oreChute);
 // Legacy returns had already used the winch, even if only the main latch was recorded.
 const {bridgeFolded,...legacy}=save;assert.ok(bridgeFolded);
 assert.ok(game(legacy).latches.has('practice'));
});
