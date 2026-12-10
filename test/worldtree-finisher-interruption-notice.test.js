import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,quickBow,attack,tick,position} from '../worldtree-journey.js';
import {hurtFoe,advanceField} from '../worldtree-journey-combat.js';
import {interruptFinisher} from '../worldtree-finisher.js';
import {fieldNotices,fieldNotice} from '../worldtree-field-notices.js';
import {DIRECTIONS} from '../worldtree-world.js';

// Labelled offline encounters. No live earned actor,clock,HP or foe is edited.
const advance=(s,t)=>{for(let left=t;left>1e-8;left-=.005)tick(s,Math.min(left,.005));};
function preparing(face='up'){
 const s=game({v:1,scene:'works',p:{x:10,y:8},face,owned:['staff','bow'],equipped:'bow'}),e=s.foes[0],[dx,dy]=DIRECTIONS[face];
 s.foes=[e];Object.assign(e,{p:{x:10+dx,y:8+dy},ends:[{x:10+dx,y:8+dy}],phase:'rest',until:99,face:'down'});
 hurtFoe(s,e,1,face,'staff');assert.equal(e.hp,1);assert.ok(quickBow(s));advance(s,.1);assert.ok(s.finisher);return {s,e};
}
function hitPlayer(s){
 const e=s.foes[0],attacker={...e,id:'interruptor',hp:2,p:{x:9,y:8},kind:'stone',finishAt:undefined,phase:'strike',since:s.clock-.1,until:s.clock+1,strikeAt:s.clock-.1,targets:[position(s)],connected:false};
 s.foes.push(attacker);advanceField(s,s.clock-.01,position(s),()=>false,()=>assert.fail('nonlethal fixture'),position(s),()=>false);
}
function view(){
 const nodes=Object.fromEntries(['[data-notice-title]','[data-notice-body]','kbd','[data-notice-detail]','canvas'].map(k=>[k,{}]));
 const element={dataset:{},querySelector:k=>nodes[k]},v=fieldNotices(element,()=>{});
 return {show(s,text='',paused=false){const copy=structuredClone(s),saved=progress(s);v.show(s,text,paused);assert.deepEqual(s,copy);assert.deepEqual(progress(s),saved);return {visible:!element.hidden,body:nodes['[data-notice-body]'].textContent};}};
}
test('real damage interrupting a grounded windup names the interruption in every direction without granting the kill',()=>{
 for(const face of Object.keys(DIRECTIONS)){
  const {s,e}=preparing(face),until=e.hurtUntil;hitPlayer(s);
  assert.equal(s.hp,4);assert.equal(s.finisher,null);assert.equal(e.hp,1);assert.equal(e.hurtUntil,until);
  assert.ok(!s.cleared.has(e.id)&&!s.purse.drops.size);const event=s.events.findLast(e=>e.type==='finishInterrupted');
  assert.ok(event);assert.equal(event.id,e.id);assert.equal(event.reason,'hurt');assert.equal(event.t,s.clock);
  const shown=view().show(s);assert.ok(shown.visible);assert.match(shown.body,/피격.*내려찍기.*끊/);
  assert.doesNotMatch(shown.body,/원래 둑|착지.*막혀/);
 }
});
test('a protected player and a state-only cancellation do not falsely claim a damage interruption',()=>{
 const immune=preparing();immune.s.immuneUntil=immune.s.clock+1;hitPlayer(immune.s);
 assert.equal(immune.s.hp,5);assert.ok(immune.s.finisher);assert.equal(view().show(immune.s).visible,false);
 const moved=preparing();interruptFinisher(moved.s);assert.equal(moved.s.finisher,null);
 assert.ok(!moved.s.events.some(e=>e.type==='finishInterrupted'));assert.equal(view().show(moved.s).visible,false);
});
test('a hit after the finisher already damaged its target does not turn a successful impact into a failure notice',()=>{
 const {s,e}=preparing();advance(s,.34);assert.equal(e.hp,0);assert.ok(s.finisher?.struck);
 hitPlayer(s);assert.equal(s.hp,4);assert.equal(e.hp,0);assert.ok(s.cleared.has(e.id));
 assert.ok(!s.events.some(e=>e.type==='finishInterrupted'));assert.equal(view().show(s).visible,false);
});
test('the brief real event leaves readable game-clock feedback,pauses with START and expires without reviving',()=>{
 const {s}=preparing();hitPlayer(s);const v=view(),clock=s.clock;assert.ok(v.show(s).visible);
 assert.equal(v.show(s,'',true).visible,false);assert.equal(s.clock,clock);assert.ok(v.show(s).visible);
 advance(s,.3);assert.ok(!s.events.some(e=>e.type==='finishInterrupted'));assert.ok(v.show(s).visible);
 advance(s,1.11);assert.equal(v.show(s).visible,false);advance(s,.2);assert.equal(v.show(s).visible,false);
});
test('only a real next commitment or new reading,receipt or speech retires the interruption feedback',()=>{
 const {s}=preparing();hitPlayer(s);const v=view();assert.ok(v.show(s).visible);
 assert.equal(attack(s),false);assert.ok(v.show(s).visible);advance(s,.6);assert.ok(attack(s));assert.equal(v.show(s).visible,false);
 for(const text of ['골드 +2','표지판　“북쪽 길”','겨우살이　“버터, 조심해.”']){
  const f=preparing();hitPlayer(f.s);const ui=view();ui.show(f.s);f.s.notice++;
  const shown=ui.show(f.s,text),expected=fieldNotice(text,f.s);assert.equal(shown.visible,!!expected);if(expected)assert.equal(shown.body,expected.body);
  assert.equal(ui.show(f.s).visible,false);
 }
});
test('normal save resume keeps all earned progress and does not replay an old interrupted attack',()=>{
 const {s}=preparing();hitPlayer(s);assert.ok(view().show(s).visible);const saved=progress(s),resumed=game(saved);
 assert.deepEqual(progress(resumed),saved);assert.equal(resumed.finisher,null);assert.equal(view().show(resumed).visible,false);
});
