import test from 'node:test';
import assert from 'node:assert/strict';
import {DIRECTIONS,same,shift} from '../worldtree-world.js';
import {SCENES,PROLOGUE,TREASURES,countered,CONNECTIONS} from '../worldtree-journey-world.js';
import {SAVE,game,progress,nextIntro,walk,tick,use,interact,equip,shoot,blocked,gateOpen,nearby} from '../worldtree-journey.js';

function wait(s,seconds,dt=1/60,held=null){while(seconds>1e-7){const n=Math.min(dt,seconds);tick(s,n,held);seconds-=n;}}
function walkTo(s,end){
 const map=SCENES[s.scene],q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);
 for(const [p,path] of q){
  if(same(p,end)){for(const f of path){assert.ok(walk(s,f));wait(s,.152);}return;}
  for(const [f,d] of Object.entries(DIRECTIONS)){
   const n=shift(p,...d),key=n.x+','+n.y;if(seen.has(key)||blocked(s,n)||map.exits.some(e=>same(e,n)))continue;
   seen.add(key);q.push([n,[...path,f]]);
  }
 }
 assert.fail('No walkable path in '+s.scene+' to '+JSON.stringify(end));
}
function exitTo(s,to,which=null){
 const e=SCENES[s.scene].exits.find(e=>e.to===to&&(which===null||e.latch===which)),[dx,dy]=DIRECTIONS[e.face];
 walkTo(s,shift(e,-dx,-dy));assert.ok(walk(s,e.face));wait(s,.155);assert.equal(s.scene,to);
}
function cross(s){
 const g=SCENES[s.scene].gate,face=g.dx?'right':'up';
 walkTo(s,g.plate);assert.equal(s.face,face);
 assert.ok(use(s));wait(s,.2);assert.ok(s.latches.has(g.id));assert.deepEqual(s.p,g.p);
}
test('walk the first expedition, use both treasures, return, and revisit by the persistent far exit',()=>{
 let s=game();assert.equal(s.owned.length,0);assert.equal(use(s),false);assert.equal(walk(s,'up'),false);
 for(const _ of PROLOGUE)nextIntro(s);
 walkTo(s,{x:10,y:7});assert.equal(nearby(s).kind,'mistletoe');interact(s);assert.deepEqual(s.owned,['staff']);
 assert.ok(use(s));assert.ok(s.revealed.has('witch'));exitTo(s,'hub');exitTo(s,'works');
 assert.ok(blocked(s,{x:5,y:12}));exitTo(s,'entry');assert.ok(gateOpen(s));wait(s,.4);assert.ok(!gateOpen(s));
 const first=SCENES.entry.gate;walkTo(s,first.plate);wait(s,.8,1/60,'up');assert.ok(!s.latches.has('main'));assert.equal(s.scene,'entry');
 const side=SCENES.entry.exits.find(e=>e.to==='cache');assert.ok(blocked(s,side));assert.ok(use(s));assert.equal(blocked(s,side),false);
 exitTo(s,'cache');walkTo(s,{x:17,y:5});interact(s);assert.deepEqual(s.owned,['staff','bow']);assert.equal(s.equipped,'bow');
 assert.ok(countered(s.owned,'bow'));assert.ok(!countered(s.owned,'staff'));equip(s,'staff');assert.ok(countered(s.owned,'bow'));
 interact(s);assert.equal(s.owned.length,2);s=game(progress(s));assert.deepEqual(s.owned,['staff','bow']);equip(s,'bow');
 exitTo(s,'gallery');cross(s);exitTo(s,'entry');walkTo(s,{x:12,y:11});cross(s);
 exitTo(s,'works','main');assert.ok(s.returned);assert.deepEqual(s.p,{x:5,y:11});const heard=[...s.heard];
 s=game(progress(s));exitTo(s,'entry','main');assert.ok(gateOpen(s));assert.deepEqual([...s.heard],heard);assert.equal(s.p.y,3);
 exitTo(s,'works','main');assert.equal(s.owned.length,2);
});
test('walking, queued presses and sling shots cannot beat the shutter; dash checks each intervening wall',()=>{
 for(const dt of [1/120,1/60,1/30,.1]){
  for(const id of ['entry','gallery']){
   const map=SCENES[id],g=map.gate,face=g.dx?'right':'up';
   const s=game({v:1,scene:id,p:g.plate,face,owned:['staff','bow'],equipped:'bow'});
   for(let n=0;n<70;n++){walk(s,face);shoot(s);tick(s,dt,face);}
   assert.ok(!s.latches.has(g.id));assert.ok(!same(s.p,g.p));
   const d=game({v:1,scene:id,p:g.plate,face,owned:['staff','bow'],equipped:'bow'});
   assert.ok(use(d));wait(d,.25,dt);assert.deepEqual(d.p,g.p);
  }
 }
 const s=game({v:1,scene:'gallery',p:{x:9,y:8},face:'up',owned:['staff','bow'],equipped:'bow'});
 assert.equal(use(s),false);assert.deepEqual(s.p,{x:9,y:8});
});
test('blueprint places all six passive counterparts on the ownership cycle and preserves its legacy slot',()=>{
 assert.notEqual(SAVE,'butter-six-relics-v1');
 const ids=TREASURES.map(t=>t.id);for(const id of ids)assert.ok(countered(ids,id));
 assert.equal(countered(ids.slice(0,5),'staff'),false);
 for(const [a,b] of [['works','falls'],['lake','foot'],['foot','hub'],['witch','belitien'],['chapel','cellar']])assert.ok(CONNECTIONS.some(edge=>edge[0]===a&&edge[1]===b));
});
