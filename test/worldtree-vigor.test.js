import test from 'node:test';
import assert from 'node:assert/strict';
import {fieldFoe} from '../worldtree-river-art.js';
import {foePosition} from '../worldtree-journey-combat.js';
import {groundPixel} from '../worldtree-patrol.js';
import {vigorVisible,raisedVigor,vigorLayout} from '../worldtree-foe-vigor.js';
import {noticeZones} from '../worldtree-notice-space.js';
import {game,progress} from '../worldtree-journey.js';
import {ordinaryEncounterComposition,ordinaryEncounterRoom,fitSentry,advanceSentryView} from '../worldtree-sentry-view.js';
import {duelClear} from '../worldtree-duel-view.js';
import {roomComposition} from '../worldtree-framing.js';
import {vigorFixtures,fixtureArt,recordingCanvas} from '../tools/worldtree-vigor-fixtures.mjs';

test('a damaged ordinary label clears the painted cell and the existing awareness lane',()=>{
 const e={hp:1,spec:{hp:3},hitAt:0,phase:'rest'},where={x:8,y:5},feet=groundPixel(where);
 for(const height of [36,43,56,65]){
  const top=feet.y-height,bar=vigorLayout(e,where,.2,top);assert.ok(bar?.raised);assert.ok(bar.y+bar.h<=top-3);assert.ok(bar.y+bar.h<=feet.y-48);
  assert.equal(bar.w,17);assert.equal(bar.h,5);assert.equal(bar.alpha,1);
 }
});
test('visibility and fade keep the existing hurt-only lifetime and tumble rules',()=>{
 const e={hp:1,spec:{hp:2},hitAt:1,phase:'rest'};
 assert.ok(vigorVisible(e,1.1));assert.ok(raisedVigor(e,1.1));
 const fade=vigorLayout(e,{x:8,y:5},3.05,100);assert.ok(fade.alpha>0&&fade.alpha<1);
 for(const other of [{...e,hp:0},{...e,hp:2},{...e,phase:'tumble'},{...e,sentry:true},{...e,finishAt:{x:8,y:5}}])assert.equal(vigorLayout(other,{x:8,y:5},1.2,100),null);
 assert.equal(vigorLayout(e,{x:8,y:5},3.2,100),null);assert.equal(vigorLayout(e,{x:8,y:5},1.2,undefined),null);
});
test('existing guardian and warden world bars retain their old ground placement',()=>{
 const where={x:12,y:7},feet=groundPixel(where);
 for(const flag of ['guardian','warden']){
  const e={hp:3,spec:{hp:8},hitAt:0,phase:'rest',[flag]:true},bar=vigorLayout(e,where,.2,undefined);
  assert.equal(raisedVigor(e,.2),false);assert.equal(bar.y,Math.round(feet.y+3));assert.equal(bar.w,42);assert.equal(bar.raised,false);
 }
});
test('all ordinary sprite families return real cell tops and their visible bars fit the reserved notice space',()=>{
 let count=0;
 for(const {name,s,e,quiet} of vigorFixtures()){
  const before=structuredClone(s),c=recordingCanvas(),top=fieldFoe(c.context,s,fixtureArt,e,quiet),at=foePosition(e,s.clock),bar=vigorLayout(e,at,s.clock,top);
  assert.equal(c.images.length,1,name);assert.ok(Math.abs(top-c.images[0].top)<1e-9,name);
  if(e.phase==='tumble')assert.equal(bar,null,name);
  else{
   assert.ok(bar,name);assert.ok(bar.y+bar.h<=top-3,name);
   const r={x:bar.x/32,y:bar.y/32,w:bar.w/32,h:bar.h/32};
   assert.ok(noticeZones(s).some(z=>!z.ring&&z.x<=r.x&&z.y<=r.y&&z.x+z.w>=r.x+r.w&&z.y+z.h>=r.y+r.h),name+': notice excludes the entire new bar');
  }
  assert.deepEqual(s,before,name);count++;
 }
 assert.equal(count,1280);
});

