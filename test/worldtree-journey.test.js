import test from 'node:test';
import assert from 'node:assert/strict';
import {DIRECTIONS,same,shift} from '../worldtree-world.js';
import {SCENES,PROLOGUE,TREASURES,countered,CONNECTIONS,WINCH,YARD,SPAN} from '../worldtree-journey-world.js';
import {SAVE,game,progress,nextIntro,walk,tick,use,interact,equip,shoot,blocked,gateOpen} from '../worldtree-journey.js';
import {cartPosition} from '../worldtree-mine.js';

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
function go(s,x,y){walkTo(s,{x,y});}
function exitTo(s,to,which=null){
 const e=SCENES[s.scene].exits.find(e=>e.to===to&&(which===null||e.latch===which)),[dx,dy]=DIRECTIONS[e.face];
 walkTo(s,shift(e,-dx,-dy));assert.ok(walk(s,e.face));wait(s,.155);assert.equal(s.scene,to);
}
function aimAtGrate(s,x,y){
 go(s,x,y);assert.equal(walk(s,'up'),false);assert.equal(s.face,'up');
}
function local(scene,p,face='up',owned=['staff','bow'],more={}){
 return game({v:1,scene,p,face,owned,equipped:owned.at(-1),...more});
}
test('walk from the witch exit, bring the bow to the dock, span the break and return through the original timed door',()=>{
 let s=game();assert.equal(use(s),false);assert.equal(walk(s,'up'),false);
 for(const _ of PROLOGUE)nextIntro(s);
 go(s,10,7);interact(s);exitTo(s,'hub');exitTo(s,'works');assert.ok(blocked(s,{x:5,y:12}));exitTo(s,'entry');
 assert.ok(gateOpen(s));wait(s,.4);assert.ok(!gateOpen(s));
 go(s,12,10);wait(s,.8,1/60,'up');assert.ok(!s.latches.has('main'));
 const side=SCENES.entry.exits.find(e=>e.trace);
 use(s);assert.ok(!s.rig.exposed);assert.ok(blocked(s,side));
 aimAtGrate(s,18,11);shoot(s);wait(s,.4);assert.ok(!s.rig.open);
 assert.ok(use(s));assert.ok(s.rig.exposed);assert.ok(blocked(s,side));
 shoot(s);assert.equal(s.pinAt,null);wait(s,.09);assert.notEqual(s.pinAt,null);assert.ok(blocked(s,side));
 wait(s,.6);assert.ok(!blocked(s,side));s=game(progress(s));assert.ok(s.rig.open);
 exitTo(s,'cache');go(s,17,11);interact(s);assert.deepEqual(s.owned,['staff']);
 aimAtGrate(s,8,10);shoot(s);wait(s,.55);assert.notDeepEqual(cartPosition(s),YARD.brake);
 wait(s,6);assert.equal(s.cart,null);assert.equal(s.rig.docked,false);assert.deepEqual(cartPosition(s),YARD.brake);
 go(s,12,11);interact(s);assert.equal(s.rig.track,'receiving');aimAtGrate(s,8,10);shoot(s);
 wait(s,4);assert.ok(s.rig.docked);assert.deepEqual(cartPosition(s),YARD.dock);assert.equal(s.owned.length,1);
 s=game(progress(s));go(s,17,11);interact(s);interact(s);assert.deepEqual(s.owned,['staff','bow']);assert.equal(s.equipped,'bow');
 equip(s,'staff');assert.ok(countered(s.owned,'bow'));assert.ok(!countered(s.owned,'staff'));equip(s,'bow');
 exitTo(s,'gallery');go(s,9,8);assert.equal(walk(s,'right'),false);use(s);wait(s,.07);
 assert.ok(s.leap);assert.deepEqual(game(progress(s)).p,{x:9,y:8});wait(s,.2);assert.deepEqual(s.p,{x:13,y:8});
 assert.equal(blocked(s,{x:10,y:8}),true);go(s,15,10);interact(s);wait(s,.75);
 assert.equal(blocked(s,{x:10,y:8}),false);go(s,9,8);go(s,19,6);exitTo(s,'entry');
 go(s,12,11);go(s,12,10);assert.equal(s.face,'up');use(s);wait(s,.21);assert.ok(s.latches.has('main'));exitTo(s,'works','main');
 assert.equal(s.returned,true);s=game(progress(s));exitTo(s,'entry','main');assert.ok(gateOpen(s));exitTo(s,'works','main');
 assert.deepEqual(s.owned,['staff','bow']);assert.ok(s.latches.has('practice'));
});
test('the cart commits at the actual turnout and a finite journey can always be retried after reloading',()=>{
 for(const [delay,delivered] of [[.14,true],[.90,false]]){
  const s=local('cache',{x:8,y:10},'up',['staff'],{rig:{open:true}});
  shoot(s);wait(s,delay);
  const before=game(progress(s));assert.equal(before.cart,null);assert.equal(before.rig.docked,false);
  go(s,12,11);interact(s);wait(s,6);
  assert.equal(s.rig.docked,delivered);
 }
});
test('a wrong-facing shot or missing observation never releases the mechanism',()=>{
 const s=local('entry',{x:18,y:11},'down',['staff']);use(s);shoot(s);wait(s,1);
 assert.ok(s.rig.exposed);assert.ok(!s.rig.open);
 go(s,16,12);s.face='up';shoot(s);wait(s,.8);assert.ok(!s.rig.open);assert.ok(blocked(s,WINCH.grate));
});
test('ordinary movement, a misaligned dash and shortcuts cannot bypass either crossing at different frame rates',()=>{
 for(const dt of [1/120,1/60,1/30,.1]){
  const approach=local('entry',{x:12,y:10},'up',['staff','bow'],{latches:['practice']});
  wait(approach,.9,dt,'up');assert.equal(approach.p.y,7);assert.ok(!approach.latches.has('main'));
  const d=local('entry',{x:12,y:10},'up',['staff','bow'],{latches:['practice']});use(d);wait(d,.22,dt);assert.ok(d.latches.has('main'));
  const early=local('entry',{x:12,y:10});use(early);wait(early,.4,dt);assert.ok(!early.latches.has('main'));
  for(const y of [7,9,10]){
   const notAligned=local('gallery',{x:SPAN.left,y},'right');assert.equal(use(notAligned),false);wait(notAligned,.3,dt);assert.equal(notAligned.p.x,9);
  }
  const ok=local('gallery',{x:9,y:8},'right');use(ok);wait(ok,.21,dt);assert.equal(ok.p.x,13);assert.ok(!ok.latches.has('practice'));
 }
});
test('original v1 discoveries, empty hands, bridge and return stay playable in the same slots',()=>{
 assert.notEqual(SAVE,'butter-six-relics-v1');
 const old=local('entry',{x:12,y:11},'up',['staff'],{revealed:['entry']});
 assert.ok(old.rig.open);assert.ok(!blocked(old,SCENES.entry.exits.find(e=>e.trace)));
 const completed=local('works',{x:5,y:11},'down',['staff','bow'],{latches:['main'],returned:true});
 assert.ok(completed.returned&&completed.rig.docked&&completed.latches.has('practice'));
 assert.deepEqual(progress(game(progress(completed))),progress(completed));
 const submerged=local('cache',{x:15,y:7});assert.deepEqual(submerged.p,{x:4,y:12});
 const ids=TREASURES.map(t=>t.id);for(const id of ids)assert.ok(countered(ids,id));
 assert.equal(countered(ids.slice(0,5),'staff'),false);
 for(const [a,b] of [['works','falls'],['lake','foot'],['foot','hub'],['witch','belitien'],['chapel','cellar']])assert.ok(CONNECTIONS.some(edge=>edge[0]===a&&edge[1]===b));
});
