import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,attack,interact,tick,blocked,localTask,hint} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {trailInteract} from '../worldtree-journey-trails.js';

// Explicit offline rooms. The live earned adventure is never moved or edited.
const patrol=['orchard-run','orchard-lookout','fruit-pit','fruit-fork','wall-track','apple-bear'];
const fixture=()=>game({v:1,scene:'southwall',p:{x:9,y:10},face:'right',intro:3,owned:['staff'],cleared:patrol});
const sign=SCENES.southwall.props.find(o=>o.kind==='orchardPost');
function read(s){
 const frozen=structuredClone(s),saved=progress(s),task=localTask(s);let post;
 assert.ok(trailInteract(s,sign,(_,text)=>{post=text;}));
 assert.equal(hint(s),task.observe);assert.equal(hint(s,true),task.detail);
 assert.deepEqual(s,frozen);assert.deepEqual(progress(s),saved);
 assert.deepEqual({x:task.x,y:task.y},{x:21,y:12});
 return {task,post};
}
function advance(s,seconds){for(let left=seconds;left>1e-8;left-=.002)tick(s,Math.min(left,.002));}
function breakPost(s,cause){
 if(cause==='staff')assert.ok(attack(s));else interact(s);
 for(let n=0;n<300&&!s.trails.orchardSpan;n++)tick(s,.002);
 assert.ok(s.trails.orchardSpan);return s.events.findLast(e=>e.type==='breakBarrier');
}
test('the unopened orchard keeps the cracked-post clue and ordinary stone-bridge alternative',()=>{
 const s=fixture(),{task,post}=read(s);
 assert.ok(blocked(s,{x:12,y:10}));assert.match(task.observe,/말뚝.*갈라/);
 assert.match(task.detail,/지팡이/);assert.match(task.detail,/몸으로/);
 assert.match(task.detail,/돌다리/);assert.match(post,/말뚝만 부러지면/);
});
test('a real staff or shoulder break describes falling boards until the far end becomes walkable',()=>{
 for(const cause of ['staff','shoulder']){
  const s=fixture(),event=breakPost(s,cause);assert.equal(event.cause,cause);
  assert.ok(blocked(s,{x:12,y:10}));const {task,post}=read(s);
  assert.match(task.observe,/넘어가/);assert.match(task.detail,/닿으면/);assert.match(post,/넘어가/);
  assert.doesNotMatch(task.detail,/금 간 말뚝.*(?:쳐|밀)/);
  advance(s,.14);assert.ok(blocked(s,{x:12,y:10}));assert.match(read(s).post,/넘어가/);
 }
});
test('the fully landed bridge gives two usable routes rather than asking for its destroyed post',()=>{
 const s=fixture();breakPost(s,'staff');advance(s,.282);
 assert.ok([10,11,12].every(x=>!blocked(s,{x,y:10})));
 const {task,post}=read(s);assert.match(task.observe,/양쪽 둑/);
 for(const text of [task.detail,post]){
  assert.match(text,/돌다리/);assert.match(text,/널다리/);assert.match(text,/오른쪽 아래/);
  assert.doesNotMatch(text,/말뚝.*(?:부러|쳐|밀)/);
 }
});
test('normal resume of an earned opened bridge uses its restored walkable ground, without replaying the fall or paying again',()=>{
 const s=fixture();breakPost(s,'shoulder');advance(s,.4);
 const saved=progress(s),resumed=game(saved);assert.deepEqual(progress(resumed),saved);
 assert.ok(!resumed.events.some(e=>e.type==='breakBarrier'));assert.ok(!blocked(resumed,{x:12,y:10}));
 assert.match(read(resumed).task.observe,/양쪽 둑/);
 const atSign=game({...saved,p:{x:7,y:5},face:'down'}),before=progress(atSign);
 interact(atSign);assert.match(atSign.message,/양쪽 둑/);assert.doesNotMatch(atSign.message,/말뚝만 부러지면/);
 assert.deepEqual(progress(atSign),before);
});
