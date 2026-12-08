import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,walk,tick,equip,use,interact,nearby,blocked,gateOpen,quickBow,bowCrossing} from '../worldtree-journey.js';
import {SCENES,TREASURES} from '../worldtree-journey-world.js';
import {DIRECTIONS,same,shift,WALK_SECONDS} from '../worldtree-world.js';
import {SECRET_PORTS,secretRoom} from '../worldtree-secret-fields.js';
import {secretSolved} from '../worldtree-secrets.js';
import {dashRecovery,staffScale,cloakPace} from '../worldtree-treasure-growth.js';
import {lanternRadius} from '../worldtree-lantern.js';
const wait=(s,n)=>{while(n>1e-8){const dt=Math.min(n,.02);tick(s,dt);n-=dt;}};
const owned=TREASURES.map(t=>t.id);
function run(id,extra={}){return game({v:1,scene:secretRoom(id),owned,equipped:id,...extra});}
function go(s,x,y){
 const goal={x,y},queue=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let route;
 for(const [p,path]of queue){if(same(p,goal)){route=path;break;}for(const [face,d]of Object.entries(DIRECTIONS)){const q=shift(p,...d),k=q.x+','+q.y;if(seen.has(k)||blocked(s,q)||SCENES[s.scene].exits.some(e=>same(e,q)))continue;seen.add(k);queue.push([q,[...path,face]]);}}
 assert.ok(route,'path '+s.scene+' '+JSON.stringify(s.p)+' → '+x+','+y);
 for(const f of route){assert.ok(walk(s,f),'step '+f);wait(s,.22);}
 assert.deepEqual(s.p,goal);
}
function aim(s,face){s.face=face;}
function act(s,face){aim(s,face);assert.ok(use(s));wait(s,.46);}
const roundtrip=s=>assert.deepEqual(progress(game(progress(s))),progress(s));
test('all ordinary connections arrive just inside the opposite doorway, preserve motion direction and have clear paving',()=>{
 const opposite={up:'down',down:'up',left:'right',right:'left'};
 for(const m of Object.values(SCENES))for(const e of m.exits){
  const dest=SCENES[e.to];assert.equal(dest.tiles[e.arrive.y]?.[e.arrive.x],'.',m.id+' → '+e.to);
  assert.equal(e.arriveFace,e.face,m.id+' → '+e.to);
  if(e.transfer)continue;
  const back=dest.exits.find(b=>b.to===m.id&&b.face===opposite[e.face]&&same(shift(b,...DIRECTIONS[e.face]),e.arrive));
  assert.ok(back,m.id+' → '+e.to+' opposite doorway');
 }
});
test('six optional seals require their own owned tool and the branches never replace main exits',()=>{
 for(const [id,p]of Object.entries(SECRET_PORTS)){
  let s=game({v:1,scene:p.parent,p:{x:p.x,y:p.y+1},face:'up',owned,equipped:id,rig:{docked:true},water:{spring:true,rubble:true},court:{glass:true},archive:{water:true,print:true,clasps:3}});
  assert.equal(s.scene,p.parent);assert.ok(blocked(s,{x:p.x,y:p.y}));
  if(id==='bow'){assert.ok(quickBow(s));wait(s,.4);}else act(s,'up');
  assert.ok(s.secrets.found.has(id),id+' actual tool opens its seal');
  assert.equal(blocked(s,{x:p.x,y:p.y}),false);
  assert.ok(walk(s,'up'));wait(s,.18);assert.equal(s.scene,secretRoom(id));assert.deepEqual(s.p,{x:12,y:13});
  assert.ok(walk(s,'down'));wait(s,.18);assert.equal(s.scene,p.parent);assert.deepEqual(s.p,{x:p.x,y:p.y+1});
  roundtrip(s);
 }
});
test('staff relay opens three different crossings in order and the earned refinement opens a return bridge',()=>{
 const s=run('staff');assert.ok(blocked(s,{x:12,y:9}));assert.ok(blocked(s,{x:12,y:6}));
 go(s,7,11);act(s,'up');assert.equal(s.secrets.lamps,1);go(s,17,8);act(s,'up');assert.equal(s.secrets.lamps,3);
 const partial=game(progress(s));assert.equal(partial.secrets.lamps,3);roundtrip(s);
 go(s,8,4);act(s,'left');assert.ok(secretSolved(s));go(s,12,5);interact(s);assert.ok(s.upgrades.has('staff'));
 assert.equal(staffScale(s),1.25);assert.equal(lanternRadius(s),5.3125);assert.equal(blocked(s,{x:12,y:6}),false);go(s,12,13);roundtrip(s);
});
test('bow trial cannot be walked through; two directed dashes beat the timer and the latch/refinement persist',()=>{
 const s=run('bow');go(s,12,12);go(s,12,11);assert.equal(walk(s,'up'),false);assert.ok(gateOpen(s));
 assert.ok(bowCrossing(s,s.p,'up'));aim(s,'up');assert.ok(quickBow(s));wait(s,.22);assert.deepEqual(s.p,{x:12,y:7});
 wait(s,.28);aim(s,'right');assert.ok(quickBow(s));wait(s,.22);assert.deepEqual(s.p,{x:16,y:7});go(s,16,4);assert.ok(s.latches.has('secretBow'));
 go(s,17,4);interact(s);assert.ok(s.upgrades.has('bow'));assert.equal(dashRecovery(s),.36);roundtrip(s);
 const slow=run('bow');go(slow,12,12);wait(slow,3);assert.ok(gateOpen(slow),'plate holds open while occupied');go(slow,12,11);wait(slow,3);assert.equal(gateOpen(slow),false);
});
test('sword trial needs both weights on their sockets and supports a local reset without resetting the campaign',()=>{
 const s=run('sword');go(s,9,11);act(s,'up');assert.deepEqual(s.secrets.blocks[0],{x:9,y:9});act(s,'up');assert.deepEqual(s.secrets.blocks[0],{x:9,y:9},'column blocks a blind push');
 go(s,10,9);act(s,'left');go(s,8,10);act(s,'up');go(s,8,9);act(s,'up');go(s,8,8);act(s,'up');go(s,8,7);act(s,'up');
 go(s,7,6);act(s,'right');assert.deepEqual(s.secrets.blocks[0],{x:9,y:6});assert.equal(secretSolved(s),false);
 go(s,15,11);for(let i=0;i<4;i++){act(s,'up');if(i<3)go(s,15,10-i);}assert.ok(secretSolved(s));go(s,12,4);interact(s);assert.ok(s.upgrades.has('sword'));roundtrip(s);
 const reset=run('sword');go(reset,9,11);act(reset,'up');go(reset,12,11);aim(reset,'down');interact(reset);assert.deepEqual(reset.secrets.blocks,[{x:9,y:10},{x:15,y:10}]);
});
test('rope trial has two real moving catches and permanent knots, then rewards extra reach',()=>{
 const s=run('rope');go(s,7,9);
 for(const [x,y,face,key]of [[7,9,'right','secretWest'],[17,9,'up','secretNorth']]){
  go(s,x,y);aim(s,face);
  for(let i=0;i<100&&!s.tether;i++){use(s);wait(s,.31);}
  assert.ok(s.tether,key+' caught');wait(s,.32);use(s);wait(s,.32);assert.ok(s.witch.ties.has(key));
 }
 go(s,18,3);interact(s);assert.ok(s.upgrades.has('rope'));roundtrip(s);go(s,12,13);
});
test('shroud alcoves require worn stillness; partial seals survive a save and the refinement removes the walk penalty',()=>{
 const s=run('shroud');go(s,12,11);go(s,10,11);go(s,10,10);use(s);wait(s,.8);assert.ok(s.secrets.quiet&1);roundtrip(s);
 // Rotation is simulation time, not wall time or a random teleport on failure.
 for(const [x,y,bit]of [[14,7,2],[10,4,4]]){
  for(let i=0;i<12&&!(s.secrets.quiet&bit);i++){
   try{go(s,x,y);}catch{continue;}
   if(!s.worn)use(s);wait(s,.8);
  }
  assert.ok(s.secrets.quiet&bit,'reach quiet seal '+bit);
 }
 go(s,10,2);interact(s);assert.ok(s.upgrades.has('shroud'));assert.equal(cloakPace(s),1);roundtrip(s);
});
test('crown trial requires a Sword-aligned splitter and retains the gems across the physical setup',()=>{
 const s=run('crown');go(s,12,8);aim(s,'right');use(s);wait(s,6);assert.equal(s.secrets.gems,1);assert.equal(s.focus,true);
 walk(s,'up');wait(s,6);assert.equal(s.secrets.gems,1,'turning alone no longer reaches the offset north socket');roundtrip(s);
 equip(s,'sword');go(s,13,8);act(s,'right');assert.equal(s.secrets.prism,15);roundtrip(s);
 go(s,12,8);equip(s,'crown');aim(s,'right');use(s);wait(s,6);assert.equal(s.secrets.gems,3);assert.equal(s.focus,true);
 walk(s,'left');wait(s,6);assert.equal(s.secrets.gems,7);assert.equal(s.focus,false);
 go(s,14,4);interact(s);assert.ok(s.upgrades.has('crown'));roundtrip(s);
});
test('forged or unowned refinements are discarded; existing progress is retained with bounded new defaults',()=>{
 const s=game({v:1,owned:['staff'],upgrades:['staff','bow','invented'],secrets:{found:['staff','bow','invented'],lamps:999,gems:999}});
 assert.deepEqual([...s.upgrades],['staff']);assert.deepEqual([...s.secrets.found],['staff']);assert.equal(s.secrets.lamps,7);assert.equal(s.secrets.gems,0);roundtrip(s);
});

