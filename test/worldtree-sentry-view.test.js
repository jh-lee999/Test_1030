import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,position,use,walk,tick} from '../worldtree-journey.js';
import {aimAt} from '../worldtree-patrol.js';
import {sentryComposition,fitSentry,advanceSentryView} from '../worldtree-sentry-view.js';
import {advanceDuelView,duelClear} from '../worldtree-duel-view.js';

const state=()=>game({v:1,scene:'serviceHall',p:{x:18,y:10},owned:['staff','bow'],equipped:'bow',hp:3});
function space(w,h,touch){
 const controls={hud:{left:16,right:208,top:16,bottom:96,width:192},start:{left:w-89,right:w-16,top:16,bottom:58,width:73},
  boss:w<=600?{left:w-156,right:w-16,top:66,bottom:88,width:140}:{left:w/2-77.5,right:w/2+77.5,top:9,bottom:38,width:155}};
 if(touch)Object.assign(controls,{pad:{left:16,right:130,top:h-122,bottom:h-14,width:114},thumb:{left:w-176,right:w-16,top:h-70,bottom:h-14,width:160}});
 return {viewport:{width:w,height:h},controls};
}
const layouts=[[960,640,false],[412,785,true],[568,320,false],[568,320,true],[785,412,true],[360,740,true]];
const base=(w,h)=>({tile:Math.max(w/25,h/17,Math.min(w/7.7,h/7.9,Math.max(w/15,h/10.3))),left:9,top:4});
const clear=(frame,sp,c)=>assert.ok(duelClear(frame,sp,c,12-1e-5,8-1e-5),'whole actors and targets clear the viewport and measured controls');
const centerX=b=>(b.left+b.right)/2;

test('the right-hand dash keeps the original drone clear of equipment and touch controls by panning before shrinking',()=>{
 const s=state(),e=s.foes[0];e.phase='wind';e.targets=[{x:13,y:10}];
 const composition=sentryComposition(s,s.p),before=structuredClone(s);
 assert.ok(!duelClear(base(568,320),space(568,320,true),composition),'the old right-flank view hides the rotor under equipment');
 for(const[w,h,touch]of layouts){
  const original=base(w,h),sp=space(w,h,touch),frame=fitSentry(original,sp,composition);clear(frame,sp,composition);
  assert.ok(frame.tile<=original.tile&&frame.tile>=original.tile*.8,'do not replace close combat with a whole-room overview');
  if(w===568)assert.equal(frame.tile,original.tile,'the low display has room for a pan at the existing scale');
 }
 assert.deepEqual(s,before);
});

test('all three committed low-health aim lanes remain visible around the source and the moving player',()=>{
 const s=state(),e=s.foes[0];e.hp=4;e.phase='wind';
 for(const face of ['up','right','down','left'])for(const p of [{x:9,y:8},{x:13,y:8},{x:17,y:10},{x:18,y:10}]){
  e.face=face;aimAt(e,{x:13,y:8});const c=sentryComposition(s,p);assert.equal(c.liveLandmarks.filter(b=>b.id==='aim').length,3);
  for(const[w,h,touch]of layouts){const sp=space(w,h,touch);clear(fitSentry(base(w,h),sp,c),sp,c);}
 }
});

test('a committed dash prepares its landing without losing the current figure, and review pause freezes the same follow',()=>{
 const s=state(),e=s.foes[0];s.p={x:13,y:8};s.motion={to:{x:9,y:8}};e.phase='wind';e.targets=[{x:13,y:8}];
 const sp=space(568,320,true),original=base(568,320),c=sentryComposition(s,s.p),frame=fitSentry(original,sp,c);
 assert.ok(c.landmarks.some(b=>b.id==='arrival'&&centerX(b)===9.5));clear(frame,sp,c);
 const paused=advanceDuelView(frame,frame,0,sp,c);for(const key of ['tile','left','top'])assert.ok(Math.abs(paused[key]-frame[key])<1e-10);
 for(const dt of [1/120,1/60,1/30]){
  let view=frame;
  for(let t=0;t<=.3;t+=dt){
   const p={x:13-4*Math.min(1,t/.25),y:8},next=sentryComposition(s,p),target=fitSentry(original,sp,next,view);
   view=advanceDuelView(view,target,dt,sp,next);clear(view,sp,{landmarks:next.liveLandmarks});
  }
 }
});

test('idle pose changes keep the fitted view stable and camera queries never mutate simulation or saved progress',()=>{
 const s=state(),sp=space(568,320,true),original=base(568,320),before=structuredClone(s),saved=progress(s);
 const c=sentryComposition(s,s.p),frame=fitSentry(original,sp,c);
 for(let n=0;n<20;n++)assert.equal(fitSentry(original,sp,sentryComposition(s,s.p),frame),frame);
 assert.deepEqual(s,before);assert.deepEqual(progress(s),saved);
 assert.equal(sentryComposition({...s,scene:'hub'},s.p),null);
 assert.equal(sentryComposition(s,{x:4,y:12}),null,'a distant idle drone does not widen ordinary arrival');
 s.foes[0].phase='strike';assert.ok(sentryComposition(s,{x:4,y:12}),'a firing source stays visible during retreat');
 s.foes[0].phase='rest';s.pulses=[{owner:s.foes[0].id,to:{x:13,y:8}}];assert.ok(sentryComposition(s,{x:4,y:12}));
 s.pulses=[];s.foes[0].hp=0;s.foes[0].hitAt=s.clock;
 assert.ok(sentryComposition(s,s.p));s.clock+=.81;assert.equal(sentryComposition(s,s.p),null);
 assert.equal(fitSentry(original,sp,null),original);
});

