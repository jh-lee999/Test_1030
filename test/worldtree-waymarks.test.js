import test from 'node:test';
import {contactSword} from './helpers/worldtree-contact.js';
import assert from 'node:assert/strict';
import {SCENES} from '../worldtree-journey-world.js';
import {DIRECTIONS,same,shift} from '../worldtree-world.js';
import {game,progress,blocked,exitLocked,equip,walk,use,tick,nearby,interact} from '../worldtree-journey.js';
import {rememberJunction,roadMarks,leadingRoad,journeyEmblem,staffBearing} from '../worldtree-waymarks.js';
import {journalEntry} from '../worldtree-itinerary.js';
import {nearbyToolMark} from '../worldtree-landmark-art.js';
import {pickGold} from '../worldtree-journey-forage.js';

const items=['staff','bow','sword','rope','shroud','crown'];
const run=(scene,n,extra={})=>game({v:1,scene,owned:items.slice(0,n),...extra});
function walkOne(s,face){assert.ok(walk(s,face));for(let i=0;i<16;i++)tick(s,.016);}

const compass={up:'↑ 북쪽',right:'→ 동쪽',down:'↓ 남쪽',left:'← 서쪽'};
test('each marked turn has a solid, readable sign off the doorway, with one fixed arm per destination',()=>{
 const milestones={water:{spring:true,rubble:true},witch:{shelf:'right',ring:true},archive:{clasps:3,water:true,print:true},veil:{reached:true,latch:true},court:{inside:true,glass:true,procession:true}};
 for(const [id,arms] of Object.entries(roadMarks)){
  const map=SCENES[id],posts=map.props.filter(o=>o.kind==='roadSign');
  assert.deepEqual(posts.flatMap(post=>post.arms),arms,id);
  assert.equal(new Set(arms.map(arm=>arm.door.to)).size,arms.length,id);
  const s=run(id,6,milestones);assert.equal(s.scene,id);
  for(const post of posts){
   const label=id+' '+post.x+','+post.y;
   assert.equal(map.tiles[post.y][post.x],'.',label);
   assert.equal(map.props.filter(o=>same(o,post)).length,1,label);
   assert.ok(!map.exits.some(door=>same(door,post)),label);
   assert.ok(post.arms.every(arm=>map.exits.includes(arm.door)&&Object.hasOwn(compass,arm.face)),label);
   assert.ok(blocked(s,post),label);
   const approach=Object.entries(DIRECTIONS).map(([face,[dx,dy]])=>({face,p:shift(post,-dx,-dy)})).find(({p})=>!blocked(s,p)&&!map.exits.some(door=>same(door,p)));
   assert.ok(approach,label);
   const reader=run(id,6,{...milestones,...approach,equipped:'bow'});
   assert.deepEqual(reader.p,approach.p,label);assert.equal(walk(reader,approach.face),false,label);
   const target=nearby(reader);assert.equal(target?.kind,'roadSign',label);assert.ok(same(target,post),label);
   const saved=progress(reader);interact(reader);
   assert.deepEqual(reader.message.split('\n'),post.arms.map(({face,name,door})=>compass[face]+'　'+name+(exitLocked(reader,door)?' (닫힘)':'')),label);
   assert.deepEqual(progress(reader),saved,label);
   assert.equal(use(reader),false,label);
  }
 }
});
test('the plaza post marks the palace with its gatehouse and the mine with its cart, before and after the crown',()=>{
 const post=SCENES.hub.props.find(o=>o.kind==='roadSign'&&o.arms.some(arm=>arm.door.to==='palaceGarden'));
 assert.deepEqual(post.arms.map(a=>[a.stamp,a.face,a.door.to]),[['palace','up','palaceGarden'],['cart','down','southwall']]);
 for(const n of [1,5,6]){
  const s=run('hub',n,{p:{x:12,y:10},face:'left'});
  interact(s);assert.equal(s.message,'↑ 북쪽　요정 왕궁\n↓ 남쪽　모나티엄 · 남쪽 성벽길');
  assert.deepEqual(s.owned,items.slice(0,n));
  assert.ok([7,8,9,10].every(y=>!blocked(s,{x:12,y})));
 }
});
test('signs name the indicated entrance even if a region has a second exit, and report a gate reopening',()=>{
 const mine=roadMarks.works.find(arm=>arm.door.to==='entry');
 assert.equal(SCENES.works.exits.filter(door=>door.to==='entry').length,2);
 assert.deepEqual([mine.door.x,mine.door.y],[19,12]);
 for(const rubble of [false,true]){
  const s=run('witch',rubble?3:1,{water:{rubble},p:{x:12,y:8},face:'right'});
  interact(s);
  assert.equal(s.message,'↑ 북쪽　벨리티엔 입구'+(rubble?'':' (닫힘)')+'\n→ 동쪽　에르피엔 광장 · 모나티엄 방면');
 }
});
test('resuming on a newly planted post moves Butter one step and preserves inventory and explored roads',()=>{
 const s=run('hub',6,{p:{x:12,y:10},face:'left',equipped:'crown',purse:{gold:2,cut:['hub/16,5'],gathered:['hub/16,5']},roads:['hub~witch'],seen:['hub','witch','palaceGarden']});
 const old=progress(s),post=nearby(s);
 assert.equal(post.kind,'roadSign');assert.equal(old.equipped,'crown');assert.equal(old.purse.gold,2);assert.deepEqual(old.roads,['hub~witch']);
 const restored=game({...old,p:{x:post.x,y:post.y}});
 assert.equal(Math.abs(restored.p.x-post.x)+Math.abs(restored.p.y-post.y),1);
 assert.equal(blocked(restored,restored.p),false);
 assert.deepEqual(progress(restored),{...old,p:restored.p});
});
test('same hub points to each of the five destinations when its chapter is reached, including old saves',()=>{
 for(const [n,extra,emblem,to] of [[1,{},'cart','southwall'],[3,{},'arch','witch'],[4,{},'lantern','fenroad'],[5,{veil:{stitches:3,hemmed:true,reached:true,latch:true}},'palace','palaceGarden'],[6,{court:{inside:true,glass:true,procession:true}},'root','nave']]){
  const s=game(progress(run('hub',n,extra)));equip(s,'staff');
  assert.equal(journeyEmblem(s),emblem);assert.equal(leadingRoad(s)?.door.to,to);
  assert.equal(exitLocked(s,leadingRoad(s).door),false);
 }
 assert.equal(leadingRoad(run('witch',0)),null);
});
test('an unarmed newcomer can walk the whole cart rut, and old cut or collected grass keeps its value',()=>{
 const s=run('hub',1,{p:{x:2,y:8},face:'right'});
 for(let i=2;i<12;i++)walkOne(s,'right');
 for(let i=8;i<15;i++)walkOne(s,'down');
 assert.equal(s.scene,'southwall');
 const id='hub/8,8',blade=SCENES.hub.props.find(o=>o.id===id);
 assert.deepEqual([blade.x,blade.y],[8,10]);
 const cut=run('hub',3,{p:{x:8,y:10},purse:{cut:[id],gathered:[],gold:0}});
 pickGold(cut,SCENES.hub,()=>{});assert.equal(cut.purse.gold,1);
 const reloaded=game(progress(cut));pickGold(reloaded,SCENES.hub,()=>{});assert.equal(reloaded.purse.gold,1);
});
test('staff prints stop at three traversable cells without tracing a wall or the blocked water gate',()=>{
 for(const [id,n,extra] of [['hub',1,{p:{x:2,y:8}}],['refuge',3,{water:{rubble:true}}],['lake',2,{returned:true}],['throneHall',5,{veil:{stitches:3,hemmed:true,reached:true,latch:true}}]]){
  const s=run(id,n,extra),p=staffBearing(s).steps;
  assert.ok(p.length>1&&p.length<=4,id);
  for(let i=1;i<p.length;i++){
   assert.ok(!blocked(s,p[i]));assert.equal(Math.abs(p[i].x-p[i-1].x)+Math.abs(p[i].y-p[i-1].y),1);
  }
 }
});
test('the cave entrance can be inspected from its dry lip with either tool and stays open without meeting Naia',()=>{
 const make=(p,face,equipped='staff')=>run('lake',2,{p,face,equipped,returned:true,hp:3,lanternOn:false});
 for(const s of [make({x:7,y:4},'down'),make({x:8,y:4},'up'),make({x:7,y:6},'up')]){
  interact(s);assert.equal(s.water.spring,false);
 }
 for(const y of [4,5])for(const item of ['staff','bow']){
  const s=make({x:7,y},'up',item);assert.equal(nearby(s).kind,'caveMist');assert.equal(blocked(s,{x:7,y:3}),true);
  assert.equal(nearbyToolMark(s),null);interact(s);assert.ok(s.water.spring);assert.equal(s.hp,3);assert.ok(s.events.some(e=>e.type==='spring'&&e.opened));
  assert.equal(s.equipped,item);assert.equal(s.lanternOn,false);
  const reopened=game(progress(s));assert.equal(blocked(reopened,{x:7,y:3}),false);
  for(let row=y;row>3;row--)walkOne(reopened,'up');assert.equal(reopened.scene,'gabiaHall');
 }
});
test('sooty prints and journal point through the open shelter before and after reading the letter',()=>{
 for(const letter of [false,true]){
  const s=run('refuge',3,{water:{rubble:true,letter},p:{x:17,y:5},face:'right'});
  const {task}=journalEntry(s);assert.deepEqual([task.x,task.y],[18,5]);
  assert.equal(leadingRoad(s).door.to,'ashmarket');walkOne(s,'right');assert.equal(s.scene,'ashmarket');
  assert.equal(game(progress(s)).water.letter,letter);
 }
});

