import test from 'node:test';
import {contactSword} from './helpers/worldtree-contact.js';
import assert from 'node:assert/strict';
import {DIRECTIONS,same,shift} from '../worldtree-world.js';
import {SCENES,PROLOGUE,TREASURES,countered,CONNECTIONS,WINCH,YARD,SPAN,roadKey} from '../worldtree-journey-world.js';
import {SAVE,game,progress,nextIntro,walk,pressDirection,gait,tick,use,interact,equip,attack as staffAttack,shoot,blocked,gateOpen,hint,objective,snack,buySupply} from '../worldtree-journey.js';
import {DECKS,cleat,deckPoint,deckOffset,ropeTarget} from '../worldtree-witch.js';
import {cartPosition,excavationDrive} from '../worldtree-mine.js';
import {walkBodyInWay} from '../worldtree-journey-combat.js';

function wait(s,seconds,dt=1/60,held=null){while(seconds>1e-7){const n=Math.min(dt,seconds);tick(s,n,held);seconds-=n;}}
function walkTo(s,end){
 // Source-aware test controller: replan around actual live bodies after every
 // real step. The former full static route could walk through an enemy's feet.
 for(let attempt=0;attempt<200;attempt++){
  if(same(s.p,end))return;
  const map=SCENES[s.scene],q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let route;
  for(const [p,path] of q){
   if(same(p,end)){route=path;break;}
   for(const [f,d] of Object.entries(DIRECTIONS)){
    const n=shift(p,...d),key=n.x+','+n.y;
    if(seen.has(key)||blocked(s,n)||map.exits.some(e=>same(e,n))||walkBodyInWay(s,p,n,.152))continue;
    seen.add(key);q.push([n,[...path,f]]);
   }
  }
  if(route?.length&&walk(s,route[0]))wait(s,.152);else wait(s,.2);
 }
 assert.fail('No walkable path in '+s.scene+' to '+JSON.stringify(end));
}
function go(s,x,y){walkTo(s,{x,y});}
function exitTo(s,to,which=null){
 const e=SCENES[s.scene].exits.find(e=>e.to===to&&(which===null||e.latch===which)),[dx,dy]=DIRECTIONS[e.face];
 walkTo(s,shift(e,-dx,-dy));assert.ok(walk(s,e.face));wait(s,.155);assert.equal(s.scene,to);
}
function aimAtGrate(s,x,y){
 go(s,x,y);assert.equal(walk(s,'up'),false);assert.equal(s.face,'up');
}
function local(scene,p,face='up',owned=['staff','bow'],more={}){
 return game({v:1,scene,p,face,owned,equipped:owned.at(-1),...more});
}
test('walk from the witch exit to Eldr and the first human’s old home, recover the bow from its storeroom, and return through the timed door',()=>{
 let s=game();assert.equal(use(s),false);assert.equal(walk(s,'up'),false);
 for(const _ of PROLOGUE)nextIntro(s);
 go(s,10,7);interact(s);exitTo(s,'hub');exitTo(s,'southwall');exitTo(s,'freightCut');exitTo(s,'works');assert.ok(blocked(s,{x:5,y:12}));exitTo(s,'entry');
 assert.ok(gateOpen(s));wait(s,.6);assert.ok(!gateOpen(s));
 go(s,12,10);wait(s,.8,1/60,'up');assert.ok(!s.latches.has('main'));
 const side=SCENES.entry.exits.find(e=>e.trace);
 use(s);assert.ok(!s.rig.exposed);assert.ok(blocked(s,side));
 aimAtGrate(s,18,11);shoot(s);wait(s,.4);assert.ok(!s.rig.open);
 interact(s);assert.ok(s.rig.exposed);assert.ok(blocked(s,side));
 wait(s,.5);shoot(s);assert.equal(s.pinAt,null);wait(s,.09);assert.notEqual(s.pinAt,null);assert.ok(blocked(s,side));
 wait(s,.6);assert.ok(!blocked(s,side));s=game(progress(s));assert.ok(s.rig.open);
 exitTo(s,'cache');const dig=SCENES.cache.exits.find(e=>e.to==='netiCave');assert.ok(blocked(s,dig));
 go(s,17,11);interact(s);assert.deepEqual(s.owned,['staff']);
 aimAtGrate(s,8,10);shoot(s);wait(s,.55);assert.notDeepEqual(cartPosition(s),YARD.brake);
 wait(s,6);assert.equal(s.cart,null);assert.equal(s.rig.docked,false);assert.deepEqual(cartPosition(s),YARD.brake);
 go(s,12,11);interact(s);assert.equal(s.rig.track,'receiving');aimAtGrate(s,8,10);shoot(s);
 wait(s,4);assert.ok(s.rig.docked);assert.deepEqual(cartPosition(s),YARD.dock);assert.equal(s.owned.length,1);
 s=game(progress(s));go(s,17,11);interact(s);assert.deepEqual(s.owned,['staff']);assert.ok(!blocked(s,dig));
 exitTo(s,'netiCave');exitTo(s,'netiHut');
 const lock=SCENES.netiHut.exits.find(e=>e.to==='netiStore');go(s,16,6);
 assert.ok(blocked(s,lock));assert.equal(walk(s,'up'),false);interact(s);assert.ok(s.rig.compass);
 assert.ok(blocked(s,lock));wait(s,1);assert.ok(!blocked(s,lock));s=game(progress(s));assert.ok(!blocked(s,lock));
 exitTo(s,'netiStore');assert.ok(blocked(s,SCENES.netiStore.exits.find(e=>e.to==='gallery')));
 go(s,13,8);assert.equal(walk(s,'up'),false);interact(s);assert.deepEqual(s.owned,['staff','bow']);assert.equal(s.equipped,'bow');
 assert.equal(s.events.filter(e=>e.type==='acquire'&&e.id==='bow').length,1);interact(s);
 assert.equal(s.events.filter(e=>e.type==='acquire'&&e.id==='bow').length,1);s=game(progress(s));
 equip(s,'staff');assert.ok(countered(s.owned,'bow'));assert.ok(!countered(s.owned,'staff'));equip(s,'bow');
 exitTo(s,'gallery');go(s,9,8);assert.equal(walk(s,'right'),false);use(s);wait(s,.07);
 assert.ok(s.leap);assert.deepEqual(game(progress(s)).p,{x:9,y:8});wait(s,.2);assert.deepEqual(s.p,{x:13,y:8});
 assert.equal(blocked(s,{x:10,y:8}),true);go(s,15,10);interact(s);wait(s,.75);
 assert.equal(blocked(s,{x:10,y:8}),false);go(s,9,8);go(s,19,6);exitTo(s,'entry');
 go(s,12,11);go(s,12,10);assert.equal(s.face,'up');use(s);wait(s,.21);assert.ok(s.latches.has('main'));exitTo(s,'works','main');
 assert.equal(s.returned,true);s=game(progress(s));exitTo(s,'entry','main');assert.ok(gateOpen(s));exitTo(s,'works','main');
 assert.deepEqual(s.owned,['staff','bow']);assert.ok(s.latches.has('practice'));
});
test('the cart commits at the actual turnout and a finite journey can always be retried after reloading',()=>{
 for(const [delay,delivered] of [[.14,true],[.90,false]]){
  const s=local('cache',{x:8,y:10},'up',['staff'],{rig:{open:true}});
  shoot(s);wait(s,delay);
  const before=game(progress(s));assert.equal(before.cart,null);assert.equal(before.rig.docked,false);
  go(s,12,11);interact(s);wait(s,6);
  assert.equal(s.rig.docked,delivered);
 }
});
test('The excavation sign, compass lock and storeroom respect docked and bow-owning saves from before the excavation',()=>{
 const waiting=local('cache',{x:19,y:11},'down',['staff'],{rig:{open:true}});
 interact(waiting);assert.match(waiting.message,/옛집 \(닫힘\)/);
 const docked=game({...progress(waiting),rig:{open:true,docked:true,track:'receiving'}});
 interact(docked);assert.match(docked.message,/정비교 \(닫힘\)/);assert.doesNotMatch(docked.message,/옛집 \(닫힘\)/);
 assert.deepEqual(docked.owned,['staff']);assert.equal(docked.rig.compass,false);assert.match(objective(docked),/옛집/);
 const shut=local('netiStore',{x:13,y:8},'up',['staff'],{rig:{open:true,docked:true}});
 assert.equal(shut.scene,'netiHut');assert.ok(blocked(shut,SCENES.netiHut.exits.find(e=>e.to==='netiStore')));
 const veteran=local('gallery',{x:8,y:10},'right',['staff','bow'],{
  seen:['entry','cache','gallery'],equipped:'staff',returned:true,latches:['main'],hp:4,
  rig:{open:true,docked:true,track:'receiving',freight:true},purse:{gold:2}
 });
 assert.ok(veteran.rig.compass&&veteran.rig.freight&&veteran.returned);assert.ok(!veteran.seen.has('netiStore'));
 exitTo(veteran,'netiStore');go(veteran,13,8);assert.equal(walk(veteran,'up'),false);interact(veteran);
 assert.match(veteran.message,/먼지/);assert.ok(!veteran.events.some(e=>e.type==='acquire'));
 const resumed=game(progress(veteran));
 assert.deepEqual(resumed.owned,['staff','bow']);assert.equal(resumed.equipped,'staff');assert.equal(resumed.purse.gold,2);assert.equal(resumed.hp,4);
 exitTo(resumed,'netiHut');assert.ok(!blocked(resumed,SCENES.netiHut.exits.find(e=>e.to==='netiStore')));
});
test('the expedition record and the human’s keepsake can be discovered without gating the storeroom on reading',()=>{
 const rig={open:true,docked:true};
 const s=local('netiCave',{x:10,y:11},'down',['staff'],{rig});
 interact(s);assert.match(s.message,/네티 일행의 발굴 기록/);
 exitTo(s,'netiHut');assert.match(s.message,/엘드르와 초대 인간/);
 go(s,8,10);s.face='up';interact(s);assert.match(s.message,/찻잔 두 개/);
 use(s);wait(s,.31);use(s);assert.ok(!s.events.some(e=>e.type==='homeMemory'));assert.match(s.message,/등불/);
 go(s,15,6);assert.equal(s.rig.compass,false);interact(s);assert.ok(s.rig.compass);wait(s,.5);
 interact(s);assert.match(s.message,/네티가 자철석 꼬리를/);
 exitTo(s,'netiStore');go(s,13,8);interact(s);
 assert.deepEqual(s.owned,['staff','bow']);assert.match(s.message,/초대 인간이 엘드르에게 장난치려고 만든/);
 assert.ok(!s.events.some(e=>e.type==='homeMemory'));
 const direct=local('netiHut',{x:16,y:6},'up',['staff'],{rig});
 assert.equal(walk(direct,'up'),false);wait(direct,.5);exitTo(direct,'netiStore');
 go(direct,13,8);direct.face='up';interact(direct);
 assert.match(direct.message,/초대 인간이 엘드르에게 장난치려고 만든/);
 const gift=direct.events.find(e=>e.type==='acquire');
 assert.deepEqual(gift.from,{x:13,y:7,face:'down'});
 assert.ok(!gift.stowed);assert.ok(equip(direct,'staff')&&equip(direct,'bow'));assert.ok(gift.stowed);
 const kept=game(progress(direct));assert.deepEqual(kept.owned,['staff','bow']);
 assert.ok(kept.rig.compass);assert.ok(!kept.revealed.has('netiHut'));
});
test('the excavation shutter opens when the stone lands and finishes pulling its cable',()=>{
 const s=local('cache',{x:12,y:11},'up',['staff'],{rig:{open:true}});
 const gate=SCENES.cache.exits.find(e=>e.to==='netiCave');
 interact(s);aimAtGrate(s,8,10);shoot(s);
 for(let i=0;i<360&&!s.rig.docked;i++)wait(s,1/60);
 assert.ok(s.rig.docked);assert.ok(blocked(s,gate));
 wait(s,.27);const tipping=excavationDrive(s);
 assert.ok(tipping.tip>.95&&tipping.ore>0&&tipping.ore<1);assert.equal(tipping.lift,0);
 wait(s,.44);const lifting=excavationDrive(s);
 assert.equal(lifting.ore,1);assert.ok(lifting.lift>0&&lifting.lift<1);assert.ok(blocked(s,gate));
 // Reloading a committed delivery settles it exactly once, even mid-animation.
 const resumed=game(progress(s));assert.equal(excavationDrive(resumed).lift,1);
 assert.ok(!blocked(resumed,gate));assert.deepEqual(resumed.owned,['staff']);assert.equal(resumed.purse.gold,0);
 wait(s,.24);assert.equal(excavationDrive(s).lift,1);assert.ok(!blocked(s,gate));
});
test('a save behind the new cupboard resumes beside its footprint with the same possessions',()=>{
 const s=local('netiStore',{x:13,y:6},'down',['staff','bow'],{purse:{gold:2,cut:['hub/16,5'],gathered:['hub/16,5']}});
 assert.ok(blocked(s,{x:13,y:6}));assert.ok(blocked(s,{x:13,y:7}));
 assert.ok(!blocked(s,s.p));assert.equal(Math.abs(s.p.x-13)+Math.abs(s.p.y-6),1);
 assert.deepEqual(s.owned,['staff','bow']);assert.equal(s.purse.gold,2);
});
test('a wrong-facing shot never releases the mechanism after opening its cover',()=>{
 const s=local('entry',{x:18,y:11},'down',['staff']);interact(s);shoot(s);wait(s,1);
 assert.ok(s.rig.exposed);assert.ok(!s.rig.open);
 go(s,16,12);s.face='up';shoot(s);wait(s,.8);assert.ok(!s.rig.open);assert.ok(blocked(s,WINCH.grate));
});
test('ordinary movement, a misaligned dash and shortcuts cannot bypass either crossing at different frame rates',()=>{
 for(const dt of [1/120,1/60,1/30,.1]){
  const approach=local('entry',{x:12,y:10},'up',['staff','bow'],{latches:['practice']});
  wait(approach,.9,dt,'up');assert.equal(approach.p.y,7);assert.ok(!approach.latches.has('main'));
  const d=local('entry',{x:12,y:10},'up',['staff','bow'],{latches:['practice']});use(d);wait(d,.22,dt);assert.ok(d.latches.has('main'));
  const early=local('entry',{x:12,y:10});use(early);wait(early,.4,dt);assert.ok(!early.latches.has('main'));
  for(const y of [7,9,10]){
   const notAligned=local('gallery',{x:SPAN.left,y},'right');assert.equal(use(notAligned),false);wait(notAligned,.3,dt);assert.equal(notAligned.p.x,9);
  }
  const ok=local('gallery',{x:9,y:8},'right');use(ok);wait(ok,.21,dt);assert.equal(ok.p.x,13);assert.ok(!ok.latches.has('practice'));
 }
});
test('original v1 discoveries, empty hands, bridge and return stay playable in the same slots',()=>{
 assert.notEqual(SAVE,'butter-six-relics-v1');
 const old=local('entry',{x:12,y:11},'up',['staff'],{revealed:['entry']});
 assert.ok(old.rig.open);assert.ok(!blocked(old,SCENES.entry.exits.find(e=>e.trace)));
 const completed=local('works',{x:5,y:11},'down',['staff','bow'],{latches:['main'],returned:true});
 assert.ok(completed.returned&&completed.rig.docked&&completed.latches.has('practice'));
 assert.deepEqual(progress(game(progress(completed))),progress(completed));
 const submerged=local('cache',{x:15,y:7});assert.deepEqual(submerged.p,{x:4,y:12});
 const ids=TREASURES.map(t=>t.id);for(const id of ids)assert.ok(countered(ids,id));
 assert.equal(countered(ids.slice(0,5),'staff'),false);
 for(const [a,b] of [['works','falls'],['lake','foot'],['foot','hub'],['witch','belitien'],['chapel','cellar']])assert.ok(CONNECTIONS.some(edge=>edge[0]===a&&edge[1]===b));
});

