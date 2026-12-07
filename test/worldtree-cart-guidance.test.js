import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,blocked,localTask,interact,tick} from '../worldtree-journey.js';
import {journalEntry} from '../worldtree-itinerary.js';
import {pencilTo} from '../worldtree-atlas.js';
import {ropeTarget} from '../worldtree-witch.js';
import {advanceRelief,FLASK_HEAL} from '../worldtree-relief.js';

const kit=['staff','bow','sword','rope'];
const here=(p,ties=[],more={})=>game({v:1,scene:'ashmarket',owned:kit,equipped:'bow',p,face:'right',witch:{medicine:true,ties},relief:{at:3,u:0},...more});
function inspect(s){
 const before=progress(s),clock=s.clock,events=structuredClone(s.events),entry=journalEntry(s);
 if(entry.side)pencilTo(s,s.scene,entry.side);
 assert.deepEqual(progress(s),before);assert.equal(s.clock,clock);assert.deepEqual(s.events,events);
 return entry;
}
test('the cart stays optional and explicitly waits for the unowned Rope instead of promising an action available now',()=>{
 const s=here({x:6,y:10},[],{owned:kit.slice(0,3),water:{rubble:true},witch:{medicine:true,shelf:'right'},relief:{at:3,u:0}}),entry=inspect(s);
 assert.match(entry.leg.title,/밧줄/);assert.match(entry.task.title,/서가/);
 assert.match(entry.side.title,/밧줄을 얻은 뒤/);assert.match(entry.side.detail,/마녀 왕궁/);
 assert.match(entry.side.reward,new RegExp('치명상 때 체력 '+FLASK_HEAL+'칸'));
 assert.deepEqual(s.owned,kit.slice(0,3));assert.equal(s.relief.flask,undefined);
});
test('the cart map points to a reachable unbuilt bridge cleat from either bank rather than back at the cart',()=>{
 for(const [p,ties,target] of [
  [{x:6,y:10},[],{x:7,y:8}],
  [{x:12,y:8},[],{x:12,y:8}],
  [{x:14,y:10},[],{x:14,y:10}],
  [{x:20,y:10},[],{x:19,y:10}],
  [{x:6,y:10},['west'],{x:14,y:10}],
  [{x:20,y:10},['east'],{x:12,y:8}]
 ]){
  const s=here(p,ties),entry=inspect(s),side=entry.side,path=pencilTo(s,s.scene,side),main=localTask(s);
  assert.deepEqual({x:side.x,y:side.y},target);assert.deepEqual({x:main.x,y:main.y},target,'main and optional directions share the actual bridge geometry');
  assert.ok(path?.length,'the selected bank is reachable with the actual bridge locks and cart collision');
  assert.deepEqual(path.at(-1),target);assert.ok(path.every(q=>!blocked(s,q)));
 }
});
test('a real contextual catch is followed by the matching tie post, then the next bridge, without granting the reward',()=>{
 const s=here({x:7,y:8});
 for(let i=0;i<500&&!ropeTarget(s)?.aligned;i++)tick(s,1/60);
 assert.ok(ropeTarget(s)?.aligned);interact(s);assert.equal(s.tether?.id,'west');
 const caught=inspect(s).side;assert.match(caught.title,/황동/);assert.deepEqual([caught.x,caught.y],[7,8]);
 for(let i=0;i<30;i++)tick(s,1/60);interact(s);
 assert.ok(s.witch.ties.has('west'));assert.equal(s.tether,null);
 const next=inspect(s).side;assert.match(next.title,/동쪽 다리/);assert.deepEqual([next.x,next.y],[14,10]);
 assert.equal(s.relief.flask,undefined);assert.equal(s.hp,5);assert.equal(s.purse.gold,0);
});
test('after both bridges are fixed the optional pin follows the clinic handoff, persists after arrival and disappears with a full dose',()=>{
 const s=here({x:21,y:8},['west','east'],{relief:{at:12,u:0}}),before=progress(s),transit=inspect(s).side;
 assert.deepEqual([transit.x,transit.y],[19,7]);assert.match(transit.title,/약방/);assert.doesNotMatch(transit.title,/다리 고정/);
 const path=pencilTo(s,s.scene,transit);assert.ok(path?.length);assert.deepEqual(path.at(-1),{x:19,y:7});
 advanceRelief(s,10,()=>{});assert.equal(s.relief.at,22);assert.equal(s.relief.flask,undefined);
 assert.deepEqual(progress(s),{...before,relief:{at:22,u:0}},'delivery alone still awards no item or healing');
 assert.match(inspect(s).side.detail,/말을 걸어/);
 const full=game({...progress(s),relief:{at:22,u:0,flask:'full'}});assert.equal(inspect(full).side,null);
 const empty=game({...progress(s),relief:{at:22,u:0,flask:'empty'}});assert.match(inspect(empty).side.title,/다시 채우기/);
 assert.deepEqual(progress(game(progress(s))),progress(s),'whole normal reload preserves the unclaimed delivery');
});
test('before departure the optional route returns the medicine to Posher and never supplies an unearned flask',()=>{
 const s=here({x:6,y:5},[],{relief:{at:-1,u:0}}),entry=inspect(s);
 assert.match(entry.side.title,/포셔에게 약병/);assert.deepEqual([entry.side.x,entry.side.y],[6,4]);
 assert.equal(s.relief.at,-1);assert.equal(s.relief.flask,undefined);
 const unrelated=game({v:1,scene:'bakery',owned:kit,hp:2});assert.equal(journalEntry(unrelated).side.reward,undefined);
});
