import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,walk,tick,nearby,interact,shoot,use,blocked,exitLocked,activeProp} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {AID_ROUTE,aidPosition,aidSolid,delivered} from '../worldtree-relief.js';
import {ropeTarget} from '../worldtree-witch.js';

const kit=['staff','bow','sword','rope'];
const run=(scene,p,extra={})=>game({v:1,scene,p,face:'up',owned:kit,equipped:'rope',water:{rubble:true},...extra});
const at=(scene,kind)=>SCENES[scene].props.find(p=>p.kind===kind);
const door=(room,to)=>SCENES[room].exits.find(e=>e.to===to);
const wait=(s,seconds)=>{for(let t=0;t<seconds-1e-8;t+=1/60)tick(s,Math.min(1/60,seconds-t));};
function move(s,face){assert.ok(walk(s,face));wait(s,.18);}
function tie(s,id,face){
 s.face=face;
 for(let k=0;k<500&&!ropeTarget(s)?.aligned;k++)tick(s,1/60);
 assert.equal(ropeTarget(s)?.deck.id,id);use(s);assert.equal(s.tether?.id,id);
 wait(s,.36);interact(s);assert.ok(s.witch.ties.has(id));
}
test('the north shelf belongs to Posher, and only that real pickup starts one escort',()=>{
 const empty=run('stackroom',{x:7,y:8});
 interact(empty);assert.equal(empty.relief.at,-1);assert.ok(activeProp(empty,at('stackroom','posher')));
 let s=run('stackroom',{x:10,y:5},{hp:2,witch:{shelf:'up'}});
 interact(s);assert.ok(s.witch.medicine);assert.equal(s.hp,5);assert.equal(s.events.filter(e=>e.type==='takeMedicine').length,1);
 interact(s);assert.equal(s.events.filter(e=>e.type==='takeMedicine').length,1);
 s=game({...progress(s),p:{x:7,y:8}});interact(s);interact(s);
 assert.equal(s.relief.at,0);assert.equal(s.events.filter(e=>e.type==='loadPhials').length,1);
 wait(s,1);assert.ok(activeProp(s,at('stackroom','posher')),'Posher stays while the farewell is still being read');
 wait(s,4);assert.ok(!activeProp(s,at('stackroom','posher')));assert.equal(s.relief.at,3);
 const quiet=run('dispensary',{x:12,y:12});assert.ok(!activeProp(quiet,at('dispensary','wardPosher')));
 assert.equal(exitLocked(quiet,door('dispensary','ashmarket')),false);assert.equal(exitLocked(quiet,door('dispensary','refuge')),true);
 assert.ok(!SCENES.ashmarket.exits.filter(e=>e.to!=='dispensary').some(e=>e.aid));
});
test('repeating Posher’s farewell retains one solid speaker through the full new line without restarting the cart or granting supplies',()=>{
 const s=run('stackroom',{x:7,y:8},{witch:{medicine:true}}),posher=at('stackroom','posher');
 interact(s);const firstUntil=s.messageUntil,possessions={hp:s.hp,owned:[...s.owned],purse:progress(s).purse};
 wait(s,1.2);assert.ok(activeProp(s,posher));assert.ok(blocked(s,posher));
 interact(s);assert.ok(s.messageUntil>firstUntil);assert.equal(s.events.filter(e=>e.type==='loadPhials').length,1);
 assert.equal(s.events.filter(e=>e.type==='posherFarewell').length,1);
 wait(s,firstUntil-s.clock+.05);assert.ok(activeProp(s,posher),'the renewed line is not cut off by the first deadline');
 wait(s,s.messageUntil-s.clock+.05);assert.ok(!activeProp(s,posher));assert.equal(blocked(s,posher),false);assert.equal(s.relief.at,3);
 assert.deepEqual({hp:s.hp,owned:[...s.owned],purse:progress(s).purse},possessions);
 const restored=game(progress(s));assert.deepEqual(progress(restored),progress(s));assert.ok(!activeProp(restored,posher));
});
test('arriving at the clinic before the cart lets the delivery finish without stepping outside again',()=>{
 const s=run('dispensary',{x:12,y:12},{hp:3,witch:{medicine:true,ties:['west','east']},relief:{at:20,u:0,stair:true}});
 const before=progress(s);wait(s,.15);
 assert.ok(s.relief.at>20||s.relief.u>0,'the cart continues its last approach while Butter waits inside');
 const partial=progress(s),loaded=game(partial);assert.deepEqual(progress(loaded),partial);
 wait(loaded,1);assert.ok(delivered(loaded));assert.ok(activeProp(loaded,at('dispensary','wardPosher')));
 assert.deepEqual(progress(loaded),{...before,relief:{at:22,u:0,stair:true}},'only the real delivery advances; no supplies or healing are awarded automatically');
 const arrivals=loaded.events.filter(e=>e.type==='aidArrive');assert.equal(arrivals.length,1);
 assert.deepEqual(arrivals[0].at,{x:13,y:6},'the arrival feedback belongs to Posher in this room');
 wait(loaded,1);assert.equal(loaded.events.filter(e=>e.type==='aidArrive').length,1);
 assert.deepEqual(progress(game(progress(loaded))),progress(loaded));
});
test('away from the road the cart ignores Butter’s unrelated coordinates, waits at untied decks and leaves other scenes quiet',()=>{
 for(const [scene,p]of [['hub',{x:13,y:9}],['stackroom',{x:6,y:8}],['dispensary',{x:19,y:8}]]){
  for(const ties of [[],['west'],['west','east']]){
   const s=run(scene,p,{witch:{medicine:true,ties},relief:{at:0,u:0}});s.foes=[];
   const before=progress(s);wait(s,10);
   assert.equal(s.relief.at,ties.length===0?3:ties.length===1?12:22,scene+' must respect both actual bridge ties');
   assert.equal(s.relief.u,0);assert.deepEqual(s.p,before.p);assert.equal(s.hp,before.hp);
   assert.deepEqual(progress(s).purse,before.purse);assert.deepEqual(s.owned,before.owned);
   assert.equal(s.relief.flask,undefined,'arrival does not grant the carried reward');
   if(scene!=='dispensary')assert.ok(!s.events.some(e=>e.type==='aidArrive'||e.type==='aidWait'),'no road effects or dialogue appear in an unrelated room');
  }
 }
});
test('stepping back outside while the cart passes the clinic leaves Butter on a free landing beside the door',()=>{
 for(const delay of [0,.1,.25]){
  const s=run('dispensary',{x:12,y:12},{witch:{medicine:true,ties:['west','east']},relief:{at:20,u:0}});
  wait(s,delay);move(s,'down');assert.equal(s.scene,'ashmarket');
  assert.equal(aidSolid(s,s.p),false,'the arriving hero cannot occupy the cart’s current or reserved next tile');
  assert.equal(blocked(s,s.p),false);assert.deepEqual(s.checkpoint,s.p);
  assert.ok(Math.abs(s.p.x-19)+Math.abs(s.p.y-8)<=1,'stay beside the actual clinic doorway');
  s.foes=[];wait(s,1);assert.ok(delivered(s));
 }
});
test('a player must tie both real decks; the wheel waits for Butter, preserves motion and actually reaches the pharmacy',()=>{
 let s=run('ashmarket',{x:7,y:8},{witch:{medicine:true},relief:{at:0,u:0}});
 s.foes=[];wait(s,2);assert.equal(s.relief.at,3);assert.deepEqual(aidPosition(s),{x:6,y:9,face:'up',moving:false});
 tie(s,'west','right');move(s,'up');wait(s,3.7);assert.equal(s.relief.at,12);
 const mid=game({...progress(s),p:{x:14,y:10}});mid.foes=[];tie(mid,'east','right');
 wait(mid,1);assert.equal(mid.relief.at,13);assert.deepEqual(aidPosition(mid),{x:13,y:10,face:'right',moving:false});
 assert.ok(blocked(mid,{x:13,y:10}));move(mid,'up');wait(mid,.14);
 assert.ok(mid.relief.u>0&&mid.relief.u<1);
 const state=progress(mid);s=game(state);s.foes=[];assert.deepEqual(s.relief,state.relief);
 assert.ok(blocked(s,AID_ROUTE[s.relief.at]));assert.ok(blocked(s,AID_ROUTE[s.relief.at+1]));
 for(let i=0;i<400&&!delivered(s);i++)tick(s,1/60);assert.ok(delivered(s));assert.equal(aidPosition(s),null);
 assert.equal(s.events.filter(e=>e.type==='aidArrive').length,1);assert.equal(s.purse.coins,state.purse.coins);
 const clinic=game({...progress(s),scene:'dispensary',p:{x:21,y:5}});assert.ok(activeProp(clinic,at('dispensary','wardPosher')));
 assert.ok(!exitLocked(clinic,door('dispensary','refuge')));move(clinic,'right');assert.equal(clinic.scene,'refuge');
 move(clinic,'left');assert.equal(clinic.scene,'dispensary');assert.ok(delivered(game(progress(clinic))));
 clinic.p={x:8,y:9};clinic.face='up';clinic.hp=2;interact(clinic);assert.equal(clinic.hp,5);
});
test('the visible cart stops pellets and invalid save values cannot open stairs through an untied span',()=>{
 const s=run('ashmarket',{x:6,y:10},{witch:{medicine:true},relief:{at:19,u:1.8}});
 assert.equal(s.relief.at,3);assert.equal(s.relief.u,0);assert.equal(nearby(s)?.kind,'aidCart');
 s.foes=[];shoot(s);wait(s,.21);const hit=s.events.find(e=>e.type==='slingImpact');
 assert.equal(hit.surface,'wood');assert.ok(hit.at.y>9.3&&hit.at.y<9.45);
 const bad=run('dispensary',{x:7,y:6},{witch:{medicine:true,ties:['west']},relief:{at:1e6,u:-1}});
 assert.equal(bad.relief.at,12);assert.ok(exitLocked(bad,door('dispensary','refuge')));
 assert.equal(run('ashmarket',{x:3,y:10},{witch:{medicine:false,ties:['west','east']},relief:{at:22}}).relief.at,-1);
 for(let i=1;i<AID_ROUTE.length;i++){
  const a=AID_ROUTE[i-1],b=AID_ROUTE[i];assert.equal(Math.abs(a.x-b.x)+Math.abs(a.y-b.y),1);assert.equal(SCENES.ashmarket.tiles[b.y][b.x],'.');
 }
});