function takeDoor(s,x,y,face,scene){
 const [dx,dy]=DIRECTIONS[face];go(s,x-dx,y-dy);assert.ok(walk(s,face));wait(s,.16);assert.equal(s.scene,scene);
}
function push(s,x,y,face){
 go(s,x,y);assert.equal(walk(s,face),false);assert.equal(s.face,face);assert.ok(use(s));contactSword(s);wait(s,.35);
}
test('both waterfall crossings need the bow in both directions and restore their takeoff bank in flight',()=>{
 for(const y of [6,10])for(const [x,dir,end] of [[15,'left',11],[11,'right',15]])for(const dt of [.1,1/120]){
  const s=local('falls',{x,y},dir);assert.equal(walk(s,dir),false);assert.ok(use(s));wait(s,.1,dt);
  assert.ok(s.leap);assert.deepEqual(game(progress(s)).p,{x,y});wait(s,.14,dt);assert.equal(s.p.x,end);assert.equal(s.leap,null);
 }
 const early=local('falls',{x:15,y:10},'left',['staff']);use(early);wait(early,1,1/30,'left');assert.equal(early.p.x,15);
 const uphill=local('foot',{x:21,y:5},'right',['staff']);assert.equal(walk(uphill,'right'),false);
});
test('a returning v1 player meets both spirits, moves the weights and opens the original witch exit',()=>{
 let s=local('works',{x:5,y:11},'down',['staff','bow'],{returned:true,latches:['main']});assert.match(objective(s),/대폭포/);
 takeDoor(s,1,6,'left','millRace');takeDoor(s,2,6,'left','falls');go(s,15,10);walk(s,'left');use(s);wait(s,.25);takeDoor(s,1,6,'left','lake');
 assert.ok(blocked(s,{x:7,y:3}));assert.ok(blocked(s,{x:5,y:11}));go(s,19,10);interact(s);assert.ok(s.water.spring);
 takeDoor(s,7,3,'up','gabiaHall');go(s,5,11);interact(s);assert.ok(s.earth.met);
 go(s,8,9);walk(s,'right');assert.ok(use(s));wait(s,1.4);takeDoor(s,20,4,'up','basaltRun');
 go(s,8,11);for(const face of ['right','up','right','down']){walk(s,face);assert.ok(use(s));wait(s,1.5);}
 walk(s,'up');interact(s);wait(s,.17);takeDoor(s,21,2,'up','hearth');go(s,16,6);interact(s);assert.deepEqual(s.owned,['staff','bow','sword']);
 assert.ok(countered(s.owned,'sword'));equip(s,'staff');assert.ok(countered(s.owned,'sword'));equip(s,'sword');
 assert.ok(blocked(s,{x:17,y:11}));push(s,16,10,'right');assert.equal(s.water.hearth,1);takeDoor(s,17,13,'down','lake');
 push(s,11,12,'up');assert.equal(s.water.lake,0);push(s,12,11,'left');s=game(progress(s));assert.equal(s.water.lake,1);
 push(s,11,11,'left');push(s,9,12,'up');assert.equal(s.water.lake,3);assert.equal(blocked(s,{x:5,y:11}),false);
 takeDoor(s,1,11,'left','foot');takeDoor(s,22,9,'right','hub');takeDoor(s,1,8,'left','witch');
 assert.ok(blocked(s,{x:11,y:3}));push(s,11,4,'up');takeDoor(s,11,3,'up','refuge');go(s,16,6);interact(s);assert.ok(s.water.letter);
 s=game(progress(s));assert.match(objective(s),/완료/);assert.ok(s.water.rubble);assert.equal(s.owned.length,3);takeDoor(s,12,13,'down','witch');
});
test('an early staff hit preserves the tell, a later counter launches, and a sidestep or a hit follows the committed attack',()=>{
 const make=(hp=5)=>local('works',{x:10,y:9},'up',['staff'],{hp});
 const attack=make();wait(attack,.82);assert.equal(attack.foes[0].phase,'wind');const due=attack.foes[0].until,tiles=structuredClone(attack.foes[0].targets);
 assert.ok(walk(attack,'up'));staffAttack(attack);wait(attack,.19);assert.equal(attack.foes[0].hp,1);assert.equal(attack.foes[0].phase,'wind');assert.equal(attack.foes[0].until,due);assert.deepEqual(attack.foes[0].targets,tiles);
 wait(attack,.4);staffAttack(attack);wait(attack,.65);assert.ok(attack.cleared.has('yard'));assert.deepEqual(game(progress(attack)).foes.map(e=>e.id),['yard-drone','yard-guard']);assert.equal(attack.hp,5);
 const evade=make();wait(evade,.84);assert.ok(walk(evade,'right'));wait(evade,1.4);assert.equal(evade.hp,5);
 for(const dt of [1/120,1/30,.1]){
  const hit=make();wait(hit,2.1,dt);assert.equal(hit.hp,4);assert.equal(game(progress(hit)).hp,4);
  const retry=make(1);wait(retry,2.1,dt);assert.equal(retry.hp,5);assert.deepEqual(retry.p,{x:12,y:2});assert.deepEqual(retry.owned,['staff']);assert.ok(retry.immuneUntil>retry.clock);
 }
 const cache=local('cache',{x:12,y:11},'up',['staff'],{rig:{open:true}});
 assert.notEqual(hint(cache),hint(cache,true));assert.doesNotMatch(hint(cache),/전환기|새총/);
});
test('seeing both ends of the locked lake gate never marks the road as travelled',()=>{
 const early=local('hub',{x:5,y:5},'up',['staff'],{seen:['hub','works','entry']});
 assert.ok(early.roads.has(roadKey('works','dig')));
 takeDoor(early,1,5,'left','foot');assert.ok(early.roads.has(roadKey('hub','foot')));
 early.seen.add('lake');assert.equal(game(progress(early)).roads.has(roadKey('foot','lake')),false);
 const later=local('lake',{x:2,y:11},'left',['staff','bow','sword'],{water:{lake:3}});
 takeDoor(later,1,11,'left','foot');assert.ok(game(progress(later)).roads.has(roadKey('lake','foot')));
});
test('a shot fired mid-stride starts at Butter, and the two area attacks commit to their visible tiles',()=>{
 const moving=local('works',{x:12,y:2},'down',['staff']);walk(moving,'down');wait(moving,.075);shoot(moving);
 const flight=moving.events.find(e=>e.type==='shot');assert.ok(flight.from.y>2.45&&flight.from.y<2.55);
 const drop=local('falls',{x:16,y:9},'up');wait(drop,.83);const water=drop.foes.find(e=>e.kind==='drop');assert.equal(water.phase,'wind');assert.deepEqual(water.targets,[{x:16,y:9}]);
 walk(drop,'right');wait(drop,1.45);assert.equal(drop.hp,5);
 const stone=local('hearth',{x:7,y:8},'up',['staff','bow','sword']);wait(stone,.83);assert.equal(stone.foes[0].phase,'wind');
 assert.ok(stone.foes[0].targets.some(p=>same(p,stone.p)));wait(stone,1.15);assert.equal(stone.hp,4);
});


