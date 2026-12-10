import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {game,progress,tick,quickBow,quickBowState,DASH_INPUT_BUFFER,equip,attack} from '../worldtree-journey.js';
import {STAFF} from '../worldtree-strikes.js';
import {finisherBearing} from '../worldtree-finisher-art.js';
const earned=JSON.parse(readFileSync(new URL('../docs/worldtree-quickbow173-earned.json',import.meta.url)));
const pass=(s,time,dt=1/60)=>{while(time>1e-8){const part=Math.min(time,dt);tick(s,part);time-=part;}};

test('a late dash press executes once after recovery; an early press reports waiting without changing the selected treasure',()=>{
 for(const dt of [1/120,1/60,1/30,.1]){
  const s=game(earned);s.face='left';s.dashReady=s.clock+DASH_INPUT_BUFFER-.001;
  const before=progress(s);assert.equal(quickBow(s,{feedback:true}),false);assert.ok(s.buffer?.dash);assert.equal(quickBowState(s).kind,'queued');
  pass(s,.65,dt);assert.deepEqual(s.p,{x:11,y:5});assert.equal(s.events.filter(e=>e.type==='dash').length,1);assert.equal(s.equipped,before.equipped);assert.equal(s.previous,before.previous);assert.equal(s.hp,before.hp);assert.deepEqual(progress(s).purse,before.purse);
  const end={...s.p};pass(s,1,dt);assert.deepEqual(s.p,end,'one press must not repeat on later cooldowns');assert.equal(s.buffer,null);
 }
 const s=game(earned),selected=s.equipped;s.dashReady=s.clock+.35;
 assert.equal(quickBow(s,{feedback:true}),false);assert.equal(s.buffer,null);assert.equal(s.equipped,selected);assert.match(s.message,/돌진 준비 중/);assert.ok(s.messageUntil>s.clock);
});
test('an explicit later tool change cancels a queued dash, and queued inputs never enter the saved game',()=>{
 const s=game(earned);s.dashReady=s.clock+.1;quickBow(s);
 const save=progress(s);assert.ok(!Object.hasOwn(save,'buffer'));assert.equal(game(save).buffer,null);
 assert.ok(equip(s,'staff'));pass(s,.8);assert.deepEqual(s.p,save.p);assert.equal(s.events.filter(e=>e.type==='dash').length,0);assert.equal(s.equipped,'staff');
});
test('Z followed immediately by V completes the deliberate windup and strike before its single queued dash',()=>{
 for(const dt of [1/120,1/60,.1]){
  const s=game(earned);s.face='left';assert.ok(attack(s));assert.equal(quickBow(s),false);assert.ok(s.buffer.dash);
  pass(s,STAFF.wind-.001,dt);assert.ok(s.melee);assert.equal(s.events.filter(e=>e.type==='dash').length,0);
  pass(s,.1,dt);const hit=s.events.find(e=>e.type==='staffSwing'),dash=s.events.find(e=>e.type==='dash');assert.ok(hit&&dash);assert.ok(hit.t<=dash.t);assert.equal(hit.t,STAFF.wind);assert.equal(s.equipped,earned.equipped);
 }
});
test('recovery and finisher constraints report their reason and keep the same short single-input buffer',()=>{
 const s=game(earned);s.recoveryUntil=s.clock+.4;
 assert.equal(quickBowState(s).label,'피격에서 회복 중');assert.equal(quickBow(s),false);assert.equal(s.buffer,null);
 s.recoveryUntil=s.clock+.1;assert.equal(quickBow(s),false);assert.ok(s.buffer.dash);
 const f=game(earned);f.finisher={start:0,wind:.12,face:'down'};f.clock=.1;assert.equal(quickBowState(f).label,'내려찍기 회수 중');assert.equal(quickBow(f),false);assert.equal(f.buffer,null);
 f.clock=.27;assert.equal(quickBow(f),false);assert.ok(f.buffer.dash);
});
test('gold finish cues follow the actual direction and unobstructed route; grey cues ask for a turn and never alter collision rules',()=>{
 const s=game(earned);s.scene='works';s.p={x:16,y:7};s.face='right';
 const e={id:'fixture',kind:'fork',hp:1,hurtAt:-1,hurtUntil:-1,phase:'rest',face:'up',p:{x:20.2,y:7}};
 s.foes=[e]; // The current-route cue reads actual members of this encounter.
 const before=structuredClone(s);assert.equal(finisherBearing(s,e,e.p),'aligned','the fourth dash segment is included');
 s.face='left';assert.equal(finisherBearing(s,e,e.p),'turn');s.face='right';assert.deepEqual(s,before);
 s.p={x:18,y:10};e.p={x:20,y:10};assert.equal(finisherBearing(s,e,e.p),'turn','the real hoist at19,10 blocks the route');
 e.hp=2;assert.equal(finisherBearing(s,e,e.p),null);e.hp=1;e.guardian=true;assert.equal(finisherBearing(s,e,e.p),null);
});