test('staff refinement extends real damage contact while the ordinary reach and cover still exclude the same body',async()=>{
 const {staffStrike}=await import('../worldtree-journey-combat.js');
 for(const upgraded of [false,true]){
  const s=game({v:1,scene:'highpass',p:{x:8,y:8},face:'right',owned,upgrades:upgraded?['staff']:[]}),e=s.foes[0];
  s.foes=[e];Object.assign(e,{p:{x:9.65,y:8},phase:'wind',until:5,face:'down',hp:4});
  staffStrike(s,s.p,'right',()=>true);assert.equal(e.hp,4);
  staffStrike(s,s.p,'right',()=>false);assert.equal(e.hp,upgraded?3:4);
 }
});
test('refined sword contact cleaves three forward bodies once; a normal downward strike still hits only its centre',()=>{
 for(const upgraded of [false,true]){
  const s=game({v:1,scene:'works',p:{x:12,y:7},face:'right',owned,equipped:'sword',upgrades:upgraded?['sword']:[]});
  for(const [i,e]of s.foes.entries())Object.assign(e,{p:{x:13,y:6+i},kind:'raccoon',phase:'wind',since:0,until:5,face:'up',hp:4});
  assert.ok(use(s));wait(s,.13);
  assert.deepEqual(s.foes.map(e=>e.hp),upgraded?[2,2,2]:[4,2,4]);
  assert.equal(s.events.filter(e=>e.type==='foeHit').length,upgraded?3:1);
 }
});
test('bow refinement changes the actual recovery and shroud refinement changes a real walk duration',async()=>{
 const {quickBowState}=await import('../worldtree-journey.js');
 for(const upgraded of [false,true]){
  const s=game({v:1,scene:'hub',p:{x:12,y:10},face:'up',owned,equipped:'shroud',worn:true,upgrades:upgraded?['bow','shroud']:[]});
  assert.ok(walk(s,'up'));assert.equal(s.motion.duration,upgraded?WALK_SECONDS:WALK_SECONDS*1.32);wait(s,.3);
  assert.ok(quickBow(s));wait(s,.4);assert.equal(quickBowState(s).kind,upgraded?'ready':'waiting');
 }
});
test('refined crown returns the real boss shot for two damage, while the ordinary crown returns one',()=>{
 for(const upgraded of [false,true]){
  const s=game({v:1,scene:'heartwell',p:{x:12,y:10},face:'up',owned,equipped:'crown',upgrades:upgraded?['crown']:[],court:{glass:true,procession:true},witch:{ring:true,ties:['reeds','rootspan']},root:{altar:true,shown:true,cooled:true,crossed:true}});
  assert.ok(use(s));for(let t=0;t<15&&s.uros.phase!=='stun';t+=.02)tick(s,.02);
  assert.equal(s.uros.phase,'stun');assert.equal(s.uros.hp,upgraded?6:7);assert.ok(s.events.some(e=>e.type==='returnLight'));
 }
});
test('refined rope catches an actual moving ring from the extra third approach tile',async()=>{
 const {ropeTarget}=await import('../worldtree-witch.js');
 for(const upgraded of [false,true]){
  const s=game({v:1,scene:'belfry',p:{x:12,y:3},face:'down',owned,equipped:'rope',upgrades:upgraded?['rope']:[]});
  s.clock=(.5-.08)*6.4;assert.equal(!!ropeTarget(s),upgraded);assert.ok(use(s));assert.equal(!!s.tether,upgraded);
 }
});
test('local exit hints follow the relocated doors instead of sending the player to the old wall',async()=>{
 const {localTask}=await import('../worldtree-journey.js');
 for(const [scene,extra,to]of [
  ['freightCut',{trails:{wicket:true}},'works'],
  ['hedgepath',{veil:{stitches:3,hemmed:true,reached:true,latch:true}},'hub'],
  ['reedgate',{witch:{ties:['reeds'],ring:true}},'watchmere'],
  ['archiveHall',{archive:{water:true,print:false,clasps:0}},'letterpress'],
  ['firstLeaf',{owned:['staff','bow','sword'],water:{rubble:true},archive:{water:true,print:true,clasps:3}},'witchCourt']
 ]){
  const s=game({v:1,scene,owned,equipped:'staff',...extra}),task=localTask(s),door=SCENES[scene].exits.find(e=>e.to===to);
  assert.equal(s.scene,scene);assert.deepEqual({x:task.x,y:task.y},{x:door.x,y:door.y},scene+' hint points at its actual exit');
 }
});