test('short grass leaves real currency on the cut cell, including across a reload before pickup',()=>{
 let s=local('hub',{x:16,y:6},'up',['staff','bow','sword'],{equipped:'sword',hp:2});
 const p={x:16,y:5};assert.ok(!blocked(s,p));shoot(s);wait(s,.86);assert.equal(s.purse.cut.size,0);
 use(s);contactSword(s);assert.ok(!blocked(s,p));assert.equal(s.purse.gold,0);assert.equal(s.purse.cut.size,1);
 s=game(progress(s));assert.ok(!blocked(s,p));assert.equal(s.purse.gathered.size,0);
 assert.ok(walk(s,'up'));wait(s,.16);assert.equal(s.purse.gold,2);
 s=game(progress(s));go(s,16,6);go(s,16,5);assert.equal(s.purse.gold,2);
 go(s,10,7);assert.equal(walk(s,'up'),false);interact(s);assert.equal(s.purse.gold,2);assert.equal(s.purse.bun,false);
 assert.ok(buySupply(s,'bread'));assert.ok(s.purse.bun);assert.equal(s.purse.gold,0);
 interact(s);assert.equal(buySupply(s,'bread'),false);assert.ok(s.purse.bun);s=game(progress(s));assert.ok(snack(s));assert.equal(s.hp,4);
 assert.equal(s.purse.bun,false);assert.equal(snack(s),false);assert.equal(game(progress(s)).hp,4);
});

