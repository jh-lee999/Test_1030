import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,blocked,bowCrossing,use,tick} from '../worldtree-journey.js';
import {pencilTo,pencilTrip,mapExits,pencilRoute} from '../worldtree-atlas.js';
import {supplyRoute} from '../worldtree-resupply.js';
import {SCENES} from '../worldtree-journey-world.js';

// Explicit geometry fixtures. Native checks separately use an entire earned save.
const all=['staff','bow','sword','rope','shroud','crown'];
const make=(scene,p,extra={})=>game({v:1,scene,p,owned:['staff','bow'],equipped:'bow',intro:3,
 seen:['hub','southwall','freightCut','works','millRace','falls'],...extra});
function walking(s,path){
 assert.ok(path?.length);assert.deepEqual(path[0],s.p);
 for(let i=0;i<path.length;i++){
  assert.equal(blocked(s,path[i]),false);
  if(i)assert.equal(Math.abs(path[i].x-path[i-1].x)+Math.abs(path[i].y-path[i-1].y),1);
 }
}
test('a known cart remains reachable from the earned north canal island using the owned Bow',()=>{
 const s=make('freightCut',{x:15,y:4},{trails:{wicket:true}}),before=structuredClone(s),saved=progress(s);
 const exit=mapExits(s,s.scene).find(e=>e.door.to==='southwall');assert.equal(pencilRoute(s,s.scene,exit),null);
 const trip=supplyRoute(s,'cart');assert.deepEqual(trip.rooms,['freightCut','southwall','hub']);assert.equal(trip.exit.door.to,'southwall');
 assert.deepEqual(trip.crossing,{from:{x:14,y:5},to:{x:10,y:5},face:'left',tool:'bow'});
 walking(s,trip.path);assert.deepEqual(trip.path.at(-1),trip.crossing.from);
 assert.deepEqual(s,before);assert.deepEqual(progress(s),saved);
});
test('walking dots stop at the launch rim and the opposite bank resumes the ordinary route',()=>{
 const s=make('freightCut',{x:14,y:5}),trip=supplyRoute(s,'cart');assert.deepEqual(trip.path,[s.p]);assert.equal(trip.crossing.face,'left');
 for(let x=11;x<=13;x++)assert.equal(blocked(s,{x,y:5}),true,'water never becomes a walking tile');
 const landed=make('freightCut',{x:10,y:5}),after=supplyRoute(landed,'cart');assert.ok(after.rooms);assert.equal(after.crossing,undefined);walking(landed,after.path);
});
test('missing Bow or an unvisited supplier never acquires a crossing or reveals a route',()=>{
 const bare=make('freightCut',{x:15,y:4},{owned:['staff'],equipped:'staff'});assert.equal(supplyRoute(bare,'cart').rooms,null);
 const unseen=make('freightCut',{x:15,y:4},{seen:['freightCut','works','southwall']});assert.equal(supplyRoute(unseen,'cart'),null);
 assert.equal(bowCrossing(bare,{x:14,y:5},'left'),null);
 assert.equal(bowCrossing(make('freightCut',{x:10,y:5}),{x:10,y:4},'right'),null);
});
test('both waterfall banks use the existing four-tile fords and choose the nearer approach',()=>{
 const left=make('falls',{x:6,y:6}),trip=supplyRoute(left,'cart');assert.ok(trip.rooms);assert.deepEqual(trip.crossing,{from:{x:11,y:6},to:{x:15,y:6},face:'right',tool:'bow'});walking(left,trip.path);
 const right=make('falls',{x:18,y:6}),door=SCENES.falls.exits.find(e=>e.to==='lake'),back=pencilTrip(right,'falls',door);
 assert.deepEqual(back.crossing,{from:{x:15,y:6},to:{x:11,y:6},face:'left',tool:'bow'});walking(right,back.path);
});
test('the undeployed maintenance bridge and final fire gap share the real Bow crossing rules',()=>{
 const gallery=make('gallery',{x:8,y:8},{seen:['gallery'],latches:[]}),g=pencilTrip(gallery,'gallery',{x:15,y:9});
 assert.deepEqual(g.crossing,{from:{x:9,y:8},to:{x:13,y:8},face:'right',tool:'bow'});walking(gallery,g.path);
 const ember=make('emberway',{x:15,y:7},{owned:all,root:{altar:true,shown:true,cooled:true,crossed:true},court:{glass:true,procession:true},witch:{ties:['rootspan']}});
 const e=pencilTrip(ember,'emberway',{x:4,y:10});assert.deepEqual(e.crossing,{from:{x:14,y:7},to:{x:10,y:7},face:'left',tool:'bow'});walking(ember,e.path);
});
test('each advertised tool edge is traversed by the unchanged X movement in a geometry fixture',()=>{
 for(const [scene,from,face,extra] of [
  ['freightCut',{x:14,y:5},'left',{}],['freightCut',{x:10,y:5},'right',{}],
  ['falls',{x:11,y:6},'right',{}],['falls',{x:15,y:10},'left',{}],
  ['gallery',{x:9,y:8},'right',{latches:[]}],
  ['emberway',{x:14,y:7},'left',{owned:all,root:{altar:true,shown:true,cooled:true,crossed:true},court:{glass:true,procession:true},witch:{ties:['rootspan']}}]
 ]){
  const s=make(scene,from,extra);s.foes=[];s.face=face;const crossing=bowCrossing(s,from,face);assert.ok(crossing,scene);assert.ok(use(s));
  for(let i=0;i<12;i++)tick(s,.05);assert.deepEqual(s.p,crossing.to,scene);assert.equal(s.leap,null,scene);
 }
});
test('untied rope bridges still block resupply even with the Bow',()=>{
 const s=make('ashmarket',{x:20,y:11},{owned:all,seen:['ashmarket','refuge','witch','hub'],witch:{ties:[]}}),before=structuredClone(s);
 assert.equal(supplyRoute(s,'cart').rooms,null);assert.deepEqual(s,before);
});
test('existing walking routes retain their exact pencil line and require no extra action',()=>{
 const s=make('hub',{x:12,y:8}),site=SCENES.hub.props.find(o=>o.kind==='breadCart'),before=structuredClone(s),direct=pencilTo(s,'hub',site),trip=pencilTrip(s,'hub',site);
 assert.deepEqual(trip,{path:direct});assert.equal(supplyRoute(s,'cart').crossing,undefined);assert.deepEqual(s,before);
});
