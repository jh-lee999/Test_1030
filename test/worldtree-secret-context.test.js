import test from 'node:test';import assert from 'node:assert/strict';
import {game,progress,nearby,interact,tick,blocked,walk}from'../worldtree-journey.js';
import {SECRET_PORTS,secretRoom}from'../worldtree-secret-fields.js';
const owned=['staff','bow','sword','rope','shroud','crown'];
const settle=s=>{for(let i=0;i<42;i++)tick(s,.01);};
const atSeal=(id,extra={})=>{const p=SECRET_PORTS[id];return game({v:1,scene:p.parent,p:{x:p.x,y:p.y+1},face:'up',owned,equipped:id==='staff'?'crown':'staff',rig:{docked:true},water:{spring:true,rubble:true},court:{glass:true},archive:{water:true,print:true,clasps:3},...extra});};
test('the displayed investigation action actually uses each of the six owned tools, opens its seal and enters through the same physical doorway',()=>{
 for(const id of owned){
  const s=atSeal(id),p=SECRET_PORTS[id],before=progress(s);assert.equal(nearby(s)?.useTool,id);assert.ok(blocked(s,p));
  interact(s);settle(s);assert.ok(s.secrets.found.has(id),id+' E action cannot be swallowed by the descriptive inspection');assert.equal(s.equipped,id);
  assert.deepEqual(s.owned,before.owned);assert.equal(s.hp,before.hp);assert.deepEqual(s.purse,game(before).purse);assert.equal(blocked(s,p),false);
  const save=progress(s);assert.deepEqual(progress(game(save)),save);assert.ok(walk(s,'up'));settle(s);assert.equal(s.scene,secretRoom(id));assert.deepEqual(s.p,{x:12,y:13});
 }
});
test('unowned and side-facing seals remain descriptive and cannot grant, open or secretly select a tool',()=>{
 for(const [id,extra]of [['bow',{owned:['staff']}],['crown',{face:'right'}]]){
  const s=atSeal(id,extra),before=progress(s);assert.equal(nearby(s)?.useTool,undefined);interact(s);settle(s);assert.equal(s.secrets.found.has(id),false);assert.deepEqual(s.owned,before.owned);assert.equal(s.equipped,before.equipped);assert.equal(s.purse.gold,before.purse.gold);
 }
});
