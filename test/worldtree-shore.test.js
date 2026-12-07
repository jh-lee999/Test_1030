import test from 'node:test';
import {contactSword} from './helpers/worldtree-contact.js';
import assert from 'node:assert/strict';
import {game,blocked,walk,tick,use,interact,progress} from '../worldtree-journey.js';
import {SCENES,LAKE_CHANNEL,lakeFloodCell} from '../worldtree-journey-world.js';
import {sluiceLift} from '../worldtree-river.js';

const owned=['staff','bow','sword'];
const local=(p={x:12,y:11},water={})=>game({v:1,scene:'lake',p,face:'left',owned,equipped:'sword',water});
function wait(s,t,dt=1/60){while(t>1e-8){const n=Math.min(dt,t);tick(s,n);t-=n;}}
function step(s,f){assert.ok(walk(s,f));wait(s,.16);}
const flooded=[];
for(let y=LAKE_CHANNEL.top;y<=LAKE_CHANNEL.bottom;y++)for(let x=LAKE_CHANNEL.west;x<=LAKE_CHANNEL.east;x++)if(lakeFloodCell({x,y}))flooded.push({x,y});

test('the wider lake crossing stays water before the sword work, including bow bursts at all three rows',()=>{
 assert.equal(flooded.length,5);
 for(const gear of [['staff','bow'],owned])for(const y of [10,11,12]){
  const s=game({v:1,scene:'lake',p:{x:6,y},face:'left',owned:gear,equipped:'bow'});
  for(const p of flooded){assert.equal(SCENES.lake.tiles[p.y][p.x],'.');assert.ok(blocked(s,p));assert.ok(blocked(s,p,s.clock,true));}
  assert.equal(walk(s,'left'),false);use(s);wait(s,.6);
  assert.deepEqual(s.p,{x:6,y});assert.equal(s.scene,'lake');assert.equal(s.leap,null);
 }
});

test('the bent sword groove drains the whole ford only after its real push and gate motion',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=local();assert.ok(use(s));wait(s,.6,dt);assert.equal(s.water.lake,1);
  step(s,'left');assert.ok(use(s));wait(s,.6,dt);assert.equal(s.water.lake,2);
  step(s,'down');step(s,'left');step(s,'left');assert.equal(walk(s,'up'),false);
  interact(s);contactSword(s);assert.equal(s.water.lake,3);assert.equal(sluiceLift(s),0);
  wait(s,.179,dt);assert.equal(sluiceLift(s),0);
  wait(s,.081,dt);assert.ok(sluiceLift(s)>0&&sluiceLift(s)<1);
  for(const p of flooded)assert.ok(blocked(s,p));
  wait(s,.09,dt);assert.equal(sluiceLift(s),1);
  for(const p of flooded)assert.equal(blocked(s,p),false);
  assert.match(s.message,/西|서쪽 여울길/);
 }
});

test('the drained northern, central and southern paths all cross physically and remember their return',()=>{
 for(const y of [10,11,12]){
  let s=local({x:6,y},{lake:3});step(s,'left');step(s,'left');
  // The existing sign stands at the lower western corner, not in the water.
  if(y===12){assert.ok(blocked(s,{x:3,y}));step(s,'up');}
  step(s,'left');assert.deepEqual(s.p,{x:3,y:y===12?11:y});s=game(progress(s));assert.equal(s.water.lake,3);
  step(s,'right');if(y===12)step(s,'down');step(s,'right');step(s,'right');assert.deepEqual(s.p,{x:6,y});
 }
 let s=local({x:2,y:11},{lake:3});step(s,'left');assert.equal(s.scene,'foot');
 s=game(progress(s));assert.ok(walk(s,'right'));wait(s,.2);assert.equal(s.scene,'lake');assert.deepEqual(s.p,{x:2,y:11});
});

test('older lake saves keep their dry keystone and belongings without opening the unworked sluice',()=>{
 const s=game({v:1,scene:'lake',p:{x:4,y:11},face:'left',owned:['staff','bow'],equipped:'bow',purse:{gold:7,bun:true,caches:['freight-bank','buried-side']}});
 assert.deepEqual(s.p,{x:4,y:11});assert.equal(s.water.lake,0);assert.equal(blocked(s,s.p),false);
 for(const p of flooded)assert.ok(blocked(s,p));
 const before=progress(s);const restored=game(before);assert.deepEqual(progress(restored),before);
 step(restored,'left');step(restored,'left');step(restored,'left');assert.equal(restored.scene,'foot');
 assert.equal(restored.purse.gold,7);assert.equal(restored.purse.bun,true);
});
