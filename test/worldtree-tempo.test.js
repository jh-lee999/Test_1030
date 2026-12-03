import test from 'node:test';
import assert from 'node:assert/strict';
import {game,tick,attack,shoot,walk,blocked,progress} from '../worldtree-journey.js';
import {STAFF,staffCounterCue,staffCounterContact} from '../worldtree-strikes.js';
import {facesRush,dashOpening} from '../worldtree-rebound.js';
import {noticeFoe,pursuitStep} from '../worldtree-foe-awareness.js';

const pass=(s,t,dt=1/60)=>{for(let left=t;left>1e-8;left-=dt)tick(s,Math.min(left,dt));};
test('ordinary staff contacts keep the original attack clock and marked lane, and moving off the lane still avoids it',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=game({v:1,scene:'highpass',p:{x:11,y:8},face:'left',owned:['staff','bow']});
  pass(s,.83,dt);const e=s.foes[0],due=e.until,tiles=structuredClone(e.targets);assert.equal(e.phase,'wind');
  attack(s);pass(s,.20,dt);assert.equal(e.hp,3);assert.equal(e.phase,'wind');assert.equal(e.until,due);assert.deepEqual(e.targets,tiles);
  pass(s,.33,dt);attack(s);pass(s,.20,dt);assert.equal(e.hp,2);assert.equal(e.until,due);assert.equal(e.phase,'wind');
  walk(s,'up');pass(s,1.45,dt);assert.equal(s.hp,5);assert.ok(['strike','resting'].includes(e.phase));
 }
});
test('each counter press cue leads to a valid .12-second contact, while early/late contacts and the bow have distinct windows',()=>{
 for(const kind of ['raccoon','fork','raider','pumpkin']){
  const e={kind,hp:3,phase:'wind',face:'left',since:0,until:1.5};let cues=0;
  for(let i=0;i<=350;i++){
   const press=1+i/600;
   if(staffCounterCue(e,press)){cues++;assert.ok(staffCounterContact(e,'right',press+STAFF.wind));}
  }
  assert.ok(cues>150&&cues<200);assert.equal(staffCounterContact(e,'right',1.29),false);
  assert.ok(staffCounterContact(e,'right',1.31));assert.equal(staffCounterContact(e,'left',1.45),false);
  assert.ok(facesRush(e,'right',1.20)&&dashOpening(e,1.20,'right'));assert.equal(staffCounterContact(e,'right',1.20),false);
  Object.assign(e,{phase:'strike',since:1.5,until:2});
  assert.equal(staffCounterCue(e,1.52),false);assert.ok(staffCounterContact(e,'right',1.55));
  assert.equal(staffCounterContact(e,'right',1.63),false);assert.ok(facesRush(e,'right',1.63));
 }
 const drone={kind:'drone',hp:3,phase:'wind',face:'left',since:0,until:1.5};
 assert.equal(staffCounterCue(drone,1.3),false);assert.equal(staffCounterContact(drone,'right',1.4),false);
});
test('a new hit wakes an unaware patrol once; later damage does not synchronize its rest with repeated attack input',()=>{
 const e={kind:'bear',id:'bear',hp:3,p:{x:2,y:3},ends:[{x:2,y:3},{x:3,y:3}],phase:'rest',until:1};
 const s={clock:.2,events:[]};noticeFoe(s,e,{x:2,y:6});assert.equal(e.until,.36);
 e.until=1;s.clock=.3;noticeFoe(s,e,{x:2,y:6});assert.equal(e.until,1);
 assert.equal(s.events.filter(e=>e.type==='foeNotice').length,1);
});
test('the support caster keeps behind its partner instead of walking into a stationary staff arc',()=>{
 const s=game({v:1,scene:'highpass',p:{x:11,y:8},face:'left',owned:['staff','bow']});
 let closest=Infinity;
 for(let i=0;i<7*60;i++){
  attack(s);tick(s,1/60);const e=s.foes[1];closest=Math.min(closest,Math.hypot(e.p.x-s.p.x,e.p.y-s.p.y));
 }
 const mage=s.foes[1];assert.equal(mage.hp,2);assert.ok(!s.cleared.has(mage.id));assert.ok(closest>=2.4);
 assert.equal(game(progress(s)).foes.find(e=>e.id===mage.id).hp,2);
});
test('a hit caster retreats through real floor and keeps that distance while the threat remains visible',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=game({v:1,scene:'highpass',p:{x:9,y:11},face:'up',owned:['staff','bow']});shoot(s);
  pass(s,3,dt);const e=s.foes[1];assert.equal(e.hp,1);assert.ok(Math.hypot(e.p.x-9,e.p.y-11)>=2.4);assert.ok(!blocked(s,e.p));
  const place={...e.p};pass(s,1,dt);assert.deepEqual(e.p,place);assert.ok(!blocked(s,e.p));
  assert.deepEqual(s.owned,['staff','bow']);assert.equal(game(progress(s)).cleared.has(e.id),false);
 }
});
test('a boxed support caster does not call a path through the remembered attacker a retreat',()=>{
 const e={id:'caster',kind:'wizard',hp:1,spec:{hp:2},spent:true,p:{x:5,y:3},ends:[{x:2,y:3},{x:3,y:3}],phase:'rest',until:0};
 const s={clock:0,events:[],foes:[e]};noticeFoe(s,e,{x:4,y:3});e.awareness.visible=true;
 const solid=p=>p.y!==3||p.x<1||p.x>5;
 assert.equal(pursuitStep(s,e,solid,()=>false,e=>e.p),null);
 assert.deepEqual(e.p,{x:5,y:3});assert.equal(e.hp,1);
});
