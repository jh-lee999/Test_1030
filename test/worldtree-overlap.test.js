import test from 'node:test';
import assert from 'node:assert/strict';
import {game,tick,use,attack,shoot,quickBow,progress} from '../worldtree-journey.js';
import {hurtFoe,foePosition} from '../worldtree-journey-combat.js';
import {impactGroup} from '../worldtree-contact-group.js';
const pass=(s,t,dt=1/120)=>{for(let left=t;left>1e-8;left-=dt)tick(s,Math.min(left,dt));};
// Authored overlapping bodies in a separate model fixture, not a campaign edit.
function encounter(hp=4,offset=.15){
 const s=game({v:1,scene:'works',p:{x:12,y:8},face:'right',owned:['staff','bow','sword'],equipped:'sword',hp:4});
 const original=s.foes.find(e=>e.kind==='drone');
 s.foes=['yard','yard-drone','yard-guard'].map((id,i)=>({...structuredClone(original),id,p:{x:i===2?14:13+(i?offset:0),y:8},ends:[{x:13,y:8},{x:13,y:8}],hp,spec:{...original.spec,hp},phase:'rest',until:99,awareness:null}));return s;
}
const hits=s=>s.events.filter(e=>e.type==='foeHit'||e.type==='foeDown');
test('ordinary Sword and Staff each hit every overlapping body on their real contact, with one event per victim',()=>{
 for(const weapon of ['sword','staff'])for(const dt of [1/120,1/30,.1]){
  const s=encounter();s.foes.pop();assert.ok(weapon==='sword'?use(s):attack(s));pass(s,.119,dt);assert.deepEqual(s.foes.map(e=>e.hp),[4,4]);
  pass(s,.08,dt);assert.deepEqual(s.foes.map(e=>e.hp),weapon==='sword'?[2,2]:[3,3]);assert.deepEqual(hits(s).map(e=>e.id),['yard','yard-drone']);pass(s,.1,dt);assert.equal(hits(s).length,2);
 }
});
test('a pellet shares its first overlapping body impact without piercing the next separate creature or firing an extra shot',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=encounter();assert.ok(shoot(s));pass(s,.3,dt);assert.deepEqual(s.foes.map(e=>e.hp),[3,3,4]);assert.equal(s.events.filter(e=>e.type==='shot').length,1);
  assert.deepEqual(hits(s).map(e=>e.cause),['sling','sling']);assert.equal(shoot(s),false);assert.equal(s.events.filter(e=>e.type==='slingImpact').length,1);
 }
});
test('a normal dash hits both overlapping bodies once and still recoils before a separate farther enemy',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=encounter();assert.ok(quickBow(s));pass(s,.4,dt);assert.deepEqual(s.foes.map(e=>e.hp),[3,3,4]);assert.deepEqual(hits(s).map(e=>e.cause),['bow','bow']);assert.deepEqual(s.p,{x:12,y:8});
  const saved=progress(s);assert.deepEqual(progress(game(saved)),saved);
 }
});
test('the finishing slam shares only its actual impact, not its anticipation, and awards one defeat per overlapping victim',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=encounter(1);assert.ok(quickBow(s));pass(s,.04,dt);assert.ok(s.finisher);assert.deepEqual(s.foes.map(e=>e.hp),[1,1,1]);pass(s,.36,dt);
  assert.deepEqual(s.foes.map(e=>e.hp),[0,0,1]);assert.deepEqual(hits(s).map(e=>e.cause),['finisher','finisher']);assert.equal(s.events.filter(e=>e.type==='finishImpact').length,1);
  assert.deepEqual([...s.cleared].sort(),['yard','yard-drone']);assert.equal(s.purse.drops.size,2);
 }
});
test('each overlapping body retains its own hurt protection and shield, without blocking a vulnerable neighbour',()=>{
 for(const weapon of ['sword','staff','sling','bow']){
  const s=encounter();s.foes.pop();const e=s.foes[0];hurtFoe(s,e,1,'right','staff');const until=e.hurtUntil;s.events=[];
  assert.ok(weapon==='sword'?use(s):weapon==='staff'?attack(s):weapon==='sling'?shoot(s):quickBow(s));pass(s,.3);
  assert.equal(e.hp,3);assert.equal(e.hurtUntil,until);assert.equal(s.foes[1].hp,weapon==='sword'?2:3);assert.equal(hits(s).length,1);
 }
 const s=encounter();s.foes.pop();Object.assign(s.foes[0],{kind:'guard',face:'left',phase:'wind',until:99});use(s);pass(s,.15);assert.deepEqual(s.foes.map(e=>e.hp),[4,2]);assert.ok(s.events.some(e=>e.type==='guardBlock'));
});
test('one hit-confirmed opposite-weapon follow can finish the whole contacted cluster, not an untouched neighbour',()=>{
 const s=encounter(3);attack(s);pass(s,.02);use(s);pass(s,.3);assert.deepEqual(s.foes.map(e=>e.hp),[0,0,3]);assert.equal(hits(s).filter(e=>e.linked).length,2);
 assert.equal(s.events.filter(e=>e.type==='foeDown').length,2);
});
test('overlap groups stop at walls, exclude airborne dash neighbours and never grow transitively along a row',()=>{
 const s=encounter();s.foes[2].p={x:13.75,y:8};const list=impactGroup(s,s.foes[0],s.foes[0].p,foePosition,0,()=>false);assert.deepEqual(list.map(e=>e.target.id),['yard','yard-drone']);
 const wall=encounter();wall.foes[0].p.x=13.35;wall.foes[1].p.x=13.65;const blocked=impactGroup(wall,wall.foes[0],wall.foes[0].p,foePosition,0,p=>p.x===14&&p.y===8);assert.deepEqual(blocked.map(e=>e.target.id),['yard']);
 s.foes[1].shove={from:{x:13.15,y:8},end:{x:13.15,y:8},home:{x:13.15,y:8},touched:new Set(),face:'right'};s.foes[1].phase='tumble';s.foes[1].since=0;s.foes[1].until=1;
 assert.deepEqual(impactGroup(s,s.foes[0],s.foes[0].p,foePosition).map(e=>e.target.id),['yard']);
});

test('an open overlapping pair is launched together instead of one body immediately colliding with its still-stationary partner',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=encounter();s.foes.pop();for(const e of s.foes)Object.assign(e,{kind:'raccoon',phase:'resting',until:99});
  assert.ok(quickBow(s));pass(s,.04,dt);assert.ok(s.foes.every(e=>e.shove&&e.phase==='tumble'));
  assert.deepEqual(s.foes.map(e=>e.hp),[4,4]);assert.equal(s.events.filter(e=>e.type==='rebound').length,2);assert.equal(hits(s).length,0);
 }
});
