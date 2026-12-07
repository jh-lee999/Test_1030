import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,walk,tick,interact,blocked,exitLocked} from '../worldtree-journey.js';
import {freightPhase,freightLift,returningFreight,dispatchFreight,FREIGHT_PAY,FREIGHT_LIFT_TIME} from '../worldtree-mine.js';
import {foundryDoor} from '../worldtree-foundry-art.js';
import {freightTask,freightActionLabel,freightNoticeZones,freightComposition} from '../worldtree-freight-status.js';
import {fitComposition,unobstructedFrame} from '../worldtree-framing.js';
import {SCENES,YARD} from '../worldtree-journey-world.js';
import {journalEntry} from '../worldtree-itinerary.js';
import {readFileSync} from 'node:fs';
import {cartPosition} from '../worldtree-mine.js';

const run=()=>game({v:1,scene:'cache',p:{x:16,y:10},face:'right',owned:['staff','bow'],equipped:'bow',latches:['main'],returned:true,rig:{docked:true,open:true,track:'receiving'}});
const wait=(s,t,dt=1/60)=>{for(let left=t;left>1e-8;left-=dt)tick(s,Math.min(left,dt));};
function go(s,x,y){const q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]),dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};let path;
 for(const [p,route]of q){if(p.x===x&&p.y===y){path=route;break;}for(const[f,[dx,dy]]of Object.entries(dirs)){const n={x:p.x+dx,y:p.y+dy},id=n.x+','+n.y;if(seen.has(id)||blocked(s,n)||SCENES.cache.exits.some(e=>e.x===n.x&&e.y===n.y))continue;seen.add(id);q.push([n,[...route,f]]);}}
 assert.ok(path);for(const f of path){assert.ok(walk(s,f));wait(s,.151);}
}
function observe(s){const saved=JSON.stringify(progress(s)),clock=s.clock,revision=s.revision,events=s.events.length,note=freightTask(s);
 assert.ok(note);assert.ok([...SCENES.cache.props,...SCENES.cache.exits].some(p=>p.x===note.x&&p.y===note.y),'the observation points at a real interaction or exit');
 for(const kind of ['lever','dock'])assert.equal(typeof freightActionLabel(s,{kind}),'string');
 assert.equal(JSON.stringify(progress(s)),saved);assert.equal(s.clock,clock);assert.equal(s.revision,revision);assert.equal(s.events.length,events);return note;
}
function until(s,predicate){for(let i=0;i<600&&!predicate(s);i++)tick(s,1/60);assert.ok(predicate(s));}
function loadReturn(lower){
 const s=run();go(s,13,10);interact(s);assert.equal(s.rig.track,'siding');
 go(s,16,10);s.face='right';interact(s);go(s,13,10);
 until(s,()=>freightPhase(s)==='collect');
 if(lower)interact(s);
 until(s,()=>freightPhase(s)==='loading');return s;
}
test('the ore-loading field notice distinguishes an already correct return turnout from a still needed switch',()=>{
 for(const lower of [false,true]){
  const s=loadReturn(lower);assert.equal(s.rig.track,lower?'receiving':'siding');
  if(lower){assert.match(s.message,/이어져|붙어/);assert.match(s.message,/기다/);assert.doesNotMatch(s.message,/돌릴 때|붙여야/);}
  else assert.match(s.message,/하역장으로 선로를 돌릴 때/);
  assert.equal(s.events.filter(e=>e.type==='oreFall').length,1);assert.equal(s.cart.loaded,true);
  assert.equal(s.rig.freight,false);assert.equal(s.purse.gold,0);assert.equal(s.hp,5);
 }
});
test('inspecting a loaded cart cannot ask to reverse a correct or already committed delivery or grant another fare',()=>{
 const s=loadReturn(true);
 function inspect(expected){
  const before=progress(s),cart=s.cart,phase=cart.phase,clock=s.clock,events=s.events.length;let message;
  dispatchFreight(s,(_,text)=>message=text);assert.match(message,expected);assert.doesNotMatch(message,/붙여야|돌릴 때/);
  assert.deepEqual(progress(s),before);assert.equal(s.cart,cart);assert.equal(s.cart.phase,phase);assert.equal(s.clock,clock);assert.equal(s.events.length,events);
 }
 inspect(/기다/);until(s,()=>freightPhase(s)==='filled');inspect(/기다/);
 until(s,()=>freightPhase(s)==='delivery');interact(s);assert.equal(s.rig.track,'siding');inspect(/하역판/);
 until(s,()=>s.rig.freight);assert.equal(s.purse.gold,FREIGHT_PAY);
 const saved=progress(s);dispatchFreight(s,()=>{});assert.deepEqual(progress(s),saved);assert.deepEqual(progress(game(saved)),saved);
});
test('a naturally dispatched empty truck is never described as loaded, and a committed failed route never asks to rescue the missed throw',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=run();assert.equal(freightPhase(s),'ready');interact(s);assert.equal(freightPhase(s),'dispatch');
  assert.match(observe(s).title,/빈 광차/);assert.doesNotMatch(freightActionLabel(s,{kind:'dock'}),/광석 광차/);
  const seen=new Set();while(s.cart){const phase=freightPhase(s);seen.add(phase);const note=observe(s);
   if(returningFreight(phase)){assert.match(note.title,/완충기|빈 광차/);assert.match(note.detail,/이미 정해졌어/);const since=s.cart.since;let message;dispatchFreight(s,(_,text)=>message=text);assert.match(message,/이미 분기를|돌아오/);assert.equal(s.cart.since,since);}
   tick(s,dt);
  }
  assert.ok(seen.has('miss')&&seen.has('buffer')&&seen.has('recall')&&seen.has('empty'));assert.equal(s.purse.gold,0);assert.equal(s.rig.freight,false);
 }
});
test('loaded and empty misses carry the actual lost-payload fact once, preserve possessions, and resume as a ready cart',()=>{
 for(const loaded of [false,true]){
  const s=run();if(loaded){go(s,13,10);interact(s);go(s,16,10);s.face='right';}interact(s);
  const found=new Set();while(s.cart){tick(s,1/60);for(const e of s.events)if(e.type==='oreSpill')found.add(e);}
  assert.equal(found.size,1);assert.equal([...found][0].loaded,loaded);assert.equal(s.purse.gold,0);assert.equal(s.hp,5);
  const kept=progress(s),reloaded=game(kept);assert.deepEqual(progress(reloaded),kept);assert.equal(freightPhase(reloaded),'ready');assert.equal(reloaded.cart,null);assert.deepEqual(reloaded.owned,['staff','bow']);
 }
});
test('the first and return throws show their actual destination, then a real successful load points at the opened lift and pays only once',()=>{
 const s=run();assert.match(freightActionLabel(s,{kind:'lever'}),/광석통/);interact(s);go(s,13,10);interact(s);
 assert.equal(s.rig.track,'siding');assert.match(freightActionLabel(s,{kind:'lever'}),/하역장/);
 const seen=new Set();while(s.cart?.phase!=='loading'){
  const phase=freightPhase(s);seen.add(phase);if(phase==='collect'){assert.equal(s.cart.loaded,false);assert.match(observe(s).title,/빈 광차/);}tick(s,1/60);
 }
 assert.ok(seen.has('collect'));assert.match(observe(s).title,/광석 광차/);interact(s);assert.equal(s.rig.track,'receiving');assert.match(observe(s).title,/하역대로 돌아오는/);
 while(s.cart){if(freightPhase(s)==='delivery')assert.match(observe(s).title,/하역판/);tick(s,1/60);}
 assert.equal(s.purse.gold,FREIGHT_PAY);assert.equal(freightPhase(s),'done');const lift=SCENES.cache.exits.find(e=>e.freight);assert.ok(blocked(s,lift));assert.match(observe(s).observe,/철창을 끌어올리고/);wait(s,FREIGHT_LIFT_TIME+.001);
 const note=observe(s);assert.deepEqual([note.x,note.y],[lift.x,lift.y]);assert.match(note.title,/열린.*승강기/);assert.ok(!blocked(s,lift));
 assert.equal(journalEntry(s).side.title,note.title);const saved=progress(s);go(s,16,10);s.face='right';interact(s);wait(s,2);assert.equal(s.purse.gold,FREIGHT_PAY);assert.equal(s.cart,null);assert.deepEqual(progress(game(saved)),saved);
});
function arriveBeforeWeigh(dt){
 const s=run();interact(s);go(s,13,10);interact(s);while(s.cart?.phase!=='loading')tick(s,dt);interact(s);go(s,5,11);
 assert.ok(s.cart,'Butter reaches the still locked lift before the delivered load');
 while(s.cart){assert.equal(walk(s,'up'),false);tick(s,dt);}return s;
}
test('holding into the freight lift cannot enter through a rising gate, whose rendering keeps moving while the path is blocked',()=>{
 const door=SCENES.cache.exits.find(e=>e.freight);
 for(const dt of [1/120,1/60,.1]){
  const s=arriveBeforeWeigh(dt),draws=[],c=new Proxy({drawImage:(image,...a)=>{if(a[0]===96&&a[1]===0)draws.push(a[5]);}},{get:(o,k)=>o[k]??(()=>{})});
  assert.equal(s.purse.gold,FREIGHT_PAY);assert.equal(freightLift(s),0);assert.equal(exitLocked(s,door),true);assert.equal(walk(s,'up'),false);
  foundryDoor(c,s,{foundry:{}},door,exitLocked(s,door));const closed=draws.at(-1);
  wait(s,FREIGHT_LIFT_TIME/2,dt);assert.equal(exitLocked(s,door),true);assert.equal(walk(s,'up'),false);
  foundryDoor(c,s,{foundry:{}},door,exitLocked(s,door));assert.ok(draws.at(-1)<closed,'the gate rises even while collision is closed');
  const t=s.clock;for(let i=0;i<25;i++)foundryDoor(c,s,{foundry:{}},door,exitLocked(s,door));assert.equal(s.clock,t,'drawing during pause does not open the gate');
  wait(s,FREIGHT_LIFT_TIME,dt);assert.equal(freightLift(s),1);assert.equal(exitLocked(s,door),false);const n=draws.length;foundryDoor(c,s,{foundry:{}},door,false);assert.equal(draws.length,n,'no closed bars remain after clearance');
  assert.ok(walk(s,'up'));wait(s,.151,dt);assert.equal(s.scene,'freightCut');assert.equal(s.purse.gold,FREIGHT_PAY);
 }
});
test('a whole save made while the freight lift is rising reloads with the earned, settled passage and no second fare',()=>{
 const s=arriveBeforeWeigh(1/60),saved=progress(s),restored=game(saved),door=SCENES.cache.exits.find(e=>e.freight);
 assert.ok(blocked(s,door));assert.deepEqual(progress(restored),saved);assert.equal(freightLift(restored),1);assert.equal(blocked(restored,door),false);
 assert.ok(walk(restored,'up'));wait(restored,.151);assert.equal(restored.scene,'freightCut');assert.equal(restored.purse.gold,FREIGHT_PAY);
});
test('optional freight guidance cannot replace the first cart puzzle or leak its completed lift before the existing unlock',()=>{
 for(const extra of [{owned:['staff'],rig:{open:true}},{owned:['staff','bow'],rig:{open:true,docked:true}}]){
  const s=game({v:1,scene:'cache',p:{x:16,y:10},...extra});assert.equal(freightPhase(s),null);assert.equal(freightTask(s),null);assert.equal(freightActionLabel(s,{kind:'lever'}),null);
 }
 const elsewhere=game({v:1,scene:'hub',owned:['staff','bow'],latches:['main'],returned:true});assert.equal(freightTask(elsewhere),null);
});
test('notices reserve the real cart and falling load after the cart starts to return, without consuming a clock or changing the save',()=>{
 const s=run();go(s,13,10);interact(s);go(s,16,10);s.face='right';interact(s);
 while(s.cart?.phase!=='loading')tick(s,1/60);
 let zones=freightNoticeZones(s);const inside=(x,y)=>zones.some(r=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h);
 assert.ok(inside(16.5,2.4)&&inside(16.5,4.5));assert.ok(inside(YARD.lever.x+.5,YARD.lever.y+.5));
 while(s.cart?.phase!=='recall')tick(s,1/60);wait(s,.08);const before=JSON.stringify(progress(s)),clock=s.clock;
 zones=freightNoticeZones(s);for(const p of [[7.8,7.2],[8.5,8.6],[9,8.4]])assert.ok(inside(...p),'the still falling load remains reserved at the bumper');
 assert.equal(JSON.stringify(progress(s)),before);assert.equal(s.clock,clock);
 const other=game({v:1,scene:'hub',owned:['staff','bow'],latches:['main'],returned:true});assert.deepEqual(freightNoticeZones(other),[]);
});
test('the buffer view fits the actual bucket and falling-load landmarks beside the low desktop HUD without shrinking them needlessly',()=>{
 const s=run();interact(s);go(s,13,10);while(s.cart?.phase!=='buffer')tick(s,1/60);
 const saved=JSON.stringify(progress(s)),composition=freightComposition(s,s.p);assert.equal(composition.id,'freight-cart');assert.ok(composition.landmarks.some(b=>b.id==='buffer-load'));
 const space=unobstructedFrame(568,320,{hud:{left:16,right:198,top:16,bottom:102,width:182},start:{left:480,right:552,top:16,bottom:48,width:72},inspect:{left:190,right:378,top:275,bottom:307,width:188}});
 const base={tile:568/15,left:3.6975,top:4.6225},fit=fitComposition(base,space,composition);assert.ok(fit.tile>=base.tile*.75);
 for(const b of composition.landmarks){const r={left:(b.left-fit.left)*fit.tile,right:(b.right-fit.left)*fit.tile,top:(b.top-fit.top)*fit.tile,bottom:(b.bottom-fit.top)*fit.tile};
  assert.ok(r.left>=9&&r.right<=559&&r.top>=9&&r.bottom<=311);for(const c of Object.values(space.controls))if(c)assert.ok(r.right<=c.left-6||r.left>=c.right+6||r.bottom<=c.top-6||r.top>=c.bottom+6,b.id+' remains outside controls');
 }
 assert.equal(JSON.stringify(progress(s)),saved);
});

