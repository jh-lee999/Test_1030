import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,attack,shoot,use,tick,blocked} from '../worldtree-journey.js';
import {STAFF} from '../worldtree-strikes.js';

const cases=[
 ['southwall',{x:10,y:10},'orchardSpan',['staff'],['orchard-run','orchard-lookout','fruit-pit','fruit-fork','wall-track','apple-bear'],'breakBarrier'],
 ['gallery',{x:21,y:8},'oreChute',['staff','bow'],['ore-pebble','ore-runner'],'breakBarrier'],
 ['highpass',{x:15,y:8},'breach',['staff'],['crag-axe','crag-bead'],'splitScree']
];
const advance=(s,t,dt=1/60)=>{for(let left=t;left>1e-8;left-=dt)tick(s,Math.min(left,dt));};
function scene(row,offset=-1,face='right'){
 const [id,at,,owned,cleared]=row;
 return game({v:1,scene:id,p:{x:at.x+offset,y:at.y},face,owned,equipped:owned.at(-1),cleared});
}

test('staff contact opens existing loose obstacles on the hit beat once, preserves resources and resumes the opened path',()=>{
 for(const row of cases)for(const dt of [1/120,1/30,.1]){
  const [,,flag,,,kind]=row,s=scene(row),before=progress(s);assert.equal(s.foes.length,0);assert.ok(attack(s));
  advance(s,STAFF.wind-.001,dt);assert.equal(s.trails[flag],false);
  assert.equal(game(progress(s)).trails[flag],false,'saving during the windup cannot award an unmade strike');
  advance(s,.012,dt);assert.equal(s.trails[flag],true);
  const event=s.events.find(e=>e.type===kind);assert.ok(event);assert.equal(event.cause,'staff');assert.ok(event.t>=STAFF.wind-1e-8&&event.t<STAFF.wind+.012);
  assert.ok(s.events.some(e=>e.type==='staffSwing'&&e.hit));assert.equal(s.events.filter(e=>e.type==='staffSurface').length,0,'a successful break has its existing impact sound, not a second cosmetic tap');
  assert.deepEqual(s.p,before.p);assert.equal(s.motion,null);assert.equal(s.equipped,before.equipped);assert.deepEqual(s.purse.gold,before.purse.gold);assert.equal(s.hp,before.hp);
  advance(s,.45,dt);assert.ok(!blocked(s,row[1]));const saved=progress(s);assert.deepEqual(progress(game(saved)),saved);
  assert.ok(attack(s));advance(s,.5,dt);assert.equal(s.events.filter(e=>e.type===kind).length,1,'repeated swings never break or reward the same obstacle twice');
 }
});

test('the staff still needs its real forward surface and ordinary pebbles do not gain this force',()=>{
 for(const row of cases){
  const far=scene(row,-2);attack(far);advance(far,.5);assert.equal(far.trails[row[2]],false);
  const away=scene(row,-1,'left');attack(away);advance(away,.5);assert.equal(away.trails[row[2]],false);
  const pebble=scene(row);shoot(pebble);advance(pebble,1);assert.equal(pebble.trails[row[2]],false);
 }
 // Three reachable approaches to the mine board, including above/below it.
 for(const [p,face]of [[{x:20,y:8},'right'],[{x:21,y:7},'down'],[{x:21,y:9},'up']]){
  const s=game({v:1,scene:'gallery',p,face,owned:['staff','bow'],cleared:cases[1][4]});assert.deepEqual(s.p,p);attack(s);advance(s,.5);assert.equal(s.trails.oreChute,true);
 }
});

test('heavy entry rubble and the sword-levered slab keep their existing tool requirements',()=>{
 const rubble=game({v:1,scene:'witch',p:{x:11,y:4},face:'up',owned:['staff','bow']});attack(rubble);advance(rubble,.6);assert.equal(rubble.water.rubble,false);assert.ok(blocked(rubble,{x:11,y:3}));
 const slab=game({v:1,scene:'highpass',p:{x:6,y:8},face:'right',owned:['staff','bow','sword'],equipped:'sword',cleared:cases[2][4]});
 attack(slab);advance(slab,.6);assert.equal(slab.trails.roller,false,'owning the sword must not turn Z into its lever action');
 assert.ok(use(slab));assert.equal(slab.trails.roller,false);advance(slab,.14);assert.equal(slab.trails.roller,true,'the deliberate sword action still works at its downward contact');
});

test('a nearby foe hit cannot swallow the same real staff contact on a loose board (authored collision fixture)',()=>{
 const s=game({v:1,scene:'gallery',p:{x:20,y:8},face:'right',owned:['staff','bow'],latches:['practice']}),foe=s.foes.find(e=>e.id==='ore-runner');assert.ok(foe);
 // An ordinary committed, nonoverlapping body beside the board; this fixture
 // tests the two contacts, not an earned enemy route or human combat skill.
 foe.p={x:20.2,y:8.8};foe.phase='rest';foe.until=10;
 const hp=foe.hp;attack(s);advance(s,.14);assert.ok(foe.hp<hp);assert.equal(s.trails.oreChute,true);
 assert.equal(s.events.filter(e=>e.type==='breakBarrier').length,1);assert.ok(s.melee.contacts.has(foe.id));
});
