import test from 'node:test';
import assert from 'node:assert/strict';
import {game,walk,tick,attack,blocked,progress} from '../worldtree-journey.js';
import {foePosition,walkBodyInWay} from '../worldtree-journey-combat.js';
import {noticeFoe,pursuitStep} from '../worldtree-foe-awareness.js';
import {dist,same} from '../worldtree-world.js';

// Explicit geometry/combat fixtures. Native-input checks separately replay an
// entire actually earned room-entry save; these fixtures claim no earned play.
const point=(x,y)=>({x,y});
const fixture=(p=point(3,3))=>({clock:0,foes:[{hp:3,kind:'stone',p,phase:'rest',since:0,until:1}]});
const pass=(s,seconds)=>{for(let left=seconds;left>1e-8;left-=1/120)tick(s,Math.min(left,1/120));};

test('walking meets the live stone, turns to face it and can strike without treating its cell as a weapon-blocking wall',()=>{
 const s=game({v:1,scene:'hearth',p:point(10,6),face:'up',owned:['staff','bow'],equipped:'bow',water:{spring:true}}),stone=s.foes[0],before=progress(s);
 assert.deepEqual(stone.p,point(11,6));assert.equal(blocked(s,stone.p),false);
 assert.equal(walk(s,'right'),false);assert.deepEqual(s.p,before.p);assert.equal(s.motion,null);assert.equal(s.face,'right');
 assert.equal(s.hp,before.hp);assert.deepEqual(s.owned,before.owned);assert.equal(s.equipped,'bow');
 assert.ok(attack(s));pass(s,.13);assert.equal(stone.hp,2);assert.ok(s.events.some(e=>e.type==='foeHit'&&e.id===stone.id));
 assert.deepEqual(s.p,before.p);assert.equal(s.hp,before.hp);assert.equal(blocked(s,stone.p),false);
});
test('relative walking sweeps stop crossing and swaps even when both final cells are otherwise empty',()=>{
 const s=fixture(point(2,3)),stone=s.foes[0];Object.assign(stone,{phase:'step',to:point(3,3),until:.15});
 assert.equal(walkBodyInWay(s,point(3,3),point(2,3),.15),true);
 assert.equal(walkBodyInWay(s,point(3,3),point(3,2),.15),false,'perpendicular escape has enough physical clearance');
 Object.assign(stone,{p:point(2,2),to:point(2,3)});
 assert.equal(walkBodyInWay(s,point(1,3),point(2,3),.15),true,'two actors cannot choose one landing');
 assert.equal(walkBodyInWay(s,point(1,4),point(2,4),.15),false);
});
test('existing overlaps can be escaped, while a closer step, dead body and bow-launched body have distinct rules',()=>{
 const s=fixture();
 for(const to of [point(2,3),point(4,3),point(3,2),point(3,4)])assert.equal(walkBodyInWay(s,point(3,3),to,.15),false);
 assert.equal(walkBodyInWay(s,point(3.4,3),point(4.4,3),.15),false);
 assert.equal(walkBodyInWay(s,point(3.4,3),point(2.4,3),.15),true);
 s.foes[0].hp=0;assert.equal(walkBodyInWay(s,point(2,3),point(3,3),.15),false);
 s.foes[0].hp=3;s.foes[0].shove={};assert.equal(walkBodyInWay(s,point(2,3),point(3,3),.15),false,'a launched/stunned body keeps the existing follow-through');
});
test('enemy navigation reserves both ends of a player step without adding the player to its line-of-sight walls',()=>{
 const e={id:'bear',kind:'bear',hp:3,p:point(2,3),face:'right',ends:[point(2,3),point(2,5)],phase:'rest',until:1};
 const s={clock:0,p:point(4,3),motion:{from:point(4,3),to:point(3,3)},foes:[e],events:[]};
 const solid=p=>p.x<1||p.x>8||p.y<1||p.y>7;
 const plan=(actor,p,wall)=>dist(actor.p,p)===1&&!wall(p);
 noticeFoe(s,e,s.p);e.awareness.visible=true;
 const step=pursuitStep(s,e,solid,plan,foePosition,point(3.6,3));
 assert.ok(step);assert.ok(!same(step.to,s.p)&&!same(step.to,s.motion.to));
 assert.equal(solid(s.p),false);
 const adjacent=game({v:1,scene:'hearth',p:point(10,6),owned:['staff','bow'],water:{spring:true}});pass(adjacent,.84);
 assert.equal(adjacent.foes[0].phase,'wind');assert.ok(adjacent.foes[0].targets.some(p=>same(p,adjacent.p)),'the occupied target still receives the original attack tell');
});
