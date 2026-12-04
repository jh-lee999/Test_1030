import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,blocked,tick,walk} from '../worldtree-journey.js';
import {enterField} from '../worldtree-journey-combat.js';
import {SCENES,TREASURES} from '../worldtree-journey-world.js';
import {WEIGHT_RAILS} from '../worldtree-weight-motion.js';
import {SENTRY} from '../worldtree-sentry.js';
import {SLUICE_STONE} from '../worldtree-sluice.js';

// Explicit save/room fixtures, separate from the earned native-input replay.
const ready={v:1,owned:TREASURES.map(t=>t.id),equipped:'staff',hp:3,
 water:{spring:true,hearth:1,lake:3,rubble:true,letter:true},rig:{exposed:true,open:true,docked:true,compass:true,freight:true},
 latches:['practice','main'],returned:true,archive:{water:true,print:true,clasps:3,stair:true},
 witch:{shelf:'right',medicine:true,ties:['bell','west','east','reeds','rootspan'],ring:true},
 veil:{stitches:3,hemmed:true,reached:true,latch:true},court:{inside:true,glass:true,procession:true},
 root:{altar:true,shown:true,cooled:true,crossed:true},relief:{at:22,u:0,flask:'full'},purse:{gold:2,bun:true}};
const phases=[ready,
 {...ready,owned:['staff','bow','sword','rope'],equipped:'rope',water:{spring:true,hearth:0,lake:0,rubble:true},witch:{shelf:'right',medicine:true,ties:['bell','west','east'],ring:false},relief:{at:9,u:.5},drying:{x:12,to:15}},
 {...ready,owned:['staff','bow'],equipped:'bow',water:{},latches:[],returned:false,archive:{}}];
const same=(a,b)=>a.x===b.x&&a.y===b.y;
function clearArrivals(s){
 const occupied=new Set([s.p.x+','+s.p.y]),map=SCENES[s.scene],weight=WEIGHT_RAILS[s.scene]?.groove[s.water[s.scene]];
 if(weight)occupied.add(weight.x+','+weight.y);
 for(const e of s.foes){
  const key=e.p.x+','+e.p.y;assert.ok(!occupied.has(key),s.scene+' '+e.id+' shares a foot position');occupied.add(key);
  assert.equal(blocked(s,e.p),false,s.scene+' '+e.id+' must stand on real paving');
  assert.ok(!map.exits.some(d=>same(d,e.p)),s.scene+' '+e.id+' is on a doorway');
 }
}
const until=(s,predicate,seconds=12)=>{for(let t=0;t<seconds&&!predicate(s);t+=1/60)tick(s,1/60);assert.ok(predicate(s),'expected a real combat event');};