test('a detour into the palace or a spent freight yard keeps its return route while the staff stays independent of cave inspection',()=>{
 for(const [id,n,expected] of [['palaceGarden',1,'hub'],['freightCut',4,'southwall']]){
  const s=run(id,n,{p:id==='palaceGarden'?{x:12,y:9}:{x:8,y:11}});
  const door=leadingRoad(s)?.door,bearing=staffBearing(s);
  assert.equal(door.to,expected);
  assert.deepEqual(bearing.target,{x:door.x,y:door.y});assert.ok(bearing.steps.length>1);
  assert.deepEqual(bearing.steps[0],s.p);
 }
 const s=run('lake',2,{p:{x:7,y:4},face:'down',equipped:'staff',lanternOn:false});
 use(s);assert.ok(s.lanternOn);assert.ok(!s.events.some(e=>e.type==='roadLook'));
 for(let i=0;i<30;i++)tick(s,.016);
 walk(s,'up');use(s);assert.equal(s.water.spring,false);assert.equal(s.lanternOn,false);
 interact(s);assert.ok(s.water.spring);assert.ok(!s.events.some(e=>e.type==='roadLook'));
});

test('a junction offers three physical footsteps after two fruitless returns, while pausing and new branches leave no trail',()=>{
 const s=run('hub',1),footsteps=()=>s.events.filter(e=>e.steps),arrive=(from,when)=>{s.clock=when;rememberJunction(s,from);};
 arrive('witch',0);arrive('palaceGarden',7);arrive('bakery',18);assert.equal(footsteps().length,0);
 arrive('palaceGarden',22);assert.equal(footsteps().length,0);
 arrive('palaceGarden',28);assert.equal(footsteps().length,1);
 const {steps}=footsteps()[0];assert.deepEqual(steps[0],s.p);assert.equal(steps.length,4);
 for(let i=1;i<steps.length;i++){assert.equal(Math.abs(steps[i].x-steps[i-1].x)+Math.abs(steps[i].y-steps[i-1].y),1);assert.ok(!blocked(s,steps[i]));}
 arrive('palaceGarden',66);assert.equal(footsteps().length,1);
 const reloaded=game(progress(s));reloaded.clock=100;rememberJunction(reloaded,'palaceGarden');assert.ok(!reloaded.events.some(e=>e.steps));
 const completed=run('hub',6,{witch:{ties:['reeds','rootspan'],ring:true},court:{inside:true,glass:true,procession:true},root:{altar:true,shown:true,cooled:true,crossed:true,defeated:true,ending:true,home:true}});
 assert.ok(completed.root.home);for(const t of [0,8,35]){completed.clock=t;rememberJunction(completed,'witch');}
 assert.ok(!completed.events.some(e=>e.steps));
});

test('when the first staff leads a curious player back to the collapsed gate, its engraving distinguishes later equipment',()=>{
 const early=game({v:1,scene:'witch',p:{x:11,y:4},owned:['staff'],equipped:'staff'});
 assert.deepEqual(nearbyToolMark(early),{id:'sword',x:11,y:3,later:true});
 const back=game({...progress(early),owned:['staff','bow','sword'],equipped:'sword'});
 assert.deepEqual(nearbyToolMark(back),{id:'sword',x:11,y:3});walk(back,'up');use(back);contactSword(back);
 assert.equal(back.water.rubble,true);assert.equal(nearbyToolMark(back),null);
});
