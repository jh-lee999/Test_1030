import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,quickBow,tick,position,blocked} from '../worldtree-journey.js';
import {foePosition,hurtFoe} from '../worldtree-journey-combat.js';
import {interruptFinisher} from '../worldtree-finisher.js';
import {shieldFaces} from '../worldtree-patrol.js';
import {finisherBearing} from '../worldtree-finisher-art.js';

// Constructed integration fixtures, not mutations of an earned native run.
const banks={right:[12,7,16,7],left:[16,7,12,7],up:[12,11,12,7],down:[12,7,12,11]};
function fixture(face='right',hp=3){
 const [x,y,tx,ty]=banks[face],s=game({v:1,scene:'secretBow',p:{x,y},face,intro:3,owned:['staff','bow'],equipped:'staff'});
 const e={...game({v:1,scene:'freightCut',intro:3,owned:['staff','bow']}).foes.find(e=>e.kind==='drone'),p:{x:tx,y:ty},hp,phase:'rest',since:0,until:99};
 e.ends=[{...e.p},{...e.p}];s.foes=[e];return {s,e,home:{x,y},bank:{x:tx,y:ty}};
}
function pass(s,seconds,dt=.01){while(seconds>1e-8){const d=Math.min(seconds,dt);tick(s,d);seconds-=d;}}
function touchdown(s,dt=.01){for(let n=0;n<100&&!s.finisher&&!s.motion?.landingReturn;n++)tick(s,dt);}

test('an authored leap stays airborne across every unsupported cell and lands only on the real bank',()=>{
 for(const face of Object.keys(banks))for(const dt of [.003,1/30,.12]){
  const {s,bank}=fixture(face);s.foes=[];assert.ok(quickBow(s));
  for(let n=0;n<100&&s.motion;n++){tick(s,dt);if(blocked(s,s.p))assert.ok(s.leap,face+' must not land inside the gap');}
  pass(s,.3,dt);assert.deepEqual(s.p,bank);assert.equal(s.leap,null);
  assert.deepEqual(s.events.filter(e=>e.type==='land').map(e=>e.at),[bank]);
 }
});

test('ordinary occupied landings share one dash hit, preserve hurt protection and return to the safe departure',()=>{
 for(const face of Object.keys(banks))for(const dt of [.003,1/30,.12]){
  const {s,e,home,bank}=fixture(face);assert.ok(quickBow(s));
  for(let n=0;n<3;n++){tick(s,.04);assert.equal(e.hp,3,'no midair damage');}
  touchdown(s,dt);assert.equal(e.hp,2,face+'/'+dt);const until=e.hurtUntil;
  assert.ok(s.motion?.landingReturn);assert.deepEqual(s.p,home);assert.deepEqual(progress(s).p,home);
  assert.deepEqual(s.motion.from,bank,'return starts at contact, not a teleport');
  assert.ok(Math.hypot(position(s).x-home.x,position(s).y-home.y)>0,'the return is still visibly in flight');
  hurtFoe(s,e,1,face,'staff');assert.equal(e.hp,2);assert.equal(e.hurtUntil,until);
  pass(s,.4,dt);assert.equal(s.motion,null);assert.equal(s.leap,null);assert.deepEqual(s.p,home);
  assert.equal(s.events.filter(e=>e.type==='foeHit').length,1);assert.equal(s.hp,5);
  assert.deepEqual(progress(game(progress(s))).p,home);
 }
});

test('a one-heart landing finisher resolves on the real bank and keeps its earned defeat across reload',()=>{
 for(const face of Object.keys(banks))for(const dt of [.003,1/30,.12]){
  const {s,e,home,bank}=fixture(face,1);assert.ok(quickBow(s));touchdown(s,dt);assert.ok(s.finisher,face+'/'+dt);
  assert.equal(e.hp,1);assert.deepEqual(progress(s).p,home,'unearned bank cannot be saved during preparation');
  pass(s,.45,dt);assert.equal(e.hp,0);assert.equal(s.finisher,null);assert.equal(s.leap,null);assert.deepEqual(s.p,bank);
  assert.equal(s.events.filter(e=>e.type==='finishImpact').length,1);assert.equal(s.cleared.has(e.id),true);
  assert.equal(game(progress(s)).cleared.has(e.id),true);
 }
});

