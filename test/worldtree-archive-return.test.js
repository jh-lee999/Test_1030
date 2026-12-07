import test from 'node:test';
import assert from 'node:assert/strict';
import {SCENES} from '../worldtree-journey-world.js';
import {ARCHIVE_STAIR} from '../worldtree-archive.js';
import {game,progress,blocked,nearby,interact,use} from '../worldtree-journey.js';
import {pencilTo} from '../worldtree-atlas.js';
import {journalEntry} from '../worldtree-itinerary.js';

// Authored post-Book geometry/reward fixtures. The retained native campaign
// and each separate whole-earned-save browser check are recorded separately.
const base=progress(game({v:1,scene:'firstLeaf',p:{x:20,y:13},checkpoint:{x:20,y:13},face:'up',
 owned:['staff','bow','sword','rope'],equipped:'sword',hp:3,archive:{water:true,print:true,clasps:3},
 seen:['witch','hub','refuge','ashmarket','stackroom','archiveHall','firstLeaf','witchCourt'],purse:{bun:true}}));

test('the new Rope points at the solid winch beside the real return stair while keeping the next treasure objective',()=>{
 const s=game(base),before=progress(s),map=SCENES.firstLeaf,anchor=ARCHIVE_STAIR.firstLeaf;
 const ring=map.props.find(p=>p.kind==='stairRing'),door=map.exits.find(e=>e.archive==='stair');
 assert.deepEqual({x:ring.x,y:ring.y},anchor.ring);assert.deepEqual({x:door.x,y:door.y},anchor.door);
 assert.equal(map.tiles[ring.y][ring.x],'.','the winch stands on its own landing');assert.equal(blocked(s,ring),true,'the physical winch still blocks feet');
 const entry=journalEntry(s);assert.equal(entry.leg.image,'shroud');assert.deepEqual({x:entry.task.x,y:entry.task.y},anchor.ring);
 const path=pencilTo(s,s.scene,entry.task);assert.ok(path.length>1);
 const end=path.at(-1);assert.equal(Math.abs(end.x-ring.x)+Math.abs(end.y-ring.y),1);
 assert.ok(Math.abs(end.x-door.x)+Math.abs(end.y-door.y)<=4,'the switch and the stairs are visible in one nearby area');
 assert.ok(path.every(p=>!blocked(s,p)));assert.deepEqual(progress(s),before);
});

test('both real winch approaches cast at the ring, unfold at the actual door, reward once, and retain the complete save',()=>{
 for(const [p,face] of [[{x:4,y:12},'right'],[{x:5,y:11},'down']])for(const bun of [false,true]){
  const s=game({...base,p,face,purse:{bun}}),before=progress(s);assert.equal(nearby(s)?.useTool,'rope');
  interact(s);assert.equal(s.equipped,'rope');assert.equal(s.archive.stair,true);assert.equal(s.purse.bun,true);assert.equal(s.purse.spare,bun);
  const unfolded=s.events.find(e=>e.type==='shelfUnroll');assert.deepEqual(unfolded.at,ARCHIVE_STAIR.firstLeaf.door);assert.deepEqual(unfolded.to,ARCHIVE_STAIR.firstLeaf.ring);
  assert.equal(s.events.filter(e=>e.type==='shelfUnroll').length,1);assert.equal(s.hp,before.hp);assert.equal(s.purse.gold,before.purse.gold);
  const saved=progress(s);assert.deepEqual(progress(game(saved)),saved);
  const task=journalEntry(s).task;assert.deepEqual({x:task.x,y:task.y},ARCHIVE_STAIR.firstLeaf.door);assert.ok(pencilTo(s,s.scene,task));
  const repeated=game(saved);assert.ok(use(repeated));assert.deepEqual(progress(repeated),saved);
  assert.equal(repeated.events.filter(e=>e.type==='shelfUnroll').length,0,'a real repeated use after reload gives no second unfold or reward');
 }
});

test('existing legal upper-room saves keep their exact position, health, possessions and chapter after the winch moves',()=>{
 const map=SCENES.firstLeaf,s=game(base);let checked=0;
 for(let y=0;y<map.tiles.length;y++)for(let x=0;x<map.tiles[y].length;x++){
  const p={x,y};if(blocked(s,p)||map.exits.some(e=>e.x===x&&e.y===y)||x===6&&y===7)continue;
  const saved={...base,p},loaded=game(saved);assert.deepEqual(progress(loaded),saved);checked++;
 }
 assert.ok(checked>140);
 const noRope=game({...base,p:{x:4,y:12},face:'right',owned:['staff','bow','sword'],equipped:'staff'}),before=progress(noRope);
 interact(noRope);assert.equal(noRope.archive.stair,false);assert.deepEqual(progress(noRope),before,'a missing tool cannot lower or reward the stair');
});
