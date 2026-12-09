import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,attack,walk,tick,blocked} from '../worldtree-journey.js';
import {STAFF,staffObstacle} from '../worldtree-strikes.js';

const observed=new WeakMap();
const pass=(s,time,dt=1/60,held)=>{for(let left=time;left>1e-8;left-=dt){
 tick(s,Math.min(left,dt),held);if(!observed.has(s))observed.set(s,new Set());
 for(const e of s.events)if(e.type==='staffSurface')observed.get(s).add(e);
}};
const taps=s=>[...observed.get(s)??[]];
const run=(scene,p,face,extra={})=>game({v:1,scene,p,face,owned:['staff','bow'],equipped:'bow',...extra});
test('the primary staff taps real wood, metal and stone on contact, once per swing, without changing their interaction or any whole saved state',()=>{
 for(const dt of [1/120,1/30,.1])for(const [scene,p,face,surface,extra]of [
  ['hub',{x:9,y:6},'right','wood'],['hub',{x:11,y:6},'left','wood'],
  ['hub',{x:10,y:7},'up','wood'],['hub',{x:10,y:5},'down','wood'],
  ['switchyard',{x:6,y:7},'up','metal'],['bakery',{x:9,y:5},'left','stone'],
  ['dyeYard',{x:13,y:5},'down','cloth',{owned:['staff','bow','sword','rope'],witch:{ring:true,ties:['reeds']}}]
 ]){
  const s=run(scene,p,face,extra);assert.equal(s.scene,scene);assert.deepEqual(s.p,p);
  const saved=progress(s);assert.ok(attack(s));pass(s,STAFF.wind-.001,dt);assert.equal(taps(s).length,0);
  pass(s,.002,dt);assert.equal(taps(s).length,1);assert.equal(taps(s)[0].surface,surface);
  assert.ok(blocked(s,taps(s)[0].cell));assert.ok(Math.hypot(taps(s)[0].at.x-p.x,taps(s)[0].at.y-p.y)<=STAFF.reach);
  pass(s,STAFF.duration-s.clock,dt);assert.equal(taps(s).length,1);assert.deepEqual(progress(s),saved);
  assert.ok(attack(s));assert.equal(taps(s).length,1,'a repeated tap waits for the original recovery');pass(s,STAFF.recovery-s.clock+.001,dt);assert.ok(Math.abs(s.melee.start-STAFF.recovery)<1e-8);pass(s,STAFF.wind+.001,dt);
  assert.equal(taps(s).length,2);assert.deepEqual(progress(s),saved);
 }
});
test('all four held facings contact the same actual metal cabinet without turning, breaking it or changing the equipped utility',()=>{
 for(const [p,face]of [[{x:5,y:6},'right'],[{x:7,y:6},'left'],[{x:6,y:5},'down'],[{x:6,y:7},'up']]){
  const s=run('switchyard',p,face),saved=progress(s);assert.ok(attack(s));pass(s,.16);assert.equal(taps(s).length,1);
  assert.deepEqual(taps(s)[0].cell,{x:6,y:6});assert.equal(taps(s)[0].face,face);assert.deepEqual(progress(s),saved);
 }
});
test('walking into reach during the active sweep can tap scenery after the first contact instant; it neither cancels walking nor adds repeated taps',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=run('hub',{x:10,y:9},'up');assert.ok(walk(s,'up'));pass(s,.04,dt,'up');assert.ok(attack(s));
  pass(s,STAFF.wind,dt,'up');assert.equal(taps(s).length,0);
  pass(s,STAFF.active-STAFF.wind,dt,'up');assert.equal(taps(s).length,1);assert.equal(taps(s)[0].surface,'wood');
  assert.ok(taps(s)[0].at.y+taps(s)[0].height<taps(s)[0].cell.y+.85,'the response is on the cart body above its existing painted foot, not below the furniture as Butter approaches');
  const at=taps(s)[0].t;assert.ok(at>.04+STAFF.wind);pass(s,.12,dt,'up');assert.equal(taps(s).length,1);assert.equal(taps(s)[0].t,at);
  assert.equal(s.p.x,10);assert.ok(s.p.y<9);assert.equal(s.equipped,'bow');
 }
});
test('people, grass, bare ground and water do not acquire stone or metal hit feedback or change progress when struck',()=>{
 for(const [scene,p,face]of [
  ['bakery',{x:10,y:7},'up'],['hub',{x:16,y:6},'up'],['hub',{x:10,y:9},'right'],['falls',{x:15,y:6},'left']
 ]){
  const s=run(scene,p,face),saved=progress(s);assert.ok(attack(s));pass(s,.24);assert.equal(taps(s).length,0);assert.deepEqual(progress(s),saved);
 }
});
test('an already removed rubble prop cannot tap at its now open entrance',()=>{
 const s=run('witch',{x:11,y:4},'up',{owned:['staff','bow','sword'],water:{rubble:true}}),saved=progress(s);
 assert.ok(attack(s));pass(s,.2);assert.equal(taps(s).length,0);assert.deepEqual(progress(s),saved);
});
test('the scenery probe stops at the nearest real obstruction in four directions and cannot look through an unknown body for farther scenery',()=>{
 const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
 for(const [face,[dx,dy]]of Object.entries(dirs)){
  let visited=[];const origin={x:10.12,y:7.03},cell={x:Math.round(origin.x)+dx,y:Math.round(origin.y)+dy};
  const hit=staffObstacle(origin,face,p=>{visited.push({...p});return p.x===cell.x&&p.y===cell.y;});
  assert.deepEqual(hit.cell,cell);assert.ok(Math.hypot(hit.at.x-origin.x,hit.at.y-origin.y)<=1.36);
  assert.equal(visited.some(p=>p.x===cell.x+dx&&p.y===cell.y+dy),false);
  assert.equal(staffObstacle(origin,face,()=>false),null);
 }
});
