import test from 'node:test';
import assert from 'node:assert/strict';
import {game,quickBow,tick} from '../worldtree-journey.js';
import {foePosition} from '../worldtree-journey-combat.js';
import {finisherBearing} from '../worldtree-finisher-art.js';
import {DIRECTIONS} from '../worldtree-world.js';

// Constructed offline model fixtures, not an earned browser encounter. These
// local actors never replace or reseed either continuing native profile.
const starts={up:{x:12,y:9},down:{x:6,y:8},left:{x:14,y:8},right:{x:8,y:8}};
const opposite={up:'down',down:'up',left:'right',right:'left'};
function fixture(face,blocked){
 const s=game({v:1,scene:'works',p:starts[face],face,owned:['staff','bow','sword','rope'],equipped:'rope'});
 const template=structuredClone(s.foes[0]),[dx,dy]=DIRECTIONS[face];
 const actor=(id,distance,hp)=>{
  const p={x:s.p.x+dx*distance,y:s.p.y+dy*distance};
  return {...structuredClone(template),id,hp,p,ends:[{...p},{...p}],phase:'rest',since:0,until:99,face:opposite[face],targets:[],tip:null,shove:null,hurtAt:-2,hurtUntil:-1,hitAt:-2};
 };
 const first=actor('cue-first-body',2,blocked?2:1),rear=actor('cue-rear-body',4,blocked?1:2);
 if(blocked){first.kind='guard';first.phase='wind';}
 s.foes=[first,rear];return {s,first,rear};
}
function pass(s,seconds){for(let left=seconds;left>1e-8;left-=1/240)tick(s,Math.min(left,1/240));}

test('a nearer facing shield prevents an aligned finish cue behind it, just as the actual dash stops at that body',()=>{
 for(const face of Object.keys(starts)){
  const {s,rear}=fixture(face,true),before=structuredClone(s);
  const cue=finisherBearing(s,rear,foePosition(rear,s.clock));
  assert.deepEqual(s,before,'reading the cue changes no local state');
  assert.ok(quickBow(s));pass(s,.4);
  assert.equal(s.events.some(e=>e.type==='finishWind'),false,face+' actual shield contact cannot capture the rear foe');
  assert.equal(rear.hp,1,face+' rear foe remains alive');
  assert.notEqual(cue,'aligned',face+' do not advertise the finish through the nearer shield');
 }
});

test('a first one-heart body still gets the aligned cue and actual capture in all four directions, without query writes',()=>{
 for(const face of Object.keys(starts)){
  const {s,first}=fixture(face,false),before=structuredClone(s);
  assert.equal(finisherBearing(s,first,foePosition(first,s.clock)),'aligned',face);
  assert.deepEqual(s,before,'the current-direction query is read only');
  assert.ok(quickBow(s));
  for(let n=0;n<100&&!s.finisher;n++)tick(s,1/240);
  assert.equal(s.finisher?.id,first.id,face+' actual first supported capture agrees');
 }
});
