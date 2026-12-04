import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,nearby,interact,blocked} from '../worldtree-journey.js';
import {SCENES,TREASURES} from '../worldtree-journey-world.js';
import {restPlaces,restSite} from '../worldtree-rest.js';
import {pencilTo} from '../worldtree-atlas.js';
import {SENTRY} from '../worldtree-sentry.js';

// Explicit rule fixtures; native earned-save verification is separate.
const kit=TREASURES.map(p=>p.id),base={v:1,owned:kit,equipped:'staff',cleared:[SENTRY],hp:1,
 rig:{exposed:true,open:true,docked:true,compass:true},
 water:{spring:true,hearth:1,lake:3,rubble:true},witch:{shelf:'up',ties:['west','east','bell','reeds','rootspan'],ring:true},
 court:{inside:true,glass:true,procession:true},root:{altar:true,shown:true,cooled:true,cup:true,crossed:true},
 purse:{gold:4,caches:['buried-side'],bun:true},seen:Object.keys(SCENES)};
function approach(scene,place,overrides={}){
 for(const [dx,dy,face] of [[0,1,'up'],[1,0,'left'],[0,-1,'down'],[-1,0,'right']]){
  const p={x:place.x+dx,y:place.y+dy},s=game({...base,scene,p,face,...overrides});
  if(s.scene===scene&&s.p.x===p.x&&s.p.y===p.y&&!blocked(s,p)&&nearby(s)?.kind===place.kind)return s;
 }assert.fail('No real approach to '+scene+' '+place.kind);
}
test('all existing physical recovery places keep their real HP rules, possessions and checkpoints and emit feedback only on actual gain',()=>{
 const reference=game({...base,scene:'refuge',p:{x:12,y:12}});let count=0;
 for(const scene of Object.keys(SCENES))for(const place of restPlaces(reference,scene)){
  const s=approach(scene,place),before=progress(s);assert.match(nearby(s).label,/체력 회복|대화 · 회복/);
  interact(s);assert.equal(s.hp,6,scene);assert.deepEqual(s.purse,game(before).purse,scene);assert.deepEqual(s.checkpoint,before.checkpoint,scene);assert.deepEqual(s.owned,before.owned,scene);
  const event=s.events.find(e=>e.type==='restHeal');assert.equal(event.gain,5,scene);assert.deepEqual(event.at,{x:place.x,y:place.y});
  interact(s);assert.equal(s.events.filter(e=>e.type==='restHeal').length,1,'full HP is not another recovery');
  const saved=game(progress(s));assert.equal(saved.hp,6);assert.deepEqual(progress(saved).purse,progress(s).purse);assert.equal(saved.events.some(e=>e.type==='restHeal'),false);count++;
 }assert.ok(count>=10,'include the later physical springs as well as beds');
});
test('the old-home bed restores the current health cap without awarding treasure, opening a door, charging money or changing the checkpoint',()=>{
 for(const cleared of [[],[SENTRY]]){
  const s=game({v:1,scene:'netiHut',p:{x:13,y:8},face:'up',owned:['staff','bow'],equipped:'bow',hp:2,
   rig:{exposed:true,open:true,docked:true,compass:false},cleared,purse:{gold:3,bun:true}});
  const before=progress(s),place=restPlaces(s).find(p=>p.kind==='hutBed');assert.ok(place?.ready);
  assert.equal(s.hp,2,'finding the resting place on a map does not heal');
  assert.equal(nearby(s)?.kind,'hutBed');assert.ok(blocked(s,place),'the existing bed stays solid');
  interact(s);assert.equal(s.hp,cleared.length?6:5);
  assert.deepEqual({...progress(s),hp:before.hp},before,'rest changes only health in the whole persistent state');
  assert.equal(s.events.filter(e=>e.type==='restHeal').length,1);
  const full=progress(s);interact(s);assert.deepEqual(progress(s),full);assert.equal(s.events.filter(e=>e.type==='restHeal').length,1);
  assert.deepEqual(progress(game(full)),full,'restoring this actual room checkpoint retains the healed health and closed compass door');
 }
});
test('a dry cellar cup remains dry in the interaction and map until the real water state is available',()=>{
 const place=SCENES.rootCellar.props.find(p=>p.kind==='cellarCup'),s=approach('rootCellar',place,{root:{...base.root,cup:false}});
 assert.equal(restSite(s,place).ready,false);assert.match(nearby(s).label,/마른/);
 const before=progress(s);interact(s);assert.equal(s.hp,1);assert.deepEqual(s.root,before.root);assert.equal(s.events.some(e=>e.type==='restHeal'),false);
 assert.equal(restPlaces(s).find(p=>p.kind==='cellarCup').ready,false);
});
test('reading recovery maps neither reveals an unvisited room nor opens the shelf or changes the chapter, money or HP',()=>{
 const s=game({v:1,owned:['staff','bow','sword'],scene:'stackroom',p:{x:4,y:11},water:{rubble:true},hp:1});
 const before=progress(s);assert.deepEqual(restPlaces(s,'refuge'),[]);
 const place=restPlaces(s).find(p=>p.kind==='medicine');assert.ok(place);
 const path=pencilTo(s,s.scene,place);assert.ok(path,'the existing western route also reaches the medicine');
 assert.ok(path.every(p=>!blocked(s,p)),'mark a real walking route, never a closed shelf arm');
 for(let i=0;i<10;i++)restPlaces(s);
 assert.deepEqual(progress(s),before);assert.equal(s.events.length,0);
 assert.equal(s.witch.shelf,'standing');
});
test('a medicine rest still collects Posher’s quest bottle once, while unrelated conversations do not manufacture recovery feedback',()=>{
 const place=SCENES.stackroom.props.find(p=>p.kind==='medicine'),s=approach('stackroom',place);
 assert.equal(s.witch.medicine,false);interact(s);assert.ok(s.witch.medicine);
 assert.equal(s.events.filter(e=>e.type==='takeMedicine').length,1);assert.equal(s.events.filter(e=>e.type==='restHeal').length,1);
 interact(s);assert.equal(s.events.filter(e=>e.type==='takeMedicine').length,1);
 const talk=game({v:1,owned:['staff'],scene:'witch',p:{x:11,y:7},face:'up',hp:1});interact(talk);assert.equal(talk.hp,1);assert.equal(talk.events.some(e=>e.type==='restHeal'),false);
});
test('Naia is a visible recovery destination before the first conversation, while only that conversation opens the mist and restores health',()=>{
 for(const hp of [2,6]){
  const s=game({v:1,scene:'lake',p:{x:18,y:9},face:'right',owned:['staff','bow'],cleared:[SENTRY],hp}),before=progress(s),place=restPlaces(s).find(p=>p.kind==='naia');
  assert.ok(place?.ready);assert.match(place.label,/대화.*회복/);assert.ok(blocked(s,place),'Naia keeps her existing solid body');
  assert.ok(pencilTo(s,'lake',place));assert.deepEqual(progress(s),before,'finding and drawing a route neither heals nor reveals the mist path');assert.equal(s.water.spring,false);
  interact(s);assert.equal(s.hp,6);assert.equal(s.water.spring,true);assert.match(s.message,/나이아.*가비아/);
  assert.deepEqual(s.purse,game(before).purse);assert.deepEqual(s.owned,before.owned);assert.deepEqual(s.checkpoint,before.checkpoint);
  assert.equal(s.events.filter(e=>e.type==='restHeal').length,hp<6?1:0);if(hp<6)assert.equal(s.events.find(e=>e.type==='restHeal').gain,6-hp);
  const healed=progress(s);interact(s);assert.deepEqual(progress(s),healed);assert.deepEqual(progress(game(healed)),healed);
 }
});
test('recovery listings do not expose Naia in an unvisited lake or label other non-healing residents as recovery sources',()=>{
 const s=game({v:1,scene:'hub',owned:['staff','bow'],hp:2}),before=progress(s);assert.deepEqual(restPlaces(s,'lake'),[]);
 for(const kind of ['erpin','eshur','gabia','ifrit','mistletoe'])assert.equal(restSite(s,{kind}),null,kind);
 assert.deepEqual(progress(s),before);assert.equal(s.events.length,0);
});
