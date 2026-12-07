import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,walk,tick,nearby,interact,exitLocked,activeProp} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {AID_ROUTE,clinicStairOpen,delivered,flaskStatus} from '../worldtree-relief.js';

// Constructed rule cases; the browser check starts from a whole earned visit.
const kit=['staff','bow','sword','rope'];
const clinic=extra=>game({v:1,scene:'dispensary',p:{x:21,y:5},face:'right',owned:kit,equipped:'rope',hp:2,...extra});
const door=(room,to)=>SCENES[room].exits.find(e=>e.to===to);
const wait=(s,seconds)=>{for(let t=0;t<seconds-1e-8;t+=1/60)tick(s,Math.min(1/60,seconds-t));};
const step=(s,face)=>{assert.ok(walk(s,face));wait(s,.18);};

test('finding the clinic earns a physical inside latch and a real round trip, without granting the delivery or its supplies',()=>{
 const outside=game({...progress(clinic()),scene:'refuge',p:{x:6,y:8},face:'left'});
 assert.equal(walk(outside,'left'),false);assert.notEqual(nearby(outside)?.kind,'clinicLatch');
 interact(outside);assert.equal(clinicStairOpen(outside),false);
 const s=clinic(),before=progress(s);
 assert.equal(walk(s,'right'),false,'walking into the bar does not open it');
 assert.equal(nearby(s)?.kind,'clinicLatch');interact(s);
 assert.deepEqual(s.relief,{at:-1,u:0,stair:true});assert.equal(delivered(s),false);assert.equal(flaskStatus(s),null);
 assert.equal(s.witch.medicine,false);assert.equal(s.hp,before.hp);assert.deepEqual(s.purse,game(before).purse);
 assert.deepEqual(s.owned,before.owned);assert.equal(s.equipped,before.equipped);
 assert.equal(activeProp(s,SCENES.dispensary.props.find(o=>o.kind==='wardPosher')),false);
 const saved=progress(s);assert.deepEqual(progress(game(saved)),saved);
 const eventCount=s.events.filter(e=>e.type==='clinicUnbar').length;interact(s);
 assert.equal(s.events.filter(e=>e.type==='clinicUnbar').length,eventCount,'a second press cannot repeat the reward');
 step(s,'right');assert.equal(s.scene,'refuge');assert.deepEqual(s.p,{x:6,y:8});
 assert.equal(exitLocked(s,door('refuge','dispensary')),false);step(s,'left');assert.equal(s.scene,'dispensary');
 assert.deepEqual(s.p,{x:21,y:5});assert.equal(clinicStairOpen(s),true);assert.equal(s.relief.at,-1);
});

test('a previously opened stair survives starting the escort, but medicine and both real bridge ties still govern the cart and flask',()=>{
 let s=clinic();interact(s);
 s=game({...progress(s),scene:'stackroom',p:{x:10,y:5},face:'up',witch:{shelf:'up'}});interact(s);
 assert.equal(s.witch.medicine,true);assert.equal(s.relief.stair,true);
 s=game({...progress(s),p:{x:7,y:8}});interact(s);
 assert.equal(s.relief.at,0);assert.equal(s.relief.stair,true,'loading the cart does not replace the latch flag');
 s=game({...progress(s),scene:'ashmarket',p:{x:7,y:7}});wait(s,2);
 assert.equal(s.relief.at,3);assert.equal(delivered(s),false);assert.equal(flaskStatus(s),null);
 assert.equal(s.relief.stair,true);assert.deepEqual(progress(game(progress(s))),progress(s));
 // Explicit last-leg rule fixture; native input supplies the full two bridges.
 s=game({...progress(s),p:{x:21,y:9},witch:{...progress(s).witch,ties:['west','east']},relief:{at:AID_ROUTE.length-2,u:.9,stair:true}});
 wait(s,.05);assert.equal(delivered(s),true);assert.equal(flaskStatus(s),null);
 assert.equal(s.relief.stair,true);assert.doesNotMatch(s.message,/빗장도 풀렸다/);
 s=game({...progress(s),scene:'dispensary',p:{x:13,y:7},face:'up'});interact(s);
 assert.equal(flaskStatus(s),'full');assert.equal(s.relief.stair,true);
 assert.deepEqual(progress(game(progress(s))),progress(s));
});

test('unopened and already delivered saves keep their old shape, while only a valid earned latch is restored',()=>{
 const old=progress(clinic());assert.deepEqual(old.relief,{at:-1,u:0});
 for(const value of [false,'true',1,null])assert.deepEqual(clinic({relief:{at:-1,u:0,stair:value}}).relief,old.relief);
 const early=clinic({owned:['staff','bow'],relief:{at:-1,u:0,stair:true}});assert.equal(clinicStairOpen(early),false);
 const deliveredSave=clinic({witch:{medicine:true,ties:['west','east']},relief:{at:22,u:0}});
 assert.equal(clinicStairOpen(deliveredSave),true);assert.deepEqual(progress(deliveredSave).relief,{at:22,u:0});
 const s=clinic();s.face='up';interact(s);assert.deepEqual(s.relief,old.relief);
 s.face='right';assert.ok(walk(s,'left'));interact(s);assert.deepEqual(s.relief,old.relief,'a moving player cannot reach back and open the bar');
});
