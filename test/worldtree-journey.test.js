import test from 'node:test';
import assert from 'node:assert/strict';
import {DIRECTIONS,same,shift} from '../worldtree-world.js';
import {SCENES,PROLOGUE,TREASURES,countered,CONNECTIONS,WINCH,YARD,SPAN,roadKey} from '../worldtree-journey-world.js';
import {SAVE,game,progress,nextIntro,walk,tick,use,interact,equip,shoot,blocked,gateOpen,hint,objective,snack} from '../worldtree-journey.js';
import {DECKS,cleat,deckPoint,deckOffset,ropeTarget} from '../worldtree-witch.js';
import {cartPosition} from '../worldtree-mine.js';

function wait(s,seconds,dt=1/60,held=null){while(seconds>1e-7){const n=Math.min(dt,seconds);tick(s,n,held);seconds-=n;}}
function walkTo(s,end){
 const map=SCENES[s.scene],q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);
 for(const [p,path] of q){
  if(same(p,end)){for(const f of path){assert.ok(walk(s,f));wait(s,.152);}return;}
  for(const [f,d] of Object.entries(DIRECTIONS)){
   const n=shift(p,...d),key=n.x+','+n.y;if(seen.has(key)||blocked(s,n)||map.exits.some(e=>same(e,n)))continue;
   seen.add(key);q.push([n,[...path,f]]);
  }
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
test('walk from the witch exit, bring the bow to the dock, span the break and return through the original timed door',()=>{
 let s=game();assert.equal(use(s),false);assert.equal(walk(s,'up'),false);
 for(const _ of PROLOGUE)nextIntro(s);
 go(s,10,7);interact(s);exitTo(s,'hub');exitTo(s,'works');assert.ok(blocked(s,{x:5,y:12}));exitTo(s,'entry');
 assert.ok(gateOpen(s));wait(s,.4);assert.ok(!gateOpen(s));
 go(s,12,10);wait(s,.8,1/60,'up');assert.ok(!s.latches.has('main'));
 const side=SCENES.entry.exits.find(e=>e.trace);
 use(s);assert.ok(!s.rig.exposed);assert.ok(blocked(s,side));
 aimAtGrate(s,18,11);shoot(s);wait(s,.4);assert.ok(!s.rig.open);
 assert.ok(use(s));assert.ok(s.rig.exposed);assert.ok(blocked(s,side));
 shoot(s);assert.equal(s.pinAt,null);wait(s,.09);assert.notEqual(s.pinAt,null);assert.ok(blocked(s,side));
 wait(s,.6);assert.ok(!blocked(s,side));s=game(progress(s));assert.ok(s.rig.open);
 exitTo(s,'cache');go(s,17,11);interact(s);assert.deepEqual(s.owned,['staff']);
 aimAtGrate(s,8,10);shoot(s);wait(s,.55);assert.notDeepEqual(cartPosition(s),YARD.brake);
 wait(s,6);assert.equal(s.cart,null);assert.equal(s.rig.docked,false);assert.deepEqual(cartPosition(s),YARD.brake);
 go(s,12,11);interact(s);assert.equal(s.rig.track,'receiving');aimAtGrate(s,8,10);shoot(s);
 wait(s,4);assert.ok(s.rig.docked);assert.deepEqual(cartPosition(s),YARD.dock);assert.equal(s.owned.length,1);
 s=game(progress(s));go(s,17,11);interact(s);interact(s);assert.deepEqual(s.owned,['staff','bow']);assert.equal(s.equipped,'bow');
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
test('a wrong-facing shot or missing observation never releases the mechanism',()=>{
 const s=local('entry',{x:18,y:11},'down',['staff']);use(s);shoot(s);wait(s,1);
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
 go(s,x,y);assert.equal(walk(s,face),false);assert.equal(s.face,face);assert.ok(use(s));wait(s,.35);
}
test('both waterfall crossings need the bow in both directions and restore their takeoff bank in flight',()=>{
 for(const y of [6,10])for(const [x,dir,end] of [[15,'left',11],[11,'right',15]])for(const dt of [.1,1/120]){
  const s=local('falls',{x,y},dir);assert.equal(walk(s,dir),false);assert.ok(use(s));wait(s,.1,dt);
  assert.ok(s.leap);assert.deepEqual(game(progress(s)).p,{x,y});wait(s,.14,dt);assert.equal(s.p.x,end);assert.equal(s.leap,null);
 }
 const early=local('falls',{x:15,y:10},'left',['staff']);use(early);wait(early,1,1/30,'left');assert.equal(early.p.x,15);
 const uphill=local('foot',{x:3,y:7},'left',['staff']);assert.equal(walk(uphill,'left'),false);
});
test('a returning v1 player meets both spirits, moves the weights and opens the original witch exit',()=>{
 let s=local('works',{x:5,y:11},'down',['staff','bow'],{returned:true,latches:['main']});assert.match(objective(s),/대폭포/);
 takeDoor(s,1,6,'left','falls');go(s,15,10);walk(s,'left');use(s);wait(s,.25);takeDoor(s,1,6,'left','lake');
 assert.ok(blocked(s,{x:7,y:3}));assert.ok(blocked(s,{x:5,y:11}));go(s,19,10);interact(s);assert.ok(s.water.spring);
 takeDoor(s,7,3,'up','hearth');go(s,16,6);interact(s);assert.deepEqual(s.owned,['staff','bow','sword']);
 assert.ok(countered(s.owned,'sword'));equip(s,'staff');assert.ok(countered(s.owned,'sword'));equip(s,'sword');
 assert.ok(blocked(s,{x:17,y:11}));push(s,16,10,'right');assert.equal(s.water.hearth,1);takeDoor(s,17,13,'down','lake');
 push(s,11,12,'up');assert.equal(s.water.lake,0);push(s,12,11,'left');s=game(progress(s));assert.equal(s.water.lake,1);
 push(s,11,11,'left');push(s,9,12,'up');assert.equal(s.water.lake,3);assert.equal(blocked(s,{x:5,y:11}),false);
 takeDoor(s,1,11,'left','foot');takeDoor(s,22,9,'right','hub');takeDoor(s,1,8,'left','witch');
 assert.ok(blocked(s,{x:11,y:3}));push(s,11,4,'up');takeDoor(s,11,3,'up','refuge');go(s,16,6);interact(s);assert.ok(s.water.letter);
 s=game(progress(s));assert.match(objective(s),/완료/);assert.ok(s.water.rubble);assert.equal(s.owned.length,3);takeDoor(s,12,13,'down','witch');
});
test('shoot through a tell to interrupt, sidestep its committed line, or take one hit and recover safely',()=>{
 const make=(hp=5)=>local('works',{x:10,y:9},'up',['staff'],{hp});
 const attack=make();wait(attack,.82);assert.equal(attack.foes[0].phase,'wind');shoot(attack);wait(attack,.19);assert.equal(attack.foes[0].phase,'stun');
 wait(attack,.15);shoot(attack);wait(attack,.22);assert.ok(attack.cleared.has('yard'));assert.equal(game(progress(attack)).foes.length,0);assert.equal(attack.hp,5);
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
 takeDoor(early,5,4,'up','foot');assert.ok(early.roads.has(roadKey('hub','foot')));
 early.seen.add('lake');assert.equal(game(progress(early)).roads.has(roadKey('foot','lake')),false);
 const later=local('lake',{x:2,y:11},'left',['staff','bow','sword'],{water:{lake:3}});
 takeDoor(later,1,11,'left','foot');assert.ok(game(progress(later)).roads.has(roadKey('lake','foot')));
});
test('a shot fired mid-stride starts at Butter, and the two area attacks commit to their visible tiles',()=>{
 const moving=local('works',{x:12,y:2},'down',['staff']);walk(moving,'down');wait(moving,.075);shoot(moving);
 const flight=moving.events.find(e=>e.type==='shot');assert.ok(flight.from.y>2.45&&flight.from.y<2.55);
 const drop=local('falls',{x:16,y:9},'up');wait(drop,.83);const water=drop.foes.find(e=>e.kind==='drop');assert.equal(water.phase,'wind');assert.deepEqual(water.targets,[{x:16,y:9}]);
 walk(drop,'right');wait(drop,1.45);assert.equal(drop.hp,5);
 const stone=local('hearth',{x:11,y:7},'up',['staff','bow','sword']);wait(stone,.83);assert.equal(stone.foes[0].phase,'wind');
 assert.ok(stone.foes[0].targets.some(p=>same(p,stone.p)));wait(stone,1.15);assert.equal(stone.hp,4);
});


test('short grass leaves real currency on the cut cell, including across a reload before pickup',()=>{
 let s=local('hub',{x:16,y:6},'up',['staff','bow','sword'],{equipped:'sword',hp:2});
 const p={x:16,y:5};assert.ok(blocked(s,p));shoot(s);wait(s,.32);assert.ok(blocked(s,p));
 use(s);assert.ok(!blocked(s,p));assert.equal(s.purse.gold,0);assert.equal(s.purse.cut.size,1);
 s=game(progress(s));assert.ok(!blocked(s,p));assert.equal(s.purse.gathered.size,0);
 assert.ok(walk(s,'up'));wait(s,.16);assert.equal(s.purse.gold,2);
 s=game(progress(s));go(s,16,6);go(s,16,5);assert.equal(s.purse.gold,2);
 go(s,10,7);assert.equal(walk(s,'up'),false);interact(s);assert.ok(s.purse.bun);assert.equal(s.purse.gold,0);
 interact(s);assert.ok(s.purse.bun);s=game(progress(s));assert.ok(snack(s));assert.equal(s.hp,4);
 assert.equal(s.purse.bun,false);assert.equal(snack(s),false);assert.equal(game(progress(s)).hp,4);
});

test('every grass bed is reachable without the sword and an older save on a new prop stays in the same clearing',()=>{
 for(const map of Object.values(SCENES)){
  const beds=map.props.filter(o=>o.kind==='grass');if(!beds.length)continue;
  const s=local(map.id,beds[0],'up',['staff','bow','sword']);
  assert.equal(s.scene,map.id);assert.equal(Math.abs(s.p.x-beds[0].x)+Math.abs(s.p.y-beds[0].y),1);
  for(const blade of beds){
   if(map.id==='falls'&&s.p.x>=15&&blade.x<=11){
    go(s,15,10);walk(s,'left');equip(s,'bow');use(s);wait(s,.3);assert.equal(s.p.x,11);
   }
   const near=Object.values(DIRECTIONS).map(d=>shift(blade,...d)).filter(p=>!blocked(s,p)&&!map.exits.some(e=>same(e,p)));
   assert.ok(near.length);go(s,near[0].x,near[0].y);assert.ok(blocked(s,blade));assert.equal(map.tiles[blade.y][blade.x],'.');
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
test('the old shelter save opens into the ash street, two-way shelf, queen, bell and staggered crossing',()=>{
 let s=local('refuge',{x:16,y:6},'up',['staff','bow','sword'],{equipped:'sword',water:{spring:true,rubble:true,letter:true},hp:2});
 exitTo(s,'ashmarket');assert.ok(!s.owned.includes('rope'));const oldBank=faceGap(s,DECKS.west,'low');
 equip(s,'bow');use(s);wait(s,.4);assert.deepEqual(s.p,oldBank);
 exitTo(s,'stackroom');go(s,7,8);walk(s,'up');interact(s);assert.match(s.message,/포셔/);
 go(s,10,9);walk(s,'up');equip(s,'sword');use(s);assert.equal(s.witch.shelf,'up');assert.ok(blocked(s,{x:10,y:7}));wait(s,.45);
 go(s,10,5);interact(s);assert.equal(s.hp,5);assert.equal(s.witch.medicine,true);
 go(s,8,8);go(s,9,8);assert.equal(s.face,'right');use(s);assert.equal(s.witch.shelf,'right');
 s=game(progress(s));assert.ok(blocked(s,{x:10,y:7}));assert.ok(!blocked(s,{x:12,y:8}));
 exitTo(s,'witchCourt');go(s,15,6);walk(s,'up');interact(s);
 assert.deepEqual(s.owned,['staff','bow','sword','rope']);assert.ok(countered(s.owned,'rope'));assert.ok(!countered(s.owned,'staff'));
 exitTo(s,'belfry');faceGap(s,DECKS.bell,'high');awaitRing(s,false);use(s);assert.equal(s.tether,null);
 towAndTie(s,'bell','high');exitTo(s,'ashmarket');assert.equal(s.p.x,21);
 towAndTie(s,'east','high');go(s,13,10);towAndTie(s,'west','high');
 s=game(progress(s));go(s,5,10);assert.equal(s.witch.ties.size,3);exitTo(s,'refuge');exitTo(s,'witch');
 exitTo(s,'hub');exitTo(s,'reedgate');towAndTie(s,'reeds','low');go(s,20,7);walk(s,'up');interact(s);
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


test('Hobagging telegraphs separate hop landings, with damage on touchdown and an interruptible windup',()=>{
 const state=()=>local('ashmarket',{x:4,y:10},'down',['staff','bow','sword'],{water:{rubble:true},hp:5});
 const s=state(),foe=s.foes.find(e=>e.kind==='pumpkin');wait(s,.85);
 assert.equal(foe.phase,'wind');assert.deepEqual(foe.targets,[{x:4,y:10},{x:4,y:9}]);
 wait(s,foe.until-s.clock+.035);assert.equal(foe.phase,'strike');
 wait(s,.14);assert.equal(s.hp,5);wait(s,.23);assert.equal(s.hp,4);wait(s,.5);assert.equal(s.hp,4);
 const dodge=state();wait(dodge,.84);assert.ok(walk(dodge,'left'));wait(dodge,1.8);assert.equal(dodge.hp,5);
 const stun=state();wait(stun,.84);shoot(stun);wait(stun,.10);assert.equal(stun.foes[0].phase,'stun');assert.equal(stun.hp,5);
});


test('a rope throw tapped during the last walking step fires from its landing cell',()=>{
 const s=local('belfry',{x:13,y:12},'up',['staff','bow','sword','rope'],{water:{rubble:true},equipped:'rope'});
 awaitRing(s,true);assert.ok(walk(s,'up'));assert.equal(use(s),false);assert.equal(s.buffer,'rope');
 wait(s,.20);assert.equal(s.tether?.id,'bell');assert.deepEqual(s.p,{x:13,y:11});assert.equal(s.dashLeft,0);
});
