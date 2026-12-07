import test from 'node:test';
import assert from 'node:assert/strict';
import {DIRECTIONS,same,shift} from '../worldtree-world.js';
import {SCENES,TREASURES,FORD} from '../worldtree-journey-world.js';
import {THROAT} from '../worldtree-roots.js';
import {alongPassage,inRoadMouth,roadVergeAt} from '../worldtree-passages.js';
import {game,walk,progress,tick,use,shoot,interact,blocked,exitLocked} from '../worldtree-journey.js';
import {mapExits,pencilRoute,pencilTo} from '../worldtree-atlas.js';
import {tracks as village} from '../worldtree-journey-scenery.js';
import {routes as trails} from '../worldtree-trail-art.js';
import {roads as yards} from '../worldtree-yard-art.js';
import {lanes as marshes} from '../worldtree-shroud-art.js';
import {paths as lakeside} from '../worldtree-river-art.js';
import {SENTRY} from '../worldtree-sentry.js';

const finished={
 v:1,owned:TREASURES.map(t=>t.id),upgrades:TREASURES.map(t=>t.id),seen:Object.keys(SCENES),latches:['main','secretBow'],returned:true,cleared:[SENTRY],
 water:{spring:true,hearth:1,lake:3,rubble:true},trails:{orchardSpan:true,oreChute:true,contacts:3,wicket:true,lantern:true,breach:true},
 archive:{high:true,water:true,print:true,clasps:3,stair:true},rig:{freight:true},witch:{medicine:true,shelf:'right',ring:true,ties:['west','east','bell','reeds','rootspan']},
 relief:{at:22},veil:{stitches:3,hemmed:true,reached:true,latch:true},court:{inside:true,glass:true,procession:true},
 root:{altar:true,shown:true,cooled:true,crossed:true,retreat:true,defeated:true,ending:true}
};
const settle=s=>{tick(s,.1);tick(s,.1);};
// Follow the same midpoint quadratic bends used for the village and trail
// brush strokes. Other regions join their waypoints with straight lines.
function checkCentreline(s,points,curved){
 const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 let start=points[0];
 for(let i=1;i<points.length;i++){
  const corner=points[i],end=curved&&i+1<points.length?mid(corner,points[i+1]):corner;
  const control=curved?corner:mid(start,end);
  for(let n=0;n<=48;n++){
   const u=n/48,v=1-u;
   const [x,y]=start.map((a,j)=>Math.round(a*v*v+2*v*u*control[j]+u*u*end[j]));
   const map=SCENES[s.scene];
   if(map.tiles[y]?.[x]!=='.'&&inRoadMouth(map,x,y,.01))continue;
   assert.ok(!blocked(s,{x,y}),s.scene+' paints over '+x+','+y);
  }
  start=end;
 }
}
test('the centre of each painted field path clears uncut grass, furniture, wall footprints and machinery',()=>{
 for(const id of ['witch','hub',...Object.keys(trails)]){
  const s=game({...finished,scene:id});
  for(const [,points] of village[id]??trails[id])checkCentreline(s,points,true);
 }
 for(const id of ['works','switchyard','falls','lake','foot']){
  const s=game({...finished,scene:id});
  for(const path of yards[id]??lakeside[id]){
   const points=yards[id]?path.map(([x,y])=>[x,y+.18]):path;
   checkCentreline(s,points,false);
  }
 }
 for(const [id,lanes] of Object.entries(marshes)){
  const s=game({...finished,scene:id});
  for(const lane of lanes)checkCentreline(s,lane.map(([x,y])=>[x/32-.5,y/32-.5]),false);
 }
});
test('every open threshold has a clear approach, a matching notebook route and a safe landing after reload',()=>{
 for(const map of Object.values(SCENES))for(const door of map.exits){
  const approach=alongPassage(door,-1),s=game({...finished,scene:map.id,p:approach});
  const label=map.id+' → '+door.to+' ('+door.x+', '+door.y+')';
  assert.equal(s.scene,map.id,label);assert.deepEqual(s.p,approach,label);
  assert.ok(!exitLocked(s,door)&&!blocked(s,door),label);
  const exit=mapExits(s,map.id).find(e=>same(e.door,door));
  assert.deepEqual(pencilRoute(s,map.id,exit),[approach,{x:door.x,y:door.y}],label);
  assert.ok(walk(s,door.face),label);settle(s);
  assert.equal(s.scene,door.to,label);assert.deepEqual(s.p,door.arrive,label);
  assert.ok(!blocked(s,s.p)&&!SCENES[s.scene].exits.some(e=>same(e,s.p)),label);
  const restored=game(progress(s));
  assert.equal(restored.scene,s.scene,label);assert.deepEqual(restored.p,s.p,label);
 }
});
test('wall doors keep their jambs, a road verge permits an outward turn, and a marked ground stair accepts the footstep',()=>{
 for(const map of Object.values(SCENES))for(const door of map.exits){
  for(const [face,[dx,dy]] of Object.entries(DIRECTIONS)){
   if(face===door.face)continue;
   const from=shift(door,-dx,-dy),s=game({...finished,scene:map.id,p:from,face});
   if(!same(s.p,from)||blocked(s,from)||map.exits.some(e=>same(e,from)))continue;
   const label=map.id+' → '+door.to+' from '+face;
   assert.equal(walk(s,face),!!(door.road||door.groundEntry),label);settle(s);
   if(door.groundEntry){
    assert.equal(s.scene,door.to,label);assert.deepEqual(s.p,door.arrive,label);assert.equal(s.face,door.arriveFace,label);continue;
   }
   assert.equal(s.scene,map.id,label);
   if(door.road){
    assert.ok(same(s.p,door),label);
    const resumed=game(progress(s));
    assert.ok(walk(resumed,door.face),label);settle(resumed);
    assert.equal(resumed.scene,door.to,label);assert.deepEqual(resumed.p,door.arrive,label);
   }else assert.deepEqual(s.p,from,label);
  }
 }
});
test('each incoming landing connects to every exit in the completed world, including the return jump across both gaps',()=>{
 for(const source of Object.values(SCENES))for(const arrival of source.exits){
  const id=arrival.to,s=game({...finished,scene:id,p:arrival.arrive});
  for(const exit of mapExits(s,id)){
   if(pencilRoute(s,id,exit))continue;
   const label=source.id+' → '+id+' → '+exit.door.to;
   if(id==='rainStacks'){
    // Upper and lower stacks share a moving shelf. The near bank can recall it independently.
    const high=s.p.y<=7;
    const [sx,sy,side]=high?[15,6,'left']:[8,12,'up'];
    const route=pencilTo(s,id,{x:sx,y:sy},false);assert.ok(route,label);
    const dock=game({...progress(s),p:{x:sx,y:sy},face:side});
    interact(dock);for(let i=0;i<18;i++)tick(dock,.1);
    assert.equal(dock.archive.high,high,label);
    const onboard=high?{x:12,y:6}:{x:12,y:10};assert.ok(pencilTo(dock,id,onboard,false),label);
    const rider=game({...progress(dock),p:onboard,face:'up'});shoot(rider);for(let i=0;i<24;i++)tick(rider,.1);
    assert.ok(pencilRoute(rider,id,exit),label);
    continue;
   }
   assert.ok(id==='falls'||id==='emberway',label);
   const gap=id==='falls'?FORD:THROAT,row=id==='falls'?FORD.rows[0]:THROAT.row;
   const eastbound=s.p.x<=gap.west;
   const bank={x:eastbound?gap.west:gap.east,y:row};
   assert.ok(pencilTo(s,id,bank,false),label);
   const crossing=game({...progress(s),p:bank,face:eastbound?'right':'left',equipped:'bow'});
   assert.ok(use(crossing),label);tick(crossing,.12);tick(crossing,.12);
   assert.deepEqual(crossing.p,{x:eastbound?gap.east:gap.west,y:row},label);
   assert.ok(pencilRoute(crossing,id,exit),label);
  }
 }
});
test('the bolted wickets stop both walking and a bow dash from every available side',()=>{
 for(const id of ['hub','southwall','works','freightCut','switchyard','palaceGarden']){
  const early=game({v:1,scene:id,owned:['staff','bow'],equipped:'bow'});
  for(const door of SCENES[id].exits.filter(e=>!e.secret&&exitLocked(early,e))){
   for(const [face,[dx,dy]] of Object.entries(DIRECTIONS)){
    const p=shift(door,-dx,-dy);
    if(blocked(early,p))continue;
    const s=game({...progress(early),p,face});
    assert.deepEqual(s.p,p);assert.equal(walk(s,face),false);assert.equal(use(s),false);
    settle(s);assert.equal(s.scene,id);assert.deepEqual(s.p,p);
   }
  }
 }
});
test('older saves on a new building or planter footprint resume beside it with the same belongings',()=>{
 for(const [scene,p] of [['hub',{x:7,y:4}],['palaceGarden',{x:10,y:7}],['belfry',{x:10,y:4}]]){
  const s=game({...finished,scene,p,equipped:'rope'});
  assert.equal(s.scene,scene);assert.ok(!blocked(s,s.p));assert.ok(!same(s.p,p));
  assert.ok(Math.abs(s.p.x-p.x)+Math.abs(s.p.y-p.y)<=2);
  assert.deepEqual(s.owned,finished.owned);assert.equal(s.equipped,'rope');
  assert.deepEqual(game(progress(s)).p,s.p);
 }
});
test('the actual south-wall road edge leaves outward and preserves an old save standing on the verge',()=>{
 const data={v:1,intro:3,scene:'southwall',p:{x:21,y:11},face:'right',owned:['staff'],equipped:'staff',hp:4,
  cleared:['orchard-lookout','wall-track'],purse:{gold:2,paid:['orchard-lookout','wall-track']}};
 const s=game(data),saved=progress(s);assert.deepEqual(s.p,data.p);assert.equal(roadVergeAt(SCENES.southwall,s.p).to,'freightCut');
 const restored=game(saved);assert.deepEqual(progress(restored),saved);assert.ok(walk(restored,'right'));
 assert.deepEqual(restored.motion.to,{x:21.5,y:11},'leave straight along the verge, without snapping diagonally to its centre');
 settle(restored);assert.equal(restored.scene,'freightCut');assert.deepEqual(restored.p,{x:3,y:9});assert.equal(restored.hp,4);assert.equal(restored.purse.gold,2);
 assert.ok(restored.trails.steps.has('freightCut~southwall'));assert.deepEqual(game(progress(restored)).p,restored.p);
});
test('every existing clear ordinary road verge accepts an outward step with the exact central-route result',()=>{
 let lanes=0;
 for(const map of Object.values(SCENES))for(const door of map.exits){
  const [dx,dy]=DIRECTIONS[door.face];
  for(const sign of [-1,1]){
   const p=shift(door,-dy,dx,sign);if(roadVergeAt(map,p)!==door)continue;
   const side=game({...finished,scene:map.id,p,face:door.face}),label=map.id+' → '+door.to+' verge '+sign;
   if(!same(side.p,p)||blocked(side,p))continue;
   const centre=game({...finished,scene:map.id,p:alongPassage(door,-1),face:door.face});
   assert.ok(walk(centre,door.face),label);settle(centre);
   const behind=shift(p,-dx,-dy),approach=game({...finished,scene:map.id,p:behind,face:door.face});
   if(same(approach.p,behind)&&!blocked(approach,behind)&&!map.exits.some(e=>same(e,behind))){
    assert.ok(walk(approach,door.face),label);settle(approach);assert.deepEqual(progress(approach),progress(centre),label+' normal approach');
   }
   assert.ok(walk(side,door.face),label);settle(side);assert.deepEqual(progress(side),progress(centre),label+' saved verge');lanes++;
  }
 }
 assert.ok(lanes>=30,'check a world-wide corpus of real road edges, not only the first road');
});
test('a verge remains ordinary ground sideways and never widens authored gates or bypasses the first staff requirement',()=>{
 const map=SCENES.southwall,s=game({...finished,scene:'southwall',p:{x:21,y:11},face:'down'});
 assert.ok(walk(s,'down'));settle(s);assert.equal(s.scene,'southwall');assert.deepEqual(s.p,{x:21,y:12});
 const footprint=JSON.stringify(Object.values(SCENES).map(m=>[m.id,m.tiles,m.exits]));
 for(const m of Object.values(SCENES))for(const door of m.exits){
  const [dx,dy]=DIRECTIONS[door.face];
  const constrained=Object.keys(door).some(k=>!['x','y','to','arrive','arriveFace','face','label','road','needs'].includes(k))||door.needs&&door.needs!=='staff';
  if(!door.road||constrained)for(const sign of [-1,1])assert.notEqual(roadVergeAt(m,shift(door,-dy,dx,sign)),door,m.id+' '+door.to+' keeps its real doorway');
 }
 const first=SCENES.witch.exits.find(e=>e.to==='hub');
 for(const y of [first.y-1,first.y+1]){
  const locked=game({v:1,intro:3,scene:'witch',p:{x:first.x,y},face:'right'});assert.deepEqual(locked.p,{x:first.x,y});
  assert.equal(walk(locked,'right'),false);settle(locked);assert.equal(locked.scene,'witch');assert.equal(locked.owned.length,0);
 }
 assert.equal(JSON.stringify(Object.values(SCENES).map(m=>[m.id,m.tiles,m.exits])),footprint,'no floor, collision or authored exit is carved or rewritten');
});
