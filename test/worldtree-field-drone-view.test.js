import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,position,use} from '../worldtree-journey.js';
import {roomComposition,fitComposition} from '../worldtree-framing.js';
import {fieldDroneComposition,fieldDroneRoom,advanceSentryView} from '../worldtree-sentry-view.js';
import {duelClear} from '../worldtree-duel-view.js';

// Explicit camera fixtures based on the native upper-road encounter. They do
// not grant progress to a playthrough or measure a first-time player's skill.
function encounter(){
 const s=game({v:1,scene:'works',p:{x:14,y:5},face:'down',owned:['staff','bow'],cleared:['yard']});
 const e=s.foes.find(e=>e.id==='yard-drone');
 Object.assign(e,{p:{x:18,y:7},phase:'wind',face:'left',tip:{x:14,y:5},targets:[{x:14,y:5}],locked:true});
 return {s,e};
}
function layout(width,height,touch){
 const controls={hud:{left:16,right:208,top:16,bottom:108,width:192},start:{left:width-89,right:width-16,top:16,bottom:58,width:73}};
 if(touch)Object.assign(controls,{pad:{left:16,right:130,top:height-122,bottom:height-14,width:114},thumb:{left:width-176,right:width-16,top:height-70,bottom:height-14,width:160}});
 return {viewport:{width,height},controls};
}
function base(p,w,h){
 const tile=Math.max(w/25,h/17,Math.min(w/7.7,h/7.9,Math.max(w/15,h/10.3)));
 return {tile,left:Math.max(0,p.x+.5-w/tile/2),top:Math.max(0,p.y-.35-h/tile/2)};
}
test('an aiming field drone, its exact reticle and Butter clear the real action-button area at the existing short-screen scale',()=>{
 const {s,e}=encounter(),before=structuredClone(s),saved=progress(s),composition=roomComposition(s,s.p);
 assert.equal(composition?.id,'sentry-fight');
 for(const [w,h,touch]of [[960,640,false],[412,785,true],[360,640,true],[785,412,true],[568,320,true]]){
  const original=base(s.p,w,h),space=layout(w,h,touch),frame=fitComposition(original,space,composition);
  assert.ok(duelClear(frame,space,composition,12-1e-5,8-1e-5));
  if(w===568){assert.ok(!duelClear(original,space,composition));assert.equal(frame.tile,original.tile,'pan before shrinking the characters');}
 }
 const tip=e.tip;e.tip={x:14.35,y:5.4};
 const mark=roomComposition(s,s.p).landmarks.find(b=>b.id==='aim:yard-drone');assert.equal(mark.left,e.tip.x-.2);assert.equal(mark.top,e.tip.y+.4);
 e.tip=tip;assert.deepEqual(s,before);
 assert.deepEqual(progress(s),saved,'camera queries leave the whole saved adventure unchanged');
 assert.deepEqual(s.foes.find(e=>e.id==='yard-guard'),before.foes.find(e=>e.id==='yard-guard'),'do not reveal a distant unrelated patrol');
});
test('idle or lost-sight patrols do not widen exploration, and the authored inspector and root bridge keep their existing cameras',()=>{
 const {s,e}=encounter();e.phase='rest';e.targets=[];e.tip=null;
 assert.equal(fieldDroneComposition(s,s.p),null);assert.ok(fieldDroneRoom(s));
 e.awareness={visible:false,mode:'hunt'};assert.equal(fieldDroneComposition(s,s.p),null);
 e.awareness.visible=true;assert.ok(fieldDroneComposition(s,s.p));
 const inspector=game({v:1,scene:'switchyard',p:{x:8,y:10},owned:['staff','bow']});
 const eye=inspector.foes[0];Object.assign(eye,{phase:'wind',tip:{...inspector.p},targets:[{...inspector.p}]});
 assert.equal(fieldDroneRoom(inspector),false);assert.equal(fieldDroneComposition(inspector,inspector.p),null);
 const bridge=game({v:1,scene:'rootLift',p:{x:13,y:8},owned:['staff','bow','sword','rope','shroud','crown'],
  witch:{ties:['rootspan']},court:{glass:true,procession:true},root:{altar:true,shown:true,cooled:true}});
 const scout=bridge.foes.find(e=>e.kind==='drone');Object.assign(scout,{phase:'wind',tip:{...bridge.p},targets:[{...bridge.p}]});
 assert.equal(fieldDroneRoom(bridge),false);assert.equal(fieldDroneComposition(bridge,bridge.p),null);assert.equal(roomComposition(bridge,bridge.p)?.id,'root-span');
});
test('a fired pulse keeps its source and landing visible after the shooter dies, while an unfired cancelled pulse does not',()=>{
 const {s,e}=encounter();s.clock=2;e.hp=0;e.hitAt=0;e.phase='gone';
 s.pulses=[{owner:e.id,base:{x:18,y:7},to:{x:14,y:5},fired:true}];
 const before=structuredClone(s),c=fieldDroneComposition(s,s.p);assert.ok(c.landmarks.some(b=>b.id==='source:'+e.id));assert.ok(c.landmarks.some(b=>b.id==='pulse:'+e.id));
 assert.deepEqual(s,before);s.pulses[0].fired=false;assert.equal(fieldDroneComposition(s,s.p),null);
 s.pulses=[];e.hitAt=s.clock;assert.ok(fieldDroneComposition(s,s.p));s.clock+=.41;assert.equal(fieldDroneComposition(s,s.p),null);
 assert.ok(fieldDroneRoom(s),'the renderer still takes the ordinary return path after the last shot and fade');
});
test('a real committed bow dash reserves its landing and a paused camera query cannot advance the encounter',()=>{
 const {s}=encounter();s.p={x:14,y:7};s.face='right';s.equipped='bow';assert.ok(use(s));
 const before=structuredClone(s),c=fieldDroneComposition(s,position(s));assert.ok(c.landmarks.some(b=>b.id==='arrival'));
 const space=layout(568,320,true),frame=fitComposition(base(s.p,568,320),space,c),paused=advanceSentryView(frame,frame,0,space,c);
 assert.ok(duelClear(frame,space,c,12-1e-5,8-1e-5));for(const k of ['tile','left','top'])assert.ok(Math.abs(paused[k]-frame[k])<1e-10);
 assert.deepEqual(s,before);
});