test('a packed landing hurts the bounded overlapping group once, while a surviving body sends the finisher home',()=>{
 const {s,e,home,bank}=fixture('right',1),other={...e,id:'packed-body',hp:3,p:{...bank}};
 s.foes.push(other);assert.ok(quickBow(s));touchdown(s);assert.ok(s.finisher);pass(s,.14);
 assert.equal(e.hp,0);assert.equal(other.hp,2);assert.ok(s.leap);assert.deepEqual(progress(s).p,home);
 pass(s,.3);assert.deepEqual(s.p,home);assert.equal(s.leap,null);assert.equal(s.finisher,null);
 assert.equal(s.events.filter(e=>e.id===other.id&&e.type==='foeHit').length,1);
});

test('landing shields, arbitrary immunity and elite armor do not grant free damage or a bank overlap',()=>{
 for(const kind of ['shield','immune','sentry']){
  const {s,e,home}=fixture('right');
  if(kind==='shield'){e.kind='guard';e.face='left';e.phase='wind';e.until=99;assert.ok(shieldFaces(e,'right'));}
  if(kind==='immune')e.hurtUntil=99;
  if(kind==='sentry')e.sentry=true;
  assert.ok(quickBow(s));pass(s,.6);assert.equal(e.hp,3,kind);assert.deepEqual(s.p,home);assert.equal(s.leap,null);
  assert.equal(s.finisher,null);assert.equal(s.events.filter(e=>e.type==='foeHit'||e.type==='foeDown').length,0);
 }
});

test('a genuine ordinary hurt beat delays a landing finisher without shortening its original immunity',()=>{
 const {s,e,home,bank}=fixture('right',2);hurtFoe(s,e,1,'right','staff');const until=e.hurtUntil;
 assert.ok(quickBow(s));touchdown(s);assert.ok(s.finisher);assert.equal(e.hp,1);assert.equal(e.hurtUntil,until);
 pass(s,until-s.clock-.001);assert.equal(e.hp,1);assert.deepEqual(progress(s).p,home);
 pass(s,.002);assert.equal(e.hp,0);pass(s,.3);assert.deepEqual(s.p,bank);assert.equal(s.leap,null);
});

test('interrupted landing preparation releases the live target and visibly returns without persisting a gap position',()=>{
 const {s,e,home,bank}=fixture('up',1);assert.ok(quickBow(s));touchdown(s);assert.ok(s.finisher);
 const foot={...position(s)};interruptFinisher(s);assert.equal(e.hp,1);assert.equal(e.finishAt,undefined);
 assert.ok(s.motion?.landingReturn);assert.deepEqual(position(s),foot);assert.deepEqual(progress(s).p,home);
 pass(s,.5);assert.equal(s.leap,null);assert.deepEqual(s.p,home);assert.notDeepEqual(s.p,bank);
 assert.equal(s.events.filter(e=>e.type==='finishImpact').length,0);
});

test('the authored freight patrol landing preserves the entire earned bank defeat and single pickup on reload',()=>{
 const s=game({v:1,scene:'freightCut',p:{x:10,y:5},face:'right',intro:3,owned:['staff','bow'],equipped:'staff'});
 const e=s.foes.find(e=>e.id==='canal-drone');s.foes=[e];e.hp=1;e.until=99;
 assert.ok(quickBow(s));touchdown(s);assert.ok(s.finisher);pass(s,.5);
 assert.equal(e.hp,0);assert.deepEqual(s.p,{x:14,y:5});assert.equal(s.purse.paid.has(e.id),true);
 const saved=progress(s);assert.deepEqual(progress(game(saved)),saved);
 pass(s,.2);assert.deepEqual(progress(s),saved);assert.equal(s.events.filter(e=>e.type==='foeDown').length,1);
});

test('touchdown uses the moving body at arrival, without grabbing a creature which already left the bank',()=>{
 for(const leaving of [false,true])for(const dt of [.003,.12]){
  const {s,e,home,bank}=fixture();e.phase='step';e.since=0;e.until=.18;
  e.p=leaving?{...bank}:{x:bank.x,y:bank.y-1};e.to=leaving?{x:bank.x,y:bank.y-1}:{...bank};
  assert.ok(quickBow(s));pass(s,.6,dt);
  assert.equal(e.hp,leaving?3:2);assert.deepEqual(s.p,leaving?bank:home);assert.equal(s.leap,null);
 }
});