test('every low grass bed permits a saved stance while real new props still move an older overlap to the same clearing',()=>{
 for(const map of Object.values(SCENES)){
  const beds=map.props.filter(o=>o.kind==='grass');if(!beds.length)continue;
  const s=local(map.id,beds[0],'up',['staff','bow','sword']);
  assert.equal(s.scene,map.id);assert.equal(Math.abs(s.p.x-beds[0].x)+Math.abs(s.p.y-beds[0].y),0);
  for(const blade of beds){
   if(map.id==='falls'&&s.p.x>=15&&blade.x<=11){
    go(s,15,10);walk(s,'left');equip(s,'bow');use(s);wait(s,.3);assert.equal(s.p.x,11);
   }
   const near=Object.values(DIRECTIONS).map(d=>shift(blade,...d)).filter(p=>!blocked(s,p)&&!map.exits.some(e=>same(e,p)));
   assert.ok(near.length);go(s,near[0].x,near[0].y);assert.ok(!blocked(s,blade));assert.equal(map.tiles[blade.y][blade.x],'.');
  }
 }
 const s=local('hub',{x:10,y:6},'down',['staff']);assert.equal(s.scene,'hub');assert.ok(!same(s.p,{x:10,y:6}));
});


function faceGap(s,deck,end,cross=0){
 const post=cleat(deck,end),p=deckPoint(deck,end==='low'?deck.a:deck.b,deck.lane+cross);
 go(s,p.x,p.y);
 const facing=deck.axis==='x'?(end==='low'?'right':'left'):(end==='low'?'down':'up');
 assert.equal(walk(s,facing),false);assert.equal(s.face,facing);return post;
}
function awaitRing(s,aligned){
 for(let i=0;i<500;i++){if(ropeTarget(s)?.aligned===aligned)return;wait(s,1/60);}
 assert.fail('ring did not reach the casting line in '+s.scene);
}
function towAndTie(s,id,end){
 const d=DECKS[id],post=faceGap(s,d,end,1);
 equip(s,'rope');wait(s,.32);awaitRing(s,true);assert.ok(use(s));assert.equal(s.tether?.id,id);
 assert.equal(game(progress(s)).tether,null);assert.ok(!game(progress(s)).witch.ties.has(id));
 wait(s,.29);assert.ok(Math.abs(deckOffset(s,d)-1)<.02);
 go(s,post.x,post.y);wait(s,.18);assert.ok(Math.abs(deckOffset(s,d))<.02);
 assert.match(objective(s),/황동/);interact(s);assert.equal(s.tether,null);assert.ok(s.witch.ties.has(id));
 assert.equal(deckOffset(s,d),0);assert.ok(game(progress(s)).witch.ties.has(id));
}
// Exercise the same movement, shots, treasure actions and elapsed time as the live game.
function liftWetStacks(s){
 go(s,12,10);walk(s,'up');const landing={...s.p};
 assert.deepEqual(landing,{x:12,y:10});assert.ok(blocked(s,{x:12,y:9}));
 assert.ok(shoot(s));wait(s,.56);assert.ok(s.ferryTrip?.rider);assert.deepEqual(game(progress(s)).p,landing);
 wait(s,1.2);assert.deepEqual(s.p,{x:12,y:6});go(s,18,6);walk(s,'up');equip(s,'sword');use(s);contactSword(s);
 assert.ok(s.archive.water);
}
function imprintPress(s){
 go(s,15,7);
 for(let n=0;n<400&&s.compositor?.phase!=='poise';n++)wait(s,.02);
 assert.deepEqual(s.compositor.aim,{x:15,y:7});go(s,15,9);wait(s,1);
 assert.ok(s.archive.print);
}
function closeBook(s,x){
 // Bait with Butter's real position, then leave after the shadow commits.
 const side=x<12?1:-1;go(s,x,8);
 for(let n=0;n<600&&!(s.compositor?.phase==='poise'&&same(s.compositor.aim,{x,y:8}));n++)wait(s,.02);
 assert.equal(s.compositor.phase,'poise');go(s,x+side*2,8);
 for(let n=0;n<200&&s.compositor?.phase!=='open';n++)wait(s,.02);
 assert.equal(s.compositor?.phase,'open');assert.deepEqual(s.compositor.at,{x,y:8});
 go(s,x+side,8);assert.equal(walk(s,side===1?'left':'right'),false);equip(s,'sword');assert.ok(use(s));wait(s,.4);
}
function throughArchive(s){
 exitTo(s,'archiveHall');assert.ok(blocked(s,{x:12,y:3}));
 exitTo(s,'rainStacks');liftWetStacks(s);exitTo(s,'letterpress');imprintPress(s);
 exitTo(s,'archiveHall');exitTo(s,'firstLeaf');closeBook(s,8);assert.equal(s.archive.clasps,1);
 s=game(progress(s));assert.equal(s.archive.clasps,1);closeBook(s,16);assert.equal(s.archive.clasps,3);
 exitTo(s,'witchCourt');return s;
}
test('the old shelter save opens into the ash street, two-way shelf, queen, bell and staggered crossing',()=>{
 let s=local('refuge',{x:16,y:6},'up',['staff','bow','sword'],{equipped:'sword',water:{spring:true,rubble:true,letter:true},hp:2});
 exitTo(s,'ashmarket');assert.ok(!s.owned.includes('rope'));const oldBank=faceGap(s,DECKS.west,'low');
 equip(s,'bow');use(s);wait(s,.4);assert.deepEqual(s.p,oldBank);
 exitTo(s,'stackroom');go(s,7,8);walk(s,'up');interact(s);assert.match(s.message,/포셔/);
 go(s,10,9);walk(s,'up');equip(s,'sword');use(s);contactSword(s);assert.equal(s.witch.shelf,'up');assert.ok(blocked(s,{x:10,y:7}));wait(s,.45);
 go(s,10,5);interact(s);assert.equal(s.hp,5);assert.equal(s.witch.medicine,true);
 go(s,8,8);go(s,9,8);assert.equal(s.face,'right');use(s);contactSword(s);assert.equal(s.witch.shelf,'right');
 s=game(progress(s));assert.ok(blocked(s,{x:10,y:7}));assert.ok(!blocked(s,{x:12,y:8}));
 assert.ok(blocked(s,{x:20,y:5}));s=throughArchive(s);go(s,15,6);walk(s,'up');interact(s);
 assert.deepEqual(s.owned,['staff','bow','sword','rope']);assert.ok(countered(s.owned,'rope'));assert.ok(!countered(s.owned,'staff'));
 exitTo(s,'belfry');faceGap(s,DECKS.bell,'high');awaitRing(s,false);use(s);assert.equal(s.tether,null);
 towAndTie(s,'bell','high');exitTo(s,'ashmarket');assert.equal(s.p.x,21);
 towAndTie(s,'east','high');go(s,13,10);towAndTie(s,'west','high');
 s=game(progress(s));go(s,5,10);assert.equal(s.witch.ties.size,3);exitTo(s,'refuge');exitTo(s,'witch');
 exitTo(s,'hub');exitTo(s,'fenroad');exitTo(s,'reedgate');towAndTie(s,'reeds','low');go(s,20,7);walk(s,'up');interact(s);
 assert.equal(s.witch.ring,true);s=game(progress(s));assert.ok(s.witch.ring);assert.equal(s.witch.ties.size,4);
 assert.ok(s.roads.has(roadKey('belitien','witchpalace')));assert.ok(s.roads.has(roadKey('hub','marsh')));
});

test('moving decks require catching, towing and tying at the actual bollard, and a loose line leaves no saved bridge',()=>{
 const d=DECKS.west,s=local('ashmarket',{x:7,y:9},'right',['staff','bow','sword','rope'],{water:{rubble:true},equipped:'rope'});
 faceGap(s,d,'low',1);awaitRing(s,true);use(s);assert.equal(s.tether.id,'west');
 assert.ok(blocked(s,{x:8,y:8}));wait(s,.34);use(s);assert.equal(s.tether,null);assert.equal(s.witch.ties.size,0);
 awaitRing(s,true);wait(s,.32);awaitRing(s,true);use(s);assert.ok(s.tether);
 equip(s,'sword');assert.equal(s.tether,null);
 const interrupted=game({...progress(s),witch:{ties:['east','reeds'],ring:true},owned:['staff','bow','rope']});
 assert.deepEqual(interrupted.owned,['staff','bow']);assert.equal(interrupted.witch.ties.size,0);
 const shore=local('reedgate',{x:9,y:8},'right',['staff']);assert.ok(blocked(shore,{x:10,y:8}));assert.match(hint(shore),/고리/);
});


