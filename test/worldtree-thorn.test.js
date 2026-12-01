import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,walk,tick,use,interact,equip,nearby,blocked,objective} from '../worldtree-journey.js';
import {forkPosition,hookable} from '../worldtree-thorn.js';
import {SCENES,TREASURES} from '../worldtree-journey-world.js';

const map=SCENES.heartwell;
function battle({x=11,y=10,hp=4,equipped='rope'}={}){
 const s=game({v:1,scene:'heartwell',p:{x,y},face:'up',owned:TREASURES.map(t=>t.id),equipped,
  veil:{stitches:3,hemmed:true,reached:true,latch:true},court:{met:true,glass:true,procession:true},
  witch:{ring:true,ties:['reeds','rootspan']},root:{altar:true,shown:true,valve:'north',cooled:true,crossed:true,marks:hp<=4?1:0},battleHp:hp});
 assert.equal(s.scene,'heartwell');return s;
}
function wait(s,seconds,dt=1/60){
 for(let left=seconds;left>.000001;left-=dt)tick(s,Math.min(left,dt));
}
function until(s,phase,dt=1/60){
 for(let i=0;i<12/dt;i++){if(s.uros?.phase===phase)return;tick(s,dt);}assert.fail('Expected '+phase+' from '+s.uros?.phase);
}
function step(s,face,dt){assert.equal(walk(s,face),true);wait(s,.175,dt);}
function toss(s,dt){
 s.uros.turn=3;until(s,'forkWind',dt);
}
test('the thrown fork locks its landing, travels, becomes solid and can be tied to the actual root on either side',()=>{
 for(const dt of [1/120,1/30,.1])for(const east of [false,true]){
  const s=battle();toss(s,dt);assert.deepEqual(s.uros.pin.at,s.p);
  step(s,east?'right':'left',dt);until(s,'forkAir',dt);wait(s,.26,dt);
  const flying=forkPosition(s);assert.ok(flying.y>6&&flying.y<10);
  until(s,'forkGround',dt);assert.equal(s.hp,5);assert.ok(blocked(s,{x:11,y:10}));
  assert.equal(hookable(s,map),false);assert.ok(use(s));assert.ok(!s.uros.pin.hooked);wait(s,.31,dt);
  assert.equal(walk(s,east?'left':'right'),false);assert.ok(hookable(s,map));assert.ok(use(s));
  assert.ok(s.uros.pin.hooked);assert.match(objective(s),/그루터기/);assert.equal(nearby(s)?.kind==='thornPost',false);
  const mid=game(progress(s));assert.equal(mid.uros.pin,null);assert.equal(mid.uros.hp,4);assert.ok(!blocked(mid,{x:11,y:10}));
  const side=east?'right':'left';for(let n=0;n<(east?3:1);n++)step(s,side,dt);
  step(s,'up',dt);assert.equal(nearby(s).kind,'thornPost');const post=nearby(s);
  if(east)use(s);else interact(s);assert.equal(s.uros.phase,'forkPull');
  const old={...s.uros.p};until(s,'stun',dt);assert.equal(s.uros.hp,3);assert.notDeepEqual(s.uros.p,old);
  assert.equal(Math.abs(s.uros.p.x-post.x)+Math.abs(s.uros.p.y-post.y),1);assert.ok(s.root.bound);
  const again=game(progress(s));assert.equal(again.uros.hp,3);assert.ok(again.root.bound);assert.equal(again.uros.pin,null);
 }
});
test('standing still takes one impact, cover intercepts the throw, and a broken lead retracts without dealing boss damage',()=>{
 for(const dt of [1/60,.1]){
  const hit=battle();toss(hit,dt);until(hit,'forkGround',dt);assert.equal(hit.hp,4);
  until(hit,'forkBack',dt);assert.equal(hit.hp,4);assert.ok(!blocked(hit,{x:11,y:10}));until(hit,'open',dt);assert.equal(hit.uros.hp,4);
  const behind=battle({x:7});toss(behind,dt);assert.notDeepEqual(behind.uros.pin.at,behind.p);until(behind,'forkGround',dt);assert.equal(behind.hp,5);
  const change=battle();toss(change,dt);step(change,'left',dt);until(change,'forkGround',dt);
  walk(change,'right');use(change);assert.ok(change.uros.pin.hooked);equip(change,'staff');wait(change,.1,dt);assert.equal(change.uros.phase,'forkBack');assert.ok(!change.root.bound);
  const late=battle();toss(late,dt);step(late,'left',dt);until(late,'forkGround',dt);walk(late,'right');use(late);
  assert.ok(late.uros.pin.hooked);wait(late,5.47,dt);assert.equal(late.uros.phase,'forkBack');assert.equal(late.uros.hp,4);
 }
});
test('a real crown reflection at half health cues the fork; tether damage at one heart completes the normal victory',()=>{
 for(const dt of [1/120,.1]){
  const s=battle({x:12,hp:5,equipped:'crown'});assert.ok(use(s));until(s,'stun',dt);assert.equal(s.uros.hp,4);
  equip(s,'rope');step(s,'left',dt);until(s,'forkWind',dt);assert.deepEqual(s.uros.pin.at,s.p);
  const end=battle({hp:1});toss(end,dt);step(end,'left',dt);until(end,'forkGround',dt);
  walk(end,'right');use(end);step(end,'left',dt);step(end,'up',dt);interact(end);until(end,'fall',dt);
  assert.ok(end.root.defeated);assert.equal(end.uros.pin,null);wait(end,1.6,dt);assert.equal(end.uros,null);
  assert.ok(game(progress(end)).root.defeated);
 }
});
