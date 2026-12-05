import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {litCells,observe,gazeReason} from '../worldtree-shroud.js';

// Controlled model fixtures isolate a real, lit eye. Native checks separately
// use the whole earned bank save and the unmodified running game clock.
function watched(target,{worn=true,moving=false}={}){
 const map=SCENES.dyeYard;
 let clock,lens;
 for(let i=0;i<120;i++){
  const candidate=litCells(map,i/12,15)[0];
  if(candidate.lit.some(p=>p.x===target.x&&p.y===target.y&&p.core)){clock=i/12;lens=candidate;break;}
 }
 assert.ok(lens,'a real central beam reaches the test bank');
 const s=game({v:1,scene:'dyeYard',p:target,owned:['staff','bow','sword','rope','shroud'],equipped:'shroud',worn,
  veil:{stitches:3,hemmed:true},witch:{ring:true,ties:['reeds']},drying:{x:15,to:15},hp:4,purse:{gold:4,caches:['dye-ledge']}});
 Object.assign(s,{clock,watchBeat:Math.floor(clock*12),watches:[lens],eyeScreen:15,watchGrace:0,motion:moving?{}:null});
 const notices=[],light=dt=>observe(s,map,target,dt,(_state,text)=>notices.push(text));
 return {s,light,notices};
}
test('a close shrouded wearer gets one actionable warning, then the same shade return without losing earned progress',()=>{
 const {s,light,notices}=watched({x:13,y:8}),before=progress(s);
 light(.29);assert.equal(notices.length,0);assert.ok(s.exposure<.4);
 light(.02);assert.equal(s.events.filter(e=>e.type==='watchWarn').length,1);assert.match(notices[0],/너무 가깝다.*한 걸음 물러나자/);assert.equal(gazeReason(s,s.p),'near');
 light(.02);assert.equal(notices.length,1,'continued exposure does not spam the instruction');
 light(.45);assert.deepEqual(progress(s),{...before,p:{x:6,y:4}});assert.match(notices.at(-1),/수의를 입어도 눈 바로 앞에서는 들킨다/);
 assert.equal(s.events.findLast(e=>e.type==='spotted').reason,'near');assert.equal(s.exposure,0);
});
test('moving under a distant eye explains stopping; stopping still clears real exposure and rearms the warning',()=>{
 const {s,light,notices}=watched({x:14,y:8},{moving:true}),before=progress(s);
 light(.34);assert.ok(s.exposure>.4);assert.match(notices[0],/계속 걸으면.*잠깐 멈추자/);assert.equal(gazeReason(s,s.p),'moving');
 s.motion=null;light(.07);assert.ok(s.exposure>.05&&s.exposure<.4);assert.equal(gazeReason(s,s.p),null,'the lid can cool while real exposure falls');
 light(.23);assert.equal(s.exposure,0);assert.equal(s.warnedGaze,false);assert.deepEqual(progress(s),before);
 s.motion={};light(.34);assert.equal(notices.length,2);assert.equal(s.events.filter(e=>e.type==='watchWarn').length,2);
 light(.5);assert.match(notices.at(-1),/빛 속에서는 수의를 입어도 쉬어 가야 한다/);assert.equal(s.events.findLast(e=>e.type==='spotted').reason,'moving');
});
test('an uncovered wearer retains the existing warning cadence, generic return message and unchanged resources',()=>{
 const {s,light,notices}=watched({x:13,y:8},{worn:false}),before=progress(s);
 light(.26);assert.ok(s.exposure>=.4);assert.equal(s.events.filter(e=>e.type==='watchWarn').length,1);assert.equal(notices.length,0);
 light(.4);assert.deepEqual(progress(s),{...before,p:{x:6,y:4}});assert.deepEqual(notices,['나무눈이 번쩍였다. 버터가 갈대 그늘로 몸을 피했다.']);
 assert.equal(s.events.findLast(e=>e.type==='spotted').reason,'uncovered');
});