test('Hobagging telegraphs separate hop landings, with damage on touchdown and a windup retained after an early staff hit',()=>{
 const state=()=>local('ashmarket',{x:4,y:10},'down',['staff','bow','sword'],{water:{rubble:true},hp:5});
 const s=state(),foe=s.foes.find(e=>e.kind==='pumpkin');wait(s,.85);
 assert.equal(foe.phase,'wind');assert.deepEqual(foe.targets,[{x:4,y:10},{x:4,y:9}]);
 wait(s,foe.until-s.clock+.035);assert.equal(foe.phase,'strike');
 wait(s,.14);assert.equal(s.hp,5);wait(s,.23);assert.equal(s.hp,4);wait(s,.5);assert.equal(s.hp,4);
 const dodge=state();wait(dodge,.84);assert.ok(walk(dodge,'left'));wait(dodge,1.8);assert.equal(dodge.hp,5);
 const early=state();wait(early,.84);const due=early.foes[0].until;staffAttack(early);wait(early,.14);assert.equal(early.foes[0].phase,'wind');assert.equal(early.foes[0].until,due);assert.equal(early.foes[0].hp,1);assert.equal(early.hp,5);
 wait(early,1.4);assert.equal(early.hp,4);
});


test('a rope throw tapped during the last walking step fires from its landing cell',()=>{
 const s=local('belfry',{x:13,y:12},'up',['staff','bow','sword','rope'],{water:{rubble:true},equipped:'rope'});
 awaitRing(s,true);assert.ok(walk(s,'up'));assert.equal(use(s),false);assert.deepEqual(s.buffer,{item:'rope',face:'up'});
 wait(s,.20);assert.equal(s.tether?.id,'bell');assert.deepEqual(s.p,{x:13,y:11});assert.equal(s.dashLeft,0);
});

const beforeCloth=['staff','bow','sword','rope'],withCloth=[...beforeCloth,'shroud'];
function oldBell(scene,p,more={}){
 return local(scene,p,'up',beforeCloth,{witch:{ring:true,ties:['west','east','bell','reeds'],shelf:'right'},...more});
}
function stitchWalk(s,sequence){
 for(const letter of sequence){const f={r:'right',l:'left',u:'up',d:'down'}[letter];assert.ok(walk(s,f),s.scene+' '+JSON.stringify(s.p)+' '+f);wait(s,s.worn?.215:.155);}
}
test('the three stitches are spatial, unwind on backtracking, keep the last seam and restore an unfinished thread',()=>{
 let s=oldBell('loomhouse',{x:9,y:9});interact(s);assert.deepEqual(s.thread,[{x:10,y:9}]);
 s=game(progress(s));assert.ok(s.thread);stitchWalk(s,'rr');assert.equal(walk(s,'right'),false);
 stitchWalk(s,'ud');assert.equal(s.thread.length,2);assert.equal(s.veil.stitches,0);
 stitchWalk(s,'uur');assert.equal(s.veil.stitches,1);assert.deepEqual(s.thread,[{x:12,y:7}]);
 const first=[{x:10,y:9},{x:11,y:9},{x:11,y:8},{x:11,y:7},{x:12,y:7}];assert.deepEqual(s.seams[0],first);
 stitchWalk(s,'rd');const thread=structuredClone(s.thread);s=game(progress(s));assert.deepEqual(s.thread,thread);assert.deepEqual(s.seams[0],first);
 stitchWalk(s,'ddr');assert.equal(s.veil.stitches,2);assert.equal(walk(s,'left'),false);
 stitchWalk(s,'dd');assert.equal(s.thread,null);assert.equal(s.veil.stitches,2);
 go(s,14,10);interact(s);stitchWalk(s,'ruuur');assert.equal(s.veil.stitches,3);
 assert.equal(s.veil.hemmed,false);stitchWalk(s,'dr');assert.ok(s.veil.hemmed);assert.equal(s.thread,null);
 go(s,18,8);interact(s);assert.deepEqual(s.owned,withCloth);assert.equal(s.equipped,'shroud');assert.ok(countered(s.owned,'shroud'));
 assert.ok(!countered(s.owned,'staff'));equip(s,'rope');assert.ok(countered(s.owned,'shroud'));
 s=game(progress(s));go(s,18,8);interact(s);assert.equal(s.owned.length,5);assert.ok(s.veil.hemmed);
});
test('the marsh opens from the bell, the ward stops walking and dashing, and the return sluice opens only inside',()=>{
 const early=oldBell('reedgate',{x:20,y:7},{witch:{ties:['reeds'],ring:false}});
 assert.ok(blocked(early,{x:22,y:5}));interact(early);assert.ok(early.witch.ring);
 takeDoor(early,22,5,'right','watchmere');go(early,9,8);assert.equal(walk(early,'right'),false);
 equip(early,'bow');assert.equal(use(early),false);assert.ok(blocked(early,{x:10,y:10}));
 takeDoor(early,5,14,'down','dyeYard');takeDoor(early,21,6,'up','loomhouse');takeDoor(early,5,13,'down','dyeYard');
 let s=local('watchmere',{x:9,y:8},'right',withCloth);
 assert.ok(blocked(s,{x:10,y:8}));assert.ok(use(s));assert.ok(blocked(s,{x:10,y:8}),'the new western fight also holds the cloth ward');
 s.cleared.add('mist-warden');assert.ok(!blocked(s,{x:10,y:8}));
 stitchWalk(s,'r');s=game(progress(s));assert.ok(s.worn);
 shoot(s);assert.equal(s.worn,false);wait(s,.32);use(s);equip(s,'staff');assert.equal(s.worn,false);
 s=local('watchmere',{x:18,y:9},'right',withCloth,{worn:true});stitchWalk(s,'r');assert.ok(s.veil.reached);
 assert.ok(blocked(s,{x:20,y:3}));use(s);go(s,21,6);interact(s);assert.ok(s.veil.latch);
 s=game(progress(s));assert.ok(!blocked(s,{x:20,y:3}));
 takeDoor(s,20,3,'up','hedgepath');takeDoor(s,3,14,'down','hub');takeDoor(s,19,3,'up','hedgepath');takeDoor(s,20,11,'down','watchmere');
 const out=local('hub',{x:19,y:4},'up',withCloth);assert.equal(walk(out,'up'),false);
});
test('cover casts a real shadow and a still, worn shroud conceals Butter under a sweeping eye',async()=>{
 const {litCells,observe,prepareWatch}=await import('../worldtree-shroud.js');
 const map=SCENES.watchmere;
 let target=null,at=0;
 for(let i=0;i<100;i++){
  const clock=i/12,tile=litCells(map,clock)[0].lit.find(v=>v.core&&v.d>=2&&v.d<3.5);
  if(tile){target={x:tile.x,y:tile.y};at=clock;break;}
 }
 assert.ok(target);
 for(let t=0;t<8;t+=.08)for(const l of litCells(map,t)){
  assert.ok(!l.lit.some(tile=>map.props.some(o=>['watchOak','dyeScreen','fullReeds'].includes(o.kind)&&same(o,tile))));
 }
 const lensOnly=litCells(map,at)[0],light=(state,seconds)=>{
  state.clock=at;state.watchBeat=Math.floor(at*12);state.watches=[lensOnly];state.watchGrace=0;observe(state,map,target,seconds,()=>{});
 };
 const s=local('watchmere',target,'right',withCloth,{worn:true});
 for(let i=0;i<80;i++)light(s,.02);assert.equal(s.exposure,0);
 s.motion={};light(s,.22);assert.ok(s.exposure>.2);s.motion=null;light(s,.22);assert.equal(s.exposure,0);
 s.worn=false;light(s,.24);assert.ok(s.exposure>.3);light(s,.6);assert.deepEqual(s.p,{x:7,y:10});assert.deepEqual(s.owned,withCloth);
 prepareWatch(s);assert.equal(s.exposure,0);
});
test('a broken or old save cannot supply unearned cloth, a phantom shortcut or a cross-wall thread',()=>{
 assert.equal(local('loomhouse',{x:10,y:9},'up',beforeCloth,{witch:{ring:true,ties:[]}}).scene,'reedgate');
 const wrong=local('hedgepath',{x:8,y:7},'up',beforeCloth,{veil:{stitches:3,hemmed:true,latch:true,reached:true}});
 assert.equal(wrong.scene,'hub');assert.deepEqual(wrong.veil,{stitches:0,hemmed:false,reached:false,latch:false});
 for(const thread of [[{x:10,y:9},null],[{x:10,y:9},{x:12,y:9}],[{x:10,y:9},{x:11,y:9},{x:10,y:9}]]){
  const s=oldBell('loomhouse',{x:10,y:9},{thread});assert.equal(s.thread,null);
 }
});

