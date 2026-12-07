import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,tick,use,walk,attack,blocked} from '../worldtree-journey.js';
import {foePosition,hurtFoe,staffStrike,prizeFor,advanceField} from '../worldtree-journey-combat.js';
import {MIST_WARDEN,WARDEN_HP,wardenOf,wardenPending,wardenOpen,wardenArmoured} from '../worldtree-mist-warden.js';
import {dashOpening,catchesRush} from '../worldtree-rebound.js';
import {FOE_HURT_SECONDS} from '../worldtree-foe-hurt.js';
import {sceneSheets} from '../worldtree-art-library.js';
import {maxHealth} from '../worldtree-health.js';
import {STAFF} from '../worldtree-strikes.js';
import {SCENES} from '../worldtree-journey-world.js';
import {litCells,observe} from '../worldtree-shroud.js';
import {nearbyToolMark} from '../worldtree-landmark-art.js';

// Combat rules use explicit fixtures; whole earned/native runs are separate.
const owned=['staff','bow','sword','rope','shroud'];
const make=(p={x:7,y:10},extra={})=>game({v:1,scene:'watchmere',p,face:'up',owned,equipped:'shroud',...extra});
function wait(s,seconds,dt=1/60){while(seconds>1e-8){const n=Math.min(seconds,dt);tick(s,n);seconds-=n;}}
function until(s,wanted,dt=1/60){const e=wardenOf(s);for(let i=0;i<1800&&e.phase!==wanted;i++)tick(s,dt);assert.equal(e.phase,wanted);return e;}

