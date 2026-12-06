import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,use,tick,pressDirection} from '../worldtree-journey.js';
import {hurtFoe} from '../worldtree-journey-combat.js';

const pass=(s,time)=>{for(let left=time;left>1e-8;left-=1/120)tick(s,Math.min(left,1/120));};
function recovery(){
 const s=game({v:1,scene:'works',p:{x:10,y:8},face:'up',owned:['staff','bow'],equipped:'bow'}),e=s.foes[0];
 Object.assign(e,{p:{x:10,y:7},ends:[{x:10,y:7},{x:10,y:7}],phase:'rest',until:99});s.foes=[e];
 hurtFoe(s,e,1,'up','staff');pass(s,.43);use(s);
 for(let n=0;n<20&&!s.finisher;n++)tick(s,.005);assert.ok(s.finisher);pass(s,.17);assert.ok(s.finisher?.struck);
 return s;
}
test('a released direction tap during the landing recovery walks once afterwards without rotating the staff early',()=>{
 const s=recovery(),face=s.finisher.face;
 assert.ok(pressDirection(s,'right','ArrowRight'));assert.equal(s.face,face);assert.equal(s.finisher.face,face);assert.equal(s.motion,null);
 pass(s,.4);assert.deepEqual(s.p,{x:11,y:8});assert.equal(s.finisher,null);assert.equal(s.turn,null);assert.equal(s.motion,null);
 pass(s,.4);assert.deepEqual(s.p,{x:11,y:8},'release does not become an extra held step');
 assert.equal(s.events.filter(e=>e.type==='foeDown').length,1);assert.equal(s.equipped,'bow');
});
test('only the latest valid recovery tap survives and its normal living-body collision is retained',()=>{
 for(const blocked of [false,true]){
  const s=recovery();if(blocked){const e={...s.foes[0],id:'blocking-body',hp:2,p:{x:11,y:8},phase:'rest',until:99,finishAt:undefined,finishReturn:undefined};s.foes.push(e);}
  pressDirection(s,'left','KeyA');assert.equal(pressDirection(s,'diagonal','invalid'),false);pressDirection(s,'right','KeyD');
  pass(s,.4);assert.deepEqual(s.p,{x:blocked?10:11,y:8});assert.equal(s.turn,null);assert.equal(s.finisher,null);
 }
});
test('clearing inputs or reloading never preserves a deferred move from the animation',()=>{
 const s=recovery();pressDirection(s,'right',42);const saved=progress(s),restored=game(saved);
 assert.equal(restored.turn,null);assert.equal(restored.finisher,null);assert.deepEqual(restored.p,saved.p);
 // A modal/cancel discards the same existing temporary input, not the save.
 s.turn=null;pass(s,.4);assert.deepEqual(s.p,{x:10,y:8});assert.deepEqual(progress(game(progress(s))),progress(s));
});