const allRelics=TREASURES.map(o=>o.id);
const palaceReady={veil:{stitches:3,hemmed:true,reached:true,latch:true}};
test('the original plaza opens into an actual palace and chapel early, and the queen remembers the delivery mistake',()=>{
 let s=local('hub',{x:13,y:5},'up',['staff']);interact(s);assert.ok(s.court.met);assert.match(s.message,/배달/);
 takeDoor(s,17,4,'up','nave');go(s,12,4);interact(s);assert.match(s.message,/여섯/);assert.ok(blocked(s,{x:3,y:8}));
 takeDoor(s,12,14,'down','hub');takeDoor(s,12,2,'up','palaceGarden');assert.ok(s.court.inside);takeDoor(s,12,3,'up','throneHall');
 go(s,12,6);interact(s);assert.deepEqual(s.owned,['staff']);assert.ok(blocked(s,{x:21,y:7}));
 s=local('throneHall',{x:12,y:6},'up',withCloth,{...palaceReady,court:{met:true}});
 interact(s);assert.equal(s.owned.length,5);use(s);wait(s,.45);interact(s);assert.equal(s.owned.length,5);
 stitchWalk(s,'d');assert.equal(s.calm,0);stitchWalk(s,'u');wait(s,1.15);interact(s);assert.deepEqual(s.owned,allRelics);assert.match(s.message,/배달/);
 assert.equal(s.worn,false);assert.ok(countered(s.owned,'staff')&&countered(s.owned,'crown'));equip(s,'bow');assert.ok(allRelics.every(i=>countered(s.owned,i)));
 const q=local('throneHall',{x:12,y:6},'up',withCloth);use(q);wait(q,1.4);interact(q);assert.equal(q.owned.length,5);assert.match(q.message,/빗장/);
 s=game(progress(s));assert.deepEqual(s.owned,allRelics);assert.ok(s.court.met&&s.court.inside);
});
test('the diadem turns a travelling light only at contact, with the aimed face, then opens both real passages in order',()=>{
 for(const dt of [1/120,.1]){
  const s=local('sunPorch',{x:13,y:8},'up',allRelics);
  wait(s,5.2,dt);assert.ok(!s.court.glass);assert.ok(blocked(s,{x:20,y:4}));
  assert.ok(use(s));assert.equal(walk(s,'down'),false);assert.deepEqual(s.p,{x:13,y:8});wait(s,5,dt);assert.ok(!s.court.glass);
  walk(s,'up');wait(s,5.4,dt);assert.ok(s.court.glass);assert.ok(!blocked(s,{x:20,y:4}));
  assert.ok(!s.focus);takeDoor(s,20,4,'up','palaceGarden');
  assert.ok(blocked(s,{x:22,y:9}));go(s,17,10);use(s);walk(s,'right');wait(s,5.8,dt);
  assert.ok(s.court.east&&!s.court.north&&!s.court.procession);assert.ok(blocked(s,{x:22,y:9}));
  assert.ok(!s.focus);equip(s,'sword');go(s,18,10);walk(s,'right');wait(s,.2,dt);assert.ok(use(s));contactSword(s);wait(s,.55,dt);
  assert.equal(s.court.carriage,20);go(s,17,10);equip(s,'crown');use(s);walk(s,'right');wait(s,5.8,dt);
  assert.ok(s.court.procession);assert.ok(!blocked(s,{x:22,y:9}));assert.ok(!s.focus);
  takeDoor(s,22,9,'right','nave');takeDoor(s,3,8,'left','palaceGarden');
  const resumed=game(progress(s));assert.ok(resumed.court.glass&&resumed.court.procession);assert.equal(resumed.ray,null);
  assert.ok(resumed.roads.has(roadKey('palace','chapel')));
 }
});
test('a ray can be tried again after a miss or reload, and unearned royal windows never unlock',()=>{
 const denied=local('palaceGarden',{x:17,y:10},'up',withCloth,{court:{glass:true,procession:true}});
 assert.ok(!denied.court.glass&&!denied.court.procession);assert.ok(blocked(denied,{x:6,y:14}));
 const s=local('sunPorch',{x:12,y:8},'up',allRelics);use(s);wait(s,5);assert.ok(!s.court.glass);
 const fresh=game(progress(s));assert.equal(fresh.focus,false);assert.equal(fresh.ray,null);
 go(fresh,13,8);use(fresh);walk(fresh,'up');wait(fresh,5);assert.ok(fresh.court.glass);assert.equal(fresh.focus,false);
 assert.ok(walk(fresh,'right'));wait(fresh,.2);assert.deepEqual(fresh.p,{x:14,y:8});
});

const underground={...palaceReady,court:{met:true,glass:true,procession:true},witch:{ring:true,ties:['reeds','rootspan']},
 root:{altar:true,shown:true,valve:'north',cooled:true,crossed:true}};
