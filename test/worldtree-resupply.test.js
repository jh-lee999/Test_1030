import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,blocked,objective} from '../worldtree-journey.js';
import {supplyPlaces,supplyRoute} from '../worldtree-resupply.js';
import {AID_ROUTE} from '../worldtree-relief.js';

// Explicit model fixtures. Browser checks use separately earned whole records.
const owned=['staff','bow','sword'];
const ready={v:1,scene:'hub',p:{x:5,y:5},owned,equipped:'sword',intro:3,returned:true,
 latches:['main','practice'],water:{spring:true,hearth:1,lake:3,rubble:true},
 seen:['hub','bakery','witch','refuge','ashmarket'],purse:{gold:4,caches:['buried-side']}};
const ids=s=>supplyPlaces(s).map(p=>p.id);

test('resupply shows only visited existing suppliers and ends bread requests when the stock is full',()=>{
 const unknown=game({...ready,scene:'witch',p:{x:12,y:7},seen:['witch']});assert.deepEqual(ids(unknown),[]);
 const cart=game({...ready,seen:['hub']});assert.deepEqual(ids(cart),['cart']);assert.equal(supplyRoute(cart,'pantry'),null);
 const poor=game({...ready,seen:['hub'],purse:{}});assert.equal(poor.purse.gold,0);assert.deepEqual(ids(poor),['cart'],'price information does not grant funds or hide a known supplier');
 const s=game(ready);assert.deepEqual(ids(s),['cart','pantry']);assert.equal(supplyPlaces(s)[0].offer,'우유빵 2골드');
 const full=game({...ready,purse:{...ready.purse,bun:true}});assert.deepEqual(ids(full),[],'replenishment does not turn into an unrequested wrap purchase');
 const stocked=game({...ready,purse:{gold:3,caches:['buried-side','freight-bank','sluice-bank'],wrap:true,bun:true}});assert.deepEqual(ids(stocked),[]);
});

test('a second bread pocket offers replenishment after just one parcel has been consumed',()=>{
 const s=game({...ready,owned:[...owned,'rope'],archive:{high:true,water:true,print:true,clasps:3,stair:true},purse:{...ready.purse,bun:true}});
 assert.equal(s.archive.stair,true);assert.equal(s.purse.spare,false);assert.ok(ids(s).includes('cart'));
 const full=game({...progress(s),purse:{...progress(s).purse,spare:true}});assert.ok(!ids(full).includes('cart'));
});

test('a local shop route stops at a free adjacent cell rather than plotting through the physical counter',()=>{
 const s=game(ready),before=structuredClone(s),saved=progress(s),goal=objective(s);
 for(const id of ['cart','pantry']){
  const route=supplyRoute(s,id);assert.ok(route.rooms);assert.ok(route.path?.length);
  if(route.exit)assert.equal(route.exit.door.to,'bakery');
  else{const last=route.path.at(-1);assert.equal(Math.abs(last.x-route.site.x)+Math.abs(last.y-route.site.y),1);assert.equal(blocked(s,last),false);assert.equal(blocked(s,route.site),true);}
 }
 assert.deepEqual(s,before);assert.deepEqual(progress(s),saved);assert.equal(objective(s),goal);
});

test('resupply follows a directed chain of visited, opened rooms without revealing a shorter unseen connection',()=>{
 const s=game({...ready,scene:'rootLift',p:{x:4,y:10},owned:[...owned,'rope','shroud','crown'],witch:{ties:['rootspan']},
  root:{altar:true,shown:true,cooled:true},court:{glass:true,procession:true},seen:['rootLift','rootCellar','nave','hub','bakery']}),saved=progress(s);
 const route=supplyRoute(s,'pantry');assert.deepEqual(route.rooms,['rootLift','rootCellar','nave','hub','bakery']);assert.equal(route.exit.door.to,'rootCellar');assert.ok(route.path.length);
 const missing=game({...saved,seen:['rootLift','rootCellar','hub','bakery']});assert.equal(supplyRoute(missing,'pantry').rooms,null);
 assert.deepEqual(progress(s),saved);
});

