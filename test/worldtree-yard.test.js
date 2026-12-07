import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,walk,shoot,tick,interact,blocked,exitLocked,use,nearby} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {bridgeTravel,conductPulses,CONTACTS,INSPECTOR,yardLead} from '../worldtree-yard.js';
import {mapExits,pencilRoute} from '../worldtree-atlas.js';

const run=(p,data={})=>game({v:1,scene:'switchyard',p,face:'right',owned:['staff','bow'],equipped:'bow',...data});
function wait(s,t,dt=1/60){while(t>1e-8){const step=Math.min(t,dt);tick(s,step);t-=step;}}
function move(s,face){assert.ok(walk(s,face));wait(s,.155);}
const coords=p=>({x:p.x,y:p.y});
test('a missing or unreachable battery in a cleared yard is recoverable once, where the hint points',()=>{
 for(const drops of [[],[[INSPECTOR,{x:16,y:6}]],[[INSPECTOR,{x:20,y:6}]]]){
  const s=run({x:12,y:9},{cleared:[INSPECTOR],purse:{drops}});
  assert.equal(s.foes.length,0);assert.deepEqual(yardLead(s).slice(3),[13,9]);
  assert.deepEqual(s.purse.drops.get(INSPECTOR),{x:13,y:9});move(s,'right');
  const kept=game(progress(s));assert.ok(kept.purse.paid.has(INSPECTOR));assert.ok(!kept.purse.drops.has(INSPECTOR));
  assert.equal(kept.purse.gold,2);assert.deepEqual(yardLead(kept).slice(3),[12,7]);
 }
 const wired=run({x:12,y:9},{cleared:[INSPECTOR],trails:{contacts:3},purse:{drops:[[INSPECTOR,{x:20,y:6}]]}});
 assert.deepEqual(wired.purse.drops.get(INSPECTOR),{x:20,y:6});
});
function bait(s,dt=1/60){
 const plate=CONTACTS.find(p=>p.x===s.p.x&&p.y===s.p.y);
 for(let i=0;i<740&&!s.events.some(e=>e.type==='droneLock'&&Math.hypot(e.at.x-plate.x,e.at.y-plate.y)<.15);i++)tick(s,dt);
 assert.ok(s.foes[0].locked);move(s,'left');
 for(let i=0;i<180&&!(s.trails.contacts&plate.bit);i++)tick(s,dt);
 assert.ok(s.trails.contacts&plate.bit);
}
test('both pad orders work by dodging real committed fire, partial saves keep the first contact and the far door follows the physical bridge',()=>{
 for(const [first,dt] of [[0,1/120],[1,1/30],[0,.10]]){
  const start=CONTACTS[first],end=CONTACTS[1-first];let s=run(coords(start));
  interact(s);assert.equal(s.trails.contacts,0);
  bait(s,dt);assert.equal(s.hp,5);assert.equal(s.trails.contacts,start.bit);
  const early=mapExits(s,'switchyard').find(d=>d.door.yard);
  assert.ok(early.locked);assert.equal(pencilRoute(s,'switchyard',early),null);
  s=game(progress(s));assert.equal(s.trails.contacts,start.bit);
  for(const f of first?['right','right','right','up','up','up','up']:['down','down','down','down','left'])move(s,f);
  assert.deepEqual(s.p,coords(end));
  bait(s,dt);assert.equal(s.hp,5);assert.equal(s.trails.contacts,3);
  assert.ok(bridgeTravel(s)<1);assert.ok(blocked(s,{x:17,y:6}));wait(s,.9);assert.equal(bridgeTravel(s),1);
  const far=mapExits(s,'switchyard').find(d=>d.door.yard);assert.ok(!far.locked);
  assert.ok(pencilRoute(s,'switchyard',far).length>4);assert.ok(!blocked(s,{x:17,y:6}));
  const loaded=game(progress(s));assert.equal(bridgeTravel(loaded),1);
  assert.ok(!exitLocked(loaded,SCENES.freightCut.exits.find(e=>e.yard)));
 }
});
test('the surviving battery is collected where the inspector falls, then the two plates can be wired independently after a reload',()=>{
 let s=run({x:10,y:9});const oldGold=s.purse.gold;
 for(let i=0;i<3;i++){assert.ok(shoot(s));wait(s,.86);}
 assert.ok(s.cleared.has(INSPECTOR));assert.deepEqual(s.purse.drops.get(INSPECTOR),{x:13,y:9});assert.equal(s.purse.gold,oldGold);
 s=game(progress(s));for(let i=0;i<3;i++)move(s,'right');
 assert.equal(s.purse.gold,oldGold+2);assert.ok(s.purse.paid.has(INSPECTOR));assert.match(s.message,/축전지/);
 move(s,'up');move(s,'up');move(s,'left');interact(s);assert.equal(s.trails.contacts,1);
 s=game(progress(s));interact(s);assert.equal(s.trails.contacts,1);
 for(const face of ['down','down','down','down','left','left'])move(s,face);
 interact(s);assert.equal(s.trails.contacts,3);interact(s);assert.equal(s.purse.gold,oldGold+2);
});
test('manual battery feedback names the actual plate, independently of its action label and which contact is powered first',()=>{
 for(const plate of CONTACTS){
  const s=run(coords(plate),{cleared:[INSPECTOR],purse:{paid:[INSPECTOR],gold:2}}),gold=s.purse.gold;
  assert.equal(nearby(s).label,'축전지 물리기');interact(s);
  assert.ok(s.message.startsWith(plate.label+'에 불이 남았다.'),s.message);
  assert.doesNotMatch(s.message,/축전지 물리기에/);assert.equal(s.trails.contacts,plate.bit);
  assert.deepEqual(s.events.findLast(e=>e.type==='relayContact').at,coords(plate));assert.equal(s.purse.gold,gold);
  const saved=progress(s),loaded=game(saved);interact(loaded);assert.deepEqual(progress(loaded),saved);
 }
});
test('the bare bridge stops a running jump and cover, an incorrect pulse or a near miss cannot wire a contact',()=>{
 const s=run({x:15,y:6},{trails:{contacts:6}});assert.equal(s.trails.contacts,0);use(s);wait(s,.6);assert.deepEqual(s.p,{x:15,y:6});
 s.events.push({type:'pulseLand',at:{x:12,y:7},owner:INSPECTOR,t:.33,cover:true},{type:'pulseLand',at:{x:12,y:7},owner:'yard-drone',t:.33},{type:'pulseLand',at:{x:12,y:7.6},owner:INSPECTOR,t:.33});
 conductPulses(s,0,()=>{});assert.equal(s.trails.contacts,0);
 const rev=s.revision;s.events.push({type:'pulseLand',at:{x:12,y:7.05},owner:INSPECTOR,t:.4});conductPulses(s,0,()=>{});conductPulses(s,0,()=>{});
 assert.equal(s.trails.contacts,1);assert.equal(s.revision,rev+1);
 const early=game({v:1,scene:'freightCut',owned:['staff'],p:{x:4,y:13},trails:{}});
 assert.ok(!walk(early,'down'));assert.ok(exitLocked(early,SCENES.freightCut.exits.find(e=>e.yard)));
});
