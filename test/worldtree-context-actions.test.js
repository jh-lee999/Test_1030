import test from 'node:test';
import {contactSword} from './helpers/worldtree-contact.js';
import assert from 'node:assert/strict';
import {game,progress,nearby,interact,tick,walk,use} from '../worldtree-journey.js';

const owned=['staff','bow','sword'];
const seed=(scene,p,face,more={})=>game({v:1,scene,p,face,owned,equipped:'staff',water:{spring:true,hearth:1,lake:3,rubble:scene!=='witch'},archive:{},...more});
const pass=(s,time)=>{for(let left=time;left>1e-8;left-=1/60)tick(s,Math.min(left,1/60));};
test('the visible action uses an owned sword on the old entrance, either shelf arm and the rain cork',()=>{
 const cases=[
  {s:()=>seed('witch',{x:11,y:4},'up'),done:s=>s.water.rubble},
  {s:()=>seed('stackroom',{x:10,y:9},'up'),done:s=>s.witch.shelf==='up'},
  {s:()=>seed('stackroom',{x:9,y:8},'right'),done:s=>s.witch.shelf==='right'},
  {s:()=>seed('stackroom',{x:9,y:8},'right',{witch:{shelf:'up'}}),done:s=>s.witch.shelf==='right'},
  {s:()=>seed('rainStacks',{x:18,y:6},'up'),done:s=>s.archive.water}
 ];
 for(const {s:make,done} of cases){
  const s=make(),spot={...s.p};assert.equal(nearby(s)?.useTool,'sword',s.scene+' '+s.face);assert.ok(!done(s));
  interact(s);assert.equal(s.equipped,'sword');assert.equal(s.previous,'staff');assert.ok(!done(s));contactSword(s);assert.ok(done(s));assert.deepEqual(s.p,spot);
  assert.ok(done(game(progress(s))),'the real result survives loading');assert.deepEqual(s.owned,owned,'an action must not invent a tool');
 }
});
test('missing tools and the back of a hinge remain observations, and a queued swing cancels after leaving its target',()=>{
 const missing=seed('witch',{x:11,y:4},'up',{owned:['staff']});assert.equal(nearby(missing)?.useTool,undefined);interact(missing);assert.equal(missing.water.rubble,false);
 const back=seed('stackroom',{x:10,y:7},'down',{witch:{shelf:'up'}});assert.equal(nearby(back)?.useTool,undefined);interact(back);assert.equal(back.witch.shelf,'up');
 const stepping=seed('stackroom',{x:9,y:8},'up',{witch:{shelf:'up'}});assert.ok(walk(stepping,'right'));assert.equal(nearby(stepping)?.useTool,undefined);interact(stepping);pass(stepping,.3);assert.equal(stepping.witch.shelf,'up');
 for(const leave of [false,true]){
  const s=seed('witch',{x:11,y:4},'left',{equipped:'sword'});use(s);contactSword(s);assert.ok(walk(s,'up')===false);interact(s);assert.ok(s.buffer);assert.equal(s.water.rubble,false);
  if(leave)assert.ok(walk(s,'right'));
  pass(s,.5);assert.equal(s.water.rubble,!leave);assert.equal(s.buffer,null);
 }
});
test('an exposed book binding and an earned retreat stair use their visible contextual actions, with no cut through a closed cover',()=>{
 const make=()=>seed('firstLeaf',{x:8,y:9},'up',{archive:{water:true,print:true}});
 const s=make(),e=s.compositor;assert.equal(nearby(s)?.useTool,undefined);interact(s);assert.equal(s.archive.clasps,0);
 Object.assign(e,{phase:'open',at:{x:8,y:8},rest:0,until:3.1});
 assert.equal(nearby(s)?.label,'검으로 붉은 책끈 끊기');interact(s);contactSword(s);assert.equal(s.archive.clasps,1);assert.equal(s.equipped,'sword');
 const closed=make();Object.assign(closed.compositor,{phase:'open',at:{x:8,y:8},rest:0,until:.1});
 closed.castAt=0;interact(closed);assert.ok(closed.buffer);pass(closed,.5);assert.equal(closed.archive.clasps,0);assert.equal(closed.buffer,null);
 const stair=seed('firstLeaf',{x:4,y:12},'right',{owned:[...owned,'rope'],archive:{water:true,print:true,clasps:3},purse:{bun:true}});
 assert.equal(nearby(stair)?.useTool,'rope');interact(stair);assert.ok(stair.archive.stair);assert.ok(stair.purse.bun&&stair.purse.spare);
 assert.equal(game(progress(stair)).archive.stair,true);
});
test('a later grass patch offers the owned sword while holding rope, and its coins still require walking onto the cut patch',()=>{
 const data={owned:[...owned,'rope'],equipped:'rope',previous:'bow',purse:{gold:1,cut:['foot/15,6'],gathered:['foot/15,6']}};
 const s=seed('fenroad',{x:7,y:6},'right',data),spot={...s.p};
 assert.equal(nearby(s)?.label,'검으로 풀 베기');assert.equal(nearby(s)?.useTool,'sword');
 interact(s);assert.equal(s.equipped,'sword');assert.equal(s.previous,'rope');assert.deepEqual(s.p,spot);contactSword(s);
 assert.ok(s.purse.cut.has('fenroad/8,6'));assert.equal(s.purse.gold,1,'cutting does not remotely collect coins');
 const cut=game(progress(s));assert.ok(cut.purse.cut.has('fenroad/8,6'));assert.equal(nearby(cut)?.kind,undefined);
 assert.ok(walk(cut,'right'));pass(cut,.2);assert.equal(cut.purse.gold,3);assert.ok(cut.purse.gathered.has('fenroad/8,6'));
 const collected=game(progress(cut));interact(collected);pass(collected,.4);assert.equal(collected.purse.gold,3,'reloading and E cannot pay a patch twice');
 assert.deepEqual(collected.owned,data.owned);
});
test('grass actions respect sword ownership, facing, movement and an abandoned queued use',()=>{
 const data={purse:{gold:1,cut:['foot/15,6'],gathered:['foot/15,6']}};
 const missing=seed('fenroad',{x:7,y:6},'right',{...data,owned:['staff','bow']});
 assert.equal(nearby(missing)?.useTool,undefined);interact(missing);assert.ok(!missing.purse.cut.has('fenroad/8,6'));
 const back=seed('fenroad',{x:7,y:6},'left',data);assert.equal(nearby(back)?.useTool,undefined);
 const moving=seed('fenroad',{x:7,y:7},'up',data);assert.ok(walk(moving,'up'));assert.equal(nearby(moving)?.useTool,undefined);
 for(const leave of [false,true]){
  const s=seed('fenroad',{x:7,y:6},'right',data);s.castAt=0;interact(s);assert.ok(s.buffer);assert.ok(!s.purse.cut.has('fenroad/8,6'));
  if(leave)assert.ok(walk(s,'down'));
  pass(s,.5);assert.equal(s.purse.cut.has('fenroad/8,6'),!leave);assert.equal(s.buffer,null);
 }
});
