import test from 'node:test';
import assert from 'node:assert/strict';
import {MAP_AREAS,areaFor,visitedAreas,regionSnapshot} from '../worldtree-region-map.js';
import {game,progress} from '../worldtree-journey.js';
import {SCENES,TREASURES} from '../worldtree-journey-world.js';
import {mapExits} from '../worldtree-atlas.js';
import {SENTRY} from '../worldtree-sentry.js';

test('every campaign room has one regional home and diagrams contain only actual visited-room connections',()=>{
 const rooms=MAP_AREAS.flatMap(area=>area.rooms.map(([id])=>id));
 assert.equal(new Set(rooms).size,rooms.length);assert.deepEqual([...rooms].sort(),Object.keys(SCENES).sort());
 const all=Object.keys(SCENES),owned=TREASURES.map(t=>t.id);
 for(const seen of [all,all.filter((_,i)=>i%2),['witch','hub','southwall','works','entry','cache']]){
  const s=game({v:1,scene:'hub',owned,seen}),before=progress(s);
  assert.deepEqual(visitedAreas(s).map(a=>a.id),MAP_AREAS.filter(a=>a.rooms.some(([id])=>s.seen.has(id))).map(a=>a.id));
  for(const area of MAP_AREAS){
   const graph=regionSnapshot(s,area.id),ids=new Set(graph.rooms.map(room=>room.id));
   for(const room of graph.rooms){assert.ok(s.seen.has(room.id));assert.equal(areaFor(room.id),area);}
   const expected=[];
   for(const from of ids)for(const path of mapExits(s,from).filter(p=>p.known))expected.push(from+'>'+path.id+'>'+path.door.to);
   const actual=[];
   for(const link of graph.links){
    assert.ok(ids.has(link.from)&&ids.has(link.to));
    for(const p of link.passages){assert.equal(p.locked,mapExits(s,p.from).find(e=>e.id===p.id).locked);actual.push(p.from+'>'+p.id+'>'+p.to);}
   }
   for(const p of graph.outside){assert.ok(s.seen.has(p.to)&&!ids.has(p.to));actual.push(p.from+'>'+p.id+'>'+p.to);}
   assert.deepEqual(actual.sort(),expected.sort());
  }
  assert.deepEqual(progress(s),before,'looking at diagrams must not move, reveal, unlock, reward or save anything');
 }
});

test('the first visit does not expose later rooms and the foundry side door follows its real persistent lock',()=>{
 const first=game(),initial=regionSnapshot(first,areaFor(first.scene).id);
 assert.deepEqual(initial.rooms.map(r=>r.id),['witch']);assert.deepEqual(initial.links,[]);assert.deepEqual(initial.outside,[]);
 const raw={v:1,scene:'gallery',p:{x:20,y:6},owned:['staff','bow'],latches:['practice'],seen:['entry','gallery','serviceHall']};
 const closed=regionSnapshot(game(raw),'excavation');
 const door=graph=>graph.links.find(link=>link.id==='entry~serviceHall');
 assert.equal(door(closed).state,'closed');
 const cleared=game({...raw,cleared:[SENTRY]});
 assert.equal(door(regionSnapshot(cleared,'excavation')).state,'open');
 assert.equal(door(regionSnapshot(game(progress(cleared)),'excavation')).state,'open');
 assert.ok(!closed.rooms.some(r=>r.id==='netiHut'),'being in the excavation is not enough to reveal the old house');
});
