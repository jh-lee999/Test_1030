import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,walk,tick,blocked} from '../worldtree-journey.js';
import {prizeFor} from '../worldtree-journey-combat.js';

// Constructed offline v1 saves mirror the real fruit-pit drop seen on the
// destroyed Southwall post. No live adventure or earned record is rewritten.
const cases=[
 {scene:'southwall',key:'orchardSpan',id:'fruit-pit',at:{x:10,y:10},from:{x:9,y:10}},
 {scene:'gallery',key:'oreChute',id:'ore-pebble',at:{x:21,y:8},from:{x:20,y:8}}
];
function savedDrop(row){
 const s=game({v:1,scene:row.scene,p:row.from,face:'right',intro:3,
  owned:['staff','bow'],equipped:'staff',trails:{[row.key]:true},cleared:[row.id],patrolDown:[row.id]});
 const saved=progress(s);saved.purse.drops=[[row.id,{...row.at}]];return saved;
}
function advance(s,time){for(let left=time;left>1e-8;left-=.002)tick(s,Math.min(left,.002));}
test('an unpaid drop on either destroyed barrier retains the whole earned save and its exact walkable cell on resume',()=>{
 for(const row of cases){
  const saved=savedDrop(row),s=game(saved);assert.equal(blocked(s,row.at),false);
  assert.deepEqual(s.purse.drops.get(row.id),row.at);assert.deepEqual(progress(s),saved);
  assert.equal(s.purse.gold,saved.purse.gold);assert.equal(s.purse.paid.has(row.id),false);
 }
});
test('a still-standing barrier, occupied sign and water keep the existing invalid-drop fallback',()=>{
 for(const row of cases){
  const saved=savedDrop(row);saved.trails[row.key]=false;
  const s=game(saved);assert.equal(blocked(s,row.at),true);
  assert.deepEqual(s.purse.drops.get(row.id),prizeFor(row.id).home);assert.equal(s.purse.paid.has(row.id),false);
 }
 for(const at of [{x:7,y:6},{x:11,y:9}]){
  const row=cases[0],saved=savedDrop(row);saved.purse.drops=[[row.id,at]];
  assert.deepEqual(game(saved).purse.drops.get(row.id),prizeFor(row.id).home);
 }
});
test('walking onto the retained drop pays once and the normal reload cannot repay it',()=>{
 for(const row of cases){
  const saved=savedDrop(row),s=game(saved);assert.ok(walk(s,'right'));advance(s,.2);
  assert.deepEqual(s.p,row.at);assert.equal(s.purse.gold,saved.purse.gold+prizeFor(row.id).gold);
  assert.equal(s.purse.drops.has(row.id),false);assert.ok(s.purse.paid.has(row.id));
  const paid=progress(s),again=game(paid);assert.deepEqual(progress(again),paid);
  assert.ok(walk(again,'left'));advance(again,.2);assert.ok(walk(again,'right'));advance(again,.2);
  assert.equal(again.purse.gold,paid.purse.gold);assert.equal(again.purse.drops.has(row.id),false);
 }
});
