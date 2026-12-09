import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,exitLocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {pencilTrip} from '../worldtree-atlas.js';
import {supplyPlaces,supplyRoute} from '../worldtree-resupply.js';

// Explicit offline geometry/progression fixtures. Browser regressions restore
// the whole actually earned773 save once, rather than writing live positions.
const ready={v:1,scene:'works',p:{x:4,y:4},intro:3,owned:['staff','bow'],equipped:'staff',hp:4,
 seen:['works','entry','cache','netiCave','netiHut','southwall','hub'],latches:['main','practice'],returned:true,
 rig:{exposed:true,open:true,track:'receiving',docked:true,compass:true},trails:{wicket:true}};
function route(s,id='rest-netiHut-hutBed'){
 const before=structuredClone(s),saved=progress(s),places=supplyPlaces(s),result=supplyRoute(s,id);
 assert.deepEqual(s,before);assert.deepEqual(progress(s),saved);assert.deepEqual(supplyPlaces(s),places);return result;
}
test('a previously opened nearby work shaft is used instead of a distant entrance to the same next room',()=>{
 const s=game(ready),r=route(s);assert.deepEqual(r.rooms,['works','entry','cache','netiCave','netiHut']);
 assert.deepEqual({x:r.exit.door.x,y:r.exit.door.y},{x:5,y:12});assert.equal(r.path.length-1,9);assert.deepEqual(r.path.at(-1),{x:5,y:12});
});
test('the shorter remembered shaft is not offered while its latch is still closed',()=>{
 const s=game({...ready,latches:[]}),shaft=SCENES.works.exits.find(e=>e.x===5&&e.y===12);assert.equal(exitLocked(s,shaft),true);
 const r=route(s);assert.deepEqual({x:r.exit.door.x,y:r.exit.door.y},{x:19,y:12});assert.equal(r.path.length-1,23);
});
test('standing beside the original entrance keeps that genuinely shorter approach',()=>{
 const s=game({...ready,p:{x:19,y:11}}),r=route(s);assert.deepEqual({x:r.exit.door.x,y:r.exit.door.y},{x:19,y:12});assert.equal(r.path.length,2);
});
test('equally short approaches keep the original authored order',()=>{
 const s=game({...ready,p:{x:12,y:9}}),doors=SCENES.works.exits.filter(e=>e.to==='entry'),trips=doors.map(d=>pencilTrip(s,s.scene,d,false));assert.equal(trips[0].path.length,trips[1].path.length);
 assert.deepEqual(route(s).exit.door,doors[0]);
});
test('the same rule uses the unlocked north return when leaving the upper mine',()=>{
 const s=game({...ready,scene:'entry',p:{x:12,y:3}}),r=route(s,'cart');assert.deepEqual(r.rooms,['entry','works','southwall','hub']);
 assert.deepEqual({x:r.exit.door.x,y:r.exit.door.y},{x:12,y:2});assert.equal(r.path.length,2);
});
test('a remembered chute still uses the real owned Bow crossing and leaves its walking line at the rim',()=>{
 const s=game({...ready,scene:'gallery',p:{x:8,y:8},seen:['gallery','entry','works','southwall','hub'],latches:[],trails:{wicket:true,oreChute:true}}),r=route(s,'cart');
 assert.deepEqual(r.rooms,['gallery','entry','works','southwall','hub']);assert.equal(r.exit.door.trail,'oreChute');
 assert.deepEqual(r.crossing,{from:{x:9,y:8},to:{x:13,y:8},face:'right',tool:'bow'});assert.deepEqual(r.path.at(-1),r.crossing.from);
});
