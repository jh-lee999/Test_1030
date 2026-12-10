import test from 'node:test';
import assert from 'node:assert/strict';
import {game,use,attack,equip,progress,tick} from '../worldtree-journey.js';
import {aimAt,releasePair} from '../worldtree-patrol.js';
import {reflectFieldPulse} from '../worldtree-crown-return.js';
import {fieldNotice,fieldNotices,noticeControlLabels} from '../worldtree-field-notices.js';

// Offline combat fixtures; never injected into either earned native campaign.
function fixture(refined=true){
 const s=game({v:1,intro:3,scene:'works',p:{x:12,y:8},face:'right',
  owned:['staff','bow','sword','rope','shroud','crown'],equipped:'crown',upgrades:refined?['crown']:[]});
 const e=s.foes.find(foe=>foe.kind==='drone');s.foes=[e];
 Object.assign(e,{p:{x:14,y:8},face:'left',phase:'wind',since:0,until:10});aimAt(e,s.p);
 assert.ok(use(s));return {s,e};
}
function pass(s,seconds){for(let left=seconds;left>1e-8;){const dt=Math.min(left,.01);tick(s,dt);left-=dt;}}
function view(){
 const nodes=Object.fromEntries(['[data-notice-title]','[data-notice-body]','kbd','[data-notice-detail]','canvas'].map(key=>[key,{}]));
 const element={dataset:{},querySelector:key=>nodes[key]},notices=fieldNotices(element,()=>assert.fail('counter guidance needs no new picture'));
 return {element,body:nodes['[data-notice-body]'],detail:nodes['[data-notice-detail]'],show:(s,text=s.message,paused=false)=>notices.show(s,text,paused)};
}

test('an actual fresh refined Crown raise explains its momentary ordinary-pulse counter without changing combat',()=>{
 const {s}=fixture(),before=structuredClone(s),saved=progress(s),note=fieldNotice(s.message,s);
 assert.match(note.title,/왕관.*순간 반사/);assert.match(note.body,/반짝이는 동안/);
 assert.deepEqual(s,before);assert.deepEqual(progress(s),saved);
});

test('an expired raise facing an actual drone warning asks for lowering and re-raising, not continued passive defense',()=>{
 const {s}=fixture();pass(s,.31);const before=structuredClone(s),note=fieldNotice(s.message,s);
 assert.equal(s.focus,true);assert.match(note.body,/반사 시간 끝.*X로 내리기/);assert.match(note.detail,/닿기 직전.*다시 세우기/);
 assert.deepEqual(s,before);
 const touch=noticeControlLabels(note,{X:'도구'});assert.match(touch.body,/도구로 내리기/);assert.doesNotMatch(touch.body,/\bX\b/);
});

test('one real returned pulse advertises the spent raise without promising another reflection or damage',()=>{
 const {s,e}=fixture();e.phase='strike';releasePair(s,e,s.clock);
 assert.ok(reflectFieldPulse(s,s.p,s.pulses[0],s.clock));const before=structuredClone(s),note=fieldNotice(s.message,s);
 assert.match(note.body,/한 번 반사.*X로 내리기/);assert.doesNotMatch(note.body,/피해|처치/);assert.match(note.detail,/다음 공격/);
 assert.deepEqual(s,before);
});

test('expired Crown guidance survives its old message timer, pauses normally, and ends on a real attack',()=>{
 const {s}=fixture(),ui=view();pass(s,.31);const saved=progress(s);ui.show(s,'');
 assert.equal(ui.element.hidden,false);assert.match(ui.body.textContent,/반사 시간 끝/);assert.deepEqual(progress(s),saved);
 ui.show(s,'',true);assert.equal(ui.element.hidden,true);ui.show(s,'');assert.equal(ui.element.hidden,false);
 assert.ok(attack(s));ui.show(s,'');assert.equal(s.focus,false);assert.equal(ui.element.hidden,true);
});

test('Crown guidance needs a real current-tile warning or live incoming ordinary pulse, not an unseen idle enemy',()=>{
 for(const mode of ['idle','other-target','dead','returned-only','expired-pulse']){
  const {s,e}=fixture();pass(s,.31);e.phase='rest';s.pulses=[];
  if(mode==='other-target'){e.phase='wind';aimAt(e,{x:s.p.x,y:s.p.y+1});}
  if(mode==='dead'){e.phase='wind';e.hp=0;}
  if(mode==='returned-only')s.pulses=[{returned:true,to:{...s.p},start:s.clock,duration:1}];
  if(mode==='expired-pulse')s.pulses=[{returned:false,to:{...s.p},start:-2,duration:.1}];
  const ui=view(),before=structuredClone(s);ui.show(s,'');assert.equal(ui.element.hidden,true,mode);assert.deepEqual(s,before);
 }
 const {s,e}=fixture();pass(s,.31);e.phase='rest';s.pulses=[{returned:false,to:{...s.p},start:s.clock,duration:1}];
 const ui=view();ui.show(s,'');assert.equal(ui.element.hidden,false);assert.match(ui.body.textContent,/반사 시간 끝/);
});

test('unrefined Crown, lowered or swapped gear, and other messages retain their existing behavior',()=>{
 const ordinary='반사 자세 · 방향으로 조준 / X 해제';
 const {s}=fixture(false);assert.equal(fieldNotice(s.message,s).body,ordinary);
 const {s:upgraded}=fixture();pass(upgraded,.31);
 assert.equal(fieldNotice('골드 +2',upgraded).body,'골드 +2');assert.equal(fieldNotice('골드 +2',upgraded).kind,'result');
 const ui=view();ui.show(upgraded,'골드 +2');assert.equal(ui.body.textContent,'골드 +2');
 assert.ok(use(upgraded));ui.show(upgraded);assert.equal(ui.body.textContent,'반사 자세 해제');
 pass(upgraded,.31);assert.ok(use(upgraded));assert.ok(equip(upgraded,'sword'));ui.show(upgraded,'');assert.equal(ui.element.hidden,true);
});
