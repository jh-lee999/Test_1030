import test from 'node:test';
import {contactSword} from './helpers/worldtree-contact.js';
import assert from 'node:assert/strict';
import {game,walk,tick,interact,use,blocked,progress} from '../worldtree-journey.js';
import {SHELF_FALL,HINGE,fallingShelf,tipShelf} from '../worldtree-witch.js';

// Explicit model fixtures, separate from the native whole-earned-save replay.
const make=(face='right',more={})=>game({v:1,scene:'stackroom',p:face==='right'?{x:9,y:8}:{x:10,y:9},face,
 owned:['staff','bow','sword'],equipped:'sword',water:{spring:true,rubble:true},...more});
const pass=(s,seconds,dt=1/120,held=null)=>{for(let left=seconds;left>1e-8;left-=dt)tick(s,Math.min(left,dt),held);};
test('a tipped shelf reports its real fall, then opens and reports one landing at the same unchanged physical boundary',()=>{
 for(const face of ['right','up'])for(const dt of [1/120,1/30,.1]){
  const s=make(face),initial=progress(s),next={...HINGE};interact(s);contactSword(s);
  assert.equal(s.witch.shelf,face);assert.ok(fallingShelf(s));assert.match(s.message,/내려오고/);assert.doesNotMatch(s.message,/걸렸다|닿았다/);
  assert.equal(blocked(s,next),true);pass(s,SHELF_FALL-.02,dt);assert.equal(walk(s,face),false);assert.match(s.message,/내려오고/);assert.doesNotMatch(s.message,/끼울 홈/);
  assert.equal(s.events.filter(e=>e.type==='shelfLand').length,0);pass(s,.03,dt);
  assert.ok(!fallingShelf(s));assert.equal(blocked(s,next),false);assert.match(s.message,/밟고/);assert.match(s.message,face==='right'?/동쪽/:/북쪽/);
  assert.equal(s.events.filter(e=>e.type==='shelfLand').length,1);assert.equal(s.hp,initial.hp);assert.deepEqual(s.owned,initial.owned);assert.deepEqual(s.purse,game(initial).purse);
  assert.ok(walk(s,face));pass(s,.16,dt);assert.deepEqual(s.p,HINGE);assert.equal(s.events.filter(e=>e.type==='shelfLand').length,1);
 }
});
test('a committed fall cannot be restarted or redirected by repeated tool use',()=>{
 const s=make();assert.ok(use(s));contactSword(s);const event=s.events.find(e=>e.type==='tip');
 pass(s,.08);assert.ok(tipShelf(s,(s,line)=>{s.message=line;}));assert.match(s.message,/내려오고/);
 assert.equal(s.events.filter(e=>e.type==='tip').length,1);assert.ok(Math.abs(event.t-.12)<1e-6);assert.equal(s.witch.shelf,'right');
 // A low-level interaction fixture at the other real socket tests commit safety.
 s.p={x:10,y:9};s.face='up';assert.ok(tipShelf(s,(s,line)=>{s.message=line;}));assert.equal(s.witch.shelf,'right');
 pass(s,.29);assert.equal(s.events.filter(e=>e.type==='shelfLand').length,1);
 assert.ok(tipShelf(s,(s,line)=>{s.message=line;}));assert.equal(s.witch.shelf,'up');assert.equal(s.events.filter(e=>e.type==='tip').length,2);
});
test('a held direction crosses after the shelf settles, and saving during the fall retains the original settled-on-resume rule',()=>{
 const s=make();interact(s);pass(s,.12);const saved=progress(s),loaded=game(saved);
 assert.deepEqual(progress(loaded),saved);assert.equal(blocked(loaded,HINGE),false);assert.equal(loaded.events.some(e=>e.type==='shelfLand'),false);
 pass(s,.9,1/120,'right');assert.ok(s.p.x>=12&&s.p.y===8);assert.deepEqual(s.owned,saved.owned);assert.equal(s.hp,saved.hp);
});
test('the inactive branch names the other socket while leaving the already opened branch and save intact',()=>{
 for(const [face,p,walkFace,word] of [['right',{x:9,y:7},'right','아래쪽'],['up',{x:10,y:8},'right','왼쪽']]){
  const s=make(face,{p,witch:{shelf:face}}),initial=progress(s);
  assert.equal(walk(s,walkFace),false);assert.match(s.message,new RegExp(word));assert.equal(s.witch.shelf,face);
  assert.deepEqual(s.owned,initial.owned);assert.equal(blocked(s,HINGE),false);
 }
});
test('a shelf landing keeps a conversation started while walking back to Posher',()=>{
 const s=make();interact(s);contactSword(s);assert.ok(walk(s,'left'));pass(s,.15);assert.ok(walk(s,'left'));pass(s,.15);
 assert.equal(walk(s,'up'),false);interact(s);assert.match(s.message,/포셔/);const line=s.message,notice=s.notice;
 pass(s,.1);assert.equal(s.events.filter(e=>e.type==='shelfLand').length,1);assert.equal(s.message,line);assert.equal(s.notice,notice);
});
