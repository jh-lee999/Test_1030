import test from 'node:test';
import assert from 'node:assert/strict';
import {game,use,attack,equip,progress,tick} from '../worldtree-journey.js';
import {fieldNotices} from '../worldtree-field-notices.js';

function view(){
 const nodes=Object.fromEntries(['[data-notice-title]','[data-notice-body]','kbd','[data-notice-detail]','canvas'].map(k=>[k,{}]));
 const element={dataset:{},querySelector:k=>nodes[k]};
 const notices=fieldNotices(element,()=>assert.fail('a stance notice needs no picture'));
 return {element,body:nodes['[data-notice-body]'],show:s=>notices.show(s,s.message,false),notices};
}
const start=id=>game({v:1,scene:'witch',p:{x:10,y:9},face:'right',owned:['staff','bow','sword','rope','shroud','crown'],equipped:id,intro:3});
const pass=s=>{for(let n=0;n<40;n++)tick(s,.01);};

test('a real staff attack breaks the shroud and removes its still-unexpired wearing notice',()=>{
 const s=start('shroud'),v=view();assert.ok(use(s));v.show(s);assert.equal(v.element.hidden,false);assert.equal(v.body.textContent,'수의 착용');
 const original=s.message;assert.ok(attack(s));assert.equal(s.worn,false);assert.equal(s.message,original);assert.ok(s.clock<s.messageUntil);
 const saved=progress(s);v.show(s);assert.equal(v.element.hidden,true);assert.deepEqual(progress(s),saved,'presentation cannot change the adventure');
 pass(s);assert.ok(use(s));v.show(s);assert.equal(s.worn,true);assert.equal(v.element.hidden,false,'a later real wearing remains visible');
});
test('attacking out of a real crown stance stops advertising stationary reflection controls',()=>{
 const s=start('crown'),v=view();assert.ok(use(s));assert.equal(s.focus,true);v.show(s);assert.match(v.body.textContent,/반사 자세/);assert.equal(v.element.hidden,false);
 assert.ok(attack(s));assert.equal(s.focus,false);v.show(s);assert.equal(v.element.hidden,true);
 pass(s);assert.ok(use(s));v.show(s);assert.equal(v.element.hidden,false);pass(s);assert.ok(use(s));v.show(s);assert.equal(v.body.textContent,'반사 자세 해제');assert.equal(v.element.hidden,false,'manual lowering still has its correct receipt');
});
test('switching to another owned treasure clears either old active-mode notice without dropping resources',()=>{
 for(const id of ['shroud','crown']){
  const s=start(id),v=view();assert.ok(use(s));v.show(s);assert.equal(v.element.hidden,false);const purse=progress(s).purse;
  assert.ok(equip(s,'bow'));v.show(s);assert.equal(v.element.hidden,true);assert.equal(s.equipped,'bow');assert.deepEqual(progress(s).purse,purse);
 }
});
test('ordinary observations and manual removal keep their reading, pause and resume behavior',()=>{
 const s=start('shroud'),v=view();use(s);pass(s);use(s);v.show(s);assert.equal(v.body.textContent,'수의 해제');assert.equal(v.element.hidden,false);
 s.message='차가운 샘물에 손을 적셨다. 체력이 찼다.';s.notice++;v.show(s);assert.equal(v.element.hidden,false);assert.equal(v.body.textContent,s.message);
 v.notices.show(s,s.message,true);assert.equal(v.element.hidden,true);v.show(s);assert.equal(v.element.hidden,false);
});
