import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,activeProp,blocked,nearby,interact,tick,localTask} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {sceneSheets} from '../worldtree-art-library.js';
import {speechLine} from '../worldtree-speech.js';

// Model fixtures. Browser checks separately restore whole, actually earned saves.
const ready={v:1,scene:'palaceGarden',p:{x:12,y:13},face:'up',
 owned:['staff','bow','sword','rope','shroud'],equipped:'shroud',hp:2,
 water:{rubble:true,spring:true,lake:3,hearth:1},witch:{ring:true,ties:['bell','west','east','reeds']},
 archive:{water:true,print:true,clasps:3},veil:{stitches:3,hemmed:true,reached:true,latch:false}};
const kinds=['maison','sari','veroo'];
const residents=scene=>SCENES[scene].props.filter(o=>kinds.includes(o.kind));
const present=s=>residents(s.scene).filter(o=>activeProp(s,o)).map(o=>o.kind);
const approaches={maison:{x:9,y:11,face:'left'},sari:{x:10,y:11,face:'up'},veroo:{x:10,y:12,face:'left'}};

test('opening the actual water latch moves all three neighbours once, without another flag, reward or tool change',()=>{
 let s=game({...ready,scene:'watchmere',p:{x:21,y:6}}),before=progress(s);
 assert.equal(nearby(s)?.kind,'sluiceBolt');interact(s);
 assert.deepEqual(progress(s),{...before,veil:{...before.veil,latch:true}});
 const opened=progress(s);s=game(opened);assert.deepEqual(progress(s),opened);
 for(const scene of ['palaceGarden','loomhouse']){
  const old=game({...before,scene,p:scene==='palaceGarden'?{x:12,y:13}:{x:5,y:12}});
  const moved=game({...opened,scene,p:scene==='palaceGarden'?{x:12,y:13}:{x:5,y:12}});
  assert.deepEqual(present(old),scene==='loomhouse'?kinds:[]);
  assert.deepEqual(present(moved),scene==='palaceGarden'?kinds:[]);
  for(const o of residents(scene))assert.equal(blocked(moved,o),scene==='palaceGarden',scene+' '+o.kind);
 }
});

test('owning the cloth alone keeps the workshop intact and leaves the future court gathering clear',()=>{
 const s=game(ready);assert.deepEqual(present(s),[]);
 assert.equal(sceneSheets(s,'palaceGarden').includes('npcs'),false);
 assert.ok(sceneSheets(s,'loomhouse').includes('npcs'));
 for(const o of residents('palaceGarden')){
  const at=game({...ready,p:{x:o.x,y:o.y}});assert.deepEqual(at.p,{x:o.x,y:o.y});assert.equal(blocked(at,o),false);
 }
 const opened=game({...ready,veil:{...ready.veil,latch:true}});
 assert.ok(sceneSheets(opened,'palaceGarden').includes('npcs'));
 assert.equal(sceneSheets(opened,'loomhouse').includes('npcs'),false);
});

test('the opened water latch is an inspection on repeat, including another input in the same simulation frame',()=>{
 const s=game({...ready,scene:'watchmere',p:{x:21,y:6}});interact(s);
 const saved=progress(s),revision=s.revision;
 assert.equal(s.events.filter(e=>e.type==='unbar').length,1);
 assert.match(nearby(s).label,/열린 물문/);
 for(const dt of [0,0,.25,1]){
  if(dt)tick(s,dt);
  const events=s.events.length;interact(s);
  assert.equal(s.events.length,events);assert.equal(s.revision,revision);
  assert.deepEqual(progress(s),saved);assert.match(s.message,/빗장을 빼 둔/);
 }
 const resumed=game(saved);interact(resumed);
 assert.equal(resumed.events.some(e=>e.type==='unbar'),false);assert.deepEqual(progress(resumed),saved);
});

test('the departed neighbours leave a written note, while the active workshop keeps its original tailoring clue',()=>{
 const base={...ready,scene:'loomhouse',p:{x:16,y:6},face:'up'};
 for(const latch of [false,true]){
  const s=game({...base,veil:{...ready.veil,latch}}),saved=progress(s);
  assert.equal(nearby(s).kind,'shearsBench');interact(s);
  assert.equal(speechLine(s.message),null,'a written clue never becomes a live NPC bubble');
  assert.deepEqual(progress(s),saved);
  if(latch){
   assert.match(nearby(s).label,/쪽지/);assert.match(s.message,/왕궁 안뜰/);
   assert.deepEqual(present(s),[]);assert.deepEqual({x:localTask(s).x,y:localTask(s).y},{x:5,y:13});
  }else{assert.match(s.message,/붉은 실/);assert.ok(!nearby(s).label.includes('쪽지'));assert.deepEqual(present(s),kinds);}
 }
});

test('each arriving neighbour blocks their own feet and has a conversation that cannot spend supplies or give the shroud again',()=>{
 for(const kind of kinds){
  const {face,...p}=approaches[kind],s=game({...ready,p,face,veil:{...ready.veil,latch:true}});
  assert.equal(nearby(s)?.kind,kind);const before=progress(s);interact(s);
  assert.match(s.message,new RegExp('^'+({maison:'메죵',sari:'사리',veroo:'베루'}[kind])));
  assert.deepEqual(progress(s),before);
  assert.ok(blocked(s,residents(s.scene).find(o=>o.kind===kind)));
  interact(s);assert.deepEqual(progress(s),before);
 }
});

test('a legacy court position under a new arrival resumes one legal step away, keeping every other saved field',()=>{
 const reference=progress(game({...ready,veil:{...ready.veil,latch:true}}));
 for(const o of residents('palaceGarden')){
  const from={x:o.x,y:o.y},s=game({...reference,p:from}),after=progress(s);
  assert.equal(Math.abs(s.p.x-from.x)+Math.abs(s.p.y-from.y),1);
  assert.equal(blocked(s,s.p),false);assert.equal(SCENES.palaceGarden.exits.some(e=>e.x===s.p.x&&e.y===s.p.y),false);
  assert.deepEqual(after,{...reference,p:s.p});assert.deepEqual(progress(game(after)),after);
 }
});

test('the existing crowned-save compatibility also places the neighbours at court and their homecoming dialogue follows the victory',()=>{
 const crown={...ready,owned:[...ready.owned,'crown'],equipped:'crown',witch:{...ready.witch,ties:[...ready.witch.ties,'rootspan']},
  court:{glass:true,east:true,north:true,carriage:20},root:{altar:true,shown:true,cooled:true,crossed:true,defeated:true,ending:true}};
 for(const kind of kinds){
  const {face,...p}=approaches[kind],s=game({...crown,p,face});assert.ok(s.root.defeated&&s.veil.latch);
  assert.deepEqual(present(s),kinds);const before=progress(s);interact(s);
  assert.match(s.message,({maison:/돌아왔네/,sari:/끝까지 해냈구나/,veroo:/우로스한테도 안 졌다고/})[kind]);
  assert.deepEqual(progress(s),before);
 }
});
