import test from 'node:test';
import assert from 'node:assert/strict';
import {HERO_PLANT,leapHeight,heroGroundShadow} from '../worldtree-hero-ground.js';
import {butterWalk} from '../worldtree-walk-motion.js';

test('a leap has the same height in four directions; normal walking never inherits the air offset',()=>{
 const s={leap:{x:10,y:8}},old=structuredClone(s);
 for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){
  assert.equal(leapHeight(s,{x:10,y:8}),0);
  assert.equal(leapHeight(s,{x:10+dx*2,y:8+dy*2}),13);
  assert.ok(Math.abs(leapHeight(s,{x:10+dx*4,y:8+dy*4}))<1e-10);
 }
 assert.deepEqual(s,old);assert.equal(leapHeight({}, {x:10,y:8}),0);assert.equal(HERO_PLANT,.8125);
 for(const face of ['down','left','right','up'])for(let phase=0;phase<16;phase+=.125){
  const p=butterWalk({face,motion:{},clock:1},{moving:true,phase});assert.ok(p.y>=-.45&&p.y<=0);
 }
});
test('contact shadow stays at the floor when the whole hero rises, without mutating game state',()=>{
 const draw=lift=>{const ellipses=[],c={globalAlpha:1,save(){},restore(){},beginPath(){},ellipse(...args){ellipses.push(args);},fill(){}};heroGroundShadow(c,200,300,lift);return {ellipses,alpha:c.globalAlpha};};
 const floor=draw(0),air=draw(13);assert.deepEqual(air.ellipses,floor.ellipses);assert.equal(floor.ellipses.length,3);assert.ok(air.alpha<floor.alpha);
 for(const [x,y,rx,ry]of floor.ellipses){assert.equal(x,200);assert.equal(y,301);assert.ok(rx>ry&&ry<4);}
});
