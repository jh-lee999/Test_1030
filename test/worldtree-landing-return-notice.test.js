import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,walk,quickBow,attack,tick} from '../worldtree-journey.js';
import {interruptFinisher} from '../worldtree-finisher.js';
import {fieldNotice,fieldNotices} from '../worldtree-field-notices.js';

// Explicit offline input/geometry fixtures; never mutations of a live earned run.
const banks={right:[12,7,16,7],left:[16,7,12,7],up:[12,11,12,7],down:[12,7,12,11]};
function fixture(face='right',hp=3){
 const [x,y,tx,ty]=banks[face],s=game({v:1,scene:'secretBow',p:{x,y},face,intro:3,owned:['staff','bow'],equipped:'staff'});
 const source=game({v:1,scene:'freightCut',owned:['staff','bow']}).foes.find(e=>e.kind==='drone');
 const e={...source,p:{x:tx,y:ty},ends:[{x:tx,y:ty},{x:tx,y:ty}],hp,phase:'rest',since:0,until:99};s.foes=[e];return {s,e,home:{x,y},bank:{x:tx,y:ty}};
}
const wait=(s,time,dt=.01)=>{for(let left=time;left>1e-8;left-=dt)tick(s,Math.min(left,dt));};
function until(s,condition,dt=.01){for(let n=0;n<300&&!condition();n++)tick(s,dt);assert.ok(condition());}
function returning(face='right',dt=.01){const f=fixture(face);assert.ok(quickBow(f.s));until(f.s,()=>f.s.motion?.landingReturn,dt);return f;}
function view(){
 const nodes=Object.fromEntries(['[data-notice-title]','[data-notice-body]','kbd','[data-notice-detail]','canvas'].map(k=>[k,{}]));
 const element={dataset:{},querySelector:k=>nodes[k]},v=fieldNotices(element,()=>{});
 return {show(s,text='',paused=false){const frozen=structuredClone(s),saved=progress(s);v.show(s,text,paused);assert.deepEqual(s,frozen);assert.deepEqual(progress(s),saved);return {hidden:element.hidden,body:nodes['[data-notice-body]'].textContent,kind:element.dataset.kind};}};
}
test('a real occupied landing explains the safe return in all four directions without changing damage or saved feet',()=>{
 for(const face of Object.keys(banks))for(const dt of [.003,1/30,.12]){
  const {s,e,home}=returning(face,dt),event=s.events.findLast(e=>e.type==='landingReturn');
  assert.equal(event.reason,'occupied');assert.equal(e.hp,2);assert.deepEqual(progress(s).p,home);
  const note=view().show(s);assert.equal(note.hidden,false);assert.match(note.body,/착지.*막혀/);assert.match(note.body,/원래 둑/);
 }
});
test('the short feedback outlives its brief motion event and expires on the game clock',()=>{
 const {s}=returning(),v=view();assert.equal(v.show(s).hidden,false);wait(s,.6);
 assert.ok(!s.events.some(e=>e.type==='landingReturn'));assert.equal(v.show(s).hidden,false);
 wait(s,.81);assert.equal(v.show(s).hidden,true);
});
test('retired bank advice still in the engine message cannot suppress the real blocked-return explanation',()=>{
 const s=game({v:1,scene:'freightCut',p:{x:10,y:5},face:'right',intro:3,
  owned:['staff','bow','sword','rope','shroud','crown'],equipped:'sword'}),e=s.foes.find(e=>e.kind==='drone'),v=view();
 e.phase='rest';e.until=99;e.ends=[{...e.p},{...e.p}];s.foes=[e];
 assert.equal(walk(s,'right'),false);const text=s.message;assert.ok(text);v.show(s,text);
 assert.ok(quickBow(s));
 for(let n=0;n<100&&(!s.events.some(e=>e.type==='landingReturn')||s.motion);n++){tick(s,.01);v.show(s,text);}
 assert.ok(s.events.some(e=>e.type==='land'));assert.equal(s.message,text);assert.ok(s.clock<s.messageUntil);
 const shown=v.show(s,text);assert.equal(shown.hidden,false);assert.match(shown.body,/착지.*막혀/);
});
test('an actually interrupted landing finisher names interruption instead of claiming blocked scenery',()=>{
 const {s,e,home}=fixture('up',1);assert.ok(quickBow(s));until(s,()=>s.finisher);
 interruptFinisher(s);assert.equal(s.events.findLast(e=>e.type==='landingReturn').reason,'interrupted');
 assert.equal(e.hp,1);assert.deepEqual(progress(s).p,home);
 const note=view().show(s);assert.equal(note.hidden,false);assert.match(note.body,/내려찍기.*끊겨/);assert.doesNotMatch(note.body,/막혀/);
});
test('a genuinely committed next attack retires the feedback and old event expiry cannot revive it',()=>{
 const {s}=returning(),v=view();assert.equal(v.show(s).hidden,false);wait(s,.4);
 assert.ok(attack(s));assert.ok(s.events.some(e=>e.type==='staffWind'));assert.equal(v.show(s).hidden,true);
 wait(s,.3);assert.equal(v.show(s).hidden,true);
});
test('a new receipt, written clue, full hint or named speech keeps priority and cannot revive old return feedback',()=>{
 for(const text of ['수로 위 동전함에서 동전을 챙겼다. 골드 +3','운행표　“위쪽 통에서 싣고 아래로 돌아오시오.”',
  '전환기 살피기\n광석통 아래를 먼저 확인하자.','겨우살이　“버터, 저쪽을 봐 줄래?”']){
  const {s}=returning(),v=view();v.show(s);s.notice++;
  const expected=fieldNotice(text,s),shown=v.show(s,text);assert.equal(shown.hidden,!expected);
  if(expected)assert.equal(shown.body,expected.body);
  assert.equal(v.show(s).hidden,true);
 }
});
test('START hides the feedback without advancing its clock or losing it when play resumes',()=>{
 const {s}=returning(),v=view(),clock=s.clock;
 for(let n=0;n<20;n++)assert.equal(v.show(s,'',true).hidden,true);
 assert.equal(s.clock,clock);assert.equal(v.show(s).hidden,false);
});
test('a successful crossing has no blocked-return feedback and normal save reloads do not replay a past return',()=>{
 const success=fixture();success.s.foes=[];assert.ok(quickBow(success.s));wait(success.s,.7);
 assert.deepEqual(success.s.p,success.bank);assert.equal(view().show(success.s).hidden,true);
 const {s,home}=returning();wait(s,.7);const saved=progress(s),restored=game(saved);
 assert.deepEqual(restored.p,home);assert.deepEqual(progress(restored),saved);assert.equal(view().show(restored).hidden,true);
});
