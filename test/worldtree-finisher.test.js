import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,attack,use,quickBow,tick,position,equip,walk,pressDirection} from '../worldtree-journey.js';
import {hurtFoe,advanceField,foePosition} from '../worldtree-journey-combat.js';
import {FINISHER,canFinish,finishDashContact,interruptFinisher,contactPause,finisherWind,finisherDuration} from '../worldtree-finisher.js';
import {finisherPose} from '../worldtree-finisher-art.js';
import {DIRECTIONS} from '../worldtree-world.js';
import {foeInvulnerable,FOE_HURT_SECONDS} from '../worldtree-foe-hurt.js';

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
test('normal HP, unattributed or extended protection, bosses, a flying body and a facing shield never qualify',()=>{
 const s=fixture(),e=one(s,{x:10,y:7});assert.equal(canFinish(s,e),false);wound(s,e);assert.ok(canFinish(s,e));
 for(const patch of [{hp:2},{sentry:true},{guardian:true},{warden:true},{shove:{},phase:'tumble'},{hurtUntil:s.clock+.1},{kind:'guard',phase:'wind',face:'down'}])assert.equal(canFinish(s,{...e,...patch}),false);
 assert.equal(canFinish({...s,owned:['bow']},e),false);
 for(const patch of [{hurtAt:undefined,hurtUntil:s.clock+.2},{hurtAt:s.clock,hurtUntil:s.clock+.6},{hurtAt:s.clock+.1,hurtUntil:s.clock+.1+FOE_HURT_SECONDS}])assert.equal(canFinish(s,{...e,...patch}),false);
});
test('an immediate real staff hit and dash joins the preparation, but damage and its pose wait for normal hurt protection in every direction',()=>{
 for(const dt of [1/120,1/30,.1])for(const [face,[dx,dy]]of Object.entries(DIRECTIONS)){
  const s=fixture(face),home={...s.p},e=one(s,{x:s.p.x+dx,y:s.p.y+dy});
  assert.ok(attack(s));pass(s,.14,dt);assert.equal(e.hp,1);assert.ok(foeInvulnerable(e,s.clock));const until=e.hurtUntil;
  assert.ok(quickBow(s));for(let i=0;i<20&&!s.finisher;i++)tick(s,.005);
  const f=s.finisher;assert.ok(f);assert.ok(finisherWind(f)>FINISHER.impact);assert.equal(e.hurtUntil,until,'preparation does not extend or cancel protection');
  pass(s,until-s.clock-.001,dt);assert.equal(e.hp,1);assert.equal(s.cleared.has(e.id),false);assert.equal(s.events.some(e=>e.type==='finishImpact'),false);
  assert.ok(foeInvulnerable(e,s.clock));assert.ok(finisherPose(f,s.clock).lift>0,'still above contact during protection');
  pass(s,.002,dt);assert.equal(e.hp,0);const impact=s.events.findLast(e=>e.type==='finishImpact');
  assert.ok(Math.abs(impact.t-until)<1e-7,'the actual damage waits for the original deadline');
  const pose=finisherPose(f,impact.t);assert.ok(pose.lift<1e-6);assert.ok(Math.abs(pose.strike-1)<1e-6);
  pass(s,.25,dt);assert.equal(s.finisher,null);assert.deepEqual(s.p,home);assert.equal(s.events.filter(e=>e.type==='foeDown').length,1);assert.equal(s.purse.drops.size,1);
 }
});
test('a queued finisher leaves other incoming hits unable to refresh or penetrate the original protection',()=>{
 const s=fixture(),e=one(s,{x:10,y:7});hurtFoe(s,e,1,'up','staff');const until=e.hurtUntil;use(s);pass(s,.10);assert.ok(s.finisher);
 for(const cause of ['staff','sling','collision'])hurtFoe(s,e,1,'up',cause);
 assert.equal(e.hp,1);assert.equal(e.hurtUntil,until);assert.equal(s.events.filter(e=>e.type==='foeHit').length,1);
 pass(s,until-s.clock-.001);assert.equal(e.hp,1);pass(s,.002);assert.equal(e.hp,0);assert.equal(s.events.filter(e=>e.type==='foeDown').length,1);
});
test('a grounded collateral or sling wound uses the same finish, without shortening hurt protection',()=>{
 for(const cause of ['collision','sling']){
  const s=fixture(),e=one(s,{x:10,y:7});hurtFoe(s,e,1,'up',cause);const until=e.hurtUntil;
  assert.equal(e.hp,1);assert.equal(canFinish(s,e),true);use(s);pass(s,.10);
  assert.ok(s.finisher);assert.equal(e.hp,1);assert.equal(e.hurtUntil,until);
  pass(s,until-s.clock-.001);assert.equal(e.hp,1);pass(s,.002);assert.equal(e.hp,0);
  assert.equal(s.events.filter(e=>e.type==='foeDown').length,1);
 }
});
test('a dash arriving near the protection deadline still keeps the original minimum preparation',()=>{
 const s=fixture(),e=one(s,{x:10,y:7});hurtFoe(s,e,1,'up','staff');pass(s,.36);assert.ok(foeInvulnerable(e,s.clock));const until=e.hurtUntil;use(s);
 for(let i=0;i<20&&!s.finisher;i++)tick(s,.005);const f=s.finisher;assert.ok(f);assert.ok(f.start<until);assert.equal(finisherWind(f),FINISHER.impact);
 pass(s,until-s.clock+.001);assert.equal(e.hp,1,'protection ending does not skip the downward preparation');
 pass(s,f.start+FINISHER.impact-s.clock+.001);assert.equal(e.hp,0);assert.ok(s.events.find(e=>e.type==='finishImpact').t>=until);
});
test('another creature can cancel extended preparation before damage without a kill or a protection reset',()=>{
 const s=fixture(),e=one(s,{x:10,y:7});hurtFoe(s,e,1,'up','staff');const until=e.hurtUntil;use(s);pass(s,.10);assert.ok(s.finisher);
 const attacker={...e,id:'interruptor',hp:2,p:{x:9,y:8},kind:'stone',finishAt:undefined,phase:'strike',since:s.clock-.1,until:s.clock+1,strikeAt:s.clock-.1,targets:[position(s)],connected:false};
 s.foes.push(attacker);advanceField(s,s.clock-.01,position(s),()=>false,()=>assert.fail('nonlethal'),position(s),()=>false);
 assert.equal(s.hp,4);assert.equal(s.finisher,null);assert.equal(e.hp,1);assert.equal(e.hurtUntil,until);assert.equal(s.cleared.has(e.id),false);assert.equal(s.purse.drops.size,0);
 pass(s,.13);assert.equal(e.finishReturn,undefined);assert.ok(Number.isInteger(e.p.x)&&Number.isInteger(e.p.y));
});
test('saving the extended preparation preserves only earned progress, and saving its eventual contact keeps one reward',()=>{
 const s=fixture(),e=one(s,{x:10,y:7});hurtFoe(s,e,1,'up','staff');use(s);pass(s,.10);assert.ok(s.finisher);
 const pending=progress(s),resume=game(pending);assert.equal(resume.finisher,null);assert.equal(resume.cleared.has(e.id),false);assert.deepEqual(progress(resume),pending);
 pass(s,e.hurtUntil-s.clock+.001);assert.equal(e.hp,0);const won=progress(s);assert.deepEqual(progress(game(won)),won);pass(s,.5);assert.equal(s.events.filter(e=>e.type==='foeDown').length,1);
});
test('a direction tap during longer preparation keeps the staff facing and resumes one ordinary step after the real landing',()=>{
 const s=fixture(),e=one(s,{x:10,y:7});hurtFoe(s,e,1,'up','staff');use(s);pass(s,.10);const f=s.finisher;assert.ok(f);
 assert.ok(pressDirection(s,'right','ArrowRight'));assert.equal(f.face,'up');assert.equal(s.motion,null);
 pass(s,f.start+finisherDuration(f)-s.clock+.2);assert.equal(s.finisher,null);assert.deepEqual(s.p,{x:11,y:8});assert.equal(s.turn,null);
 pass(s,.4);assert.deepEqual(s.p,{x:11,y:8});assert.equal(s.events.filter(e=>e.type==='foeDown').length,1);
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
test('every actual dash segment can finish a one-heart foe two, three or four tiles away without selecting it at launch',()=>{
 const starts={up:{x:12,y:9},down:{x:6,y:8},left:{x:14,y:8},right:{x:8,y:8}};
 for(const ready of [false,true])for(const dt of [1/120,1/30,.1])for(const [face,[dx,dy]]of Object.entries(DIRECTIONS))for(const distance of [1,2,3,4]){
  const home=starts[face],s=game({v:1,scene:'works',p:home,face,owned:['staff','bow'],equipped:'staff'});
  const e=one(s,{x:home.x+dx*distance,y:home.y+dy*distance});hurtFoe(s,e,1,face,'staff');e.until=99;
  if(ready)pass(s,.43);assert.ok(quickBow(s));assert.equal(s.finisher,null,'launch does not remotely grab a target');
  if(distance>1){tick(s,.001);assert.equal(s.finisher,null,'the first part of travel is ordinary dash');}
  for(let i=0;i<80&&!s.finisher;i++)tick(s,dt);
  const f=s.finisher;assert.ok(f,face+'/'+distance+'/'+ready+'/'+dt);
  assert.equal(f.id,e.id);assert.equal((f.home.x-home.x)*dx+(f.home.y-home.y)*dy,distance-1,'contact happens on the actual later segment');
  assert.ok(Math.hypot(f.from.x-f.at.x,f.from.y-f.at.y)<=FINISHER.radius+1e-7);
  pass(s,finisherWind(f)+.001,dt);assert.equal(e.hp,0);assert.equal(s.events.filter(e=>e.type==='finishImpact').length,1);
  pass(s,.25,dt);assert.equal(s.finisher,null);assert.deepEqual(s.p,f.home);
 }
});
test('the two swept bodies catch a moving foe crossing the route between frames, but not off-route or covered targets',()=>{
 const s=fixture('right'),e=one(s,{x:11,y:8});hurtFoe(s,e,1,'right','staff');s.clock=.1;s.motion={dash:true,face:'right'};
 const crossing=(_e,t)=>({x:10.5,y:7+20*t});
 assert.equal(finishDashContact(s,{x:10,y:8},{x:11,y:8},crossing,()=>true,0),false);
 assert.equal(finishDashContact(s,{x:10,y:8},{x:11,y:8},()=>({x:10.5,y:9}),()=>false,0),false);
 assert.ok(finishDashContact(s,{x:10,y:8},{x:11,y:8},crossing,()=>false,0));
 const f=s.finisher;assert.ok(f.at.y>7&&f.at.y<9);assert.ok(f.from.x>10&&f.from.x<11);
 assert.ok(Math.abs(Math.hypot(f.from.x-f.at.x,f.from.y-f.at.y)-FINISHER.radius)<1e-7);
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
