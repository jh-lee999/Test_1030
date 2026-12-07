import assert from 'node:assert/strict';
import test from 'node:test';
import {game,progress,use,interact,tick,walk,equip,attack} from '../worldtree-journey.js';

// Constructed model cases, separate from the whole earned native campaign.
const seed=(x=5)=>({v:1,scene:'gallery',p:{x,y:8},face:x===17?'left':'right',owned:['staff','bow'],equipped:'bow',rig:{open:true,docked:true}});
function advance(s,seconds,dt=1/120){while(seconds>1e-8){const d=Math.min(dt,seconds);tick(s,d);seconds-=d;}}
function arrive(dt=1/120,x=5){const s=game(seed(x));assert.ok(use(s));advance(s,.25,dt);assert.deepEqual(s.p,{x:x===17?13:9,y:8});return s;}

test('X at a gap keeps one bow request through recovery, matching the context action without an earlier dash',()=>{
 for(const dt of [1/120,1/60,1/30,.1])for(const x of [5,17])for(const remaining of [.20,.10,.025]){
  const direct=arrive(dt,x),context=arrive(dt,x);
  for(const s of [direct,context])advance(s,s.dashReady-s.clock-remaining,dt);
  assert.equal(use(direct),false);interact(context);
  assert.ok(direct.buffer,'the gap tap must remain pending');
  assert.equal(direct.dashReady,.48);assert.deepEqual(direct.p,context.p);
  advance(direct,remaining-.001,dt);advance(context,remaining-.001,dt);
  assert.equal(direct.events.filter(e=>e.type==='dash').length,1,'no early dash');
  advance(direct,.30,dt);advance(context,.30,dt);
  assert.deepEqual(direct.p,{x:x===17?9:13,y:8});
  assert.equal(direct.events.filter(e=>e.type==='dash').length,2,'one tap starts only one crossing');
  assert.equal(direct.buffer,null);assert.deepEqual(progress(direct),progress(context));
  assert.deepEqual(progress(game(progress(direct))),progress(direct));
 }
});

test('a moving X request arriving at the gap also waits for the same recovery',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=game(seed(4));use(s);advance(s,.25,dt);assert.deepEqual(s.p,{x:8,y:8});
  walk(s,'right');advance(s,.02,dt);use(s);advance(s,.18,dt);
  assert.deepEqual(s.p,{x:9,y:8});assert.ok(s.buffer);assert.equal(s.dashReady,.48);
  advance(s,.30,dt);assert.deepEqual(s.p,{x:13,y:8});assert.equal(s.buffer,null);
 }
});

test('changing direction, leaving the bank, changing gear, attacking or reloading cancels the gap request',()=>{
 const changes=[
  s=>walk(s,'up'),s=>walk(s,'left'),s=>equip(s,'staff'),s=>attack(s),
  s=>game(progress(s))
 ];
 for(const change of changes){
  let s=arrive();use(s);assert.ok(s.buffer);const replacement=change(s);
  if(replacement&&typeof replacement==='object')s=replacement;
  advance(s,.65);assert.ok(!s.leap);assert.ok(s.p.x<=9);assert.equal(s.buffer,null);
 }
 const turned=arrive();use(turned);walk(turned,'right');advance(turned,.5);
 assert.deepEqual(turned.p,{x:13,y:8},'a blocked push facing the same gap still permits the pending request');
});

test('open-ground recovery and premature input during the active dash do not add repeat dashes',()=>{
 const s=game(seed(4));use(s);advance(s,.05);assert.equal(use(s),false);assert.equal(s.buffer,null);
 advance(s,.20);assert.deepEqual(s.p,{x:8,y:8});assert.equal(use(s),false);assert.equal(s.buffer,null);
 advance(s,.30);assert.deepEqual(s.p,{x:8,y:8});assert.equal(s.events.filter(e=>e.type==='dash').length,1);
});

test('the freight break, both waterfall rows and the final root gap share the same X/context recovery rule',()=>{
 const late={owned:['staff','bow','sword','rope','shroud','crown'],veil:{stitches:3,hemmed:true,reached:true,latch:true},court:{met:true,glass:true,procession:true},witch:{ring:true,ties:['reeds','rootspan']},root:{altar:true,shown:true,valve:'north',cooled:true}};
 const cases=[
  ...[6,10].flatMap(y=>[{scene:'falls',p:{x:19,y},face:'left',bank:15,end:11},{scene:'falls',p:{x:7,y},face:'right',bank:11,end:15}]),
  {scene:'freightCut',p:{x:6,y:5},face:'right',bank:10,end:14},
  {...late,scene:'emberway',p:{x:6,y:7},face:'right',bank:10,end:14}
 ];
 for(const dt of [1/120,1/30,.1])for(const c of cases){
  const direct=game({...seed(),...c}),context=game({...seed(),...c});
  // This case isolates crossing recovery. Living bodies now stop an ordinary
  // charge before the bank; their contact behavior has its own combat cases.
  for(const s of [direct,context]){s.foes=[];assert.equal(s.scene,c.scene);use(s);advance(s,.25,dt);assert.deepEqual(s.p,{x:c.bank,y:c.p.y});}
  use(direct);interact(context);advance(direct,.5,dt);advance(context,.5,dt);
  assert.deepEqual(direct.p,{x:c.end,y:c.p.y});assert.deepEqual(progress(direct),progress(context));
 }
});
