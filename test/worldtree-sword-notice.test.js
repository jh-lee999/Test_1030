import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,walk,pressDirection,interact,tick} from '../worldtree-journey.js';
import {fieldNotices} from '../worldtree-field-notices.js';

const advance=(s,n)=>{for(let left=n;left>1e-8;){const dt=Math.min(.01,left);tick(s,dt);left-=dt;}};
function view(){
 const nodes=Object.fromEntries(['[data-notice-title]','[data-notice-body]','kbd','[data-notice-detail]','canvas'].map(k=>[k,{}]));
 const element={dataset:{},querySelector:k=>nodes[k]},notices=fieldNotices(element,()=>{});
 return {element,body:nodes['[data-notice-body]'],show:(s,paused=false)=>notices.show(s,s.clock<s.messageUntil?s.message:'',paused)};
}
function pillar(){return game({v:1,scene:'secretSword',p:{x:9,y:10},face:'up',intro:3,owned:['staff','bow','sword','rope','shroud','crown'],equipped:'sword',secrets:{found:['sword'],blocks:[{x:9,y:9},{x:15,y:10}]}});}

test('moving the real weight out from the pillar retires its still-unexpired obstruction observation',()=>{
 const s=pillar(),v=view();pressDirection(s,'up',1);v.show(s);
 assert.equal(v.element.hidden,false);assert.match(v.body.textContent,/기둥/);
 for(const face of ['right','up']){assert.ok(walk(s,face));advance(s,.22);}
 pressDirection(s,'left',1);v.show(s);assert.equal(v.element.hidden,false);
 const message=s.message;interact(s);advance(s,.25);
 assert.deepEqual(s.secrets.blocks[0],{x:8,y:9});assert.equal(s.message,message);assert.ok(s.clock<s.messageUntil);
 const before=structuredClone(s),saved=progress(s);v.show(s);assert.equal(v.element.hidden,true,'the same weight now has a clear north side');
 assert.deepEqual(s,before);assert.deepEqual(progress(s),saved);
 v.show(s,true);v.show(s);assert.equal(v.element.hidden,true,'START cannot revive the previous obstruction');
});

test('an unchanged real obstruction remains readable and requested full hints and reset receipts retain their lifetime',()=>{
 const s=pillar(),v=view();pressDirection(s,'up',1);v.show(s);advance(s,.2);v.show(s);assert.equal(v.element.hidden,false);
 for(const text of ['돌추 두 개로 북쪽 문의 고정쇠 열기\n돌추의 북쪽 면을 기둥이 막는다. 옆면에는 설 자리가 남아 있다.\n검으로 돌추의 면을 민다.','바닥 사슬을 당기자 미완성 돌추가 처음 받침으로 돌아왔다.']){
  // Explicit renderer fixtures for a requested multi-line hint and a receipt;
  // the obstruction regression above uses actual movement and interaction.
  s.message=text;s.messageUntil=s.clock+3;s.notice++;v.show(s);assert.equal(v.element.hidden,false);assert.equal(v.body.textContent,text);
  v.show(s,true);assert.equal(v.element.hidden,true);v.show(s);assert.equal(v.element.hidden,false);
 }
});
