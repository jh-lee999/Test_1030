import test from 'node:test';
import assert from 'node:assert/strict';
import {walk,shoot,tick,game,progress} from '../worldtree-journey.js';
import {hurtFoe} from '../worldtree-journey-combat.js';
import {firstCover,clearAim,groundPixel} from '../worldtree-patrol.js';
import {sceneSheets} from '../worldtree-art-library.js';

function yard(p,guard=false){
 return game({v:1,scene:'works',p,face:guard?'down':'right',owned:['staff','bow','sword'],equipped:'bow',cleared:['yard',guard?'yard-drone':'yard-guard']});
}
function advance(s,duration,dt=1/60,record=new Set()){
 while(duration>1e-8){const n=Math.min(duration,dt);tick(s,n);for(const event of s.events)record.add(event);duration-=n;}return record;
}
test('the twin-rotor drone commits to the footprint and its two real pulses land there on the flight clock',()=>{
 for(const dt of [1/120,1/60,1/30,.1]){
  const s=yard({x:14,y:7}),e=s.foes[0],record=advance(s,1.55,dt);
  assert.ok(e.locked);const aim={...e.tip};assert.deepEqual(aim,s.p);assert.deepEqual(groundPixel(aim),{x:464,y:252.16});
  assert.ok(walk(s,'down'));advance(s,1.75,dt,record);
  const shots=[...record].filter(e=>e.type==='dronePulse'),landed=[...record].filter(e=>e.type==='pulseLand');
  assert.equal(shots.length,2);assert.equal(landed.length,2);assert.ok(shots[0].t<shots[1].t);
  for(const hit of landed){assert.deepEqual(hit.at,aim);assert.ok(!hit.cover);}
  assert.equal(s.hp,5);assert.equal(s.pulses.length,0);
  const stand=yard({x:14,y:7});advance(stand,2.95,dt);assert.equal(stand.hp,4);
 }
});
test('the berm breaks an unfinished aim, and stopping the pilot cancels only the still-unfired pulse',()=>{
 const s=yard({x:14,y:5}),e=s.foes[0];advance(s,.83);
 assert.equal(e.phase,'wind');assert.ok(walk(s,'up'));advance(s,.22);assert.equal(e.phase,'rest');assert.equal(e.tip,null);
 advance(s,.5);assert.ok(!s.pulses.length);
 const other=yard({x:14,y:7}),drone=other.foes[0],seen=new Set();
 while(!other.pulses.some(p=>p.fired))advance(other,1/60,1/60,seen);
 assert.equal(other.pulses.length,2);assert.equal(other.pulses.filter(p=>p.fired).length,1);
 hurtFoe(other,drone,3,'right','sling');advance(other,1,1/60,seen);
 assert.equal([...seen].filter(e=>e.type==='pulseLand').length,1);assert.equal(other.hp,4);
 assert.ok(!sceneSheets(other,'works').includes('patrols'));assert.equal(game(progress(other)).pulses.length,0);
 assert.equal(game(progress(other)).purse.drops.get('yard-drone').x,17);
});
test('a raised Crayon shield stops a head-on projectile, exposes a flank and drops before the next windup',()=>{
 const s=yard({x:6,y:9},true),guard=s.foes[0];advance(s,.83);assert.equal(guard.face,'up');assert.equal(guard.phase,'wind');
 assert.ok(shoot(s));advance(s,.1);assert.equal(guard.hp,3);assert.ok(s.events.some(e=>e.type==='guardBlock'));assert.equal(guard.phase,'wind');
 const due=guard.until,tiles=structuredClone(guard.targets);
 assert.ok(hurtFoe(s,guard,1,'left','staff'));assert.equal(guard.hp,2);assert.equal(guard.phase,'wind');assert.equal(guard.until,due);assert.deepEqual(guard.targets,tiles);
 const recoil=yard({x:6,y:9},true);advance(recoil,2.09);
 assert.equal(recoil.foes[0].phase,'resting');assert.ok(shoot(recoil));advance(recoil,.17);assert.equal(recoil.foes[0].hp,2);
});
test('rays treat closed corners as cover, preserve open diagonal lanes and stop at the first real wall',()=>{
 const wall=p=>p.x===2&&p.y===1,from={x:1,y:1};
 assert.ok(firstCover(from,{x:3,y:3},wall));assert.ok(!clearAim(from,{x:3,y:3},wall));
 assert.ok(clearAim(from,{x:3,y:3},()=>false));assert.ok(!clearAim(from,{x:6,y:3},()=>false));
 assert.equal(firstCover(from,from,wall),null);const contact=firstCover(from,{x:4.5,y:1},wall);assert.ok(contact.x>1.4&&contact.x<1.5);
});
