import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress} from '../worldtree-journey.js';
import {aimAt} from '../worldtree-patrol.js';
import {sentryComposition,fitSentry} from '../worldtree-sentry-view.js';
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
 assert.ok(c.landmarks.some(b=>b.id==='arrival'&&b.left===8.45));clear(frame,sp,c);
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
