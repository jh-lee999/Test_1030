import test from 'node:test';
import {contactSword} from './helpers/worldtree-contact.js';
import assert from 'node:assert/strict';
import {SENTRY} from '../worldtree-sentry.js';
import {game,progress,walk,tick,use,interact,shoot,nearby,blocked,exitLocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {CLASPS,PRESS_DIE,FERRY,fanX,archiveLead} from '../worldtree-archive.js';
import {nearbyToolMark} from '../worldtree-landmark-art.js';
import {buyBread,eatBread} from '../worldtree-journey-forage.js';
import {townKeepsakes} from '../worldtree-return.js';
import {scoreFor} from '../worldtree-score.js';

const sword=['staff','bow','sword'],rope=[...sword,'rope'];
function run(scene,p,extra={}){
 return game({v:1,scene,p,owned:sword,equipped:'sword',face:'up',water:{rubble:true},witch:{shelf:'right'},...extra});
}
function wait(s,t){while(t>.00001){const d=Math.min(1/60,t);tick(s,d);t-=d;}}
function until(s,fn,t=9){for(let i=0;i<t*60;i++){if(fn())return;tick(s,1/60);}assert.fail('timed out at '+s.scene+' '+s.compositor?.phase);}
const ready={water:true,print:true},door=(s,to)=>SCENES[s.scene].exits.find(e=>e.to===to);

test('cutting the final book clasp heals the earned sixth heart and never removes it at full health',()=>{
 for(const upgraded of [false,true])for(const hp of [4,5,6]){
  const s=run('firstLeaf',{x:16,y:9},{hp,cleared:upgraded?[SENTRY]:[],face:'up',archive:{...ready,clasps:1}});
  const before=s.hp;
  // An exposed second clasp is a combat fixture; the real sword action must
  // complete the book, apply its recovery and save the same health afterwards.
  Object.assign(s.compositor,{phase:'open',rest:1,at:{x:16,y:8},until:s.clock+2});
  assert.ok(use(s));contactSword(s);assert.equal(s.archive.clasps,3);assert.equal(s.compositor,null);
  assert.equal(s.hp,Math.min(before+1,upgraded?6:5));assert.equal(game(progress(s)).hp,s.hp);
 }
});

test('both wings are genuine alternatives and both impressions are needed for the reading room',()=>{
 for(const archive of [{},{water:true},{print:true},ready]){
  const s=run('archiveHall',{x:12,y:4},{archive,equipped:'bow'});
  for(const end of ['rainStacks','letterpress'])assert.equal(exitLocked(s,door(s,end)),false);
  assert.equal(exitLocked(s,door(s,'firstLeaf')),!(archive.water&&archive.print));
  if(archive.water&&archive.print){assert.ok(walk(s,'up'));wait(s,.22);assert.equal(s.scene,'firstLeaf');}
  else{assert.equal(walk(s,'up'),false);assert.equal(use(s),false);assert.equal(s.scene,'archiveHall');}
 }
});
test('a missed shot leaves the shelf still; a bank can recall it without a stranded rider or a save inside water',()=>{
 let s=run('rainStacks',{x:11,y:10},{face:'up'});assert.ok(shoot(s));wait(s,1.6);assert.equal(s.archive.high,false);
 assert.ok(walk(s,'right'));wait(s,.2);assert.equal(walk(s,'up'),false);assert.equal(nearbyToolMark(s).id,'sling');
 assert.ok(shoot(s));wait(s,.56);assert.ok(s.ferryTrip?.rider);
 assert.equal(walk(s,'right'),false);assert.equal(blocked(s,{x:12,y:8}),true);assert.deepEqual(game(progress(s)).p,{x:12,y:10});
 wait(s,1.3);assert.equal(s.archive.high,true);assert.deepEqual(s.p,{x:12,y:6});
 s=run('rainStacks',{x:8,y:12},{archive:progress(s).archive});interact(s);wait(s,1.4);
 assert.equal(s.archive.high,false);assert.deepEqual(s.p,{x:8,y:12});assert.equal(FERRY.bell.x,12);
});
test('the hanging plate tracks until the brackets lock; stepping away prints the cloth without a hit or dialogue',()=>{
 const s=run('letterpress',{x:14,y:7},{face:'right'});
 until(s,()=>s.compositor?.phase==='track');walk(s,'right');wait(s,.20);until(s,()=>s.compositor?.phase==='poise');
 assert.deepEqual(s.compositor.at,PRESS_DIE);walk(s,'down');wait(s,.18);walk(s,'down');wait(s,.18);
 until(s,()=>s.archive.print);assert.equal(s.hp,5);assert.equal(s.archive.water,false);assert.equal(game(progress(s)).archive.print,true);
});
test('one cardinal retreat remains inside the original book impact while two steps clear it at several frame rates',()=>{
 for(const dt of [1/120,1/30,.1])for(const steps of [1,2]){
  const s=run('firstLeaf',{x:8,y:8},{archive:ready});
  const pass=t=>{for(let left=t;left>1e-8;left-=dt)tick(s,Math.min(left,dt));};
  until(s,()=>s.compositor.phase==='poise');assert.deepEqual(s.compositor.aim,{x:8,y:8});
  for(let i=0;i<steps;i++){assert.ok(walk(s,'up'));pass(.16);}
  until(s,()=>s.compositor.phase==='open');assert.equal(s.hp,steps===1?4:5);assert.deepEqual(s.p,{x:8,y:8-steps});
  assert.equal(s.archive.clasps,0);assert.equal(s.compositor.rest,0);
 }
});
test('two misses show an impression, a wrong swing cannot cut a clasp and the lantern cannot redirect the press',()=>{
 const s=run('firstLeaf',{x:12,y:8},{archive:ready,face:'left'});
 assert.ok(use(s));assert.equal(s.archive.clasps,0);
 until(s,()=>s.events.some(e=>e.type==='inkEcho'),12);
 const echo=s.events.find(e=>e.type==='inkEcho');assert.ok(CLASPS.some(q=>q.x===echo.to.x&&q.y===echo.to.y));
 const press=run('letterpress',{x:12,y:7},{face:'right',equipped:'staff',lanternOn:false});use(press);
 until(press,()=>press.compositor.phase==='poise');assert.deepEqual(press.compositor.aim,{x:12,y:7});
 assert.equal(press.imprint,null);assert.equal(press.archive.print,false);assert.ok(press.lanternOn);
});
test('page fan has a physical gap, a single hit per pass, and the untouched clasp survives a checkpoint or save',()=>{
 const attempt=y=>{
  const s=run('firstLeaf',{x:12,y},{archive:{...ready,clasps:1}});
  until(s,()=>s.compositor.phase==='ruffle',12);const hp=s.hp;
  until(s,()=>s.compositor.phase==='fan');assert.equal(s.compositor.gap,9);assert.ok(fanX(s)<6);
  wait(s,1.5);assert.equal(s.hp,hp-(y===9?0:1));return s;
 };
 const hit=attempt(7);attempt(9);const restored=game(progress(hit));assert.equal(restored.archive.clasps,1);
 assert.ok(exitLocked(restored,door(restored,'witchCourt')));assert.equal(restored.compositor.phase,'idle');
});
test('lasting chapter rewards and the old palace door survive loading older campaigns and cannot duplicate spare bread',()=>{
 const before=run('stackroom',{x:4,y:11});assert.equal(before.archive.clasps,0);
 const legacy=run('witchCourt',{x:10,y:7});assert.equal(legacy.archive.clasps,3);assert.equal(legacy.archive.stair,false);
 const s=run('firstLeaf',{x:4,y:12},{face:'right',owned:rope,archive:{...ready,clasps:3},equipped:'rope',purse:{bun:true}});
 use(s);assert.equal(s.archive.stair,true);assert.ok(s.purse.bun&&s.purse.spare);assert.ok(townKeepsakes(s).lamps);assert.equal(scoreFor(s,'belitien'),'home');
 let t=game(progress(s));t.hp=1;eatBread(t,()=>{});assert.equal(t.hp,3);assert.ok(t.purse.bun&&!t.purse.spare);use(t);assert.equal(t.purse.spare,false);
 t.purse.gold=4;buyBread(t,()=>{});assert.ok(t.purse.spare);assert.equal(t.purse.gold,2);buyBread(t,()=>{});assert.equal(t.purse.gold,2);
 assert.equal(game(progress(t)).purse.spare,true);
 const early=run('archiveHall',{x:12,y:13},{archive:{clasps:3,stair:true},purse:{bun:true,spare:true}});assert.equal(early.archive.clasps,0);assert.equal(early.purse.spare,false);
});
test('the visible refuge stair ring opens the same earned shortcut with a contextual rope action',()=>{
 for(const bun of [false,true]){
  const s=run('refuge',{x:9,y:5},{owned:rope,equipped:'sword',archive:{...ready,clasps:3},purse:{bun,gold:16,wrap:true}}),before=progress(s),stair=door(s,'firstLeaf');
  assert.ok(exitLocked(s,stair));assert.equal(walk(s,'up'),false);assert.equal(nearby(s).useTool,'rope');assert.equal(nearbyToolMark(s).id,'rope');
  interact(s);assert.equal(s.equipped,'rope');assert.equal(s.previous,'sword');assert.equal(s.archive.stair,true);assert.equal(exitLocked(s,stair),false);
  assert.equal(before.purse.bun,bun);assert.equal(s.purse.bun,true);assert.equal(s.purse.spare,bun);assert.equal(s.purse.gold,before.purse.gold);assert.equal(s.purse.wrap,before.purse.wrap);assert.equal(s.hp,before.hp);
  assert.deepEqual(s.events.find(e=>e.type==='shelfUnroll').at,{x:9,y:4},'the effect belongs to the lower doorway');
  const restored=game(progress(s));assert.equal(restored.archive.stair,true);assert.deepEqual(progress(restored),progress(s));
  assert.ok(walk(restored,'up'));wait(restored,.2);assert.equal(restored.scene,'firstLeaf');assert.deepEqual(restored.p,{x:4,y:13});
  assert.ok(walk(restored,'down'));wait(restored,.2);assert.equal(restored.scene,'refuge');assert.deepEqual(restored.p,{x:9,y:5});
  s.hp=1;assert.ok(eatBread(s,()=>{}));const afterEating=progress(s);
  for(const [scene,p,face]of [['refuge',{x:9,y:5},'up'],['firstLeaf',{x:4,y:12},'right']]){
   const t=game({...afterEating,scene,p,face,equipped:'rope'}),food=structuredClone(progress(t).purse);
   assert.ok(use(t));assert.equal(t.archive.stair,true);assert.deepEqual(progress(t).purse,food,'neither end refills bread after consumption');assert.equal(t.hp,afterEating.hp);
  }
 }
});
test('a lower ring cannot bypass the book, missing rope, alignment or distance',()=>{
 const cases=[...[0,1,2].map(clasps=>({archive:{...ready,clasps}})),{owned:sword,equipped:'sword'},{p:{x:9,y:6}},{face:'right'}];
 for(const extra of cases){
  const s=run('refuge',{x:9,y:5},{owned:rope,equipped:'rope',archive:{...ready,clasps:3},purse:{bun:true,gold:16},...extra}),food=structuredClone(progress(s).purse);
  assert.notEqual(nearby(s)?.kind,'stairRing');use(s);assert.equal(s.archive.stair,false);assert.ok(exitLocked(s,door(s,'firstLeaf')));assert.deepEqual(progress(s).purse,food);
 }
});
test('rope used while stepping toward the lower ring waits for the real step and gives the reward once',()=>{
 const s=run('refuge',{x:9,y:6},{owned:rope,equipped:'rope',archive:{...ready,clasps:3}});
 assert.ok(walk(s,'up'));assert.equal(use(s),false);assert.equal(s.archive.stair,false);wait(s,.4);
 assert.deepEqual(s.p,{x:9,y:5});assert.equal(s.archive.stair,true);assert.equal(s.purse.bun,true);assert.equal(s.purse.spare,false);assert.equal(s.events.filter(e=>e.type==='shelfUnroll').length,1);
});
test('after tying the walkway, walking through the braided bell cord opens the marsh without inspecting a sign',()=>{
 const make=ties=>run('reedgate',{x:21,y:7},{owned:rope,witch:{ties}});
 const waiting=run('reedgate',{x:21,y:6},{owned:rope,witch:{ties:['reeds']}});assert.ok(walk(waiting,'up'));wait(waiting,.2);assert.ok(walk(waiting,'right'));wait(waiting,.2);assert.equal(waiting.scene,'watchmere');

 for(const ties of [[],['reeds']]){const s=make(ties);walk(s,'up');wait(s,.2);assert.equal(s.witch.ring,!!ties.length);
  if(ties.length){const resumed=game(progress(s));assert.ok(walk(resumed,'up'));wait(resumed,.2);assert.ok(walk(resumed,'right'));wait(resumed,.2);assert.equal(resumed.scene,'watchmere');}
 }
});

test('the notebook respects the chosen wing and always sends a player with running water to the current bank’s reachable exit',()=>{
 const at=(scene,p,archive)=>archiveLead(run(scene,p,{archive})).slice(-2);
 assert.deepEqual(at('archiveHall',{x:18,y:8},{}),[21,4]);assert.deepEqual(at('archiveHall',{x:6,y:8},{}),[3,8]);
 assert.deepEqual(at('archiveHall',{x:18,y:8},{print:true}),[3,8]);
 assert.deepEqual(at('rainStacks',{x:18,y:6},ready),[21,5]);assert.deepEqual(at('rainStacks',{x:16,y:12},{water:true}),[21,12]);
 assert.deepEqual(at('rainStacks',{x:8,y:12},{high:true}),[8,11]);
});
