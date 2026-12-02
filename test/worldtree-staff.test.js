import test from 'node:test';
import assert from 'node:assert/strict';
import {game,tick,use,progress,walk,equip,blocked} from '../worldtree-journey.js';
import {GAZE_LIFE} from '../worldtree-staff.js';

const orchard={v:1,scene:'southwall',owned:['staff'],p:{x:5,y:10},face:'right'};
const yard={v:1,scene:'switchyard',owned:['staff','bow'],equipped:'staff',p:{x:9,y:7},face:'right'};
function wait(s,seconds,delta=1/60){for(let left=seconds;left>1e-8;left-=delta)tick(s,Math.min(left,delta));}
function step(s,face){assert.ok(walk(s,face));wait(s,.18);}

test('the staff turns the orchard charge away from Butter and the charge itself unfolds a saved bridge without a kill',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=game(orchard);assert.ok(use(s));assert.deepEqual(s.gaze.at,{x:8,y:10});assert.ok(s.gaze.listeners.has('orchard-run'));
  wait(s,1.25,dt);const runner=s.foes.find(e=>e.id==='orchard-run');assert.equal(runner.phase,'wind');assert.equal(runner.face,'right');
  assert.ok(!s.trails.orchardSpan&&blocked(s,{x:11,y:10}));wait(s,1.08,dt);assert.ok(s.trails.orchardSpan);assert.ok(s.events.some(e=>e.type==='breakBarrier'&&e.cause==='rush'));
  assert.equal(s.hp,5);assert.equal(s.cleared.size,0);assert.equal(s.purse.treats.size,0);assert.equal(runner.hp,2);
  const restored=game(progress(s));assert.ok(!blocked(restored,{x:11,y:10}));assert.equal(restored.gaze,null);
 }
});

test('two aimed casts power both real contacts from dry ground without taking a shot; changing equipment keeps the first mark',()=>{
 const s=game(yard);wait(s,7.4);assert.equal(s.hp,5);assert.equal(s.trails.contacts,0);use(s);equip(s,'bow');wait(s,3.4);assert.equal(s.trails.contacts,1);assert.equal(s.hp,5);
 for(const face of ['left','left','down','down','down','down','right'])step(s,face);
 assert.deepEqual(s.p,{x:8,y:11});equip(s,'staff');use(s);assert.deepEqual(s.gaze.at,{x:10,y:11});
 wait(s,3.35);assert.equal(s.trails.contacts,3);assert.equal(s.hp,5);assert.ok(!s.cleared.has('inspection-drone'));
 wait(s,.98);assert.ok(!blocked(s,{x:17,y:6}));assert.equal(game(progress(s)).trails.contacts,3);
});

test('the mark stops at hard cover and doorways, cannot re-aim a locked burst and leaves the old reveal action available',()=>{
 const wall=game({...orchard,p:{x:8,y:10}});use(wall);assert.deepEqual(wall.gaze.at,{x:9,y:10});
 const doorway=game({...orchard,p:{x:19,y:12}});use(doorway);assert.deepEqual(doorway.gaze.at,{x:20,y:12});
 const s=game(yard);use(s);wait(s,1.39);assert.ok(s.foes[0].locked);step(s,'left');step(s,'left');use(s);
 assert.deepEqual(s.foes[0].tip,{x:12,y:7});wait(s,.87);assert.equal(s.trails.contacts,1);
 const mine=game({...orchard,scene:'entry',p:{x:18,y:11},face:'up'});assert.ok(use(mine));assert.ok(mine.rig.exposed);assert.equal(mine.gaze,null);
 const hub=game({...orchard,scene:'hub',p:{x:12,y:12}});use(hub);assert.ok(hub.revealed.has('hub'));assert.ok(hub.flashUntil>hub.clock);
});

test('a fork leaves its patrol to find a two-tile striking position, then returns to its original beat',()=>{
 const s=game({...orchard,p:{x:5,y:10},face:'right',cleared:['wall-track','orchard-run','orchard-lookout','apple-bear','fruit-pit']});
 use(s);const fork=s.foes[0];assert.ok(s.gaze.listeners.has(fork.id));let committed=null,foundBeat=false;
 for(let i=0;i<290;i++){
  tick(s,1/60);foundBeat||=!!fork.beat;
  if(fork.phase==='wind'&&fork.gazeAim)committed=fork.targets.map(q=>({...q}));
 }
 assert.ok(foundBeat);assert.deepEqual(committed,[{x:8,y:10}]);assert.ok(s.clock>GAZE_LIFE);assert.equal(s.gaze,null);
 wait(s,5);assert.equal(fork.beat,null);assert.equal(fork.p.x,7);
});
