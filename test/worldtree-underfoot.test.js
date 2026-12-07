import test from 'node:test';
import {contactSword} from './helpers/worldtree-contact.js';
import assert from 'node:assert/strict';
import {game,progress,walk,tick,use,attack,shoot,interact,nearby,blocked,exitLocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {clearAim} from '../worldtree-patrol.js';

// Rule fixtures; native evidence separately uses whole actually earned saves.
const tools=['staff','bow','sword','rope','shroud'];
const make=(extra={})=>game({v:1,scene:'hub',p:{x:17,y:5},face:'left',owned:tools,equipped:'shroud',...extra});
function wait(s,seconds,dt=1/60){while(seconds>1e-8){const n=Math.min(seconds,dt);tick(s,n);seconds-=n;}}
function step(s,face,dt=1/60){assert.ok(walk(s,face));wait(s,.3,dt);}
const blade=SCENES.hub.props.find(o=>o.kind==='grass'&&o.x===16&&o.y===5);

test('ordinary walking and a real bow dash part low grass without harvesting, currency or an unwanted equipment change',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=make({owned:['staff'],equipped:'staff'}),old=progress(s);step(s,'left',dt);assert.deepEqual(s.p,{x:16,y:5});
  assert.equal(s.purse.gold,old.purse.gold);assert.equal(s.purse.cut.size,0);assert.equal(s.purse.gathered.size,0);assert.equal(s.equipped,'staff');
  const dash=make({p:{x:18,y:5},owned:['staff','bow'],equipped:'bow'});assert.ok(use(dash));wait(dash,.6,dt);assert.deepEqual(dash.p,{x:14,y:5});
  assert.equal(dash.purse.cut.size,0);assert.equal(dash.purse.gold,0);assert.equal(dash.events.some(e=>e.type==='snip'),false);
 }
});
test('staff, auxiliary sling and standing on a patch do not replace the acquired Sword harvest',()=>{
 const s=make({owned:['staff'],equipped:'staff'});step(s,'left');attack(s);wait(s,.3);shoot(s);wait(s,.9);interact(s);use(s);wait(s,.3);
 assert.equal(s.purse.cut.size,0);assert.equal(s.purse.gathered.size,0);assert.equal(s.purse.gold,0);assert.equal(nearby(s)?.useTool,undefined);
});
test('the owned Sword can harvest underfoot once at contact, with a real pickup and exact reload',()=>{
 let s=make();step(s,'left');const old=progress(s),action=nearby(s);assert.equal(action.useTool,'sword');assert.match(action.label,/발밑/);assert.equal(s.purse.gold,0);
 interact(s);assert.ok(!s.purse.cut.has(blade.id));contactSword(s);assert.ok(s.purse.cut.has(blade.id));assert.ok(s.purse.gathered.has(blade.id));assert.equal(s.purse.gold,2);assert.equal(s.equipped,'sword');assert.equal(s.previous,old.equipped);
 assert.deepEqual(s.p,{x:16,y:5});assert.equal(s.events.filter(e=>e.type==='snip').length,1);assert.equal(s.events.filter(e=>e.type==='coin').length,1);
 const saved=progress(s);s=game(saved);assert.deepEqual(progress(s),saved);use(s);wait(s,.4);interact(s);step(s,'left');step(s,'right');assert.equal(s.purse.gold,2);assert.equal(s.purse.gathered.size,1);
});
test('an uncut underfoot save restores the same ground point and possessions, while a living body still stops walking',()=>{
 const s=make();step(s,'left');const raw=progress(s),restored=game(raw);assert.deepEqual(progress(restored),raw);assert.equal(restored.purse.cut.size,0);
 const encounter=game({v:1,scene:'southwall',owned:['staff'],p:{x:12,y:10}}),e=structuredClone(encounter.foes[0]);
 Object.assign(e,{p:{x:16,y:5},phase:'rest',since:0,until:100,ends:[{x:16,y:5},{x:16,y:5}],targets:[]});
 const body=make();body.foes=[e];assert.equal(blocked(body,blade),false);assert.equal(walk(body,'left'),false);assert.deepEqual(body.p,{x:17,y:5});
});
test('monster loot on uncut low grass is collectible before Sword without also harvesting the plant',()=>{
 const patch=SCENES.southwall.props.find(o=>o.kind==='grass'&&o.x===19&&o.y===10);assert.ok(patch);
 let s=game({v:1,scene:'southwall',p:{x:19,y:11},face:'up',owned:['staff'],equipped:'staff',cleared:['apple-bear'],purse:{gold:0,drops:[['apple-bear',{x:19,y:10}]]}});
 step(s,'up');assert.deepEqual(s.p,{x:19,y:10});assert.equal(s.purse.gold,2);assert.ok(s.purse.paid.has('apple-bear'));assert.equal(s.purse.cut.size,0);assert.equal(s.purse.gathered.size,0);
 const raw=progress(s);s=game(raw);assert.deepEqual(progress(s),raw);step(s,'down');step(s,'up');assert.equal(s.purse.gold,2);assert.equal(s.purse.cut.size,0);
});
test('low plants do not weaken the real sign, Sword rubble or later treasure locks',()=>{
 const sign=game({v:1,scene:'palaceGarden',p:{x:14,y:6},face:'up',owned:tools,equipped:'shroud'});
 assert.equal(SCENES.palaceGarden.props.find(o=>o.x===14&&o.y===5)?.kind,'roadSign');assert.ok(blocked(sign,{x:14,y:5}));assert.equal(walk(sign,'up'),false);interact(sign);assert.deepEqual(sign.p,{x:14,y:6});
 const early=game({v:1,scene:'witch',p:{x:11,y:4},face:'up',owned:['staff'],equipped:'staff'});assert.ok(blocked(early,{x:11,y:3}));assert.equal(walk(early,'up'),false);
 const hall=game({v:1,scene:'throneHall',p:{x:20,y:7},owned:tools,equipped:'shroud'});assert.ok(exitLocked(hall,SCENES.throneHall.exits.find(e=>e.to==='sunPorch')));
 assert.ok(exitLocked(sign,SCENES.palaceGarden.exits.find(e=>e.to==='nave')));
});
test('the visible lower-right pavers form a saved bypass while the raised planter remains solid',()=>{
 let s=game({v:1,scene:'palaceGarden',p:{x:14,y:9},face:'up',owned:tools,equipped:'shroud'});step(s,'up');assert.deepEqual(s.p,{x:14,y:8});
 step(s,'left');assert.deepEqual(s.p,{x:13,y:8});assert.equal(walk(s,'left'),false);assert.equal(walk(s,'up'),false);assert.deepEqual(s.p,{x:13,y:8});
 const raw=progress(s);s=game(raw);assert.deepEqual(progress(s),raw);step(s,'right');step(s,'up');step(s,'up');assert.deepEqual(s.p,{x:14,y:6});
});
test('low grass shares open projectile sight, while a physical post still occludes the lane',()=>{
 const s=make();assert.ok(clearAim({x:17,y:5},{x:15,y:5},p=>blocked(s,p),4));assert.equal(s.purse.cut.size,0);
 const garden=game({v:1,scene:'palaceGarden',p:{x:14,y:6},owned:tools,equipped:'shroud'});assert.equal(clearAim({x:14,y:6},{x:14,y:4},p=>blocked(garden,p),4),false);
});
