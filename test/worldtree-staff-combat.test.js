import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,attack,shoot,use,walk,tick,interact,nearby} from '../worldtree-journey.js';
import {STAFF,SLING_RECOVERY,staffReach} from '../worldtree-strikes.js';
import {staffPose} from '../worldtree-staff-melee-art.js';
import {DIRECTIONS} from '../worldtree-world.js';
import {SENTRY} from '../worldtree-sentry.js';

const kit=['staff','bow'],make=(p={x:13,y:8},face='left')=>game({v:1,scene:'highpass',p,face,owned:kit,equipped:'bow'});
function pass(s,time,dt=1/60){for(let left=time;left>1e-8;left-=dt)tick(s,Math.min(dt,left));}
function actor(s,p,phase='rest'){
 const e=s.foes[0];s.foes=[e];Object.assign(e,{p,ends:[p,p],phase,since:s.clock,until:99});return e;
}
test('the unchanged staff hits once at the visible contact in all four directions, including long frames',()=>{
 for(const dt of [1/120,1/30,.1])for(const [face,[dx,dy]] of Object.entries(DIRECTIONS)){
  const s=make(undefined,face),e=actor(s,{x:s.p.x+dx,y:s.p.y+dy}),hp=e.hp,light=s.lanternOn;
  assert.ok(attack(s));assert.equal(shoot(s),false);assert.equal(s.equipped,'bow');
  pass(s,STAFF.wind-.001,dt);assert.equal(e.hp,hp);
  pass(s,.002,dt);assert.equal(e.hp,hp-1);assert.equal(s.events.findLast(e=>e.type==='staffSwing').t,STAFF.wind);
  assert.ok(Math.abs(staffPose(s.melee,STAFF.wind).sweep)<1e-9,'the weapon crosses its aim at the same instant');
  pass(s,.30,dt);assert.equal(e.hp,hp-1);assert.ok(s.melee,'the body keeps its recovery stance before the original deadline');assert.equal(s.lanternOn,light);
  pass(s,.02,dt);assert.equal(s.melee,null);assert.equal(e.hp,hp-1);
  assert.equal(game(progress(s)).equipped,'bow');assert.equal(game(progress(s)).melee,null);
 }
});
test('a sweep reaches the front arc but not a back, a distant foe or a closed corner',()=>{
 assert.ok(staffReach({x:1,y:1},{x:2,y:2},'right',()=>false));
 for(const p of [{x:0,y:1},{x:3,y:1},{x:1,y:2}])assert.equal(staffReach({x:1,y:1},p,'right',()=>false),false);
 assert.equal(staffReach({x:1,y:1},{x:2,y:2},'right',p=>p.x===2&&p.y===1),false);
 const back=make(undefined,'right'),e=actor(back,{x:12,y:8});attack(back);pass(back,.3);assert.equal(e.hp,4);
 const cancel=make({x:13,y:8},'left'),other=actor(cancel,{x:12,y:8});attack(cancel);use(cancel);pass(cancel,.5);
 assert.equal(other.hp,3,'the old swing is cancelled; the physical dash deals its own single hit');
 assert.equal(cancel.events.filter(e=>e.type==='foeHit'&&e.cause==='staff').length,0);
 assert.equal(cancel.events.filter(e=>e.type==='foeHit'&&e.cause==='bow').length,1);
});
test('ranged shots are deliberate low-damage utility and cannot repeatedly stun or launch a charging foe',()=>{
 const s=make({x:13,y:8},'left'),e=actor(s,{x:11,y:8},'wind');e.face='right';e.tip={x:14,y:8};e.targets=[e.tip];e.until=1;
 assert.ok(shoot(s));pass(s,.2);assert.equal(e.hp,3);assert.equal(e.phase,'wind');assert.equal(e.shove,undefined);
 assert.equal(shoot(s),false);assert.equal(attack(s),false);pass(s,SLING_RECOVERY-.19);assert.ok(shoot(s));
 const open=make({x:13,y:8},'left'),enemy=actor(open,{x:11,y:8},'resting');shoot(open);pass(open,.2);assert.equal(enemy.hp,3,'a distant opening is one damage');
 const close=make({x:13,y:8},'left'),weak=actor(close,{x:12,y:8},'resting');attack(close);pass(close,.2);assert.equal(weak.hp,2,'a close opening rewards the staff');
});
test('a close timed staff counter, instead of an ordinary distant stone, can turn a real charge back',()=>{
 const s=make({x:13,y:8},'left'),e=actor(s,{x:12,y:8},'wind');e.face='right';e.tip={x:14,y:8};e.targets=[e.tip];e.until=.24;
 attack(s);pass(s,.13);assert.equal(e.phase,'tumble');assert.ok(e.shove);assert.equal(s.events.findLast(e=>e.type==='rebound').cause,'staff');
});
test('device prompts use the same actual ranged shot and queued requests cancel when leaving the sight line',()=>{
 for(const leave of [false,true]){
  const s=game({v:1,scene:'entry',p:{x:18,y:11},face:'up',owned:['staff'],rig:{exposed:true}});
  attack(s);assert.equal(nearby(s)?.useAttack,'sling');interact(s);assert.ok(s.buffer?.shot);
  if(leave)walk(s,'right');pass(s,1.4);assert.equal(s.rig.open,!leave);assert.equal(s.buffer,null);
 }
 const empty=game();assert.equal(attack(empty),false);
 for(const high of [false,true]){
  const s=game({v:1,scene:'rainStacks',p:{x:12,y:high?6:10},face:'up',owned:['staff','bow','sword'],water:{rubble:true},archive:{high}});
  assert.equal(nearby(s)?.useAttack,'sling');interact(s);pass(s,.25);assert.ok(s.ferryTrip);assert.equal(s.ferryTrip.to,high?10:6);
 }
});
test('holding the staff point-blank without evading still loses to the foundry burst',()=>{
 const s=game({v:1,scene:'serviceHall',p:{x:12,y:8},face:'up',owned:['staff','bow'],equipped:'bow'});
 for(let t=0;t<30&&s.recoveryUntil<=s.clock;t+=1/60){attack(s);tick(s,1/60);}
 assert.ok(s.recoveryUntil>s.clock);assert.ok(!s.cleared.has(SENTRY));assert.equal(s.hp,5);
});