function lastChapter(scene,x,y,extra={}){
 return local(scene,{x,y},'up',allRelics,{...underground,...extra});
}
test('the same altar opens only after the two royal windows and the spring branches when water reaches its pivot',()=>{
 const early=local('nave',{x:12,y:4},'up',allRelics);interact(early);assert.ok(!early.root.altar&&blocked(early,{x:12,y:3}));
 const s=lastChapter('nave',12,4,{root:null});interact(s);assert.ok(s.root.altar);exitTo(s,'rootCellar');
 go(s,11,8);walk(s,'right');equip(s,'sword');use(s);wait(s,5);assert.ok(!s.root.cooled&&!s.root.cup);
 go(s,6,8);interact(s);assert.ok(s.root.shown);assert.equal(s.equipped,'sword');wait(s,1.1);assert.ok(s.waterFront&&!s.waterFront.branch);
 wait(s,.7);assert.equal(s.waterFront.branch,'side');
 go(s,12,9);walk(s,'up');equip(s,'sword');use(s);contactSword(s);assert.equal(s.root.valve,'north');assert.equal(s.waterFront.branch,'side');
 wait(s,1.4);assert.ok(s.root.cup&&!s.root.cooled);
 assert.ok(blocked(s,{x:12,y:3}));wait(s,4);assert.ok(s.root.cooled);assert.ok(!blocked(s,{x:12,y:4}));
 const saved=game(progress(s));assert.deepEqual(saved.root,s.root);assert.equal(saved.waterFront,null);
 go(saved,6,6);saved.hp=2;interact(saved);assert.equal(saved.hp,5);
 exitTo(saved,'rootLift');assert.ok(!saved.witch.ties.has('rootspan'));
 const deck=DECKS.rootspan;faceGap(saved,deck,'low',1);equip(saved,'rope');awaitRing(saved,true);use(saved);
 go(saved,10,8);wait(saved,.25);interact(saved);assert.ok(saved.witch.ties.has('rootspan'));exitTo(saved,'emberway');
});
test('the ash crossing needs both landings; crouching avoids live embers and every secured route survives reload',()=>{
 for(const dt of [1/120,.1]){
  const s=lastChapter('emberway',10,7,{root:{...underground.root,crossed:false}});
  assert.equal(walk(s,'right'),false);assert.ok(blocked(s,{x:21,y:4}));
  equip(s,'bow');assert.ok(use(s));wait(s,.08,dt);
  const interrupted=game(progress(s));assert.deepEqual(interrupted.p,{x:10,y:7});assert.ok(!interrupted.root.crossed);
  wait(s,.26,dt);assert.deepEqual(s.p,{x:14,y:7});assert.ok(s.root.crossed);exitTo(s,'heartwell');assert.equal(s.uros.hp,8);
  const ash=lastChapter('emberway',7,8,{hp:5});wait(ash,4.25,dt);assert.equal(ash.hp,4);
  const still=lastChapter('emberway',7,8,{equipped:'shroud',worn:true});wait(still,7,dt);assert.equal(still.hp,5);
 }
 const bad=game({...progress(lastChapter('heartwell',12,12)),owned:withCloth,battleHp:1});
 assert.equal(bad.scene,'nave');assert.ok(!bad.root.altar&&!bad.root.defeated&&!bad.witch.ties.has('rootspan'));assert.equal(bad.uros,null);
});
test('Uros has physically returning shots and sheltering trunks; darkness, wrong aim and an early sling cannot break the bow',async()=>{
 const {coverBetween}=await import('../worldtree-uros.js');const map=SCENES.heartwell;
 assert.ok(coverBetween(map,{x:12,y:6},{x:7,y:10}));assert.ok(!coverBetween(map,{x:12,y:6},{x:12,y:10}));
 for(const dt of [1/120,1/30,.1]){
  const early=lastChapter('heartwell',12,10);shoot(early);wait(early,.26,dt);assert.equal(early.uros.hp,8);assert.ok(early.events.some(e=>e.type==='urosShield'));
  const wrong=lastChapter('heartwell',12,10);use(wrong);walk(wrong,'down');wait(wrong,4.1,dt);assert.equal(wrong.uros.hp,8);assert.equal(wrong.hp,5);
  const s=lastChapter('heartwell',12,10);use(s);wait(s,4,dt);assert.equal(s.uros.hp,7);assert.equal(s.uros.phase,'stun');
  assert.ok(shoot(s));wait(s,.86,dt);assert.ok(shoot(s));wait(s,.86,dt);assert.equal(s.uros.hp,5);shoot(s);wait(s,.22,dt);assert.equal(s.uros.hp,5);
  const reload=game(progress(s));assert.equal(reload.uros.hp,5);assert.equal(reload.uros.shots.length,0);
  const cloak=lastChapter('heartwell',12,10,{equipped:'shroud',worn:true});wait(cloak,1.58,dt);assert.notDeepEqual(cloak.uros.aim,cloak.p);wait(cloak,1.8,dt);assert.equal(cloak.hp,5);
 }
});
test('rain lands on the marks and roots stop the advancing wave; victory ends hazards and opens the journey home',async()=>{
 const {urosTime,strikeUros}=await import('../worldtree-uros.js'),map=SCENES.heartwell;
 const silent=()=>{};
 for(const dt of [1/120,.1]){
  const s=lastChapter('heartwell',12,10,{root:{...underground.root,marks:1},battleHp:4});
  const o=s.uros;o.phase='watch';o.turn=2;o.until=s.clock;wait(s,dt,dt);assert.equal(o.phase,'rain');assert.deepEqual(o.marks.map(m=>[m.x,m.y])[0],[12,10]);
  wait(s,.85,dt);assert.equal(s.hp,5);wait(s,.5,dt);assert.equal(s.hp,4);
  for(const [point,safe] of [[{x:7,y:10},true],[{x:12,y:10},false]]){
   const q=lastChapter('heartwell',point.x,point.y,{root:{...underground.root,marks:1}});q.uros.phase='watch';q.uros.turn=1;q.uros.until=0;
   wait(q,2.9,dt);assert.equal(q.hp,safe?5:4);
  }
  const low=lastChapter('heartwell',12,10,{root:{...underground.root,marks:1},battleHp:2});assert.equal(low.uros.hp,2);
  low.uros.phase='open';assert.ok(strikeUros(low,2,low.uros.p,silent));assert.ok(low.root.defeated);
  for(let i=0;i<20;i++){const old=low.clock;low.clock+=.1;urosTime(low,map,low.p,old,.1,silent,()=>assert.fail('hazard after victory'));}
  assert.equal(low.uros,null);assert.ok(blocked(low,{x:12,y:3}));go(low,12,5);interact(low);assert.ok(low.root.ending);
  exitTo(low,'nave');exitTo(low,'hub');exitTo(low,'witch');
  go(low,10,7);interact(low);assert.ok(low.root.home);assert.match(objective(low),/모험 완료/);assert.ok(game(progress(low)).root.home);
 }
});

test('public buildings have real walls, restore a former doorstep save nearby, and share the outside and inside bread stock',()=>{
 const s=local('hub',{x:11,y:2},'up',['staff','bow','sword'],{hp:2,purse:{cut:['hub/16,5'],gathered:['hub/16,5'],gold:2}});
 assert.deepEqual(s.p,{x:11,y:3});assert.ok(blocked(s,{x:11,y:2}));assert.ok(blocked(s,{x:16,y:4}));assert.ok(blocked(s,{x:9,y:5}));
 exitTo(s,'bakery');go(s,9,9);assert.equal(walk(s,'up'),false);interact(s);assert.equal(s.purse.gold,2);assert.equal(s.purse.bun,false);
 assert.ok(buySupply(s,'bread'));assert.ok(s.purse.bun);assert.equal(s.purse.gold,0);
 const resumed=game(progress(s));assert.equal(resumed.scene,'bakery');go(resumed,8,6);interact(resumed);assert.equal(resumed.hp,5);
 go(resumed,10,7);walk(resumed,'up');interact(resumed);assert.match(resumed.message,/식기 전에/);
 exitTo(resumed,'hub');go(resumed,10,7);walk(resumed,'up');interact(resumed);
 assert.equal(buySupply(resumed,'bread'),false);assert.match(resumed.message,/우유빵이 하나/);assert.equal(resumed.purse.gold,0);assert.ok(resumed.purse.bun);
 for(const dest of ['palaceGarden','nave']){exitTo(resumed,dest);exitTo(resumed,'hub');}
});

test('the three long roads require their actual intermediate fields and mark only walked stretches in the journal',()=>{
 let s=local('hub',{x:12,y:14},'down',['staff']);
 exitTo(s,'southwall');assert.ok(s.trails.steps.has(roadKey('hub','southwall')));assert.ok(!s.roads.has(roadKey('hub','works')));
 assert.ok(blocked(s,{x:6,y:13}));go(s,18,5);go(s,7,8);exitTo(s,'freightCut');
 assert.equal(s.roads.has(roadKey('hub','works')),false);assert.match(hint(s),/철교/);
 s=game(progress(s));exitTo(s,'works');assert.ok(s.roads.has(roadKey('hub','works')));
 exitTo(s,'millRace');assert.ok(!s.roads.has(roadKey('works','falls')));
 go(s,8,12);go(s,10,7);exitTo(s,'falls');assert.ok(s.roads.has(roadKey('works','falls')));exitTo(s,'millRace');
 const marsh=local('hub',{x:21,y:4},'right',['staff']);exitTo(marsh,'fenroad');
 go(marsh,11,12);exitTo(marsh,'reedgate');assert.ok(marsh.roads.has(roadKey('hub','marsh')));exitTo(marsh,'fenroad');
});
test('the freight drum stands across a four-cell break and opens both ends of a real saved bypass',()=>{
 const early=local('freightCut',{x:10,y:5},'right',['staff']);
 assert.equal(walk(early,'right'),false);use(early);wait(early,.35);assert.ok(blocked(early,{x:11,y:5}));assert.equal(early.trails.wicket,false);
 let s=local('freightCut',{x:10,y:5},'right',['staff','bow'],{latches:['main'],returned:true,trails:{}});
 assert.equal(walk(s,'right'),false);assert.ok(use(s));wait(s,.10);assert.deepEqual(game(progress(s)).p,{x:10,y:5});wait(s,.14);
 assert.deepEqual(s.p,{x:10,y:5});assert.ok(s.motion?.landingReturn);wait(s,.30);
 // The real canal patrol blocks this bank: two ordinary hits return Butter,
 // then the one-heart finisher clears the arrival before the bypass is used.
 for(let n=0;n<2;n++){assert.ok(use(s));wait(s,.6);}
 assert.ok(s.cleared.has('canal-drone'));
 assert.deepEqual(s.p,{x:14,y:5});go(s,16,5);walk(s,'up');interact(s);assert.ok(s.trails.wicket);
 s=game(progress(s));assert.ok(s.trails.wicket);go(s,15,5);walk(s,'left');
 assert.ok(s.cleared.has('canal-drone'));go(s,14,5);walk(s,'left');use(s);wait(s,.25);
 exitTo(s,'works');exitTo(s,'southwall');assert.ok(s.trails.steps.has(roadKey('works','southwall')));exitTo(s,'works');
 const legacy=local('works',{x:4,y:8},'left',['staff','bow'],{latches:['main'],returned:true});assert.ok(legacy.trails.wicket);
});
test('cleaning the ferry lamp reveals permanent stepping stones while the staff only toggles its own light',()=>{
 let s=local('fenroad',{x:8,y:9},'right',['staff']);const stones=Array.from({length:5},(_,i)=>({x:10+i,y:9}));
 use(s);wait(s,.33);assert.ok(stones.every(p=>blocked(s,p)));assert.equal(s.trails.lantern,false);
 assert.equal(walk(s,'up'),false);use(s);assert.equal(s.trails.lantern,false);
 interact(s);wait(s,.6);assert.ok(s.trails.lantern);assert.ok(stones.every(p=>!blocked(s,p)));
 go(s,12,9);s=game(progress(s));assert.deepEqual(s.p,{x:12,y:9});go(s,16,9);exitTo(s,'reedgate');exitTo(s,'fenroad');assert.ok(s.trails.lantern);
});
test('the fork passes above the near stone and the skewer sweeps clockwise across three distinct contact times',()=>{
 for(const dt of [1/120,1/30]){
  const fork=local('southwall',{x:7,y:9},'up',['staff']);
  wait(fork,.82,dt);const flying=fork.foes.find(e=>e.kind==='fork');
  assert.deepEqual(flying.targets,[{x:7,y:9}]);walk(fork,'up');wait(fork,1.35,dt);assert.equal(fork.hp,5);assert.equal(flying.phase,'resting');
  const bear=local('southwall',{x:19,y:9},'up',['staff']);wait(bear,.82,dt);const skew=bear.foes.find(e=>e.kind==='bear');
  assert.deepEqual(skew.targets,[{x:20,y:9},{x:19,y:9},{x:18,y:9}]);wait(bear,1.08,dt);assert.equal(bear.hp,5);
  wait(bear,.45,dt);assert.equal(bear.hp,4);wait(bear,.3,dt);assert.equal(bear.hp,4);
 }
});
test('coins from a defeated field monster survive re-entry and fund bread before the sword, once per pickup',()=>{
 let s=local('southwall',{x:19,y:9},'up',['staff']);
 wait(s,.83);for(let i=0;i<3;i++){assert.ok(staffAttack(s));wait(s,.54);}
 assert.ok(s.cleared.has('apple-bear'));assert.deepEqual(s.purse.drops.get('apple-bear'),{x:19,y:8});assert.equal(s.purse.gold,0);
 s=game(progress(s));go(s,19,8);assert.equal(s.purse.gold,2);assert.ok(s.purse.paid.has('apple-bear'));
 const paid=progress(s);paid.purse.drops=[['apple-bear',{x:19,y:8}]];s=game(paid);assert.equal(s.purse.drops.size,0);
 go(s,19,9);go(s,19,8);assert.equal(s.purse.gold,2);exitTo(s,'hub');exitTo(s,'southwall');assert.equal(s.purse.gold,2);assert.equal(s.purse.huntGold,2);assert.ok(s.foes.some(e=>e.id==='apple-bear'));exitTo(s,'hub');exitTo(s,'bakery');go(s,11,9);walk(s,'up');interact(s);
 assert.equal(s.purse.gold,2,'looking at the counter does not spend money');assert.ok(buySupply(s,'bread'));
 s=game(progress(s));assert.equal(s.purse.gold,0);assert.ok(s.purse.bun);assert.deepEqual(s.owned,['staff']);
});