test('a valid landing counter keeps its existing launch damage instead of adding an extra touchdown hit',()=>{
 const s=game({v:1,scene:'freightCut',p:{x:10,y:5},face:'right',intro:3,owned:['staff','bow'],equipped:'staff'}),e=s.foes.find(e=>e.id==='canal-drone'),bank={x:14,y:5};
 s.foes=[e];e.kind='raccoon';e.phase='wind';e.face='left';e.until=.4;e.tip={x:10,y:5};e.targets=[e.tip];
 assert.ok(quickBow(s));pass(s,.19);assert.ok(e.shove);assert.equal(e.hp,3,'launch alone does not invent damage');
 assert.deepEqual(s.p,bank);assert.equal(s.leap,null);assert.equal(s.events.filter(e=>e.type==='rebound').length,1);
 pass(s,.4);assert.equal(e.hp,1,'the existing wall collision is the only damage');
 assert.equal(s.events.filter(e=>e.type==='foeHit').length,1);
});

test('a landing impact remains a single overlap group, not a chain into adjacent enemies',()=>{
 const {s,e,bank,home}=fixture();s.foes.push({...e,id:'overlap',p:{x:bank.x,y:bank.y-.6}},{...e,id:'chain',p:{x:bank.x,y:bank.y-1.2}});
 assert.ok(quickBow(s));pass(s,.6);assert.deepEqual(s.foes.map(e=>e.hp),[2,2,3]);assert.deepEqual(s.p,home);
 assert.equal(s.events.filter(e=>e.type==='foeHit').length,2);
});

test('reloading during either the return hop or an unearned landing finisher resumes on the original supported shore',()=>{
 for(const hp of [1,3]){
  const {s,e,home}=fixture('down',hp);assert.ok(quickBow(s));touchdown(s);
  const saved=progress(s),restored=game(saved);assert.deepEqual(restored.p,home);assert.equal(restored.leap,null);assert.equal(restored.motion,null);
  assert.equal(restored.finisher,null);assert.equal(restored.cleared.has(e.id),false);assert.equal(blocked(restored,restored.p),false);
 }
});

test('the current-direction finisher mark includes only the actual supported landing contact in all four directions',()=>{
 for(const face of Object.keys(banks)){
  const {s,e,bank}=fixture(face,1);assert.equal(finisherBearing(s,e,foePosition(e,s.clock)),'aligned');
  e.p={x:bank.x+.8,y:bank.y+.8};assert.notEqual(finisherBearing(s,e,e.p),'aligned','off the bank is not a landing target');
 }
});

test('the landing mark cannot promise a finisher through a nearer body or a shield, and respects ordinary hurt preparation',()=>{
 const {s,e,bank}=fixture('right',2);hurtFoe(s,e,1,'right','staff');assert.equal(finisherBearing(s,e,e.p),'aligned');
 const other={...e,id:'nearer',hp:3,p:{...bank}};e.p={x:bank.x,y:bank.y-.2};s.foes.unshift(other);
 assert.equal(finisherBearing(s,e,e.p),'turn');s.foes=[e];e.p={...bank};e.kind='guard';e.face='left';e.phase='wind';
 assert.equal(finisherBearing(s,e,e.p),null);e.kind='drone';e.hurtAt=undefined;e.hurtUntil=99;
 assert.equal(finisherBearing(s,e,e.p),null);
});

test('a successful ground counter keeps the actual moving hero position for another enemy attack in the same tick',()=>{
 const s=game({v:1,scene:'works',p:{x:10,y:8},face:'right',intro:3,owned:['staff','bow'],equipped:'staff'});
 const cast=game({v:1,scene:'freightCut',intro:3,owned:['staff','bow']}).foes;
 const rush={...cast.find(e=>e.kind==='raccoon'),p:{x:11,y:8},phase:'wind',face:'left',since:-.2,until:.2,tip:{x:10,y:8},targets:[{x:10,y:8}],connected:false};
 const attack={...cast.find(e=>e.kind==='stone'),p:{x:12,y:9},phase:'strike',since:-.1,strikeAt:-.1,until:1,targets:[{x:11,y:8}],connected:false};
 s.foes=[rush,attack];assert.ok(quickBow(s));tick(s,s.motion.duration);
 assert.ok(rush.shove,'the first foe really was countered, without stopping the dash');
 assert.deepEqual(position(s),{x:11,y:8});assert.equal(s.hp,4,'the second attack hits the actual end of this step, not its earlier contact point');
 assert.equal(s.events.filter(e=>e.type==='hurt').length,1);
});
