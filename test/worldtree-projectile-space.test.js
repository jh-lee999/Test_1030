import test from 'node:test';
import assert from 'node:assert/strict';
import * as journey from '../worldtree-journey.js';
import {advanceField} from '../worldtree-journey-combat.js';
import {releasePair,firstCover} from '../worldtree-patrol.js';
import {WINCH} from '../worldtree-journey-world.js';

// Constructed engine integration cases, separate from earned native gameplay.
const owned=['staff','bow','sword','rope','shroud','crown'];
const gaps=[['freightCut',10,5,14,5],['freightCut',14,5,10,5],['gallery',9,8,13,8],['falls',11,6,15,6],['emberway',10,7,14,7],['secretBow',12,7,16,7],['secretBow',12,11,12,7],['secretBow',12,7,12,11]];
function fixture(scene='freightCut',x=10,y=5,tx=14,ty=5){
 const face=tx>x?'right':tx<x?'left':ty>y?'down':'up';
 const s=journey.game({v:1,scene,p:{x,y},face,intro:3,owned,equipped:'staff',latches:[],
  veil:{stitches:3,hemmed:true,reached:true,latch:true},court:{met:true,glass:true,procession:true},witch:{ring:true,ties:['rootspan']},
  root:{altar:true,shown:true,valve:'north',cooled:true,defeated:true,ending:true}});
 assert.equal(s.scene,scene,'the authored fixture must be admitted to its actual scene');
 const template=journey.game({v:1,scene:'freightCut',intro:3,owned}).foes.find(e=>e.kind==='drone');
 const e={...template,id:'constructed-drone',p:{x:tx,y:ty},ends:[{x:tx,y:ty},{x:tx,y:ty}],hp:3,phase:'rest',since:0,until:.8};
 s.foes=[e];return {s,e};
}
function pass(s,t,dt=.01,events=null){
 const seen=new Set(events??[]);
 while(t>1e-8){const d=Math.min(t,dt);journey.tick(s,d);t-=d;
  if(events)for(const e of s.events)if(!seen.has(e)){seen.add(e);events.push(e);}
 }
}

test('a drone can see across an authored leap gap while the same gap still stops walking',()=>{
 for(const [scene,x,y,tx,ty]of gaps)for(const dt of [1/120,1/30,.1]){
  const {s,e}=fixture(scene,x,y,tx,ty),p={x:x+Math.sign(tx-x),y:y+Math.sign(ty-y)};assert.equal(journey.blocked(s,p),true,scene);
  assert.equal(journey.walk(s,s.face),false);pass(s,.85,dt);assert.equal(e.phase,'wind',scene+'/'+dt);
  assert.deepEqual(s.p,{x,y});assert.equal(s.leap,null);assert.equal(s.hp,5);
 }
});

test('the ordinary windup, locked aim and two pulses cross the gap with one actual hurt beat',()=>{
 for(const dt of [1/120,1/30,.1]){
  const {s,e}=fixture();pass(s,3,dt);assert.equal(s.hp,4);
  const pulses=s.events.filter(e=>e.type==='pulseLand');assert.equal(pulses.length,2);
  assert.ok(pulses.every(e=>!e.cover&&e.at.x===10&&e.at.y===5));
  assert.equal(e.hp,3);assert.equal(s.events.filter(e=>e.type==='hurt').length,1);
 }
});

test('moving away after the real aim lock dodges both old target points without moving the locked attack',()=>{
 const {s,e}=fixture();for(let n=0;n<400&&!e.locked;n++)journey.tick(s,.005);assert.ok(e.locked);assert.equal(e.phase,'wind');
 const aimed={...e.tip};assert.deepEqual(aimed,{x:10,y:5});assert.ok(journey.walk(s,'up'));pass(s,1.5);
 assert.deepEqual(s.p,{x:10,y:4});assert.equal(s.hp,5);
 const landed=s.events.filter(e=>e.type==='pulseLand');assert.equal(landed.length,2);assert.ok(landed.every(e=>!e.cover&&e.at.x===aimed.x&&e.at.y===aimed.y));
});

test('an actual freight crate still hides the player and physically stops both pulse barrels',()=>{
 const {s,e}=fixture('freightCut',6,7,8,7);pass(s,.85);assert.notEqual(e.phase,'wind');
 const f=fixture('freightCut',6,7,8,7);Object.assign(f.e,{phase:'strike',since:0,until:10,face:'left',tip:{x:6,y:7},targets:[{x:6,y:7}]});releasePair(f.s,f.e,0);pass(f.s,.8);
 assert.equal(f.s.hp,5);assert.equal(f.s.events.filter(e=>e.type==='pulseLand'&&e.cover).length,2);
});

test('the projectile-space query leaves all bounds, pins, gratings, locks and heavy puzzle bodies solid',()=>{
 assert.equal(typeof journey.projectileBlocked,'function');
 const {s}=fixture(),before=structuredClone(s);for(const p of [{x:-1,y:5},{x:25,y:5},{x:11,y:4},{x:0,y:0}])assert.equal(journey.projectileBlocked(s,p),true);
 for(const x of [11,12,13]){assert.equal(journey.projectileBlocked(s,{x,y:5}),false);assert.equal(journey.blocked(s,{x,y:5}),true);}
 assert.deepEqual(s,before,'query must not invent a leap or mutate any actor/state');
 const entry=journey.game({v:1,scene:'entry',p:{x:12,y:6},intro:3,owned:['staff']});
 for(const p of [WINCH.pin,WINCH.grate])assert.equal(journey.projectileBlocked(entry,p),true);
 const bow=journey.game({v:1,scene:'secretBow',intro:3,owned:['staff','bow']});assert.equal(journey.projectileBlocked(bow,{x:16,y:5}),true);
 const sword=journey.game({v:1,scene:'secretSword',intro:3,owned});assert.equal(journey.projectileBlocked(sword,{x:9,y:10}),true);
 assert.ok(firstCover({x:14,y:5},{x:10,y:4},p=>journey.projectileBlocked(s,p)),'an uncarved closed corner remains cover');
});

test('the existing player sling still deals one damage across the lane at its original recovery',()=>{
 const {s,e}=fixture();assert.ok(journey.shoot(s));assert.equal(s.shotReady,.85);pass(s,.4);assert.equal(e.hp,2);
 assert.equal(s.events.filter(e=>e.type==='foeHit').length,1);assert.equal(s.events.find(e=>e.type==='foeHit').power,1);
});

test('direct field callers retain their supplied old body/aim/pulse predicates unless they request projectile space',()=>{
 const {s,e}=fixture();e.until=0;advanceField(s,0,s.p,p=>journey.blocked(s,p),()=>assert.fail('no lethal hit'));
 assert.notEqual(e.phase,'wind');assert.equal(s.hp,5);
});

test('one fresh refined Crown returns a real cross-gap pulse to its old source, without homing or bonus damage',()=>{
 const {s,e}=fixture();s.upgrades.add('crown');journey.equip(s,'crown');
 for(let n=0;n<600&&!s.pulses.some(p=>p.fired);n++)journey.tick(s,.005);
 const shot=s.pulses.find(p=>p.fired);assert.ok(shot);const landing=shot.start+shot.duration;
 pass(s,landing-s.clock-.12);assert.ok(journey.use(s));const events=[];pass(s,.85,.01,events);
 assert.equal(e.hp,2);assert.equal(events.filter(e=>e.type==='returnLight'&&e.normalPulse).length,1);
 const hit=events.filter(e=>e.type==='foeHit'&&e.cause==='crown');assert.equal(hit.length,1);assert.equal(hit[0].power,1);
});
