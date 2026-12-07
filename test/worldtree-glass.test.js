import test from 'node:test';
import {contactSword} from './helpers/worldtree-contact.js';
import assert from 'node:assert/strict';
import {game,progress,walk,tick,use,equip,interact,nearby,blocked,shoot} from '../worldtree-journey.js';
import {TREASURES} from '../worldtree-journey-world.js';
import {carriageX} from '../worldtree-glass.js';

const owned=TREASURES.map(o=>o.id);
function garden(p={x:17,y:10},equipped='crown',court={}){
 return game({v:1,scene:'palaceGarden',p,face:'right',owned,equipped,court:{glass:true,...court}});
}
function wait(s,time,dt=1/60){
 for(let left=time;left>1e-7;left-=dt)tick(s,Math.min(left,dt));
}
test('one crown reflection splits into two independent travelling rays; each glass pane keeps the light it actually receives',()=>{
 for(const dt of [1/144,1/30,.1]){
  const s=garden();assert.ok(use(s));let seen=false,passed=false;
  for(let i=0;i<6/dt;i++){
   tick(s,dt);
   if(s.leafRay&&s.ray){assert.equal(s.leafRay.x,19);assert.equal(s.ray.face,'right');assert.equal(s.leafRay.face,'up');seen=true;}
   if(s.leafRay&&s.leafRay.y<8.1)passed=true;
  }
  assert.ok(seen&&passed);assert.ok(s.court.east&&!s.court.north);assert.ok(blocked(s,{x:22,y:9}));
  assert.equal(s.focus,false,'a newly lit pane releases aiming so the next trolley adjustment is immediately walkable');
  assert.ok(walk(s,'right'));wait(s,.2,dt);assert.deepEqual(s.p,{x:18,y:10});
  const saved=progress(s),restored=game(saved);assert.equal(restored.focus,false);assert.equal(restored.leafRay,null);assert.ok(restored.court.east);
  const aligned=garden(undefined,'crown',{carriage:20,east:true});use(aligned);let early=false;
  for(let i=0;i<6/dt;i++){
   tick(aligned,dt);if(aligned.leafRay&&aligned.leafRay.y>8.55){assert.ok(!aligned.court.north);early=true;}
   if(aligned.court.procession)break;
  }
  assert.ok(early&&aligned.court.north&&aligned.court.east);assert.ok(!blocked(aligned,{x:22,y:9}));assert.ok(game(progress(aligned)).court.procession);
  assert.equal(aligned.focus,false);assert.equal(aligned.events.filter(e=>e.type==='crownRest').length,1);
  assert.ok(walk(aligned,'left'));wait(aligned,.2,dt);assert.deepEqual(aligned.p,{x:16,y:10},'the next direction walks without an extra tool press');
 }
});
test('the heavy trolley reserves both wheel positions in transit, can be pushed from either side, and saves the last notch it reached',()=>{
 for(const dt of [1/120,.1]){
  let s=garden({x:18,y:10},'sword');assert.equal(nearby(s).kind,'leafCart');assert.equal(nearby(s).useTool,'sword');interact(s);contactSword(s);assert.ok(s.prismMove);
  wait(s,.21,dt);assert.ok(carriageX(s)>19&&carriageX(s)<20);
  assert.ok(blocked(s,{x:19,y:10})&&blocked(s,{x:20,y:10}));walk(s,'right');assert.equal(s.motion,null);
  let r=game(progress(s));assert.equal(r.court.carriage,19);assert.equal(r.prismMove,null);
  wait(s,.35,dt);assert.equal(s.court.carriage,20);assert.ok(!blocked(s,{x:19,y:10}));assert.ok(blocked(s,{x:20,y:10}));
  s=garden({x:21,y:10},'sword',s.court);walk(s,'left');assert.ok(use(s));contactSword(s);wait(s,.52,dt);assert.equal(s.court.carriage,19);
  const wrong=garden({x:19,y:11},'bow');walk(wrong,'up');equip(wrong,'sword');assert.equal(walk(wrong,'up'),false);
  use(wrong);contactSword(wrong);assert.equal(wrong.prismMove,null);assert.match(wrong.message,/왼쪽이나 오른쪽/);
  const p=garden({x:18,y:10},'staff');shoot(p);assert.equal(p.inFlight.surface,'metal');assert.ok(p.inFlight.to.x<19);
 }
});
test('legacy completed windows and saves on the new moving apparatus recover, while an unearned or wrong-way reflection stays closed',()=>{
 const old=garden({x:18,y:11},'crown',{procession:true});assert.ok(old.court.east&&old.court.north&&old.court.procession);assert.equal(old.court.carriage,20);
 for(const p of [{x:19,y:10},{x:20,y:8}]){const s=garden(p);assert.notDeepEqual(s.p,p);assert.ok(!blocked(s,s.p));assert.equal(Math.abs(s.p.x-p.x)+Math.abs(s.p.y-p.y),1);}
 const bad=game({...progress(old),owned:owned.slice(0,-1)});assert.ok(!bad.court.east&&!bad.court.north&&!bad.court.procession);
 const wrong=garden();use(wrong);walk(wrong,'left');wait(wrong,8);assert.ok(!wrong.court.east&&!wrong.court.north);assert.equal(wrong.leafRay,null);
});
test('lowering the crown before its already-reflected light arrives does not interrupt the player’s deliberate walk',()=>{
 for(const dt of [1/120,.1]){
  const s=game({v:1,scene:'sunPorch',p:{x:13,y:8},face:'up',owned,equipped:'crown'});assert.ok(use(s));
  for(let t=0;t<8&&!s.ray?.turned;t+=dt)tick(s,dt);
  assert.ok(s.ray?.turned);assert.ok(use(s));assert.equal(s.focus,false);assert.ok(walk(s,'right'));
  for(let t=0;t<2&&!s.court.glass;t+=dt)tick(s,dt);
  assert.ok(s.court.glass);assert.deepEqual(s.p,{x:14,y:8});assert.equal(s.focus,false);
  assert.equal(s.events.some(e=>e.type==='crownRest'),false,'a manually lowered crown must not clear an unrelated movement input');
 }
});
