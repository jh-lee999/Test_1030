import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,attack,use,tick,position,equip,walk} from '../worldtree-journey.js';
import {hurtFoe,advanceField,foePosition} from '../worldtree-journey-combat.js';
import {FINISHER,canFinish,finishDashContact,interruptFinisher,contactPause} from '../worldtree-finisher.js';
import {finisherPose} from '../worldtree-finisher-art.js';
import {DIRECTIONS} from '../worldtree-world.js';

const fixture=(face='up')=>game({v:1,scene:'works',p:{x:10,y:8},face,owned:['staff','bow'],equipped:'bow'});
function pass(s,time,dt=1/120){for(let left=time;left>1e-8;left-=dt)tick(s,Math.min(left,dt));}
function one(s,p){const e=s.foes[0];s.foes=[e];Object.assign(e,{p:{...p},ends:[{...p},{...p}],phase:'rest',until:99,face:'down'});return e;}
function wound(s,e){assert.ok(hurtFoe(s,e,1,s.face,'staff'));assert.equal(e.hp,1);pass(s,.43);}

test('a physical dash captures a one-heart ordinary foe, then deals one real hit on the downward contact in all directions',()=>{
 for(const dt of [1/120,1/30,.1])for(const [face,[dx,dy]]of Object.entries(DIRECTIONS)){
  const s=fixture(face),e=one(s,{x:s.p.x+dx,y:s.p.y+dy}),before={...s.p};wound(s,e);assert.ok(use(s));
  for(let n=0;n<20&&!s.finisher;n++)tick(s,.005);
  assert.ok(s.finisher,face+' swept contact');const start=s.finisher.start;
  assert.equal(e.hp,1);assert.equal(s.motion,null);assert.equal(s.dashLeft,0);assert.equal(attack(s),false);assert.equal(use(s),false);
  pass(s,FINISHER.impact-.001,dt);assert.equal(e.hp,1,'no early defeat');
  pass(s,.002,dt);assert.equal(e.hp,0);assert.ok(s.cleared.has(e.id));
  const hit=s.events.findLast(e=>e.type==='finishImpact');assert.ok(Math.abs(hit.t-start-FINISHER.impact)<1e-7);assert.equal(hit.down,true);
  pass(s,.3,dt);assert.equal(s.finisher,null);assert.deepEqual(s.p,before,'lands on the existing safe floor');
  assert.equal(s.events.filter(e=>e.type==='foeDown').length,1);assert.equal(s.purse.drops.size,1);assert.equal(s.equipped,'bow');
 }
});
test('normal HP, hurt protection, bosses, a flying body and a facing shield never qualify',()=>{
 const s=fixture(),e=one(s,{x:10,y:7});assert.equal(canFinish(s,e),false);wound(s,e);assert.ok(canFinish(s,e));
 for(const patch of [{hp:2},{sentry:true},{guardian:true},{warden:true},{shove:{}},{hurtUntil:s.clock+.1},{kind:'guard',phase:'wind',face:'down'}])assert.equal(canFinish(s,{...e,...patch}),false);
 assert.equal(canFinish({...s,owned:['bow']},e),false);
 const protectedRun=fixture(),p=one(protectedRun,{x:10,y:7});hurtFoe(protectedRun,p,1,'up','staff');use(protectedRun);pass(protectedRun,.1);assert.equal(protectedRun.finisher,null);
});
test('only the earliest swept physical contact can start; walls, gaps and a foe behind do not create a finisher',()=>{
 const s=fixture('right'),e=one(s,{x:11,y:8});wound(s,e);
 const farther={...e,id:'farther',p:{x:11.2,y:8}},closer={...e,id:'closer',p:{x:10.8,y:8}};s.foes=[farther,closer];
 s.motion={dash:true,face:'right'};
 assert.equal(finishDashContact(s,{x:10,y:8},{x:10.6,y:8},e=>e.p,()=>true),false);
 s.leap={x:10,y:8};assert.equal(finishDashContact(s,{x:10,y:8},{x:10.6,y:8},e=>e.p,()=>false),false);s.leap=null;
 assert.ok(finishDashContact(s,{x:10,y:8},{x:10.6,y:8},e=>e.p,()=>false));assert.equal(s.finisher.id,'closer');
 interruptFinisher(s);s.foes=[{...e,p:{x:9.7,y:8}}];s.motion={dash:true,face:'right'};
 assert.equal(finishDashContact(s,{x:10,y:8},{x:10.4,y:8},e=>e.p,()=>false),false);
});
test('damage from another creature can interrupt the windup, freeing even a moving creature onto valid whole-cell navigation',()=>{
 for(const moving of [false,true]){
 const s=fixture(),e=one(s,{x:10,y:7});wound(s,e);use(s);for(let n=0;n<20&&!s.finisher;n++)tick(s,.005);
 if(moving){
  interruptFinisher(s);pass(s,.3);e.phase='step';e.to={x:9,y:7};e.since=s.clock-.1;e.until=s.clock+.9;s.dashReady=s.clock;
  use(s);for(let n=0;n<20&&!s.finisher;n++)tick(s,.005);
 }
 assert.ok(s.finisher);const hp=s.hp,f=s.finisher;
 if(moving)assert.ok(Math.abs(f.at.x-Math.round(f.at.x))>.01,'the interrupted capture really is between tile centers');
 const attacker={...e,id:'interruptor',hp:2,p:{x:9,y:8},kind:'stone',finishAt:undefined,phase:'strike',since:s.clock-.1,until:s.clock+1,strikeAt:s.clock-.1,targets:[position(s)],connected:false};
 s.foes.push(attacker);advanceField(s,s.clock-.01,position(s),()=>false,()=>assert.fail('nonlethal'),position(s),()=>false);
 assert.equal(s.hp,hp-1);assert.equal(s.finisher,null);assert.equal(e.finishAt,undefined);assert.equal(e.hp,1);assert.equal(s.cleared.has(e.id),false);
 assert.ok(!s.events.some(e=>e.type==='finishImpact'&&e.id===f.id));
 pass(s,.3);assert.equal(e.finishReturn,undefined);assert.ok(Number.isInteger(e.p.x)&&Number.isInteger(e.p.y));
 assert.ok(Number.isInteger(foePosition(e,s.clock).x)&&Number.isInteger(foePosition(e,s.clock).y));
 }
});
test('saving during windup never persists the action or an unearned reward; saving after contact keeps exactly one defeat',()=>{
 const s=fixture(),e=one(s,{x:10,y:7});wound(s,e);use(s);for(let n=0;n<20&&!s.finisher;n++)tick(s,.005);
 const before=progress(s),r=game(before);assert.equal(r.finisher,null);assert.deepEqual(r.p,before.p);assert.equal(r.cleared.has(e.id),false);assert.equal('finisher' in before,false);
 pass(s,.13);const after=progress(s),resumed=game(after);assert.equal(resumed.finisher,null);assert.equal(resumed.cleared.has(e.id),true);assert.deepEqual(progress(resumed),after);
 pass(s,.4);assert.equal(s.events.filter(e=>e.type==='foeDown').length,1);
});
test('a held direction can resume after landing, while tool switching does not change the captured staff animation',()=>{
 const s=fixture(),e=one(s,{x:10,y:7});wound(s,e);use(s);for(let n=0;n<20&&!s.finisher;n++)tick(s,.005);
 const f=s.finisher;equip(s,'staff');walk(s,'right');assert.equal(s.finisher,f);assert.equal(s.motion,null);
 pass(s,.4);tick(s,.1,'right');assert.equal(s.motion?.face,'right');assert.equal(s.equipped,'staff');
 const air=finisherPose(f,f.start+.06),impact=finisherPose(f,f.start+FINISHER.impact),settled=finisherPose(f,f.start+FINISHER.duration);
 assert.ok(air.lift>10);assert.ok(impact.lift<1e-6);assert.ok(Math.abs(impact.strike-1)<1e-6);assert.ok(settled.lift<1e-6);
});
test('hit pause consumes each actual event once, caps simultaneous contacts and gives armor/immune misses no pause',()=>{
 const seen=new WeakSet(),hit={type:'foeHit',cause:'staff'},down={type:'foeDown',cause:'finisher'},slam={type:'finishImpact'};
 assert.equal(contactPause([hit],seen),.032);assert.equal(contactPause([hit],seen),0);
 assert.equal(contactPause([hit,down,slam],seen),.065);assert.equal(contactPause([down,slam],seen),0);
 assert.equal(contactPause([{type:'guardBlock'},{type:'staffSwing'},{type:'foeHit',cause:'sling'}],seen),0);
});
test('an externally reset location or removed encounter cannot strand the transient animation or award a kill',()=>{
 for(const reset of ['location','encounter']){
  const s=fixture(),e=one(s,{x:10,y:7});wound(s,e);use(s);for(let n=0;n<20&&!s.finisher;n++)tick(s,.005);assert.ok(s.finisher);
  if(reset==='location')s.p={x:11,y:8};else s.foes=[];
  pass(s,.4);assert.equal(s.finisher,null);assert.equal(s.cleared.has(e.id),false);assert.equal(s.events.some(e=>e.type==='finishImpact'),false);
 }
});
