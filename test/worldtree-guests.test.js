import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,activeProp,blocked,nearby,interact} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {sceneSheets} from '../worldtree-art-library.js';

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
  assert.match(s.message,({maison:/돌아왔구나/,sari:/바늘을 잠깐 내려/,veroo:/수고했어/})[kind]);
  assert.deepEqual(progress(s),before);
 }
});
