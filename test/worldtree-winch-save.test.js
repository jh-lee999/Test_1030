import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,shoot,tick,blocked,nearby,interact,objective} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {PIN_FALL,openWinchCover} from '../worldtree-mine.js';

const prepared=(extra={})=>game({v:1,scene:'entry',p:{x:18,y:11},face:'up',owned:['staff'],equipped:'staff',rig:{exposed:true},...extra});
function pass(s,time,dt){for(let left=time;left>1e-8;left-=dt)tick(s,Math.min(dt,left));}

test('the actual pin impact is saved before its fall ends, without opening live collision early',()=>{
 const side=SCENES.entry.exits.find(e=>e.trace);
 for(const dt of [1/120,1/60,.08,.1]){
  const s=prepared();shoot(s);assert.equal(progress(s).rig.open,false,'a shot that has not landed cannot grant the latch');
  const revision=s.revision;
  for(let n=0;n<40&&s.pinAt===null;n++)tick(s,dt);
  assert.ok(Number.isFinite(s.pinAt));assert.ok(s.revision>revision,'the hit must flush autosave even while the player stands still');
  assert.equal(s.rig.open,false);assert.equal(blocked(s,side),true);assert.equal(s.revealed.has('entry'),false);
  const stamp=s.pinAt,saved=progress(s);assert.equal(saved.rig.open,true);assert.ok(saved.revealed.includes('entry'));
  assert.equal(s.rig.open,false);assert.equal(s.revealed.has('entry'),false,'serializing the settled result cannot mutate the live scene');
  assert.notEqual(nearby(s)?.useAttack,'sling');assert.match(objective(s),/셔터가 올라가면/);
  interact(s);assert.equal(s.pinAt,stamp);assert.match(s.message,/제동추가 내려가/);
  assert.equal(openWinchCover({...s,p:{x:19,y:11}},()=>{}),false);
  assert.equal(openWinchCover({...s,scene:'cache'},()=>{}),false);
  const resumed=game(saved);assert.equal(resumed.rig.open,true);assert.equal(blocked(resumed,side),false);
  pass(s,PIN_FALL-(s.clock-stamp)-.015,1/120);assert.equal(blocked(s,side),true);
  pass(s,.03,1/120);assert.equal(s.pinAt,null);assert.equal(blocked(s,side),false);
  assert.deepEqual(progress(resumed),progress(s),'early reload settles to the same whole result as letting the real fall finish');
 }
});

test('covered pins and missed shots cannot persist a released latch',()=>{
 for(const extra of [{rig:{exposed:false}},{face:'left'}]){
  const s=prepared(extra);shoot(s);pass(s,.4,1/60);const saved=progress(s);
  assert.equal(s.pinAt,null);assert.equal(saved.rig.open,false);assert.equal(saved.revealed.includes('entry'),false);
  assert.equal(game(saved).rig.open,false);
 }
});
