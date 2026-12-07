import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,nearby,interact,localTask,quickBow,tick,exitLocked,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {journalEntry} from '../worldtree-itinerary.js';
import {pencilTo,pencilTrip} from '../worldtree-atlas.js';

// Geometry fixtures based on the native mobile canal-island visit. Foes are
// explicitly cleared here; the retained campaign keeps its real combat damage.
const base={v:1,scene:'freightCut',owned:['staff','bow'],equipped:'staff',p:{x:15,y:3},face:'up',hp:3,
 latches:['practice','main'],returned:true,seen:['hub','southwall','freightCut','works'],
 cleared:['rail-fork','ticket-thief','pier-stone','canal-drone'],
 purse:{huntGold:7,caches:['freight-bank'],gold:10,bun:true}};
const make=extra=>game({...base,...extra});

test('after opening the remote shortcut, the island task points to a reachable return rim rather than the disconnected southern bridge',()=>{
 const s=make({trails:{wicket:true}}),before=progress(s),entry=journalEntry(s);
 assert.equal(entry.leg.image,'sword');assert.equal(entry.leg.goal,'falls');
 assert.equal(pencilTo(s,s.scene,{x:12,y:14}),null,'the bridge cannot be reached by walking from this island');
 assert.deepEqual({x:entry.task.x,y:entry.task.y},{x:14,y:5});assert.match(entry.task.detail,/왼쪽.*활/);
 const trip=pencilTrip(s,s.scene,entry.task);assert.ok(trip.path.length>1);assert.equal(trip.crossing,undefined);
 assert.ok(trip.path.every(p=>!blocked(s,p)));assert.deepEqual(progress(s),before,'reading the task never moves, heals, grants money or changes the chapter');
 const atRim=make({...before,p:{x:14,y:5},face:'left'});assert.ok(quickBow(atRim));for(let i=0;i<18;i++)tick(atRim,1/60);assert.deepEqual(atRim.p,{x:10,y:5});
 assert.equal(atRim.trails.wicket,true);const after=journalEntry(atRim);assert.equal(after.leg.image,'sword');assert.deepEqual({x:after.task.x,y:after.task.y},{x:12,y:14});
 assert.deepEqual(progress(game(progress(atRim))),progress(atRim));
});

test('all walkable island cells lead to the same usable rim; the west bank retains the ordinary chapter route',()=>{
 for(let y=3;y<=5;y++)for(let x=14;x<=17;x++){
  const s=make({p:{x,y},trails:{wicket:true}});if(s.p.x!==x||s.p.y!==y||blocked(s,s.p))continue;
  const task=localTask(s);assert.deepEqual({x:task.x,y:task.y},{x:14,y:5});assert.ok(pencilTo(s,s.scene,task));
 }
 const west=make({p:{x:7,y:9},trails:{wicket:true}}),task=journalEntry(west).task;
 assert.deepEqual({x:task.x,y:task.y},{x:12,y:14});assert.ok(pencilTo(west,west.scene,task));
});

test('the brake advertises the real open action and then the open state; the original interaction still opens both existing gates once',()=>{
 const s=make({p:{x:15,y:4},face:'right',trails:{wicket:false}}),before=progress(s),object=nearby(s);
 assert.equal(object.kind,'freightBrake');assert.equal(object.label,'화물 샛문 열기');
 assert.ok(exitLocked(s,SCENES.works.exits.find(e=>e.trail==='wicket')));assert.ok(exitLocked(s,SCENES.southwall.exits.find(e=>e.trail==='wicket')));
 assert.match(localTask(s).detail,/걸쇠/);assert.doesNotMatch(localTask(s).detail,/왼쪽 턱에서/);
 interact(s);assert.equal(s.trails.wicket,true);assert.equal(nearby(s).label,'열린 화물 샛문 살피기');
 assert.deepEqual({...progress(s),trails:before.trails},before,'only the existing gate flag changes');
 for(const scene of ['works','southwall'])assert.equal(exitLocked(s,SCENES[scene].exits.find(e=>e.trail==='wicket')),false);
 const opened=progress(s);interact(s);assert.deepEqual(progress(s),opened);assert.equal(s.events.filter(e=>e.type==='wicket').length,1);
 assert.deepEqual(progress(game(opened)),opened);
});