test('every legal combat-room resume across three progress states keeps the player and roster while separating all initial feet and obstacles',()=>{
 let count=0;const rooms=new Set();
 for(const phase of phases)for(const map of Object.values(SCENES)){
  const seed=game({...phase,scene:map.id});if(seed.scene!==map.id||!seed.foes.length)continue;
  const roster=new Map(seed.foes.map(e=>[e.id,e]));rooms.add(map.id);
  for(let y=0;y<map.tiles.length;y++)for(let x=0;x<map.tiles[y].length;x++){
   if(blocked(seed,{x,y})||map.exits.some(d=>d.x===x&&d.y===y))continue;
   const input={...progress(seed),p:{x,y}},s=game(input);if(!same(s.p,{x,y}))continue;
   clearArrivals(s);assert.equal(s.foes.length,roster.size);assert.deepEqual(progress(s),input,'actor placement cannot rewrite the save');
   for(const e of s.foes){const prior=roster.get(e.id);assert.ok(prior);assert.equal(e.hp,prior.hp);assert.deepEqual(e.spec,prior.spec);assert.deepEqual(e.ends,prior.ends);}
   assert.deepEqual(progress(game(progress(s))),input,'repeat resume cannot heal or grant supplies');count++;
  }
 }
 assert.ok(count>5000);for(const room of ['dyeYard','reedgate','serviceHall','lake','highpass','southwall'])assert.ok(rooms.has(room));
});
test('a saved player on a patrol anchor stays there and the patrol begins at its other real anchor',()=>{
 const s=game({...ready,scene:'dyeYard',p:{x:13,y:11},face:'up'}),bear=s.foes.find(e=>e.id==='dye-forager');
 assert.deepEqual(s.p,{x:13,y:11});assert.deepEqual(bear.p,{x:15,y:11});assert.equal(bear.hp,bear.spec.hp);clearArrivals(s);
 const second=game(progress(s));assert.deepEqual(second.p,s.p);assert.deepEqual(second.foes.map(e=>e.p),s.foes.map(e=>e.p));
 const away=game({...progress(s),p:{x:6,y:3}});assert.deepEqual(away.foes.find(e=>e.id===bear.id).p,{x:13,y:11},'ordinary unobstructed arrival keeps the established patrol origin');
});
test('activating a patrol during a real step reserves both the standing cell and the landing',()=>{
 const s=game({...ready,scene:'gallery',p:{x:18,y:8},latches:[]});assert.equal(s.foes.length,0);assert.ok(walk(s,'down'));
 s.latches.add('practice');
 enterField(s,p=>blocked(s,p)||SCENES[s.scene].exits.some(d=>same(d,p)));
 assert.ok(s.foes.every(e=>!same(e.p,s.motion.from)&&!same(e.p,s.motion.to)));
 const runner=s.foes.find(e=>e.id==='ore-runner');assert.ok(!runner.ends.some(p=>same(p,runner.p)),'both original anchors are reserved; use connected paving');
 tick(s,.12);tick(s,.04);assert.deepEqual(s.p,{x:18,y:9});clearArrivals(s);
});
test('a stationary drone has nearby real paving and still fires from its actual separated position',()=>{
 const s=game({...ready,scene:'serviceHall',p:{x:12,y:7}}),drone=s.foes.find(e=>e.id===SENTRY);
 assert.deepEqual(s.p,{x:12,y:7});assert.ok(!same(drone.p,s.p));assert.ok(Math.abs(drone.p.x-12)+Math.abs(drone.p.y-7)<=2);clearArrivals(s);
 until(s,s=>s.pulses.length>0);assert.ok(s.pulses.every(p=>same(p.base,drone.p)&&Math.hypot(p.from.x-drone.p.x,p.from.y-drone.p.y)<.4&&Math.hypot(p.from.x-s.p.x,p.from.y-s.p.y)>.4),'the two barrel offsets stay anchored to the actual drone');
 assert.equal(s.events.some(e=>e.type==='recover'),false);
});
test('the lake guardian retains saved health and shares neither the player nor the actual stone weight',()=>{
 const s=game({...ready,scene:'lake',p:{x:10,y:11},water:{spring:true,lake:0,hearth:1,rubble:true},guardianHp:4}),guardian=s.foes.find(e=>e.id===SLUICE_STONE);
 assert.equal(guardian.hp,4);clearArrivals(s);const loaded=game(progress(s));assert.equal(loaded.foes.find(e=>e.id===SLUICE_STONE).hp,4);clearArrivals(loaded);
});
test('real death recovery uses the same safe arrival rule without resurrecting cleared monsters or refilling an empty bottle',()=>{
 const s=game({...ready,scene:'ashmarket',p:{x:20,y:11},checkpoint:{x:20,y:12},hp:1,relief:{at:22,u:0,flask:'empty'},cleared:['ash-wick']});
 const before=progress(s);until(s,s=>s.events.some(e=>e.type==='recover'),20);
 assert.deepEqual(s.p,before.checkpoint);clearArrivals(s);assert.equal(s.relief.flask,'empty');assert.equal(s.foes.some(e=>e.id==='ash-wick'),false);
 assert.deepEqual(progress(s).purse,before.purse);assert.deepEqual(s.owned,before.owned);assert.deepEqual([...s.cleared],before.cleared);
});