test('the regional foe starts only after the shroud and holds the visible ward, leaving both western exits usable',()=>{
 const early=make({x:5,y:13},{owned:owned.slice(0,4),equipped:'rope'});assert.equal(wardenOf(early),null);assert.ok(blocked(early,{x:10,y:9}));
 const s=make(),e=wardenOf(s);assert.equal(e.id,MIST_WARDEN);assert.equal(e.hp,WARDEN_HP);assert.equal(e.spec.row,3);
 assert.ok(use(s));assert.ok(s.worn);assert.ok(blocked(s,{x:10,y:8}));assert.equal(s.veil.reached,false);assert.equal(s.veil.latch,false);
 for(const [p,face,scene] of [[{x:3,y:9},'left','reedgate'],[{x:5,y:13},'down','dyeYard']]){
  const retreat=make(p);assert.ok(walk(retreat,face));wait(retreat,.3);assert.equal(retreat.scene,scene);assert.equal(retreat.cleared.has(MIST_WARDEN),false);
 }
 assert.ok(sceneSheets(s).includes('small'));assert.equal(prizeFor(MIST_WARDEN).gold,3);
 const gate=make({x:9,y:8});assert.equal(nearbyToolMark(gate),null,'the held gate must not promise that the shroud alone opens it');gate.cleared.add(MIST_WARDEN);assert.equal(nearbyToolMark(gate).id,'shroud');
});
test('after aim lock neither a real dodge nor damage changes the committed two floor landings',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=make(),e=until(s,'wind',dt);wait(s,.52,dt);assert.ok(e.locked);assert.equal(e.fooled,false);
  const chosen=structuredClone(e.targets),due=e.until;assert.ok(walk(s,'right'));wait(s,.18,dt);assert.equal(hurtFoe(s,e,2,'up','staff'),true);
  assert.equal(e.hp,8);assert.equal(e.until,due);assert.deepEqual(e.targets,chosen);until(s,'strike',dt);
  for(let u=0;u<=1;u+=.01){const p=foePosition(e,e.since+u*(e.until-e.since));assert.equal(blocked(s,{x:Math.round(p.x),y:Math.round(p.y)}),false);}
  until(s,'resting',dt);assert.deepEqual(e.p,chosen[1]);assert.equal(s.hp,maxHealth(s));assert.equal(e.openBudget,2);
 }
});
test('the actual two landing clocks match the visible hops, including a long frame',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=make({x:7,y:9}),e=until(s,'strike',dt),start=s.clock;
  wait(s,e.spec.attack*.41,dt);assert.equal(s.hp,maxHealth(s),'no early hit while the first hop is airborne');
  wait(s,e.spec.attack*.13,dt);assert.equal(s.hp,maxHealth(s)-1);assert.ok(s.clock>start);assert.ok(e.connected);
  wait(s,e.spec.attack,dt);assert.equal(s.hp,maxHealth(s)-1,'the second landing does not duplicate a connected hit');
 }
});
test('a moving player is swept only over the real landing window, not the whole flight or just the frame endpoint',()=>{
 for(const [fromTime,toTime,expected] of [[.1,.3,false],[.36,.54,true]]){
  const s=make(),e=wardenOf(s);s.foes=[e];Object.assign(e,{phase:'strike',since:0,until:.92,strikeAt:0,targets:[{x:7,y:9},{x:7,y:9}],tip:{x:7,y:9},connected:false});
  s.clock=toTime;advanceField(s,fromTime,{x:8.1,y:9},p=>blocked(s,p),()=>assert.fail('not lethal'),{x:6.1,y:9});
  assert.equal(s.hp,maxHealth(s)-Number(expected));assert.equal(e.connected,expected);
 }
});
test('stationary worn concealment shifts the locked landings away and earns a longer two-hit opening',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=make();assert.ok(use(s));const e=until(s,'wind',dt);wait(s,.52,dt);
  assert.ok(e.fooled);assert.ok(e.locked);assert.ok(e.targets.every(p=>Math.hypot(p.x-s.p.x,p.y-s.p.y)>=1.4));
  until(s,'resting',dt);assert.equal(e.openBudget,4);assert.ok(e.until-e.since>2);assert.equal(s.hp,maxHealth(s));
  const target=foePosition(e,s.clock);s.face=target.x>s.p.x?'right':'left';assert.ok(attack(s));wait(s,STAFF.wind+.001,dt);
  assert.equal(s.worn,false,'a real staff swing still opens the cloak');assert.equal(e.hp,6);assert.equal(e.openBudget,2);
  const hurtUntil=e.hurtUntil;staffStrike(s,s.p,s.face,p=>blocked(s,p));assert.equal(e.hp,6);assert.equal(e.hurtUntil,hurtUntil);
  wait(s,FOE_HURT_SECONDS,dt);assert.ok(attack(s));wait(s,STAFF.wind+.001,dt);assert.equal(e.hp,4);assert.equal(e.openBudget,0);
  wait(s,FOE_HURT_SECONDS,dt);assert.equal(wardenOpen(e),false);assert.ok(wardenArmoured(e));hurtFoe(s,e,99,'up','collision');assert.equal(e.hp,4,'one confused opening cannot be stunlocked to death');
 }
});
test('moving cloth and point-blank cloth do not manufacture the concealment opening',()=>{
 for(const mode of ['moving','near']){
  const s=make(mode==='near'?{x:7,y:9}:{x:7,y:10}),e=until(s,'wind');use(s);wait(s,.45);
  if(mode==='moving')assert.ok(walk(s,'right'));
  wait(s,.08);assert.equal(e.locked,true);assert.equal(e.fooled,false);
 }
});
test('a connected landing steps off the player before the next aim, instead of becoming inert armour',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=make({x:7,y:9}),e=until(s,'resting',dt);assert.deepEqual(e.p,s.p);const hp=s.hp;
  until(s,'step',dt);wait(s,.42,dt);assert.notDeepEqual(e.p,s.p);until(s,'wind',dt);assert.equal(s.hp,hp);
 }
});
test('the bound physical cloth shadows the entire western combat bank in both light paint and detection, then releases immediately for the original stealth',()=>{
 const map=SCENES.watchmere,p={x:9,y:9};let at=null;
 for(let t=2;t<24;t+=1/12){
  const plain=litCells(map,t,null),bound=litCells(map,t,null,true);
  if(plain.some(l=>l.lit.some(q=>q.x===p.x&&q.y===p.y))&&at===null)at=t;
  assert.ok(bound.every(l=>l.lit.every(q=>q.x>=10)),'no painted light crosses the tied curtain onto western floor');
 }
 assert.notEqual(at,null,'the old cone really reaches this western edge');
 // Stand inside that 12 Hz sample, rather than the floating-point boundary
 // just before it (the real observer deliberately quantizes its light fan).
 const s=make(p);s.clock=at+.001;observe(s,map,p,.3,()=>{});assert.equal(s.exposure,0);assert.ok(s.watches.every(l=>l.lit.every(q=>q.x>=10)));
 s.cleared.add(MIST_WARDEN);observe(s,map,p,.3,()=>{});assert.ok(s.exposure>0,'the real gaze resumes at the same clock after release');assert.ok(s.watches.some(l=>l.lit.some(q=>q.x===p.x&&q.y===p.y)),'the cached cone also releases in the same beat');
});
test('armour rejects ordinary counters, bow launches and collisions while open hits retain the approved immunity',()=>{
 const s=make({x:7,y:9}),e=until(s,'wind');wait(s,.9);assert.equal(catchesRush(e,s.clock),false);assert.equal(dashOpening(e,s.clock,'up'),false);
 staffStrike(s,s.p,'up',p=>blocked(s,p));assert.equal(e.shove,undefined);assert.equal(e.hp,8);
 hurtFoe(s,e,99,'up','collision');assert.equal(e.hp,8);until(s,'resting');
 assert.equal(dashOpening(e,s.clock,'up'),false);hurtFoe(s,e,1,'up','sling');assert.equal(e.hp,7);assert.equal(e.openBudget,1);
 wait(s,FOE_HURT_SECONDS-.001);hurtFoe(s,e,2,'up','staff');assert.equal(e.hp,7);assert.equal(e.openBudget,1);
 wait(s,.002);hurtFoe(s,e,2,'up','staff');assert.equal(e.hp,6);assert.equal(e.openBudget,0);
});
test('current-room HP resumes strictly, while missing or invalid HP cannot grant a win or change other saves',()=>{
 const s=make();use(s);until(s,'resting');const e=wardenOf(s);hurtFoe(s,e,2);const raw=progress(s),next=game(raw);
 assert.equal(raw.wardenHp,6);assert.equal(wardenOf(next).hp,6);assert.deepEqual(progress(next),raw);
 for(const value of [undefined,null,0,-1,9,2.5,'4',true]){
  const restored=game({...raw,wardenHp:value});assert.equal(wardenOf(restored).hp,8);assert.equal(restored.cleared.has(MIST_WARDEN),false);
 }
 const elsewhere=game({...raw,scene:'dyeYard',p:{x:6,y:3}});assert.ok(!Object.hasOwn(progress(elsewhere),'wardenHp'));
 const early=game({v:1,owned:['staff'],scene:'hub',p:{x:2,y:8}});assert.ok(!Object.hasOwn(progress(early),'wardenHp'));assert.equal(early.veil.guardianPassed,undefined);
});
test('true defeat resets the live encounter, while an earned emergency dose keeps the exact fight running',()=>{
 for(const charged of [false,true]){
  const s=make({x:7,y:9},{checkpoint:{x:3,y:9},hp:1,witch:{medicine:true,ties:['west','east','reeds']},relief:{at:22,u:0,...(charged?{flask:'full'}:{})}}),e=wardenOf(s);
  e.phase='resting';e.openBudget=2;hurtFoe(s,e,2);assert.equal(e.hp,6);e.phase='rest';e.until=s.clock;
  const before=progress(s);for(let n=0;n<600&&!s.events.some(e=>e.type===(charged?'flaskSave':'recover'));n++)tick(s,1/60);
  if(charged){
   assert.equal(s.relief.flask,'empty');assert.equal(s.hp,2);assert.equal(wardenOf(s),e);assert.equal(e.hp,6);assert.deepEqual(s.p,before.p);assert.deepEqual(s.checkpoint,before.checkpoint);
  }else{
   assert.ok(s.events.some(e=>e.type==='recover'));assert.equal(wardenOf(s).hp,8);assert.equal(s.hp,maxHealth(s));assert.deepEqual(s.p,s.checkpoint);
  }
  assert.equal(s.cleared.has(MIST_WARDEN),false);assert.equal(s.veil.latch,false);
 }
});
test('old saves already through the cloth ward keep their passage without receiving a victory, reward or reached flag',()=>{
 for(const p of [{x:10,y:8},{x:18,y:9}]){
  const s=make(p,{worn:true});assert.equal(s.veil.guardianPassed,true);assert.equal(wardenOf(s),null);assert.equal(s.veil.reached,false);assert.equal(s.veil.latch,false);
  assert.equal(s.cleared.has(MIST_WARDEN),false);assert.equal(s.purse.gold,0);assert.deepEqual(s.p,p);assert.deepEqual(progress(game(progress(s))),progress(s));
 }
 const invalid=make({x:9,y:8},{owned:owned.slice(0,4),veil:{guardianPassed:true}});assert.equal(invalid.veil.guardianPassed,undefined);
 for(const p of [{x:10,y:4},{x:11,y:9},{x:16,y:8},{x:18.5,y:9}]){
  const bad=make(p,{worn:true});assert.equal(bad.veil.guardianPassed,undefined,'invalid old footpoint cannot waive the fight');
 }
 const already=make({x:18,y:9},{cleared:[MIST_WARDEN]});assert.equal(already.veil.guardianPassed,undefined);assert.equal(wardenPending(already),false);
});
test('victory opens the binding once, restores only current max health, and survives the original eastward progression',()=>{
 const s=make(),e=wardenOf(s),cap=maxHealth(s);s.hp=1;
 // Four genuine separate recovery contacts; no overlapping damage calls.
 for(let n=0;n<4;n++){
  e.phase='resting';e.openBudget=2;hurtFoe(s,e,2,'up','staff');s.clock+=FOE_HURT_SECONDS;
 }
 assert.equal(e.hp,0);assert.equal(s.hp,cap);assert.equal(maxHealth(s),cap);assert.equal(s.cleared.has(MIST_WARDEN),true);
 assert.ok(s.watchGrace>s.clock,'the released eye gives a short victory recovery before watching again');
 assert.equal(s.purse.drops.size,1);assert.equal(s.purse.gold,0);assert.equal(s.veil.latch,false);assert.equal(s.veil.reached,false);
 assert.ok(blocked(s,{x:10,y:9}));use(s);assert.equal(blocked(s,{x:10,y:9}),false);
 const raw=progress(s),next=game(raw);assert.equal(wardenOf(next),null);assert.equal(wardenPending(next),false);assert.deepEqual(progress(next),raw);
 assert.equal(hurtFoe(s,e,99),false);assert.equal(s.events.filter(e=>e.type==='wardenFall').length,1);assert.equal(s.purse.drops.size,1);
});
