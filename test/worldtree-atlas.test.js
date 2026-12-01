import test from 'node:test';
import assert from 'node:assert/strict';
import {SCENES} from '../worldtree-journey-world.js';
import {game,progress,blocked} from '../worldtree-journey.js';
import {knownRegion,mapExits,pencilRoute} from '../worldtree-atlas.js';

test('an exit drawn in the notebook follows the real footpaths, stops at shut doors and leaves progress alone',()=>{
 const state=game({v:1,scene:'hub',p:{x:12,y:8},face:'up',owned:['staff'],seen:['witch','hub','bakery']});
 const before=progress(state),exits=mapExits(state,'hub');assert.equal(exits.length,SCENES.hub.exits.length);
 const bakery=exits.find(e=>e.door.to==='bakery'),locked=exits.find(e=>e.door.to==='hedgepath');
 assert.ok(bakery.known);assert.equal(locked.known,false);assert.equal(locked.locked,true);assert.doesNotMatch(locked.name,/왕궁/);
 for(const exit of [bakery,locked]){
  const route=pencilRoute(state,'hub',exit);assert.deepEqual(route[0],state.p);
  assert.equal(Math.abs(route.at(-1).x-exit.door.x)+Math.abs(route.at(-1).y-exit.door.y),exit.locked?1:0);
  for(let n=1;n<route.length;n++){
   const a=route[n-1],b=route[n];assert.equal(Math.abs(a.x-b.x)+Math.abs(a.y-b.y),1);assert.ok(!blocked(state,b));
   if(n<route.length-1)assert.ok(!exits.some(e=>e.door.x===b.x&&e.door.y===b.y));
  }
 }
 assert.deepEqual(mapExits(state,'rootCellar'),[]);assert.equal(pencilRoute(state,'bakery',exits[0]),null);
 assert.equal(knownRegion('root',new Set(['dig'])),false);assert.equal(knownRegion('dig',new Set(['dig'])),true);
 assert.deepEqual(progress(state),before);
});
test('a raised timed gate, unwound bridge or freight counterweight changes the map only when the route is walkable',()=>{
 const raw={v:1,scene:'entry',p:{x:12,y:10},owned:['staff','bow'],equipped:'bow',latches:['practice']};
 const early=game(raw),gate=()=>mapExits(early,'entry').find(e=>e.door.finish);
 assert.equal(pencilRoute(early,'entry',gate()),null);
 const open=game({...raw,latches:['main']});assert.ok(pencilRoute(open,'entry',mapExits(open,'entry').find(e=>e.door.finish)));
 for(const deployed of [false,true]){
  const s=game({...raw,scene:'gallery',p:{x:9,y:8},latches:deployed?['practice']:[]});
  const bridge=mapExits(s,'gallery').find(e=>e.door.to==='entry');
  assert.equal(!!pencilRoute(s,'gallery',bridge),deployed);
 }
 const loaded=game({...raw,scene:'cache',p:{x:5,y:11},latches:['main'],rig:{freight:true}});
 assert.equal(mapExits(loaded,'cache').find(e=>e.door.freight).locked,false);
});
