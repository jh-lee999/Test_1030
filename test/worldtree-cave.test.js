import test from 'node:test';
import assert from 'node:assert/strict';
import {CAVES,inScree,slideCells,looseGround,onSlab,packGeology} from '../worldtree-cave.js';
import {game,walk,pressDirection,use,tick,progress,position,interact,blocked,shoot,localTask,nearby,equip} from '../worldtree-journey.js';
import {mapExits,pencilRoute} from '../worldtree-atlas.js';
import {staffBearing} from '../worldtree-waymarks.js';
import {sluiceLift,weightPosition} from '../worldtree-river.js';
import {DIRECTIONS,same} from '../worldtree-world.js';

const old={v:1,owned:['staff','bow'],equipped:'bow',intro:3,water:{spring:true}};
const atStart=scene=>game({...old,scene,face:'down',p:CAVES[scene].start});
function pass(s,dt,step=1/60,held){while(dt>1e-8){const n=Math.min(step,dt);tick(s,n,held);dt-=n;}}
function ride(s,face,step=1/60){
 walk(s,face);assert.ok(use(s));const trip=s.glide;assert.ok(trip);pass(s,trip.duration+.3,step);assert.equal(s.glide,null);assert.deepEqual(s.p,trip.to);
}
test('a bow impulse carries Butter continuously to rock, then packs every traversed tile without an ordinary dash bypass',()=>{
 for(const dt of [.1,1/30,1/60,1/120]){
  const s=atStart('gabiaHall');assert.ok(onSlab(s));assert.ok(blocked(s,{x:9,y:9}));
  walk(s,'right');assert.ok(use(s));const original=packGeology(s.earth);pass(s,.28,dt);
  const p=position(s);assert.ok(p.x>8.5&&p.x<12);assert.equal(p.y,9);assert.ok(shoot(s));assert.equal(s.inFlight.from.x,p.x);
  const mid=game(progress(s));assert.deepEqual(mid.p,CAVES.gabiaHall.start);assert.deepEqual(packGeology(mid.earth),original);
  assert.equal(use(s),false);pass(s,1,dt);assert.deepEqual(s.p,{x:13,y:9});assert.equal(s.earth.gabiaHall.trail.size,6);
  assert.deepEqual(packGeology(game(progress(s)).earth),packGeology(s.earth));
  for(let x=8;x<=13;x++)assert.ok(!blocked(s,{x,y:9}));assert.ok(blocked(s,{x:11,y:8}));
 }
 const fresh=game({...old,scene:'gabiaHall',p:{x:7,y:8},face:'right'});assert.equal(use(fresh),false);assert.ok(!fresh.motion&&!fresh.glide);
});
test('the second cave needs several bump stops and a walk back along the track to its eastern shelf',()=>{
 const s=atStart('basaltRun'),door=mapExits(s,s.scene).find(e=>e.door.to==='hearth');
 assert.equal(pencilRoute(s,s.scene,door),null);
 for(const f of ['right','up','right']){ride(s,f);assert.equal(pencilRoute(s,s.scene,door),null);}
 ride(s,'down');assert.deepEqual(s.p,{x:17,y:9});assert.ok(pencilRoute(s,s.scene,door));
 assert.equal(walk(s,'up'),false);assert.equal(s.face,'up');pressDirection(s,'up','ArrowUp');pass(s,.17);assert.deepEqual(s.p,{x:17,y:8});assert.equal(onSlab(s),false);
 const restored=game(progress(s));for(const p of [{x:17,y:7},{x:17,y:6},{x:18,y:6}])assert.ok(!blocked(restored,p));
 const reverse=atStart('basaltRun');ride(reverse,'up');assert.ok(!blocked(reverse,{x:8,y:4}));ride(reverse,'down');assert.ok(!blocked(reverse,CAVES.basaltRun.start));
});
test('boarding in mid-step buffers an actual stone impulse, holding a turn lets Butter get off, and legacy caves stay passable',()=>{
 const s=game({...old,scene:'gabiaHall',p:{x:7,y:9},face:'right'});assert.ok(walk(s,'right'));assert.equal(use(s),false);pass(s,.27);assert.ok(s.glide);pass(s,1.1);
 pressDirection(s,'left','ArrowLeft');pass(s,.49,1/60,'left');assert.ok(s.p.x<=12&&!onSlab(s));
 const previous=game({...old,scene:'hearth',seen:['lake','hearth'],p:{x:7,y:14}});
 for(const [id,plan] of Object.entries(CAVES)){
  let p=plan.start;for(const f of plan.oldTrail)for(const tile of slideCells(id,p,f)){assert.ok(previous.earth[id].trail.has(tile.y*25+tile.x));p=tile;}
 }
 assert.equal(game({v:1,scene:'basaltRun',owned:['staff']}).scene,'falls');
 assert.equal(game({...old,water:{},scene:'gabiaHall'}).scene,'lake');
 assert.ok(inScree('basaltRun',{x:12,y:11}));assert.ok(!looseGround(previous,previous.p));
});


