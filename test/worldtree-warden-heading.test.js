import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceWarden} from '../worldtree-mist-warden.js';
import {foePosition} from '../worldtree-journey-combat.js';
import {DIRECTIONS,shift} from '../worldtree-world.js';
import {towards} from '../worldtree-facing.js';

// Synthetic, already committed two-hop fixtures. Native earned campaigns and
// rendered playback are checked separately; no live game state is assigned.
const names=['up','right','down','left'];
function fixture(first,second,fooled=true,repeat=false){
 const p={x:7,y:8},one=shift(p,...DIRECTIONS[first]),two=repeat?{...one}:shift(one,...DIRECTIONS[second]);
 const e={id:'mist-warden',kind:'pumpkin',warden:true,hp:4,face:first,p,targets:[one,two],tip:two,
  phase:'strike',since:2,until:2.92,strikeAt:2,fooled,locked:true,openBudget:0};
 return {s:{clock:2,events:[],foes:[e],p:{x:3,y:12},worn:true},e};
}
function advance(s,e,t){s.clock=t;advanceWarden(s,e,s.p,()=>false);}
function travelHeading(e,t){
 const a=foePosition(e,t-.0001),b=foePosition(e,t+.0001);
 return towards(b.x-a.x,b.y-a.y);
}

test('the Warden faces its actual second-hop travel in every clockwise and counterclockwise turn',()=>{
 for(let i=0;i<4;i++)for(const turn of [1,3]){
  const {s,e}=fixture(names[i],names[(i+turn)%4]),path=structuredClone(e.targets),origin={...e.p};
  for(const u of [.2,.6,.8,.99]){
   const t=2+.92*u,expected=travelHeading(e,t);advance(s,e,t);
   assert.equal(e.face,expected,`${names[i]} to ${names[(i+turn)%4]} at ${u}`);
   assert.deepEqual(e.targets,path);assert.deepEqual(e.p,origin);
   assert.equal(e.since,2);assert.equal(e.until,2.92);assert.equal(e.hp,4);assert.equal(e.openBudget,0);
  }
  assert.deepEqual(s.events,[]);
 }
});

test('late and coarse landing ticks retain the final hop heading through recovery and closing',()=>{
 for(let i=0;i<4;i++)for(const dt of [1/120,1/30,.2,1])for(const fooled of [false,true]){
  const second=names[(i+1)%4],{s,e}=fixture(names[i],second,fooled),end={...e.tip};
  for(let t=2;t<3.95&&e.phase==='strike';t+=dt)advance(s,e,t);
  assert.equal(e.phase,'resting');assert.equal(e.face,second);assert.deepEqual(e.p,end);
  assert.equal(e.openBudget,fooled?4:2);assert.ok(Math.abs(e.until-e.since-(fooled?2.25:1.55))<1e-10);
  assert.equal(s.events.filter(e=>e.type==='wardenLand').length,1);assert.equal(e.hp,4);
  advance(s,e,e.until+.01);assert.equal(e.phase,'rest');assert.equal(e.face,second);assert.deepEqual(e.p,end);
 }
});

test('straight hops, an in-place second hop and locked windup retain the committed heading',()=>{
 for(const first of names)for(const repeat of [false,true]){
  const {s,e}=fixture(first,first,true,repeat),path=structuredClone(e.targets);
  for(const u of [.2,.6,.9]){advance(s,e,2+.92*u);assert.equal(e.face,first);assert.deepEqual(e.targets,path);}
  const winding=fixture(first,names[(names.indexOf(first)+1)%4]);winding.e.phase='wind';
  advance(winding.s,winding.e,2.23);assert.equal(winding.e.face,first);assert.equal(winding.e.phase,'wind');
 }
});
