import test from 'node:test';
import assert from 'node:assert/strict';
import {game,walk,tick,attack,blocked,progress} from '../worldtree-journey.js';
import {foePosition,walkBodyInWay} from '../worldtree-journey-combat.js';
import {launchFoe} from '../worldtree-rebound.js';
import {pursuitStep} from '../worldtree-foe-awareness.js';

// Explicit model fixtures. The native check separately uses a whole earned
// lake checkpoint and the real weight/controls, without editing live actors.
const at=(x,y)=>({x,y});
const fixture=(p=at(10,6))=>game({v:1,scene:'hearth',p,owned:['staff','bow'],equipped:'bow',water:{spring:true}});
function pass(s,time,dt=1/120){for(let left=time;left>1e-8;left-=dt)tick(s,Math.min(left,dt));}
function launch(s){const e=s.foes[0];launchFoe(s,e,'right',foePosition(e,s.clock),p=>blocked(s,p),'staff');return e;}

test('a grounded knocked-down enemy blocks walking, faces the player and remains a valid melee target',()=>{
 for(const dt of [1/120,1/30,.09]){
  const s=fixture(at(14,5)),e=launch(s);assert.ok(walk(s,'down'));pass(s,.5,dt);
  assert.equal(e.phase,'stun');assert.deepEqual(e.p,at(15,6));const hp=e.hp;
  assert.equal(walk(s,'right'),false);assert.deepEqual(s.p,at(14,6));assert.equal(s.face,'right');assert.equal(blocked(s,e.p),false);
  pass(s,.4,dt); // Let the real collision's existing damage immunity expire.
  assert.ok(attack(s));pass(s,.16,dt);assert.ok(e.hp<hp);assert.deepEqual(s.p,at(14,6));
 }
});

test('an airborne landing is reserved even before the flight reaches it, while vacated takeoff ground stays free',()=>{
 const s=fixture(at(15,5)),e=launch(s);pass(s,.12);
 assert.equal(e.phase,'tumble');assert.equal(walk(s,'down'),false);assert.deepEqual(s.p,at(15,5));
 assert.equal(walkBodyInWay(s,at(11,5),at(11,6),.152),false,'following behind the launched body remains possible');
 assert.equal(walkBodyInWay(s,at(14,6),at(15,6),.152),true);
});

test('a knockback stops short of the player and both reserved ends of a player step without inventing a wall hit',()=>{
 for(const moving of [false,true]){
  const s=fixture(moving?at(15,5):at(15,6));
  if(moving)s.motion={from:at(15,5),to:at(15,6)};
  const before=progress(s),e=launch(s);
  assert.deepEqual(e.shove.end,at(14,6));assert.equal(e.shove.wall,null);assert.deepEqual(e.shove.home,e.shove.end);
  assert.equal(s.hp,before.hp);assert.deepEqual(progress(s).purse,before.purse);
 }
});

test('after getting up a surviving launched foe rejoins its ordinary combat at the landing rather than returning through the player',()=>{
 for(const dt of [1/120,1/30,.09]){
  const s=fixture(at(14,5)),e=launch(s),end={...e.shove.end};assert.deepEqual(end,at(15,6));assert.ok(walk(s,'down'));pass(s,1.35,dt);
  assert.equal(e.shove,null);assert.deepEqual(e.p,end);assert.equal(e.phase,'rest');assert.equal(s.hp,5);
  assert.ok(!s.events.some(e=>e.type==='hurt'));
  pass(s,.5,dt);assert.equal(e.phase,'wind');assert.ok(e.targets.some(p=>p.x===14&&p.y===6),'ordinary visible attack returns after recovery');
 }
});

test('a legacy overlap with a grounded stun still permits escape without allowing a closer step',()=>{
 const s=fixture(at(14,5)),e=launch(s);pass(s,.5);
 assert.equal(walkBodyInWay(s,at(15,6),at(15,5),.152),false);
 assert.equal(walkBodyInWay(s,at(14.6,6),at(14,6),.152),false);
 assert.equal(walkBodyInWay(s,at(14.6,6),at(15,6),.152),true);
});

test('a displaced survivor outside its leash can walk home while ordinary patrols keep their existing boundary',()=>{
 const e={id:'displaced',kind:'raider',hp:3,p:at(14,8),ends:[at(5,8)],awareness:{until:0,mode:'return'},phase:'rest'};
 const s={clock:0,p:at(2,8),foes:[e]},solid=p=>p.y!==8||p.x<5||p.x>14;
 for(let x=13;x>=5;x--){
  const step=pursuitStep(s,e,solid,()=>false,actor=>actor.p);assert.ok(step,'return remains connected after displacement');assert.deepEqual(step.to,at(x,8));e.p=step.to;
 }
 assert.equal(pursuitStep(s,e,solid,()=>false,actor=>actor.p),null);assert.equal(e.awareness,null);
 e.p=at(11,8);e.awareness={until:20,mode:'hunt',target:at(14,8),visible:false};
 assert.equal(pursuitStep(s,e,solid,()=>false,actor=>actor.p),null,'a normal patrol cannot extend the six-cell leash');
});
