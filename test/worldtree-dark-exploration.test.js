import test from 'node:test';
import assert from 'node:assert/strict';
import {game,tick,walk,use,interact,nearby,progress,blocked,equip} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {DARK_ROOMS,lightNearbyLamps,lampLit} from '../worldtree-lantern.js';
import {buyBread} from '../worldtree-journey-forage.js';

const start={v:1,scene:'netiCave',owned:['staff'],equipped:'staff',p:{x:4,y:10},face:'right',lanternOn:false,rig:{open:true,docked:true}};
const wait=(s,seconds)=>{for(let left=seconds;left>1e-8;left-=1/60)tick(s,Math.min(left,1/60));};
function steps(s,face,count){for(let i=0;i<count;i++){assert.ok(walk(s,face));wait(s,.16);}}

test('the actual cave branch earns a one-time cache, keeps a lit return route, and still joins the house entrance',()=>{
 let s=game(start);use(s);steps(s,'right',15);steps(s,'up',2);
 assert.deepEqual(s.p,{x:19,y:8});assert.ok(s.litLamps.has('buried-cache'));
 assert.ok(s.litLamps.has('buried-pillar'));assert.equal(nearby(s).kind,'coinChest');
 assert.ok(blocked(s,{x:19,y:7}));assert.equal(walk(s,'up'),false);interact(s);
 assert.equal(s.purse.gold,4);assert.deepEqual([...s.purse.caches],['buried-side']);
 assert.match(nearby(s).label,/빈/);interact(s);assert.equal(s.purse.gold,4);
 s=game(progress(s));interact(s);assert.equal(s.purse.gold,4);
 assert.equal(s.events.filter(e=>e.type==='cacheOpen').length,0);
 buyBread(s,()=>{});assert.equal(s.purse.gold,2);assert.ok(s.purse.bun);
 s=game(progress(s));assert.equal(s.purse.gold,2);assert.ok(s.purse.bun);
 use(s);assert.equal(s.lanternOn,false);
 const lamp=DARK_ROOMS.netiCave.lamps.find(lamp=>lamp.id==='buried-cache');assert.ok(lampLit(s,lamp));
 steps(s,'down',2);steps(s,'left',6);steps(s,'up',3);assert.equal(s.scene,'netiHut');
 assert.ok(game(progress(s)).litLamps.has('buried-cache'));assert.ok(!s.owned.includes('bow'));
});

test('unlit staff and a wall cannot light distant fixtures; equipment changes do not extinguish reached lamps',()=>{
 const s=game({...start,scene:'netiHut',p:{x:14,y:7}});
 wait(s,2);assert.equal(s.litLamps.size,0);
 const tiles=SCENES.netiHut.tiles.map(row=>[...row]);
 for(const row of tiles)row[15]='#';
 s.lanternOn=true;lightNearbyLamps(s,{...SCENES.netiHut,tiles},s.p);assert.equal(s.litLamps.size,0);
 lightNearbyLamps(s,SCENES.netiHut,s.p);assert.ok(s.litLamps.has('home-store'));
 const count=s.events.length;lightNearbyLamps(s,SCENES.netiHut,s.p);assert.equal(s.events.length,count);
 const armed=game({...progress(s),owned:['staff','bow']});equip(armed,'bow');wait(armed,3);
 assert.ok(armed.litLamps.has('home-store'));assert.ok(armed.lanternOn);
});

test('old saves keep their gold, resume beside the new solid cache, and ignore unknown claimed objects',()=>{
 const raw={...start,p:{x:19,y:7},purse:{cut:['hub/16,5'],gathered:['hub/16,5'],gold:2}};
 const resumed=game(raw);assert.equal(resumed.scene,'netiCave');assert.ok(!blocked(resumed,resumed.p));
 assert.equal(Math.abs(resumed.p.x-19)+Math.abs(resumed.p.y-7),1);assert.equal(resumed.purse.gold,2);
 assert.equal(resumed.purse.caches.size,0);assert.equal(resumed.litLamps.size,0);
 const bad=game({...start,litLamps:['unknown','buried-entry'],purse:{gold:99,caches:['unknown']}});
 assert.equal(bad.purse.gold,0);assert.equal(bad.purse.caches.size,0);assert.equal(bad.litLamps.size,0);
});
