import test from 'node:test';
import assert from 'node:assert/strict';
import {game,gait,walk,tick,attack,quickBow,progress} from '../worldtree-journey.js';
import {butterWalk} from '../worldtree-walk-motion.js';
const pass=(s,t)=>{for(let left=t;left>1e-8;left-=1/120)tick(s,Math.min(left,1/120));};
const fixture=face=>game({v:1,scene:'works',p:{x:12,y:8},face,owned:['staff','bow','sword'],equipped:'staff'});
test('real cardinal walking animates the intact body without changing input, collision, save or paused phase',()=>{
 for(const face of ['up','right','down','left']){
  const s=fixture(face);assert.equal(butterWalk(s,gait(s)),null);assert.ok(walk(s,face));pass(s,.07);const old=structuredClone(s),saved=progress(s),pose=butterWalk(s,gait(s));
  assert.ok(pose&&pose.y<0&&pose.y>=-.45,'walking stays planted while retaining a small weight shift');assert.ok(Math.abs(pose.angle)<.06);assert.ok(Math.abs(pose.x)<1);
  for(let n=0;n<20;n++)assert.deepEqual(butterWalk(s,gait(s)),pose);assert.deepEqual(s,old);assert.deepEqual(progress(s),saved);
  pass(s,.07);assert.notDeepEqual(butterWalk(s,gait(s)),pose);pass(s,.15);assert.equal(butterWalk(s,gait(s)),null);assert.equal(s.motion,null);
 }
});
test('normal stop settles the visual offset, and blocking/action motion never invents a walking bounce',()=>{
 const s=fixture('right');walk(s,'right');pass(s,.151);const a=butterWalk(s,gait(s));assert.ok(a);pass(s,.04);const b=butterWalk(s,gait(s));assert.ok(Math.abs(b.y)<Math.abs(a.y));pass(s,.03);assert.equal(butterWalk(s,gait(s)),null);
 const fight=fixture('right');attack(fight);assert.equal(butterWalk(fight,{moving:true,phase:1}),null);
 const dash=fixture('right');quickBow(dash);assert.equal(butterWalk(dash,gait(dash)),null);
 for(const condition of ['glide','leap','finisher'])assert.equal(butterWalk({...fixture('up'),[condition]:{}},{moving:true,phase:1}),null);
});