test('a brief turn entered between footfalls commits exactly once and a later turn replaces it',()=>{
 for(const dt of [1/30,1/60,1/120]){
  const s=local('hub',{x:12,y:8},'right',['staff']);
  pressDirection(s,'right','KeyD');wait(s,.055,dt);pressDirection(s,'left','KeyA');pressDirection(s,'down','KeyS');
  assert.deepEqual(s.p,{x:12,y:8});assert.deepEqual(game(progress(s)).p,{x:12,y:8});
  wait(s,.55,dt);assert.deepEqual(s.p,{x:13,y:9});assert.equal(s.turn,null);wait(s,.8,dt);assert.deepEqual(s.p,{x:13,y:9});
 }
 const settled=local('hub',{x:12,y:8},'right',['staff']);
 pressDirection(settled,'right','KeyD');wait(settled,.15);
 assert.equal(gait(settled).moving,true);assert.equal(gait(settled).phase,2);
 wait(settled,.08);assert.equal(gait(settled).moving,false);
});
test('firing during a buffered corner uses the new bearing from the interpolated position without turning the current step',()=>{
 const s=local('hub',{x:12,y:8},'right',['staff']);
 pressDirection(s,'right','KeyD');wait(s,.075);pressDirection(s,'down','KeyS');shoot(s);
 const shot=s.inFlight;assert.equal(shot.face,'down');assert.equal(s.motion.face,'right');assert.ok(Math.abs(shot.from.x-12.5)<.001);
 assert.equal(shot.to.x,shot.from.x);assert.ok(shot.to.y>8);wait(s,.5);assert.deepEqual(s.p,{x:13,y:9});
 assert.equal(s.events.filter(e=>e.type==='slingImpact').length,1);assert.equal(s.inFlight,null);
});
test('a stone reaches its chosen surface on the flight clock and a living target intercepts it before the ground',()=>{
 const sign=local('hub',{x:15,y:8},'down',['staff']);shoot(sign);assert.equal(sign.inFlight.surface,'wood');
 wait(sign,.015);assert.equal(sign.events.filter(e=>e.type==='slingImpact').length,0);wait(sign,.12);
 const wood=sign.events.filter(e=>e.type==='slingImpact');assert.equal(wood.length,1);assert.equal(wood[0].surface,'wood');assert.ok(wood[0].at.y>8&&wood[0].at.y<9);
 const mine=local('entry',{x:18,y:11},'up',['staff']);interact(mine);shoot(mine);wait(mine,.09);
 assert.equal(mine.events.find(e=>e.type==='slingImpact').surface,'metal');assert.equal(mine.pinAt!==null,true);
 const target=local('works',{x:10,y:9},'up',['staff']);wait(target,.83);shoot(target);const flight=target.inFlight;
 wait(target,.26);assert.equal(flight.surface,'foe');assert.ok(flight.to.y>=7&&flight.to.y<=8);assert.equal(target.foes[0].hitFace,'up');
 assert.equal(target.events.filter(e=>e.type==='slingImpact'&&e.surface==='foe').length,1);
 const swamp=local('fenroad',{x:10,y:7},'down',['staff']);shoot(swamp);wait(swamp,.30);
 assert.equal(swamp.events.find(e=>e.type==='slingImpact')?.surface,'water');
});

test('Monathium freight follows both throws of the turnout, engages the lift and pays one fare',()=>{
 const run=()=>local('cache',{x:16,y:10},'right',['staff','bow'],{rig:{open:true,docked:true,track:'receiving'},latches:['main'],returned:true});
 const lift=SCENES.cache.exits.find(e=>e.freight),early=local('cache',{x:16,y:10},'right');
 interact(early);assert.equal(early.cart,null);assert.ok(blocked(early,lift));
 for(const dt of [1/120,1/60,.1]){
  const s=run();assert.ok(blocked(s,lift));interact(s);assert.equal(s.cart.phase,'dispatch');
  go(s,13,10);interact(s);assert.equal(s.rig.track,'siding');
  wait(s,2.55,dt);assert.ok(['collect','loading','filled'].includes(s.cart.phase));
  const midway=game(progress(s));assert.equal(midway.cart,null);assert.ok(!midway.rig.freight);
  assert.deepEqual(cartPosition(midway),YARD.dock);
  interact(s);assert.equal(s.rig.track,'receiving');wait(s,8,dt);
  assert.equal(s.cart,null);assert.ok(s.rig.freight);assert.equal(s.purse.gold,3);assert.ok(!blocked(s,lift));
  exitTo(s,'freightCut');assert.deepEqual(s.p,{x:21,y:13});
  const restored=game(progress(s));exitTo(restored,'cache');assert.deepEqual(restored.p,{x:5,y:11});
  go(restored,17,11);interact(restored);wait(restored,7);assert.equal(restored.purse.gold,3);assert.equal(restored.cart,null);
  const paid=progress(restored);paid.purse.gold=1;assert.equal(game(paid).purse.gold,1);
 }
 for(const route of ['receiving','siding']){
  const s=run();s.rig.track=route;interact(s);wait(s,13);assert.equal(s.cart,null);
  assert.deepEqual(cartPosition(s),YARD.dock);assert.ok(!s.rig.freight);assert.equal(s.purse.gold,0);assert.ok(blocked(s,lift));
 }
});
