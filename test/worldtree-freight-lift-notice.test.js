import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,walk,tick,interact} from '../worldtree-journey.js';
import {freightLift,FREIGHT_LIFT_TIME,FREIGHT_PAY} from '../worldtree-mine.js';
import {fieldNotice} from '../worldtree-field-notices.js';

const rising='저울의 추가 내려가며 승강기의 철창을 끌어올리고 있다.';
const wait=(s,time,dt)=>{for(let left=time;left>1e-8;left-=dt)tick(s,Math.min(left,dt));};
function until(s,condition,dt){for(let n=0;n<1200&&!condition();n++)tick(s,dt);assert.ok(condition());}
// Explicit offline fixture; all subsequent loading, walking, payment and gate
// motion use the real engine inputs. No live browser state is constructed here.
function risingGate(dt=1/60){
 const s=game({v:1,scene:'cache',p:{x:16,y:10},face:'right',owned:['staff','bow'],intro:3,
  latches:['main'],returned:true,rig:{open:true,docked:true,track:'receiving'}});
 const step=face=>{assert.ok(walk(s,face));wait(s,.151,dt);};
 interact(s);for(let n=0;n<3;n++)step('left');interact(s);
 until(s,()=>s.cart?.phase==='loading',dt);interact(s);
 step('down');for(let n=0;n<8;n++)step('left');
 assert.deepEqual(s.p,{x:5,y:11});until(s,()=>s.rig.freight,dt);
 assert.equal(walk(s,'up'),false);assert.equal(s.message,rising);assert.equal(freightLift(s),0);
 assert.equal(s.purse.gold,FREIGHT_PAY);return s;
}
function note(s,text=s.message){
 const before=structuredClone(s),saved=progress(s),result=fieldNotice(text,s);
 assert.deepEqual(s,before);assert.deepEqual(progress(s),saved);return result;
}
test('a real blocked freight-lift observation changes to the open passage only after its actual gate motion finishes',()=>{
 for(const dt of [1/120,1/60,.1]){
  const s=risingGate(dt);assert.equal(note(s).body,rising);
  wait(s,FREIGHT_LIFT_TIME+.01,dt);assert.equal(freightLift(s),1);
  assert.match(note(s).body,/열렸다/);assert.match(note(s).body,/지상 화물 수로/);
  assert.equal(note(s).kind,'observation');assert.equal(s.purse.gold,FREIGHT_PAY);
 }
});
test('drawing or pausing cannot claim that a still rising freight gate has finished',()=>{
 const s=risingGate(),before=structuredClone(s);
 for(let n=0;n<50;n++)assert.equal(note(s).body,rising);
 assert.deepEqual(s,before);wait(s,FREIGHT_LIFT_TIME-.01,1/120);
 assert.ok(freightLift(s)<1);assert.equal(note(s).body,rising);
});
test('the sentence without a settled current-room lift keeps its original observation',()=>{
 const fresh=game({v:1,scene:'cache',owned:['staff','bow'],latches:['main']}),done=risingGate();
 wait(done,FREIGHT_LIFT_TIME+.01,1/60);
 const elsewhere=game({...progress(done),scene:'hub',p:{x:12,y:14}});
 for(const s of [fresh,elsewhere])assert.equal(note(s,rising).body,rising);
 assert.equal(fieldNotice(rising).body,rising);
});
test('written text, named speech, a requested full hint and the actual freight receipt retain their own words',()=>{
 const s=risingGate();wait(s,FREIGHT_LIFT_TIME+.01,1/60);
 for(const text of ['정비반 쪽지　“'+rising+'”','겨우살이　“'+rising+'”',
  '승강기 살피기\n'+rising,'광석 무게로 하역판이 내려앉았다. 서쪽 승강기가 올라온다!　운반 수당 +3골드']){
  assert.deepEqual(note(s,text),fieldNotice(text));
 }
});
test('the settled observation is read-only after a whole normal save reload and cannot award a second fare',()=>{
 const s=risingGate();wait(s,FREIGHT_LIFT_TIME+.01,1/60);
 const saved=progress(s),restored=game(saved);assert.deepEqual(progress(restored),saved);
 for(let n=0;n<20;n++)assert.match(note(restored,rising).body,/열렸다/);
 assert.deepEqual(progress(restored),saved);assert.equal(restored.purse.gold,FREIGHT_PAY);
 assert.equal(note(restored,''),null);
});
