import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,interact,attack,equip,use,shoot,quickBow,tick,snack} from '../worldtree-journey.js';
import {fieldNotice,fieldNotices} from '../worldtree-field-notices.js';

function view(){
 const nodes=Object.fromEntries(['[data-notice-title]','[data-notice-body]','kbd','[data-notice-detail]','canvas'].map(k=>[k,{}]));
 const element={dataset:{},querySelector:k=>nodes[k]},notices=fieldNotices(element,()=>{});
 return {element,show(s,paused=false){const before=structuredClone(s),saved=progress(s);notices.show(s,s.clock<s.messageUntil?s.message:'',paused);assert.deepEqual(s,before);assert.deepEqual(progress(s),saved);}};
}
// Offline model fixture at the actual748 crossroads, not a live campaign write.
function crossroads(){return game({v:1,scene:'works',p:{x:12,y:5},face:'down',intro:3,owned:['staff','bow','sword','rope','shroud','crown'],equipped:'sword',hp:4,purse:{bun:true}});}
function read(s,v){interact(s);assert.match(s.message,/← 서쪽/);v.show(s);assert.equal(v.element.hidden,false);return s.message;}

for(const [name,commit]of [
 ['primary staff',s=>attack(s)],
 ['two-hand sword',s=>use(s)],
 ['dedicated bow dash',s=>quickBow(s)],
 ['manual sling shot',s=>shoot(s)]
])test('a real '+name+' commitment retires the crossroads reading without changing the engine or its save',()=>{
 const s=crossroads(),v=view(),message=read(s,v);assert.ok(commit(s));
 assert.equal(s.message,message);assert.ok(s.clock<s.messageUntil);
 v.show(s);assert.equal(v.element.hidden,true);
 v.show(s,true);v.show(s);assert.equal(v.element.hidden,true,'START must not revive an already retired reading');
});

test('rereading starts a fresh notice; an already running attack or a queued tap does not discard it',()=>{
 const s=crossroads(),v=view();read(s,v);assert.ok(attack(s));v.show(s);assert.equal(v.element.hidden,true);
 read(s,v);assert.ok(attack(s),'the second primary tap is buffered, not a new attack commitment');v.show(s);assert.equal(v.element.hidden,false);
 tick(s,.1);v.show(s);assert.equal(v.element.hidden,false);
 for(let n=0;n<40;n++)tick(s,.01);
 v.show(s);assert.equal(v.element.hidden,true,'the reading retires when the reserved attack really starts');
});

test('pausing or selecting a treasure keeps a newly read sign visible on resume',()=>{
 const s=crossroads(),v=view();read(s,v);v.show(s,true);assert.equal(v.element.hidden,true);
 v.show(s);assert.equal(v.element.hidden,false);equip(s,'rope');v.show(s);assert.equal(v.element.hidden,false);
 assert.equal(fieldNotice(s.message,s).kind,'reading');
});

test('expiry of an earlier combat animation cannot discard a later reading',()=>{
 const s=crossroads(),v=view();assert.ok(quickBow(s));
 for(let n=0;n<100&&(s.motion?.dash||s.dashLeft);n++)tick(s,.01);
 assert.ok(attack(s));
 // Explicit written-note UI fixture after real dash/attack actions. The
 // shorter wind event expires before the older dash; neither is a new input.
 s.message='낡은 작업지　“서쪽 수레 길은 폭포까지 이어진다.”';s.messageUntil=s.clock+5;s.notice++;v.show(s);assert.equal(v.element.hidden,false);
 for(let n=0;n<36;n++)tick(s,.01);
 assert.ok(!s.events.some(e=>e.type==='staffWind'));assert.ok(s.events.some(e=>e.type==='dash'));
 v.show(s);assert.equal(v.element.hidden,false);
});

test('a real bread receipt and an explicit full puzzle hint keep their lifetime during combat',()=>{
 const s=crossroads(),v=view();assert.ok(snack(s));v.show(s);assert.equal(v.element.hidden,false);assert.equal(s.hp,5);assert.ok(attack(s));v.show(s);assert.equal(v.element.hidden,false);
 // Explicit UI-only requested-hint fixture, separate from the real sign/food actions above.
 s.message='검으로 돌추를 밀어 북쪽 문의 고정쇠를 열기\n기둥 옆에는 설 자리가 남아 있다.';s.messageUntil=s.clock+4;s.notice++;v.show(s);
 for(let n=0;n<50;n++)tick(s,.01);assert.ok(attack(s));v.show(s);assert.equal(v.element.hidden,false);
});