test('the upper throw plans its visible ore source before loading, keeps it through a return switch and releases it after delivery commits',()=>{
 const lower=run();interact(lower);
 assert.ok(!freightComposition(lower,lower.p).landmarks.some(b=>b.id==='ore-hopper'),'a lower miss is still framed around the real cart and bumper');
 const s=run();go(s,13,10);interact(s);go(s,16,10);s.face='right';interact(s);
 const inspect=()=>{
  const saved=JSON.stringify(progress(s)),clock=s.clock,view=freightComposition(s,s.p);
  assert.ok(view.landmarks.some(b=>b.id==='ore-hopper'));assert.ok(view.landmarks.some(b=>b.id==='freight-turnout'));
  assert.equal(JSON.stringify(progress(s)),saved);assert.equal(s.clock,clock);return view.landmarks.find(b=>b.id==='ore-hopper');
 };
 assert.equal(s.cart.phase,'dispatch');const hopper=inspect();
 until(s,()=>s.cart.phase==='collect');go(s,13,10);interact(s);assert.equal(s.rig.track,'receiving');assert.deepEqual(inspect(),hopper);
 until(s,()=>s.cart.phase==='loading');assert.deepEqual(inspect(),hopper);
 until(s,()=>s.cart.phase==='filled');assert.deepEqual(inspect(),hopper);
 until(s,()=>s.cart.phase==='delivery');assert.ok(!freightComposition(s,s.p).landmarks.some(b=>b.id==='ore-hopper'));
 until(s,()=>s.rig.freight);assert.equal(freightComposition(s,s.p)?.landmarks.some(b=>b.id==='ore-hopper')??false,false);
 const first=game({v:1,scene:'cache',owned:['staff'],rig:{open:true}});assert.equal(freightComposition(first,first.p),null);
});
test('the first loaded cart and its turnout stay inside the portrait view while the upper branch rebounds',()=>{
 const seed=JSON.parse(readFileSync(new URL('../docs/worldtree-chapter188-earned.json',import.meta.url),'utf8')),s=game(seed);
 assert.deepEqual(s.p,{x:8,y:10});assert.equal(freightPhase(s),null);assert.equal(freightComposition(s,s.p),null);
 interact(s);until(s,()=>cartPosition(s).x>15.8&&cartPosition(s).y===4);
 const saved=JSON.stringify(progress(s)),clock=s.clock,composition=freightComposition(s,s.p);
 assert.ok(composition.landmarks.some(b=>b.id==='freight-turnout'));
 const base={tile:640/17,left:276/(640/17),top:0},space=unobstructedFrame(360,640,{hud:{left:9,right:138.02,top:16,bottom:96,width:129.02},start:{left:278.47,right:351,top:16,bottom:58,width:72.53},pad:{left:9,right:135,top:500,bottom:626,width:126},thumb:{left:241,right:351,top:516,bottom:626,width:110}}),fit=fitComposition(base,space,composition);
 for(const b of composition.landmarks){
  const r={left:(b.left-fit.left)*fit.tile,right:(b.right-fit.left)*fit.tile,top:(b.top-fit.top)*fit.tile,bottom:(b.bottom-fit.top)*fit.tile};
  assert.ok(r.left>=9&&r.right<=351&&r.top>=9&&r.bottom<=631,b.id+' remains completely visible');
  for(const c of Object.values(space.controls))if(c)assert.ok(r.right<=c.left-6||r.left>=c.right+6||r.bottom<=c.top-6||r.top>=c.bottom+6,b.id+' clears the controls');
 }
 assert.equal(JSON.stringify(progress(s)),saved);assert.equal(s.clock,clock);
 until(s,()=>!s.cart);assert.equal(s.rig.docked,false);assert.equal(freightTask(s),null);assert.deepEqual(s.purse.gold,seed.purse.gold);
});
