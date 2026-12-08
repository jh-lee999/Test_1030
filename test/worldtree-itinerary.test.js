import assert from 'node:assert/strict';
import test from 'node:test';
import {game,progress,blocked,exitLocked,interact} from '../worldtree-journey.js';
import {journalEntry,milestone} from '../worldtree-itinerary.js';
import {mapExits,pencilTo} from '../worldtree-atlas.js';
import {SCENES,TREASURES} from '../worldtree-journey-world.js';
import {restPlaces} from '../worldtree-rest.js';
import {SENTRY} from '../worldtree-sentry.js';

const all=TREASURES.map(t=>t.id),full={water:{spring:true,hearth:1,lake:3,rubble:true,letter:true},latches:['main','practice'],returned:true,
 witch:{shelf:'right',ring:true,ties:['east','west','bell','reeds','rootspan']},veil:{stitches:3,hemmed:true,reached:true,latch:true},
 court:{glass:true,procession:true},root:{altar:true,shown:true,cooled:true,crossed:true},seen:Object.keys(SCENES)};
const here=(scene,n,more={})=>game({v:1,scene,owned:all.slice(0,n),...more});
test('the same bakery points to the current story and its own oven separately through three different chapters',()=>{
 for(const [n,more,title] of [[1,{},'낯선 자의 활'],[3,{water:{rubble:true}},'권리의 밧줄'],[6,full,'프론티어 우로스']]){
  const s=here('bakery',n,{...more,hp:1}),before=JSON.stringify(progress(s)),{task,side,leg}=journalEntry(s);
  assert.ok(leg.title.includes(title));assert.match(task.title,/남쪽 출입구/);assert.match(side.title,/화덕/);
  const oven=SCENES.bakery.props.find(o=>o.kind==='bakeOven');assert.deepEqual([side.x,side.y],[oven.x,oven.y]);
  let path=pencilTo(s,s.scene,side);const end=path.at(-1);assert.equal(Math.abs(end.x-oven.x)+Math.abs(end.y-oven.y),1);
  path=pencilTo(s,s.scene,task);assert.deepEqual(path.at(-1),{x:12,y:13});assert.equal(JSON.stringify(progress(s)),before);
  assert.ok(path.every(p=>!blocked(s,p)));
 }
});
test('the hearth suggestion ends after actual recovery, remains on the map and returns only when health is missing',()=>{
 for(const cleared of [[],[SENTRY]])for(const n of [3,6]){
  const cap=cleared.length?6:5,root=n===6?{...full.root,defeated:true,ending:true,home:true}:full.root;
  const s=here('bakery',n,{...full,root,cleared,p:{x:8,y:6},face:'up',hp:cap-1});
  const before=progress(s),entry=journalEntry(s);assert.match(entry.side.title,/화덕/);
  interact(s);assert.equal(s.hp,cap);const healed=progress(s),after=journalEntry(s);
  assert.equal(after.side,null,'full health must not leave an unfinished rest errand');
  assert.equal(after.task.title,entry.task.title);assert.deepEqual(after.leg,entry.leg);
  assert.deepEqual({...healed,hp:before.hp},before,'rest does not alter inventory, money, progress or the checkpoint');
  const oven=restPlaces(s).find(p=>p.kind==='bakeOven');assert.ok(oven?.ready);assert.ok(pencilTo(s,'bakery',oven));
  assert.equal(journalEntry(game(healed)).side,null,'reconnecting at full health does not recreate the errand');
  const hurtAgain=game({...healed,hp:cap-1});assert.match(journalEntry(hurtAgain).side.title,/화덕/);
  assert.deepEqual(progress(s),healed,'reading either guidance or the map never changes the healed save');
 }
});
test('chapter routing respects locked shortcuts and can separate an optional machine from the main game at the same spot',()=>{
 const yard=here('switchyard',1),a=journalEntry(yard),door=SCENES.switchyard.exits.find(d=>d.x===a.task.x&&d.y===a.task.y);
 assert.equal(door.to,'works');assert.ok(!exitLocked(yard,door));assert.match(a.side.title,/집전판/);assert.match(journalEntry(yard,'yard').task.title,/집전판/);
 const pass=here('highpass',3),p=journalEntry(pass);assert.match(p.task.title,/고개/);assert.match(p.side.title,/고갯돌/);
 const dig=here('cache',2,{latches:['main'],returned:true});assert.match(journalEntry(dig).side.title,/광차/);
 const medicine=here('stackroom',3,{water:{rubble:true},witch:{shelf:'up',medicine:true}});
 const shelf=journalEntry(medicine);assert.match(shelf.task.title,/위층/);assert.match(shelf.side.title,/포셔/);
 assert.match(journalEntry(medicine,'relief').task.title,/약병/);
 const early=here('hub',2,{latches:['main'],returned:true});const next=journalEntry(early);
 assert.match(next.leg.title,/이프리트/);assert.ok(next.task.y>early.p.y);assert.ok(!mapExits(early,'lake').length);
});
test('the clinic keeps an unclaimed or spent supply on its optional map pin without replacing the onward chapter',()=>{
 for(const n of [4,5,6])for(const flask of [undefined,'empty','full']){
  const s=here('dispensary',n,{...full,witch:{...full.witch,medicine:true},relief:{at:22,u:0,...(flask?{flask}:{})},p:{x:7,y:6}});
  const before=progress(s),entry=journalEntry(s);
  assert.match(entry.task.title,/출입구/);
  const exit=SCENES.dispensary.exits.find(d=>d.x===entry.task.x&&d.y===entry.task.y);
  assert.ok(exit&&!exitLocked(s,exit));
  if(flask==='full')assert.equal(entry.side,null,'a carried dose does not leave a stale reward pin');
  else{
   assert.match(entry.side.title,flask==='empty'?/빈 비상약병 채우기/:/비상약 받기/);
   const target=SCENES.dispensary.props.find(o=>o.kind===(flask==='empty'?'still':'wardPosher'));
   assert.deepEqual({x:entry.side.x,y:entry.side.y},{x:target.x,y:target.y});
   const route=pencilTo(s,s.scene,entry.side);
   assert.ok(route?.length);assert.ok(route.every(p=>!blocked(s,p)));
   assert.equal(Math.abs(route.at(-1).x-target.x)+Math.abs(route.at(-1).y-target.y),1);
   assert.equal(journalEntry(s,'relief').task.title,entry.side.title);
  }
  assert.deepEqual(progress(s),before,'opening guidance cannot claim, refill or change the save');
 }
 const notArrived=here('dispensary',4,{...full,witch:{...full.witch,medicine:true},relief:{at:21,u:0}});
 const entry=journalEntry(notArrived);
 assert.match(entry.side.title,/계단 빗장/);
 assert.deepEqual([entry.side.x,entry.side.y],[22,5],'before delivery the optional pin points to the reachable inside latch');
 assert.doesNotMatch(entry.side.title,/비상약/);
});
test('the journal resumes the actual unfinished dungeon, remembers the ending and gives each surveyed room an on-map pin without changing it',()=>{
 const phase=[['staff',here('witch',0)],['bow',here('entry',1)],['bow',here('gallery',2)],['sword',here('works',2,{latches:['main'],returned:true})],
  ['rope',here('refuge',3,full)],['shroud',here('reedgate',4,full)],['crown',here('hub',5,full)],['uros',here('heartwell',6,full)],
  ['bud',here('heartwell',6,{...full,root:{...full.root,defeated:true}})]];
 for(const [image,s] of phase)assert.equal(milestone(s).image,image);
 const ended=here('bakery',6,{...full,root:{...full.root,defeated:true,ending:true,home:true}});assert.match(journalEntry(ended).task.title,/모험 완료/);assert.equal(milestone(ended).goal,null);
 for(const scene of Object.keys(SCENES)){
  const s=here(scene,6,full),before=JSON.stringify(progress(s)),entry=journalEntry(s);
  for(const target of [entry.task,entry.side].filter(Boolean)){
   assert.ok(Number.isInteger(target.x)&&Number.isInteger(target.y)&&SCENES[s.scene].tiles[target.y]?.[target.x],scene+' '+target.title);
   const path=pencilTo(s,s.scene,target);if(path)assert.ok(path.slice(1).every(q=>!blocked(s,q)),scene);
  }
  assert.equal(JSON.stringify(progress(s)),before);
 }
});

