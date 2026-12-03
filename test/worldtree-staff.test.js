import test from 'node:test';
import assert from 'node:assert/strict';
import {game,tick,use,progress,walk,equip,interact,nearby} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {DARK_ROOMS,LANTERN_RADIUS,lanternLit,setLantern,lightPolygon} from '../worldtree-lantern.js';

const cave={v:1,scene:'netiCave',owned:['staff'],equipped:'staff',p:{x:4,y:10},face:'right',rig:{open:true,docked:true},lanternOn:false};
function wait(s,t){while(t>1e-8){const d=Math.min(t,1/60);tick(s,d);t-=d;}}

test('a dark entrance offers the lamp without a menu, and light survives walking, tool changes, time and reload',()=>{
 const s=game(cave);assert.equal(lanternLit(s),false);assert.equal(nearby(s).kind,'lantern');
 interact(s);assert.ok(lanternLit(s));assert.equal(nearby(s),null);
 assert.ok(walk(s,'right'));wait(s,.2);assert.deepEqual(s.p,{x:5,y:10});
 wait(s,12);const saved=progress(s);assert.equal(saved.lanternOn,true);
 const resumed=game(saved);assert.ok(lanternLit(resumed));assert.deepEqual(progress(resumed),saved);
 const armed=game({...saved,owned:['staff','bow','sword']});equip(armed,'bow');assert.ok(lanternLit(armed));
 equip(armed,'sword');wait(armed,8);assert.ok(lanternLit(armed));equip(armed,'staff');
 assert.ok(use(armed));assert.equal(armed.lanternOn,false);assert.equal(game(progress(armed)).lanternOn,false);
 wait(armed,.31);assert.ok(use(armed));assert.ok(lanternLit(armed));
});

test('older dark-room saves resume lit while explicit off and unearned staff states remain respected',()=>{
 const old={...cave};delete old.lanternOn;
 const legacy=game(old);assert.ok(lanternLit(legacy));assert.deepEqual(legacy.p,cave.p);
 assert.equal(lanternLit(game(cave)),false);
 const fresh=game();assert.equal(setLantern(fresh,true),false);assert.equal(fresh.lanternOn,false);
 assert.equal(game({...cave,owned:[],lanternOn:true}).lanternOn,false);
 for(const [id,room] of Object.entries(DARK_ROOMS))for(const lamp of room.lamps){
  assert.equal(SCENES[id].tiles[Math.floor(lamp.y)][Math.floor(lamp.x)],'.',id+' lamp is attached beside a real floor');
 }
});

test('lighting the staff cannot change enemy movement, damage or attack targets',()=>{
 for(const scene of ['southwall','works','switchyard']){
  const raw={v:1,scene,owned:['staff'],equipped:'staff',p:scene==='switchyard'?{x:12,y:7}:{x:12,y:8},lanternOn:false};
  const plain=game(raw),lit=game(raw);use(lit);
  for(let i=0;i<360;i++){
   tick(plain,1/60);tick(lit,1/60);
   assert.deepEqual(lit.foes,plain.foes);assert.equal(lit.hp,plain.hp);
  }
  assert.equal(lit.gaze,undefined);assert.equal(lit.trails.contacts,plain.trails.contacts);
 }
});

test('X switches the lamp in both directions at every former cast mechanism without opening that mechanism or showing a route',()=>{
 const all=['staff','bow','sword','rope','shroud','crown'];
 const places=[
  {...cave,scene:'entry',p:{x:18,y:11},face:'up',rig:{}},
  {...cave,scene:'lake',p:{x:7,y:4},face:'up',owned:['staff','bow']},
  {...cave,scene:'fenroad',p:{x:8,y:9},face:'up'},
  {...cave,scene:'netiHut',p:{x:8,y:10},face:'up'},
  {...cave,scene:'hub',p:{x:12,y:8}},
  {...cave,scene:'rootCellar',p:{x:6,y:8},face:'left',owned:all,court:{glass:true,procession:true},root:{altar:true}}
 ];
 const controls=s=>({cover:s.rig.exposed,shutter:s.rig.open,cave:s.water.spring,stones:s.trails.lantern,spring:s.root.shown,revealed:[...s.revealed],owned:[...s.owned]});
 for(const raw of places){
  const s=game(raw);assert.equal(s.scene,raw.scene);const before=controls(s);
  for(const on of [true,false]){
   assert.ok(use(s));assert.equal(s.lanternOn,on,s.scene);assert.deepEqual(controls(s),before);
   assert.equal(s.flashUntil,0);assert.match(s.message,on?/등불 켜짐$/:/등불 꺼짐$/);
   assert.ok(!s.events.some(e=>['trace','spring','rootSource','ferryLight','reveal','roadLook','homeMemory'].includes(e.type)));
   wait(s,.31);
  }
 }
});

test('using the lamp while riding a stone does not take over the bow, stop the ride or start a second action',()=>{
 const s=game({v:1,scene:'gabiaHall',p:{x:8,y:9},face:'right',owned:['staff','bow'],equipped:'bow',lanternOn:false,water:{spring:true}});
 assert.ok(use(s));const ride=s.glide;assert.ok(ride);equip(s,'staff');wait(s,.31);
 assert.ok(use(s));assert.ok(s.lanternOn);assert.equal(s.glide,ride);
 wait(s,1);assert.equal(s.glide,null);assert.deepEqual(s.p,{x:13,y:9});
});

test('light reaches open floor but stops at the first wall, rather than revealing the room behind it',()=>{
 const tiles=Array.from({length:11},()=>Array(12).fill('.')),at={x:3.5,y:5.5};
 const open=lightPolygon({tiles},at,LANTERN_RADIUS);
 assert.ok(open.some(p=>p.x>7));
 for(const row of tiles)row[5]='#';
 const closed=lightPolygon({tiles},at,LANTERN_RADIUS);
 assert.ok(closed.every(p=>p.x<5.5));
 assert.ok(closed.every(p=>Math.hypot(p.x-at.x,p.y-at.y)<=LANTERN_RADIUS+1e-9));
 const snapshot=tiles.map(row=>row.join(''));lightPolygon({tiles},at,LANTERN_RADIUS);
 assert.deepEqual(tiles.map(row=>row.join('')),snapshot);
});
