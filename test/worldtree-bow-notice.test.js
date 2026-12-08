import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,walk,pressDirection,quickBow,tick} from '../worldtree-journey.js';
import {fieldNotices} from '../worldtree-field-notices.js';

const advance=(s,n)=>{for(let left=n;left>1e-8;){const dt=Math.min(.01,left);tick(s,dt);left-=dt;}};
function view(){
 const nodes=Object.fromEntries(['[data-notice-title]','[data-notice-body]','kbd','[data-notice-detail]','canvas'].map(k=>[k,{}]));
 const element={dataset:{},querySelector:k=>nodes[k]},notices=fieldNotices(element,()=>{});
 return {element,body:nodes['[data-notice-body]'],show:(s,paused=false)=>notices.show(s,s.clock<s.messageUntil?s.message:'',paused)};
}
function corner(){
 const s=game({v:1,scene:'secretBow',p:{x:12,y:13},face:'up',intro:3,owned:['staff','bow'],equipped:'staff',secrets:{found:['bow']}});
 walk(s,'up');advance(s,.18);walk(s,'up');advance(s,.18);quickBow(s);advance(s,.5);return s;
}
test('a real failed bow run loses its unexpired closed-door observation when the plate starts another attempt',()=>{
 const s=corner(),v=view();advance(s,3);pressDirection(s,'down',1);v.show(s);
 assert.equal(v.element.hidden,false);assert.match(v.body.textContent,/문이 닫혔지만/);
 const message=s.message;assert.ok(quickBow(s));advance(s,.5);assert.deepEqual(s.p,{x:12,y:11});v.show(s);assert.equal(v.element.hidden,true,'reaching the return landing retires the old crossing observation');
 walk(s,'down');advance(s,.18);assert.deepEqual(s.p,{x:12,y:12});assert.equal(s.message,message);assert.ok(s.clock<s.messageUntil);
 const before=structuredClone(s),saved=progress(s);v.show(s);assert.equal(v.element.hidden,true,'a newly open run cannot still advertise a closed door');assert.deepEqual(s,before);assert.deepEqual(progress(s),saved);
 v.show(s,true);v.show(s);assert.equal(v.element.hidden,true,'pausing does not revive the obsolete observation');
});
test('crossing the second real gap retires its old approach hint while fresh failures and reward receipts remain readable',()=>{
 const s=corner(),v=view();pressDirection(s,'right',1);v.show(s);assert.equal(v.element.hidden,false);assert.match(v.body.textContent,/동쪽 받침/);
 assert.ok(quickBow(s));advance(s,.22);assert.deepEqual(s.p,{x:16,y:7});assert.ok(s.clock<s.messageUntil);v.show(s);assert.equal(v.element.hidden,true);
 advance(s,3);pressDirection(s,'left',1);v.show(s);assert.equal(v.element.hidden,false,'a new real failed approach has a new observation');assert.match(v.body.textContent,/쇠줄이 꺾이는/);
 // Independent receipt/reading fixtures exercise the shared notice renderer.
 for(const text of ['골드 +1','시간문이 안쪽 빗장에 걸렸다. 북쪽 받침대의 고무줄 문양이 빛난다.']){
  s.message=text;s.messageUntil=s.clock+3;s.notice++;v.show(s);assert.equal(v.element.hidden,false);assert.equal(v.body.textContent,text);
  v.show(s,true);assert.equal(v.element.hidden,true);v.show(s);assert.equal(v.element.hidden,false);
 }
});
