import test from 'node:test';
import assert from 'node:assert/strict';
import {game,walk,tick,progress} from '../worldtree-journey.js';
import {walkBodyInWay} from '../worldtree-journey-combat.js';

const at=(x,y)=>({x,y});
// Model reproduction of the observed millRace approach. The separate native
// check earns this attack with ordinary inputs; these are explicit fixtures.
function forkAttack(age=.1833){
 const s=game({v:1,scene:'millRace',p:at(8,7),face:'left',owned:['staff','bow'],equipped:'bow'});
 s.clock=age;s.foes=[{id:'white-fork',kind:'fork',hp:2,p:at(6,7),ends:[at(5,6),at(7,6)],face:'right',
  spec:{name:'불효자손',hp:2,reach:2,wind:.74,attack:.46},phase:'strike',since:0,until:.46,
  tip:at(8,7),targets:[at(8,7)],strikeAt:0,hitAt:-5,connected:false}];return s;
}
function pass(s,time,dt){for(let left=time;left>1e-8;left-=dt)tick(s,Math.min(left,dt));}

test('an incoming fork cannot reject a clear sideways walking escape and force its landing hit',()=>{
 for(const dt of [1/120,1/30,.09]){
  const s=forkAttack(),before=progress(s);assert.ok(walk(s,'up'));pass(s,.45,dt);
  assert.deepEqual(s.p,at(8,6));assert.equal(s.hp,5);assert.equal(s.foes[0].hp,2);
  assert.equal(s.foes[0].phase,'resting');assert.equal(s.immuneUntil,0,'evasion grants no invulnerability');
  const after=progress(s);for(const key of ['owned','equipped','purse','latches','cleared'])assert.deepEqual(after[key],before[key]);
  assert.ok(!s.events.some(e=>e.type==='hurt'));
 }
});

test('standing in the original target or beginning too late still receives the original attack damage',()=>{
 for(const dt of [1/120,1/30,.09]){
  const idle=forkAttack();pass(idle,.45,dt);assert.equal(idle.hp,4);assert.deepEqual(idle.p,at(8,7));
  const late=forkAttack(.30);assert.ok(walk(late,'up'));pass(late,.35,dt);assert.equal(late.hp,4,'the collision fix does not cancel a real late landing hit');assert.deepEqual(late.p,at(8,6));
 }
});

test('a perpendicular escape from a committed moving attack works in all four directions while approaching its body remains blocked',()=>{
 for(const kind of ['fork','raccoon','raider','pumpkin'])for(const [dx,dy]of [[1,0],[0,1],[-1,0],[0,-1]]){
  const p=at(8,8),origin=at(p.x-2*dx,p.y-2*dy),e={id:kind,kind,hp:2,p:origin,tip:p,targets:[at(p.x-dx,p.y-dy),p],face:'right',phase:'strike',since:0,until:.46};
  const s={clock:.29,foes:[e]};
  for(const side of [-1,1])assert.equal(walkBodyInWay(s,p,at(p.x+dy*side,p.y-dx*side),.152),false,kind+' sideways');
  assert.equal(walkBodyInWay(s,p,at(p.x-dx,p.y-dy),.152),true,kind+' into the incoming body');
 }
});

test('a lunge cannot grant passage into another live body or its own occupied endpoint',()=>{
 const s=forkAttack();s.foes.push({id:'stone',kind:'stone',hp:3,p:at(8,6),phase:'rest',since:0,until:1});
 assert.equal(walkBodyInWay(s,at(8,7),at(8,6),.152),true,'another foe still blocks the clear-looking escape');
 const incoming=s.foes[0];incoming.p=at(8,6);incoming.tip=at(8,8);incoming.targets=[at(8,8)];s.foes.pop();
 assert.equal(walkBodyInWay(s,at(8,7),at(8,8),.152),true,'the lunge endpoint is occupied when the step would finish');
});

test('escaping the second leg of a turning pumpkin keeps both original attack contacts',()=>{
 for(const dt of [1/120,1/30,.09])for(const evade of [false,true]){
  const s=game({v:1,scene:'millRace',p:at(7,7),owned:['staff','bow'],equipped:'bow'});s.clock=.42;
  s.foes=[{id:'turning-pumpkin',kind:'pumpkin',hp:2,p:at(6,6),ends:[at(6,6)],face:'right',
   spec:{name:'호바깅',hp:2,reach:2,wind:.89,attack:.66},phase:'strike',since:0,until:.66,
   tip:at(7,7),targets:[at(7,6),at(7,7)],strikeAt:0,hitAt:-5,connected:false}];
  if(evade)assert.ok(walk(s,'left'));pass(s,.35,dt);
  assert.equal(s.hp,evade?5:4);assert.deepEqual(s.p,evade?at(6,7):at(7,7));assert.equal(s.foes[0].hp,2);
 }
});