// Explicit camera fixtures for the north-wall encounter found in native play.
// They are never loaded into an earned campaign or used as difficulty proof.
function northWall(){
 const s=game({v:1,scene:'basaltRun',p:{x:20,y:3},owned:['staff','bow','sword','rope','shroud','crown']});
 const e=s.foes.find(e=>e.id==='cave-bead');
 Object.assign(e,{p:{x:20,y:2},phase:'rest',awareness:{visible:true,mode:'hunt'}});
 return {s,e};
}
test('ordinary combat follow responds to actual nearby sight, preserves hidden patrols and excludes existing boss cameras',()=>{
 const {s,e}=northWall();assert.ok(ordinaryEncounterRoom(s));
 assert.ok(ordinaryEncounterComposition(s,s.p));
 e.awareness.visible=false;assert.equal(ordinaryEncounterComposition(s,s.p),null);
 e.awareness.visible=true;e.p={x:3,y:12};assert.equal(ordinaryEncounterComposition(s,s.p),null);
 e.p={x:20,y:2};
 for(const flag of ['sentry','guardian','warden']){
  e[flag]=true;assert.equal(ordinaryEncounterComposition(s,s.p),null);delete e[flag];
 }
 e.hp=0;assert.equal(ordinaryEncounterComposition(s,s.p),null);
 const cliff=game({v:1,scene:'highpass',p:{x:12,y:8},owned:['staff','bow','sword','rope','shroud','crown']});
 const patrol=cliff.foes.find(e=>e.kind==='raider');Object.assign(patrol,{p:{x:12,y:7},phase:'rest',awareness:{visible:true,mode:'hunt'}});
 assert.ok(ordinaryEncounterComposition(cliff,cliff.p));
 assert.equal(roomComposition(cliff,cliff.p)?.context,'crag-pack','the authored roller and patrol view takes priority');
 assert.equal(roomComposition(cliff,cliff.p)?.id,'sentry-fight','the highpass uses the common safe combat follow');
});
test('north-wall head, health label, staff and actual attack marks clear controls without changing the saved adventure',()=>{
 const {s,e}=northWall();Object.assign(e,{phase:'wind',targets:[{...s.p}],tip:{...s.p}});
 const before=structuredClone(s),saved=progress(s),c=ordinaryEncounterComposition(s,s.p);
 for(const [width,height,touch]of [[960,640,false],[412,785,true],[360,640,true],[785,412,true],[568,320,true]]){
  const controls={hud:{left:11,right:201,top:18,bottom:95,width:190},start:{left:width-80,right:width-11,top:18,bottom:56,width:69}};
  if(touch)Object.assign(controls,{pad:{left:10,right:134,top:height-136,bottom:height-12,width:124},thumb:{left:width-158,right:width-10,top:height-66,bottom:height-12,width:148}});
  const space={viewport:{width,height},controls},tile=Math.max(width/25,height/17,Math.min(width/7.7,height/7.9,Math.max(width/15,height/10.3)));
  const base={tile,left:Math.max(0,s.p.x+.5-width/tile/2),top:0},frame=fitSentry(base,space,c);
  assert.ok(duelClear(frame,space,c,12-1e-5,8-1e-5));
  assert.equal(frame.tile,tile,'keep character scale when a pan fits');
  const stepped=advanceSentryView(base,frame,1/60,space,c);assert.ok(duelClear(stepped,space,c,8-1e-5,4-1e-5));
  if(width===360)assert.ok(!duelClear(base,space,c),'reproduces the original HUD overlap');
 }
 assert.deepEqual(s,before);assert.deepEqual(progress(s),saved);
});
test('a first hit keeps the established head envelope and a paused encounter cannot advance the camera or game',()=>{
 const {s,e}=northWall(),before=ordinaryEncounterComposition(s,s.p);
 e.hp--;e.hitAt=s.clock;const after=ordinaryEncounterComposition(s,s.p);assert.deepEqual(after,before);
 const space={viewport:{width:960,height:640},controls:{}},base={tile:50,left:13,top:-1},frame=fitSentry(base,space,after),saved=progress(s),state=structuredClone(s);
 assert.equal(fitSentry(base,space,after,frame),frame);
 const paused=advanceSentryView(frame,frame,0,space,after);
 for(const key of ['tile','left','top'])assert.ok(Math.abs(paused[key]-frame[key])<1e-10);
 assert.deepEqual(s,state);assert.deepEqual(progress(s),saved);
});
