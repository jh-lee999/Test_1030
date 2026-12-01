import test from 'node:test';
import assert from 'node:assert/strict';
import {CAVES,inScree,slideCells,looseGround,onSlab,packGeology} from '../worldtree-cave.js';
import {game,walk,pressDirection,use,tick,progress,position,interact,blocked,shoot} from '../worldtree-journey.js';
import {mapExits,pencilRoute} from '../worldtree-atlas.js';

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
 assert.equal(walk(s,'up'),false);assert.equal(s.face,'up');interact(s);pass(s,.17);assert.deepEqual(s.p,{x:17,y:8});assert.equal(onSlab(s),false);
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