test('Naia sends a single school to the cave long enough to follow and can call it back to the pier',async()=>{
 const {visitSpirit}=await import('../worldtree-river.js');
 const s=game({...old,scene:'lake',water:{},hp:2});const talk=()=>visitSpirit(s,'naia',()=>{},()=>{});
 talk();assert.equal(s.hp,5);assert.equal(s.water.spring,true);assert.equal(s.events.at(-1).opened,true);
 pass(s,2);assert.ok(s.events.some(e=>e.type==='spring'));talk();talk();
 assert.equal(s.events.filter(e=>e.type==='spring').length,1);assert.equal(s.events.at(-1).opened,false);
 pass(s,7.4);assert.ok(!s.events.some(e=>e.type==='spring'));
 const reloaded=game(progress(s));assert.equal(reloaded.water.spring,true);assert.ok(!reloaded.events.length);
});

test('after any wrong turn or reload the slab hint gives a legal next impulse until the east landing is walkable',()=>{
 for(const [scene,plan] of Object.entries(CAVES)){
  const runs=[{at:plan.start,moves:[]}],visited=new Set([plan.start.y*25+plan.start.x]);
  for(const {at,moves} of runs)for(const face of Object.keys(DIRECTIONS)){
   const stop=slideCells(scene,at,face).at(-1);if(!stop)continue;
   const id=stop.y*25+stop.x;if(!visited.has(id)){visited.add(id);runs.push({at:stop,moves:[...moves,face]});}
  }
  for(const {moves} of runs){
   let s=game({...old,scene,p:plan.start,face:'down',latches:['main'],returned:true});
   for(const face of moves)ride(s,face);
   s=game(progress(s));const end=mapExits(s,scene).find(e=>e.door.to===(scene==='gabiaHall'?'basaltRun':'hearth'));
   for(let i=0;!pencilRoute(s,scene,end);i++){
    assert.ok(i<runs.length,'hint should not cycle');const output=staffBearing(s);
    assert.deepEqual(output.steps,[]);assert.deepEqual(output.slide.from,s.p);
    const {face,cells}=output.slide;assert.deepEqual(cells,slideCells(scene,s.p,face));
    assert.deepEqual(output.target,cells.at(-1));assert.match(localTask(s).detail,/지금 자리/);
    if(s.face!==face)walk(s,face);assert.ok(use(s));pass(s,s.glide.duration+.25);
   }
   assert.deepEqual(staffBearing(s).target,plan.landing);
   assert.ok(pencilRoute(s,scene,end),'returning on foot uses the track actually cut');
  }
 }
});

test('the bank offers the owned Bow across both fords, the winch pit and the freight cut without replacing the selected treasure',()=>{
 const cases=[['falls',15,6,'left',11],['falls',15,10,'left',11],['falls',11,6,'right',15],['falls',11,10,'right',15],['gallery',9,8,'right',13],['freightCut',10,5,'right',14]];
 for(const [scene,x,y,face,end] of cases){
  const s=game({...old,scene,p:{x,y},face,equipped:'staff',latches:scene==='gallery'?[]:['main'],returned:scene!=='gallery'});
  s.foes=[]; // Isolate context-tool routing from occupied-bank combat.
  if(scene==='falls'&&x===15)assert.deepEqual(staffBearing(s).target,{x,y});
  const selected=s.equipped,previous=s.previous;
  assert.equal(nearby(s)?.useTool,'bow');interact(s);assert.equal(s.equipped,selected);assert.equal(s.previous,previous);
  pass(s,.09);assert.deepEqual(game(progress(s)).p,{x,y});pass(s,.17);assert.deepEqual(s.p,{x:end,y});
 }
 const missing=game({v:1,scene:'falls',p:{x:15,y:6},face:'left',owned:['staff'],equipped:'staff'});
 interact(missing);assert.equal(missing.equipped,'staff');assert.ok(!missing.leap);
 const wrong=game({...old,scene:'falls',p:{x:15,y:7},face:'left',equipped:'staff'});
 interact(wrong);assert.equal(wrong.equipped,'staff');assert.ok(!wrong.leap);
});

