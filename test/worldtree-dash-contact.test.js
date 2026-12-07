import test from 'node:test';
import assert from 'node:assert/strict';
import {game,tick,quickBow,progress} from '../worldtree-journey.js';
import {hurtFoe} from '../worldtree-journey-combat.js';
import {canFinish} from '../worldtree-finisher.js';
import {DIRECTIONS} from '../worldtree-world.js';

const pass=(s,time,dt)=>{while(time>1e-8){const step=Math.min(time,dt);tick(s,step);time-=step;}};
function encounter(face='right',hp=3){
 const s=game({v:1,scene:'works',p:{x:12,y:8},face,owned:['staff','bow'],equipped:'staff'}),[dx,dy]=DIRECTIONS[face];
 const e=s.foes.find(e=>e.kind==='drone');s.foes=[e];
 Object.assign(e,{p:{x:s.p.x+dx,y:s.p.y+dy},hp,phase:'rest',until:99,awareness:null});
 return {s,e};
}
test('ordinary contact always hits once in every direction, stops on legal ground and preserves equipment/save',()=>{
 for(const dt of [1/120,1/30,.1])for(const face of Object.keys(DIRECTIONS)){
  const {s,e}=encounter(face),home={...s.p};assert.ok(quickBow(s));pass(s,.4,dt);
  assert.equal(e.hp,2);assert.equal(s.events.filter(e=>e.type==='foeHit'&&e.cause==='bow').length,1);
  assert.deepEqual(s.p,home);assert.equal(s.finisher,null);assert.equal(s.equipped,'staff');
  const save=progress(s);assert.deepEqual(progress(game(save)),save);
  pass(s,1,dt);assert.equal(e.hp,2,'holding a body is not repeated dash damage');
 }
});
test('a protected body blocks the charge without damage or refreshing its original immunity',()=>{
 const {s,e}=encounter();hurtFoe(s,e,1,'right','staff');const until=e.hurtUntil;
 assert.ok(quickBow(s));pass(s,.2,1/120);assert.equal(e.hp,2);assert.equal(e.hurtUntil,until);
 assert.deepEqual(s.p,{x:12,y:8});assert.ok(s.events.some(e=>e.type==='recoverContact'));
});
test('the first healthy or shielded body occludes a farther one-heart finish',()=>{
 for(const shield of [false,true]){
  const {s,e}=encounter('right',shield?1:3);if(shield)Object.assign(e,{kind:'guard',phase:'wind',face:'left',until:99});
  const far={...e,id:'farther',kind:'drone',hp:1,p:{x:14,y:8},phase:'rest',face:'up',hurtUntil:-1};s.foes.push(far);
  assert.ok(quickBow(s));pass(s,.3,1/120);assert.equal(s.finisher,null);assert.equal(far.hp,1);
  assert.equal(e.hp,shield?1:2);assert.deepEqual(s.p,{x:12,y:8});
  if(shield)assert.ok(s.events.some(e=>e.type==='guardBlock'));
 }
});
test('a grounded recoil may be finished, while its airborne portion cannot be captured',()=>{
 const {s,e}=encounter('right',1);e.shove={from:{x:13,y:8},end:{x:13,y:8},home:{x:13,y:8},touched:new Set(),face:'right'};
 e.phase='tumble';assert.equal(canFinish(s,e),false);
 e.phase='stun';e.since=s.clock;e.until=1;assert.equal(canFinish(s,e),true);
 assert.ok(quickBow(s));pass(s,.5,1/120);assert.equal(e.hp,0);assert.equal(e.shove,null);
 assert.equal(s.events.filter(e=>e.type==='finishImpact').length,1);
});
