import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,attack,walk,use,tick} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {brushGrass} from '../worldtree-journey-forage.js';
import {STAFF} from '../worldtree-strikes.js';
const cleared=['ticket-thief','pier-stone','rail-fork','canal-drone'];
const run=(p={x:7,y:12},face='right',extra={})=>game({v:1,scene:'freightCut',p,face,owned:['staff'],equipped:'staff',cleared,patrolDown:cleared,...extra});
const pass=(s,time,dt=1/60)=>{while(time>1e-8){const step=Math.min(time,dt);tick(s,step);time-=step;}};
const brushes=s=>s.events.filter(e=>e.type==='grassBrush');

test('four real staff facings rustle intact grass on contact once, without harvesting, loot or any saved-state changes',()=>{
 for(const dt of [1/120,1/30,.1])for(const [p,face]of [[{x:7,y:12},'right'],[{x:9,y:12},'left'],[{x:8,y:11},'down'],[{x:8,y:13},'up']]){
  const s=run(p,face),before=progress(s);assert.deepEqual(s.p,p);assert.ok(attack(s));pass(s,STAFF.wind-.001,dt);assert.equal(brushes(s).length,0);
  pass(s,.003,dt);assert.equal(brushes(s).length,1);const hit=brushes(s)[0];assert.equal(hit.id,'freightCut/8,12');assert.equal(hit.face,face);assert.equal(hit.sound,true);
  pass(s,.23,dt);assert.equal(brushes(s).length,1);assert.deepEqual(progress(s),before);assert.equal(s.events.some(e=>['snip','coin','foeHit','staffSurface'].includes(e.type)),false);
  pass(s,.1,dt);const secondAt=s.clock;assert.ok(attack(s));pass(s,.14,dt);assert.equal(brushes(s).length,1);assert.notEqual(brushes(s)[0],hit);assert.ok(brushes(s)[0].t>=secondAt+STAFF.wind-1e-8);assert.deepEqual(progress(s),before);
 }
});
test('the brush follows the active sweep, respects facing/reach/cover and does not issue several sounds for adjacent patches',()=>{
 for(const [p,face]of [[{x:6,y:12},'right'],[{x:7,y:12},'left']]){
  const s=run(p,face);attack(s);pass(s,.3);assert.equal(brushes(s).length,0);
 }
 const wall=run();brushGrass(wall,SCENES.freightCut,wall.p,'right',p=>p.x===8,new Set());assert.equal(brushes(wall).length,0);
 const moving=run({x:6,y:12});attack(moving);pass(moving,.09);assert.ok(walk(moving,'right'));pass(moving,.04);assert.equal(brushes(moving).length,0);pass(moving,.1);
 assert.equal(brushes(moving).length,1);assert.ok(brushes(moving)[0].t>STAFF.wind,'late real contact remains possible while walking');
 const multi=game({v:1,scene:'hub',p:{x:8,y:9},face:'down',owned:['staff']});attack(multi);pass(multi,.24);
 assert.deepEqual(brushes(multi).map(e=>e.id).sort(),['hub/8,8','hub/9,10'].sort());assert.equal(brushes(multi).filter(e=>e.sound).length,1);
});
test('the sword still harvests once, the original coins persist, and cut stubble no longer brushes',()=>{
 const s=run(undefined,undefined,{owned:['staff','bow','sword'],equipped:'sword'});assert.ok(use(s));pass(s,.15);assert.ok(s.purse.cut.has('freightCut/8,12'));assert.equal(brushes(s).length,0);
 assert.ok(walk(s,'right'));pass(s,.2);assert.ok(s.purse.gathered.has('freightCut/8,12'));assert.equal(s.purse.gold,1);const earned=progress(s);
 const r=game(earned);assert.deepEqual(progress(r),earned);assert.ok(attack(r));pass(r,.25);assert.equal(brushes(r).length,0);assert.equal(r.purse.gold,1);assert.deepEqual(progress(r),earned);
});
