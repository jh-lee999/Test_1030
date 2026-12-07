import test from 'node:test';
import assert from 'node:assert/strict';
import {SCENES} from '../worldtree-journey-world.js';
import {DIRECTIONS} from '../worldtree-world.js';
import {game,walk,tick,progress,blocked,exitLocked} from '../worldtree-journey.js';
import {mapExits,pencilRoute} from '../worldtree-atlas.js';

// Explicit simulation fixtures; browser checks branch from a separate earned save.
const stairs=SCENES.works.exits.find(d=>d.x===19&&d.y===12);
const early={v:1,scene:'works',owned:['staff'],equipped:'staff',hp:3,purse:{gold:2},seen:['witch','hub','works']};
const settle=s=>{tick(s,.1);tick(s,.1);};

test('the open worksite stair has a ground entrance and an authored inward landing, without exempting building doors',()=>{
 const marked=Object.values(SCENES).flatMap(m=>m.exits.filter(d=>d.groundEntry).map(d=>[m.id,d]));
 assert.equal(marked.length,1);assert.equal(marked[0][0],'works');assert.equal(marked[0][1],stairs);
 assert.equal(stairs.road,false);assert.equal(stairs.arriveFace,'up');
 assert.deepEqual(stairs.arrive,{x:12,y:14});assert.equal(stairs.to,'entry');
});
test('the first open stair accepts all four actual floor approaches and keeps the same early belongings and progression',()=>{
 for(const [face,[dx,dy]] of Object.entries(DIRECTIONS)){
  const from={x:stairs.x-dx,y:stairs.y-dy},s=game({...early,p:from,face});assert.deepEqual(s.p,from);
  assert.equal(blocked(s,from),false);assert.equal(blocked(s,stairs),false);const before=progress(s);
  const target=mapExits(s,'works').find(e=>e.door.x===stairs.x&&e.door.y===stairs.y);
  assert.ok(target);
  assert.deepEqual(pencilRoute(s,'works',target),[from,{x:stairs.x,y:stairs.y}],face+' map route uses the same open stair approach');
  assert.ok(walk(s,face),face);settle(s);assert.equal(s.scene,'entry');assert.deepEqual(s.p,stairs.arrive);assert.equal(s.face,'up');
  const after=progress(s);assert.equal(after.hp,before.hp);assert.deepEqual(after.purse,before.purse);assert.deepEqual(after.owned,before.owned);assert.deepEqual(after.rig,before.rig);assert.deepEqual(after.latches,before.latches);assert.equal(after.returned,false);
  assert.deepEqual(after.checkpoint,stairs.arrive);assert.deepEqual(progress(game(after)),after);
 }
});
test('entering the stair from a side cannot open the locked western work area',()=>{
 const s=game({...early,p:{x:20,y:12},face:'left'});assert.ok(walk(s,'left'));settle(s);
 const back=SCENES.entry.exits.find(d=>d.to==='works'&&!d.latch);s.p={x:back.x,y:back.y-1};s.face=back.face;
 assert.ok(walk(s,back.face));settle(s);assert.equal(s.scene,'works');assert.deepEqual(s.p,{x:19,y:13});assert.equal(s.face,'down');
 const shut=SCENES.works.exits.find(d=>d.latch==='main');assert.ok(exitLocked(s,shut));assert.ok(blocked(s,shut));
 const approach=game({...progress(s),p:{x:5,y:11},face:'down'});assert.equal(walk(approach,'down'),false);assert.deepEqual(approach.p,{x:5,y:11});
});
test('an older valid save beside the stair keeps its position and waits for a deliberate footstep',()=>{
 const s=game({...early,p:{x:19,y:13},face:'right'}),saved=progress(s);assert.deepEqual(saved.p,{x:19,y:13});
 const resumed=game(saved);assert.deepEqual(progress(resumed),saved);tick(resumed,.1);assert.equal(resumed.scene,'works');assert.deepEqual(resumed.p,saved.p);
 assert.ok(walk(resumed,'up'));settle(resumed);assert.equal(resumed.scene,'entry');assert.equal(resumed.face,'up');assert.equal(resumed.hp,s.hp);
});
