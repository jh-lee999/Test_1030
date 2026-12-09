import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,nearby,interact,quickBow,pressDirection,tick} from '../worldtree-journey.js';
import {onSlab} from '../worldtree-cave.js';

// Explicit model fixtures. Native checks use separate whole-earned saves.
function northReturn(face='down',selected='bow'){
 const s=game({v:1,scene:'basaltRun',p:{x:8,y:5},face,owned:['staff','bow'],equipped:selected,intro:3,
  water:{spring:true},earth:{met:true,basaltRun:{stone:{x:8,y:5},trail:Array.from({length:7},(_,i)=>(i+5)*25+8)}},
  cleared:['cave-pebble','cave-skewer','cave-bead']});
 assert.ok(onSlab(s));return s;
}
function pass(s,t,held){while(t>1e-8){const dt=Math.min(t,1/60);tick(s,dt,held);t-=dt;}}
test('E reuses a pressed slab track with the same actual impulse, selected treasure and saved result as the dedicated Bow',()=>{
 for(const selected of ['staff','bow']){
  const context=northReturn('down',selected),direct=game(progress(context)),before=progress(context);
  assert.equal(nearby(context)?.useTool,'bow');assert.deepEqual(progress(context),before,'reading a prompt cannot advance the puzzle');
  interact(context);assert.ok(quickBow(direct));assert.equal(context.equipped,before.equipped);assert.equal(context.previous,before.previous);
  assert.deepEqual(context.glide,direct.glide);assert.deepEqual(context.glide.to,{x:8,y:12});
  pass(context,1.3);pass(direct,1.3);assert.deepEqual(progress(context),progress(direct));
  assert.deepEqual(context.p,{x:8,y:12});assert.ok(onSlab(context));
  assert.deepEqual(progress(game(progress(context))),progress(context),'settled return survives the ordinary save format');
 }
});
test('hard banks retain E dismount and normal movement can leave a pressed track without moving its slab',()=>{
 const shore=northReturn('up'),stone={...shore.earth.basaltRun.stone};assert.equal(nearby(shore)?.kind,'slabEdge');
 interact(shore);pass(shore,.2);assert.deepEqual(shore.p,{x:8,y:4});assert.deepEqual(shore.earth.basaltRun.stone,stone);assert.equal(onSlab(shore),false);
 const trail=northReturn('down');pressDirection(trail,'down','ArrowDown');pass(trail,.2);
 assert.deepEqual(trail.p,{x:8,y:6});assert.equal(onSlab(trail),false);assert.deepEqual(trail.earth.basaltRun.stone,stone);
});
test('a new sand lane still launches, walls cannot launch, and a moving slab cannot accept another interaction',()=>{
 const fresh=northReturn('right');assert.equal(nearby(fresh)?.useTool,'bow');interact(fresh);assert.deepEqual(fresh.glide.to,{x:9,y:5});
 const inFlight=structuredClone(fresh);interact(fresh);assert.deepEqual(fresh,inFlight);
 const wall=northReturn('left'),before=progress(wall);assert.notEqual(nearby(wall)?.kind,'slabLaunch');interact(wall);
 assert.equal(wall.glide,null);assert.deepEqual(progress(wall),before);
});