test('the lantern can be used on a stone platform without changing its return route or attracting enemies',()=>{
 const s=atStart('basaltRun');ride(s,'up');equip(s,'staff');s.lanternOn=false;assert.ok(use(s));
 assert.equal(s.gaze,undefined);assert.ok(!s.events.some(e=>e.type==='roadLook'));assert.equal(s.flashUntil,0);assert.ok(s.lanternOn);
 assert.deepEqual(staffBearing(s,'cave').slide.from,s.p);assert.ok(s.message?.length);
});

test('a closed sluice stops a pencilled route at the water, while a saved player already on the far bank can leave',()=>{
 for(const [scene,gate,to,before,beyond] of [
  ['lake',{x:5,y:11},'foot',{x:12,y:12},{x:2,y:11}],
  ['hearth',{x:17,y:11},'lake',{x:16,y:10},{x:17,y:12}]
 ]){
  const make=(p,water)=>game({...old,scene,p,owned:['staff','bow','sword'],water,seen:[scene,to]});
  const s=make(before,{spring:true}),d=mapExits(s,scene).find(e=>e.door.to===to);
  assert.ok(d.locked);assert.deepEqual(d.sluice,gate);const path=pencilRoute(s,scene,d);
  assert.ok(path.length);const last=path.at(-1);
  if(scene==='hearth')assert.deepEqual(last,before);
  else assert.equal(Math.abs(last.x-gate.x)+Math.abs(last.y-gate.y),1);
  for(const saved of [make(beyond,{spring:true}),make(before,{spring:true,hearth:1,lake:3})]){
   const open=mapExits(saved,scene).find(e=>e.door.to===to);assert.ok(!open.locked);assert.ok(same(pencilRoute(saved,scene,open).at(-1),open.door));
  }
 }
});

test('the last sword push starts from the marked side and the moving gate and swept stone keep their collision',()=>{
 for(const scene of ['lake','hearth']){
  const lake=scene==='lake',p=lake?{x:9,y:12}:{x:16,y:10},face=lake?'up':'right',gate=lake?{x:5,y:11}:{x:17,y:11};
  const s=game({...old,scene,p,face,owned:['staff','bow','sword'],equipped:'staff',water:{spring:true,lake:2}});
  const start=weightPosition(s);assert.deepEqual(localTask(s).x,p.x);assert.equal(localTask(s).y,p.y);
  assert.equal(nearby(s)?.useTool,'sword');use(s);interact(s);assert.equal(s.equipped,'sword');assert.equal(s.previous,'staff');
  pass(s,.43);assert.equal(s.events.filter(e=>e.type==='push').length,1);assert.ok(blocked(s,start)&&blocked(s,gate));
  const settled=game(progress(s));assert.equal(sluiceLift(settled),1);assert.ok(!blocked(settled,gate));
  pass(s,.08);assert.ok(!same(weightPosition(s),start));assert.equal(sluiceLift(s),0);
  pass(s,.14);assert.ok(sluiceLift(s)>0&&sluiceLift(s)<1);assert.ok(!blocked(s,start)&&blocked(s,gate));
  pass(s,.15);assert.equal(sluiceLift(s),1);assert.ok(!blocked(s,gate));
 }
 const wrong=game({...old,scene:'lake',p:{x:11,y:12},face:'up',owned:['staff','bow','sword'],equipped:'staff'});
 assert.equal(nearby(wrong)?.kind,'weightNotch');interact(wrong);assert.match(wrong.message,/오른쪽/);assert.equal(wrong.equipped,'staff');assert.equal(wrong.water.lake,0);
 const cancel=game({...progress(wrong),p:{x:12,y:11},face:'left'});use(cancel);interact(cancel);walk(cancel,'down');pass(cancel,.6);
 assert.ok(!cancel.buffer);assert.equal(cancel.water.lake,0);
 equip(cancel,'staff');assert.equal(cancel.previous,'sword');
});
