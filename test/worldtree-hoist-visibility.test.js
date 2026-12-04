import test from 'node:test';
import assert from 'node:assert/strict';
import {game,position,progress,walk,tick,blocked,interact,nearby} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {hoistOpacity,yardProp} from '../worldtree-yard-art.js';

const approach=()=>game({v:1,intro:3,scene:'works',p:{x:19,y:9},face:'down',owned:['staff'],equipped:'staff',hp:4,purse:{gold:4}});
const hoist=SCENES.works.props.find(o=>o.kind==='hoist'),x=hoist.x*32+16,y=hoist.y*32+27;
test('the actual rear approach reveals the body through the unchanged original lift cell, while its collision and inspection remain',()=>{
 const s=approach(),saved=progress(s);assert.ok(blocked(s,hoist));assert.equal(walk(s,'down'),false);assert.equal(nearby(s).kind,'hoist');
 const calls=[],stack=[],art={yard:{}},c={globalAlpha:.65,save(){stack.push(this.globalAlpha);},restore(){this.globalAlpha=stack.pop();},drawImage(...args){calls.push({args,alpha:this.globalAlpha});}};
 assert.equal(yardProp(c,s,art,hoist,x,y,position(s)),true);assert.equal(calls.length,1);assert.equal(calls[0].args[0],art.yard);
 assert.deepEqual(calls[0].args.slice(1),[96,96,96,96,577,267,94,94],'same whole original source, scale, pivot and painted rectangle');
 assert.ok(Math.abs(calls[0].alpha-.65*.4)<1e-12);assert.equal(c.globalAlpha,.65,'opacity never leaks into the next actor');assert.equal(stack.length,0);
 assert.deepEqual(progress(s),saved,'visibility cannot change the simulation or save');interact(s);assert.match(s.message,/발굴 유적/);assert.deepEqual(progress(s),saved);
});
test('the lift stays fully opaque when the head and torso are clear or Butter is in front of it',()=>{
 for(const p of [{x:19,y:8},{x:17,y:9},{x:21,y:9},{x:18,y:10},{x:19,y:11}])assert.equal(hoistOpacity(p,x,y),1,JSON.stringify(p));
 assert.equal(hoistOpacity(undefined,x,y),1);assert.equal(hoistOpacity({x:19,y:9},x,y),.4);
 const s=approach(),c={globalAlpha:1,save(){throw Error('unrelated props must retain their own painter');}},art={};
 assert.equal(yardProp(c,s,art,{kind:'not-a-yard-prop'},x,y),false);assert.equal(c.globalAlpha,1);
 assert.equal(yardProp(c,{...s,scene:'hub'},art,hoist,x,y),false);
});
test('fading follows the original continuous walk at 30, 60 and 120 Hz without consuming or mutating a frame',()=>{
 for(const hz of [30,60,120]){
  const s=game({...progress(approach()),p:{x:19,y:8}});assert.ok(walk(s,'down'));let prior=1,largest=0;
  while(s.motion){
   tick(s,1/hz);const saved=JSON.stringify(s),opacity=hoistOpacity(position(s),x,y);assert.equal(JSON.stringify(s),saved);
   assert.ok(opacity>=.4&&opacity<=prior+1e-12);largest=Math.max(largest,prior-opacity);prior=opacity;
  }
  assert.deepEqual(s.p,{x:19,y:9});assert.equal(prior,.4);assert.ok(largest<.24,'the interpolated walk softens the transition at '+hz+' Hz');
  const saved=progress(s);assert.equal(walk(s,'down'),false);assert.deepEqual(progress(s),saved);assert.ok(blocked(s,hoist));
 }
});
