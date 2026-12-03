import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,tick,walk,attack,blocked,interact,buySupply,nearby} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {observeFoe} from '../worldtree-foe-awareness.js';
import {sceneSheets} from '../worldtree-art-library.js';
import {SENTRY} from '../worldtree-sentry.js';
import {journalEntry} from '../worldtree-itinerary.js';
import {litCells} from '../worldtree-shroud.js';

// Model fixtures; earned native play is checked separately.
const owned=['staff','bow','sword','rope'];
const seed=(scene,p,extra={})=>game({v:1,scene,p,owned,equipped:'rope',witch:{ring:true,ties:['reeds']},...extra});
const pass=(s,time)=>{for(let left=time;left>1e-8;left-=1/60)tick(s,Math.min(left,1/60));};
test('the lower bank patrol and its northern alternative use real floor, cover and existing monster art',()=>{
 const s=seed('dyeYard',{x:6,y:3}),map=SCENES.dyeYard,bear=s.foes.find(e=>e.id==='dye-forager');
 assert.equal(bear.kind,'bear');assert.equal(bear.spec.hp,3);assert.ok(sceneSheets(s,'dyeYard').includes('small'));
 for(const p of bear.ends)assert.ok(!blocked(s,p));
 const chest=map.props.find(o=>o.id==='dye-ledge');assert.deepEqual([chest.x,chest.y],[17,4]);assert.ok(blocked(s,chest));
 assert.ok(!blocked(s,{x:16,y:4})&&!blocked(s,{x:17,y:5}));
 assert.equal(journalEntry(s).leg.goal,'loomhouse');assert.match(journalEntry(s).side.title,/동전함/);
 for(const x of [9,15]){
  const state=seed('dyeYard',{x:15,y:6},{drying:{x,to:x}}),e=state.foes[0];
  // Reachable northern pursuit position, facing the player across the actual
  // moving screen lane; the ordinary body navigation is unchanged.
  e.p={x:15,y:8};e.face='up';observeFoe(state,e,state.p,p=>blocked(state,p),e.p);
  assert.equal(!!e.awareness?.visible,x===9,'the physical cloth interrupts the patrol sight line');
 }
 for(let t=0;t<8;t+=.08)assert.ok(!litCells(map,t,15)[0].lit.some(p=>p.x===13&&p.y===5),'the northern cloth makes the actual dash landing a safe place to stop');
 const old=seed('dyeYard',{x:13,y:6});assert.deepEqual(old.p,{x:13,y:5});assert.ok(!blocked(old,old.p));assert.deepEqual(old.owned,owned);
});
test('a shrouded return can pass the middle patrol; swinging the actual staff reveals Butter without erasing the eyes',()=>{
 const s=seed('watchmere',{x:15,y:8},{face:'left',owned:[...owned,'shroud'],equipped:'shroud',worn:true});
 const e=s.foes.find(e=>e.id==='watch-wick');assert.equal(e.kind,'pumpkin');
 observeFoe(s,e,s.p,p=>blocked(s,p),e.p);assert.equal(e.awareness,undefined);
 assert.ok(attack(s));assert.equal(s.worn,false);pass(s,.18);
 assert.equal(e.awareness?.mode,'hunt');assert.ok(s.watches.length===3);assert.ok(e.hp<e.spec.hp);
 assert.equal(s.veil.latch,false);assert.ok(blocked(s,{x:20,y:3}));
});
test('the optional cache and staff fight pay once, can fund the existing wrap and persist without altering the treasure route',()=>{
 let s=seed('dyeYard',{x:16,y:4},{face:'right',cleared:[SENTRY],purse:{gold:2,paid:[SENTRY]}});
 assert.equal(nearby(s)?.id,'dye-ledge');interact(s);assert.equal(s.purse.gold,6);interact(s);assert.equal(s.purse.gold,6);
 s=game(progress(s));assert.ok(s.purse.caches.has('dye-ledge'));assert.equal(s.purse.gold,6);
 // Real staff timing/damage on the existing bear, from a reachable lower bank.
 s.p={x:13,y:10};s.face='down';const bear=s.foes.find(e=>e.id==='dye-forager');
 for(let i=0;i<5&&bear.hp;i++){attack(s);pass(s,.6);}
 assert.equal(bear.hp,0);assert.ok(s.cleared.has('dye-forager'));assert.ok(s.hp>0);
 const drop=s.purse.drops.get('dye-forager');assert.ok(drop);assert.equal(Math.abs(drop.x-s.p.x)+Math.abs(drop.y-s.p.y),1);
 assert.ok(walk(s,drop.y>s.p.y?'down':drop.y<s.p.y?'up':drop.x>s.p.x?'right':'left'));pass(s,.2);
 assert.equal(s.purse.gold,8);assert.ok(s.purse.paid.has('dye-forager'));
 const saved=progress(s),again=game(saved);assert.equal(again.purse.gold,8);assert.equal(again.foes.length,0);assert.ok(!sceneSheets(again,'dyeYard').includes('small'));
 assert.deepEqual(again.owned,owned);assert.equal(again.veil.stitches,0);assert.equal(buySupply(again,'wrap'),false);
 const shop=game({...saved,scene:'bakery',p:{x:14,y:9}}),hp=shop.hp;assert.equal(buySupply(shop,'wrap'),true);
 assert.equal(shop.purse.gold,0);assert.ok(shop.purse.wrap);assert.equal(shop.hp,hp);assert.deepEqual(shop.owned,owned);
 assert.equal(buySupply(shop,'wrap'),false);assert.ok(game(progress(shop)).purse.wrap);
});
test('a real staff kill beneath stationary feet collects its drop immediately, once, before any walk or reload',()=>{
 const s=seed('dyeYard',{x:13,y:11}),e=s.foes[0];e.p={...s.p};e.hp=1;e.until=99;
 assert.ok(attack(s));pass(s,.13);assert.ok(s.cleared.has('dye-forager'));assert.equal(s.purse.gold,2);
 assert.ok(s.purse.paid.has('dye-forager'));assert.ok(!s.purse.drops.has('dye-forager'));
 pass(s,.8);assert.equal(s.purse.gold,2);const again=game(progress(s));assert.equal(again.purse.gold,2);assert.equal(again.foes.length,0);
});
test('an existing save with an unpaid drop underfoot resumes normal collection without movement or a duplicate payment',()=>{
 const s=seed('dyeYard',{x:14,y:10},{cleared:[SENTRY,'dye-forager'],purse:{gold:2,paid:[SENTRY],drops:[['dye-forager',{x:14,y:10}]]}});
 assert.equal(s.purse.gold,2);assert.ok(s.purse.drops.has('dye-forager'));pass(s,.02);
 assert.equal(s.purse.gold,4);assert.ok(s.purse.paid.has('dye-forager'));assert.deepEqual(s.p,{x:14,y:10});
 const again=game(progress(s));pass(again,.1);assert.equal(again.purse.gold,4);
});
test('cloth moved into a committed swipe stops its real contact, without cancelling or restarting the attack clock',()=>{
 for(const dt of [1/120,1/30,.1])for(const moving of [false,true]){
  const s=seed('dyeYard',{x:14,y:7},{owned:[...owned,'shroud'],equipped:'shroud',worn:true,drying:{x:9,to:moving?15:9}}),e=s.foes[0];
  // An already committed swipe: Butter has just pulled her shroud closed.
  Object.assign(e,{p:{x:13,y:8},face:'up',phase:'wind',since:0,until:e.spec.wind,targets:[{x:14,y:7},{x:13,y:7},{x:12,y:7}],tip:{x:12,y:7},connected:false});
  const hp=s.hp,until=e.until;pass(s,.95,dt);assert.equal(e.phase,'wind');assert.equal(e.until,until);
  pass(s,.45,dt);assert.equal(s.hp,hp-(moving?0:1));assert.equal(e.phase,'strike');
  assert.equal(s.events.some(e=>e.type==='foeCover'&&e.surface==='cloth'),moving);
 }
});