test('all six secret rooms keep their own unfinished puzzle and map target through the boss, return and completed-story chapters',()=>{
 const rooms=[['secretStaff',/등불/],['secretBow',/질주|받침|발판|시간문/],['secretSword',/돌추/],['secretRope',/발판|매듭/],['secretShroud',/그늘|천/],['secretCrown',/겹유리|보석|볕/]];
 for(const[scene,title]of rooms)for(const[ending,home,goal]of [[false,false,'heartwell'],[true,false,'witch'],[true,true,null]]){
  const s=here(scene,6,{...full,root:{...full.root,defeated:ending,ending,home}}),before=structuredClone(s),saved=progress(s),entry=journalEntry(s);
  assert.match(entry.task.title,title,scene+' must describe the room rather than send Butter back to the main chapter');
  assert.doesNotMatch(entry.task.title,/모험 완료|출입구/);assert.equal(entry.local,true,'the current room retains its map action even after the story ends');
  assert.equal(entry.leg.goal,goal,'local guidance never changes the global story chapter');assert.equal(entry.side,null);
  const exit=SCENES[scene].exits[0];assert.notDeepEqual({x:entry.task.x,y:entry.task.y},{x:exit.x,y:exit.y},'an unfinished puzzle does not point at its return exit');
  assert.ok(SCENES[scene].tiles[entry.task.y]?.[entry.task.x]);assert.deepEqual(s,before);assert.deepEqual(progress(s),saved);
 }
});

test('a completed secret room points to its actual return stair and keeps that guidance after normal save restoration',()=>{
 for(const scene of Object.values(SCENES).filter(m=>m.secret)){
  const s=here(scene.id,6,{...full,upgrades:[scene.secret],root:{...full.root,defeated:true,ending:true,home:true}}),saved=progress(s),entry=journalEntry(s);
  assert.match(entry.task.title,/강화한 .*모험 계속/);assert.equal(entry.local,true);assert.equal(entry.leg.goal,null);
  const exit=scene.exits[0];assert.deepEqual({x:entry.task.x,y:entry.task.y},{x:exit.x,y:exit.y});
  assert.deepEqual(journalEntry(game(saved)),entry);assert.deepEqual(progress(s),saved);
 }
});
