import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,walk,tick,interact,blocked,localTask} from '../worldtree-journey.js';
import {journalEntry} from '../worldtree-itinerary.js';
import {pencilTo} from '../worldtree-atlas.js';
import {ropeTarget} from '../worldtree-witch.js';

const kit=['staff','bow','sword','rope'];
const belfry=(p,face='down',ties=[])=>game({v:1,scene:'belfry',p,face,owned:kit,equipped:'rope',water:{rubble:true},witch:{ties}});
const wait=(s,t)=>{for(let n=0;n<Math.ceil(t*60);n++)tick(s,1/60);};
function pin(s){
 const before=progress(s),clock=s.clock,{task}=journalEntry(s),path=pencilTo(s,s.scene,task);
 assert.deepEqual(progress(s),before);assert.equal(s.clock,clock);assert.ok(path?.length,'the indicated post must be on the current, reachable bank');
 assert.ok(path.every(p=>!blocked(s,p)));return {task,path};
}
test('the untied belfry guides both legal entrances to their own cleat without a route across the closed bridge',()=>{
 for(const [p,face,target,words] of [[{x:12,y:4},'down',{x:12,y:6},/북쪽 둑에서 남쪽/],[{x:12,y:13},'up',{x:12,y:11},/남쪽 둑에서 북쪽/]]){
  const s=belfry(p,face),{task,path}=pin(s);assert.deepEqual(path.at(-1),target);assert.deepEqual({x:task.x,y:task.y},target);assert.match(task.detail,words);
  assert.equal(s.witch.ties.size,0);assert.equal(blocked(s,{x:12,y:8}),true);
 }
});
test('a real catch from either entrance leads to the same-bank tie post and opens the actual north return only after the knot',()=>{
 for(const [p,face,y,end] of [[{x:12,y:4},'down',6,'low'],[{x:12,y:13},'up',11,'high']]){
  const s=belfry(p,face),purse=progress(s).purse;
  for(let i=0;i<500&&!ropeTarget(s)?.aligned;i++)tick(s,1/60);
  assert.ok(ropeTarget(s)?.aligned);interact(s);assert.equal(s.tether?.end,end);assert.equal(s.witch.ties.has('bell'),false);
  const caught=pin(s);assert.deepEqual({x:caught.task.x,y:caught.task.y},{x:12,y});
  for(let i=0;i<2;i++){assert.ok(walk(s,face));wait(s,.2);}interact(s);
  assert.equal(s.witch.ties.has('bell'),true);assert.equal(blocked(s,{x:12,y:8}),false);assert.equal(s.tether,null);
  const tied=pin(s);assert.deepEqual(tied.path.at(-1),{x:12,y:3});assert.deepEqual(progress(s).purse,purse);assert.deepEqual(s.owned,kit);
  assert.deepEqual(progress(game(progress(s))),progress(s));
 }
});
test('Belita and the corridor acknowledge the fixed bell without a second grant or a stale rescue instruction',()=>{
 for(const tied of [false,true]){
  const s=game({v:1,scene:'witchCourt',p:{x:14,y:5},face:'right',owned:kit,hp:3,purse:{gold:7},witch:{ties:tied?['bell']:[]}}),before=progress(s);
  interact(s);assert.deepEqual(progress(s),before,'talking cannot heal, change treasure, tie a deck or give money');
  if(tied){assert.doesNotMatch(s.message,/아직 못 건넌/);assert.match(s.message,/걸어서 건널 수/);assert.doesNotMatch(localTask(s).observe,/흔들/);}
  else {assert.match(s.message,/아직 못 건넌/);assert.match(localTask(s).observe,/흔들/);}
  assert.deepEqual({x:localTask(s).x,y:localTask(s).y},{x:21,y:8});
 }
});