test('a remembered destination is not treated as reachable through the current untied bridges',()=>{
 const saved={...ready,scene:'ashmarket',p:{x:20,y:11},owned:[...owned,'rope'],seen:['ashmarket','refuge','witch','hub'],witch:{ties:[]}};
 const closed=game(saved);assert.equal(supplyRoute(closed,'cart').rooms,null);
 const opened=game({...saved,witch:{ties:['west','east']}}),route=supplyRoute(opened,'cart');
 assert.deepEqual(route.rooms,['ashmarket','refuge','witch','hub']);assert.equal(route.exit.door.to,'refuge');assert.ok(route.path);
});

test('the clinic distinguishes an earned unclaimed dose from an empty bottle and never offers a full or unvisited one',()=>{
 const base={...ready,scene:'ashmarket',p:{x:20,y:11},owned:[...owned,'rope'],seen:['ashmarket','dispensary'],
  witch:{medicine:true,ties:['west','east']},relief:{at:AID_ROUTE.length-1,u:0}};
 const gift=game(base),g=supplyRoute(gift,'clinic');assert.ok(g);assert.deepEqual(g.site,{id:'clinic',name:'포셔의 비상약',offer:'배달한 비상약 받기',scene:'dispensary',x:13,y:6});assert.equal(g.exit.door.to,'dispensary');
 const empty=game({...base,relief:{...base.relief,flask:'empty'}}),e=supplyRoute(empty,'clinic');assert.deepEqual({x:e.site.x,y:e.site.y},{x:15,y:6});assert.match(e.site.offer,/채우기/);
 for(const changes of [{relief:{...base.relief,flask:'full'}},{seen:['ashmarket']},{relief:{at:12,u:0}}])assert.equal(supplyRoute(game({...base,...changes}),'clinic'),null);
});

test('an injured early adventurer can remember the nearby bed and walk back through the opened bridge and storeroom without healing from the map',()=>{
 const s=game({v:1,scene:'gallery',p:{x:17,y:8},owned:['staff','bow'],equipped:'bow',intro:3,hp:1,
  seen:['gallery','netiStore','netiHut'],latches:['practice'],rig:{open:true,docked:true,compass:true}}),before=structuredClone(s),saved=progress(s),goal=objective(s);
 const sites=supplyPlaces(s);assert.equal(sites.length,1);assert.equal(sites[0].id,'rest-netiHut-hutBed');assert.match(sites[0].offer,/무료/);
 const route=supplyRoute(s,sites[0].id);assert.deepEqual(route.rooms,['gallery','netiStore','netiHut']);assert.equal(route.exit.door.to,'netiStore');
 assert.ok(route.path.length>2);for(const p of route.path)assert.equal(blocked(s,p),false);
 assert.deepEqual(s,before);assert.deepEqual(progress(s),saved);assert.equal(objective(s),goal);
 const bed=game({...saved,scene:'netiHut',p:{x:16,y:6}}),local=supplyRoute(bed,sites[0].id);assert.deepEqual(local.rooms,['netiHut']);
 const last=local.path.at(-1);assert.equal(Math.abs(last.x-local.site.x)+Math.abs(last.y-local.site.y),1);assert.equal(blocked(bed,last),false);
 assert.deepEqual(supplyPlaces(game({...saved,hp:5})),[],'a full player needs no free recovery reminder');
});

test('recovery reminders respect visited rooms, dry cups, the earned sixth heart and existing bread requests',()=>{
 const bare=game({v:1,scene:'hub',owned:['staff'],hp:1,seen:['hub']});assert.deepEqual(ids(bare),['cart']);assert.equal(supplyRoute(bare,'rest-netiHut-hutBed'),null);
 const dry=game({v:1,scene:'rootCellar',owned:['staff','bow','sword','rope','shroud','crown'],hp:1,seen:['rootCellar'],court:{inside:true,glass:true,procession:true},root:{altar:true,shown:true}});assert.equal(dry.scene,'rootCellar');assert.ok(!ids(dry).includes('rest-rootCellar-cellarCup'));
 const wet=game({...progress(dry),root:{...dry.root,cup:true}});assert.ok(ids(wet).includes('rest-rootCellar-cellarCup'));
 const grown=game({v:1,scene:'hub',owned:['staff','bow'],hp:5,cleared:['foundry-sentry'],seen:['hub','netiHut']});
 assert.deepEqual(ids(grown),['cart','rest-netiHut-hutBed']);assert.equal(supplyPlaces(grown).filter(p=>p.scene==='netiHut').length,1);
 const full=game({...progress(grown),hp:6});assert.deepEqual(ids(full),['cart']);assert.equal(grown.hp,5);
});
