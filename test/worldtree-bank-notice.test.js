import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,walk,quickBow,tick} from '../worldtree-journey.js';
import {fieldNotices} from '../worldtree-field-notices.js';

// Authored isolated integration cases, separate from the earned native saves.
const owned=['staff','bow','sword','rope','shroud','crown'];
function advance(s,time,dt=.01){while(time>1e-8){const d=Math.min(time,dt);tick(s,d);time-=d;}}
function view(){
 const nodes=Object.fromEntries(['[data-notice-title]','[data-notice-body]','kbd','[data-notice-detail]','canvas'].map(k=>[k,{}]));
 const element={dataset:{},querySelector:k=>nodes[k]},notices=fieldNotices(element,()=>{});
 return {element,body:nodes['[data-notice-body]'],show:(s,paused=false)=>notices.show(s,s.clock<s.messageUntil?s.message:'',paused)};
}
function bank(scene,x,y,face,refined=false){
 const s=game({v:1,scene,p:{x,y},face,intro:3,owned,equipped:'rope',upgrades:refined?['bow']:[],
  veil:{stitches:3,hemmed:true,reached:true,latch:true},court:{met:true,glass:true,procession:true},
  witch:{ring:true,ties:['reeds','rootspan']},root:{altar:true,shown:true,valve:'north',cooled:true,crossed:true}});
 // Isolate notice lifetime; native living-body crossings are reviewed separately.
 s.foes=[];return s;
}

test('blocked-bank advice remains at the shore and retires after a real crossing in either direction',()=>{
 const cases=[['gallery',9,8,'right',13,false],['gallery',13,8,'left',9,false],
  ['freightCut',10,5,'right',14],['freightCut',14,5,'left',10],
  ['falls',11,6,'right',15],['falls',15,10,'left',11],
  ['emberway',10,7,'right',14],['emberway',14,7,'left',10]];
 for(const [scene,x,y,face,end,advice=true] of cases)for(const refined of [false,true])for(const dt of [.01,1/30]){
  const s=bank(scene,x,y,face,refined),v=view();assert.equal(walk(s,face),false);v.show(s);
  assert.equal(v.element.hidden,!advice,scene+' keeps its existing advice or absence');const text=s.message;
  advance(s,.1,dt);v.show(s);assert.equal(v.element.hidden,!advice);
  assert.ok(quickBow(s));advance(s,.4,dt);assert.deepEqual(s.p,{x:end,y});
  assert.equal(s.message,text);if(advice)assert.ok(s.clock<s.messageUntil,'the old text has not merely timed out');
  const before=structuredClone(s),saved=progress(s);v.show(s);assert.equal(v.element.hidden,true,scene+' crossing must retire the failed approach');
  v.show(s,true);v.show(s);assert.equal(v.element.hidden,true,'START must not revive it');
  assert.deepEqual(s,before);assert.deepEqual(progress(s),saved,'presentation must leave the entire earned state alone');
 }
});

test('a first notice render already in flight still knows which shore the failed input belonged to',()=>{
 const s=bank('freightCut',14,5,'left');walk(s,'left');const text=s.message;
 assert.ok(quickBow(s));advance(s,.1);assert.notDeepEqual(s.p,{x:14,y:5});assert.equal(s.message,text);
 const v=view(),before=structuredClone(s);v.show(s);assert.equal(v.element.hidden,true);assert.deepEqual(s,before);
});

test('the same old blocked-bank event cannot hide a new receipt or a written reading while walking away',()=>{
 for(const text of ['골드 +1','수로 안내판 “돌림통은 동쪽 황동 받침에 있다.”']){
  const s=bank('freightCut',10,5,'right'),v=view();walk(s,'right');v.show(s);assert.equal(v.element.hidden,false);
  // Independent receipt/reading fixtures, not assignments to a live campaign.
  s.message=text;s.messageUntil=s.clock+3.8;s.notice++;v.show(s);assert.equal(v.element.hidden,false);
  assert.ok(walk(s,'up'));advance(s,.2);v.show(s);assert.equal(v.element.hidden,false);
  v.show(s,true);assert.equal(v.element.hidden,true);v.show(s);assert.equal(v.element.hidden,false);
 }
});

test('the first real north exit describes the dedicated dash without requiring a Bow gear swap',()=>{
 const s=game({v:1,scene:'entry',p:{x:12,y:5},face:'up',intro:3,owned:['staff','bow'],equipped:'staff',
  latches:['main'],rig:{open:true,docked:true},returned:false});
 for(let n=0;n<3;n++){assert.ok(walk(s,'up'));advance(s,.22);}
 assert.equal(s.scene,'works');assert.equal(s.returned,true);assert.equal(s.equipped,'staff');
 assert.match(s.message,/돌진/);assert.doesNotMatch(s.message,/활을 들고/);
 const saved=progress(s);assert.deepEqual(progress(game(saved)),saved);
});
