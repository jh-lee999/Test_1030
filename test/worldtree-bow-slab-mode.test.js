import test from 'node:test';
import assert from 'node:assert/strict';
import {game,walk,quickBow,tick} from '../worldtree-journey.js';
import {finisherBearing} from '../worldtree-finisher-art.js';
import {foePosition} from '../worldtree-journey-combat.js';
import {onSlab,bowMovesSlab} from '../worldtree-cave.js';

// Constructed offline mechanics fixtures. No actor, timer or save in the
// continuing UI-born campaign is replaced by these local model states.
const owned=['staff','bow','sword','rope'];
function fixture(entering){
 const s=game({v:1,scene:'basaltRun',intro:3,p:{x:entering?7:8,y:11},
  face:entering?'right':'left',owned,equipped:'sword',
  earth:{met:true,basaltRun:{stone:{x:8,y:11},trail:[283,284,285,286,287,288,289,290]}}});
 const template=game({v:1,scene:'works',owned}).foes[0],p={x:entering?9:6,y:11};
 const foe={...structuredClone(template),id:'slab-mode-target',hp:1,p,
  ends:[{...p},{...p}],face:entering?'left':'right',phase:'rest',since:0,until:99,
  targets:[],tip:null,shove:null,hurtAt:-2,hurtUntil:-1,hitAt:-2};
 s.foes=[foe];return {s,foe};
}
function advanceUntil(s,predicate){
 for(let n=0;n<120&&!predicate();n++)tick(s,1/240);
 assert.ok(predicate(),'the actual buffered action must begin');
}

test('walking onto the slab must not promise a finisher when the queued bow actually moves the slab',()=>{
 const {s,foe}=fixture(true);assert.ok(walk(s,'right'));
 const before=structuredClone(s);
 assert.equal(finisherBearing(s,foe,foePosition(foe,s.clock)),null);
 assert.deepEqual(s,before,'the preview changes no game state');
 assert.equal(quickBow(s),false);assert.equal(s.buffer?.dash,true);
 advanceUntil(s,()=>!!s.glide);
 assert.deepEqual(s.glide.from,{x:8,y:11});assert.equal(s.finisher,null);
 assert.equal(s.events.some(e=>e.type==='finishWind'),false);assert.equal(foe.hp,1);
});

test('walking off the slab shows the ordinary finisher that the actual buffered ground dash can capture',()=>{
 const {s,foe}=fixture(false);assert.ok(walk(s,'left'));
 const before=structuredClone(s);
 assert.equal(finisherBearing(s,foe,foePosition(foe,s.clock)),'aligned');
 assert.deepEqual(s,before,'the preview changes no game state');
 assert.equal(quickBow(s),false);assert.equal(s.buffer?.dash,true);
 advanceUntil(s,()=>!!s.finisher);
 assert.equal(s.finisher.id,foe.id);assert.equal(s.glide,null);
});

test('an already active ground dash keeps its action while crossing the slab',()=>{
 const {s}=fixture(true);s.foes=[];
 assert.ok(quickBow(s));
 advanceUntil(s,()=>onSlab(s)&&!!s.motion?.dash);
 const before=structuredClone(s);
 assert.equal(bowMovesSlab(s),false);
 assert.deepEqual(s,before,'reading the mode changes no game state');
 assert.equal(s.glide,null);
});