test('the first real short dash step reserves the entire committed run, and keeps that landing through all four steps',()=>{
 const s=state();s.p={x:9,y:10};s.face='right';assert.ok(use(s));
 assert.deepEqual(s.motion.to,{x:10,y:10},'the engine really starts with only one of four short steps');
 let steps=0;
 while(s.motion){
  const before=structuredClone(s),c=sentryComposition(s,position(s));
  assert.equal(centerX(c.landmarks.find(b=>b.id==='arrival')),13.5,'reserve the eventual13,10 stop from the first frame regardless of sprite width');
  assert.deepEqual(s,before,'looking ahead cannot consume the remaining dash or run any simulation');
  tick(s,.01);steps++;
 }
 assert.ok(steps>12);assert.deepEqual(s.p,{x:13,y:10});assert.equal(s.dashLeft,0);
});

test('a real crate and a locked side door stop camera lookahead at the same tile where the dash actually stops',()=>{
 for(const[from,expected]of [[{x:13,y:8},{x:15,y:8}],[{x:18,y:6},{x:20,y:6}]]){
  const s=state();s.p=from;s.face='right';
  Object.assign(s.foes[0],{phase:'wind',locked:true,tip:{...from},targets:[{...from}]});
  assert.ok(use(s));
  while(s.motion){
   const c=sentryComposition(s,position(s)),before=progress(s);
   assert.equal(centerX(c.landmarks.find(b=>b.id==='arrival')),expected.x+.5);assert.deepEqual(progress(s),before);
   tick(s,.01);
  }
  assert.deepEqual(s.p,expected);assert.equal(s.scene,'serviceHall');assert.equal(s.dashLeft,0);
 }
});

test('a dash ends its preview at the current room boundary, and ordinary walking still reserves one step',()=>{
 const exit=state();exit.p={x:4,y:12};exit.face='left';exit.foes[0].phase='wind';exit.foes[0].targets=[{x:4,y:12}];
 assert.ok(use(exit));const before=structuredClone(exit),c=sentryComposition(exit,position(exit));
 assert.equal(centerX(c.landmarks.find(b=>b.id==='arrival')),3.5);assert.deepEqual(exit,before);
 tick(exit,.05);assert.equal(exit.scene,'gallery','the camera never predicts a run through the next room');
 const walking=state();walking.p={x:9,y:10};assert.ok(walk(walking,'right'));
 assert.equal(centerX(sentryComposition(walking,position(walking)).landmarks.find(b=>b.id==='arrival')),10.5);
});

test('the first rightward dash pans around the boss meter instead of cutting diagonally through it and snapping above the touch buttons',()=>{
 for(const dt of [1/120,1/60,1/30]){
  const s=state();s.p={x:9,y:10};s.face='right';
  Object.assign(s.foes[0],{phase:'wind',locked:true,tip:{x:8,y:10},targets:[{x:8,y:10}]});
  // This corner starts clear of the enlarged hull and still exposes the
  // diagonal-pan obstruction; the former 51px-body fixture clipped its head.
  const sp=space(568,320,true),original={tile:37,left:.5,top:3.4};let view=original,target=original;
  assert.ok(use(s));const first=sentryComposition(s,position(s)),goal=fitSentry(original,sp,first,original);
  assert.ok(duelClear(original,sp,{landmarks:first.liveLandmarks},8,4));clear(goal,sp,first);
  assert.ok(!duelClear({...original,left:(original.left+goal.left)/2,top:(original.top+goal.top)/2},sp,{landmarks:first.liveLandmarks},8,4),'a diagonal midpoint hides the drone behind the meter although the endpoints are clear');
  let maximum=0;
  for(let t=0;t<.25;t+=dt){
   tick(s,dt);const c=sentryComposition(s,position(s)),before=structuredClone(s);
   target=fitSentry(original,sp,c,target);const next=advanceSentryView(view,target,dt,sp,c);
   assert.ok(duelClear(next,sp,{landmarks:c.liveLandmarks},8-1e-5,4-1e-5));
   const at=f=>({x:(12.5-f.left)*f.tile,y:(9-f.top)*f.tile}),a=at(view),b=at(next);
   maximum=Math.max(maximum,Math.hypot(a.x-b.x,a.y-b.y)/(dt*60));view=next;
   assert.deepEqual(s,before,'the camera must not advance or alter the dash to make its own path easier');
  }
  assert.ok(maximum<24,'avoid a whole-corner jump in one equivalent60Hz frame: '+maximum);
  assert.deepEqual(s.p,{x:13,y:10});assert.equal(s.hp,3);
 }
});

test('ordinary following and a paused dash retain the existing camera behavior',()=>{
 const s=state(),sp=space(568,320,true),original=base(568,320),c=sentryComposition(s,s.p),target=fitSentry(original,sp,c);
 assert.deepEqual(advanceSentryView(original,target,1/60,sp,c),advanceDuelView(original,target,1/60,sp,c));
 s.p={x:9,y:10};s.face='right';assert.ok(use(s));const moving=sentryComposition(s,position(s)),fitted=fitSentry(original,sp,moving),before=structuredClone(s);
 const paused=advanceSentryView(fitted,fitted,0,sp,moving);for(const key of ['tile','left','top'])assert.ok(Math.abs(paused[key]-fitted[key])<1e-10);
 assert.deepEqual(s,before);
});
