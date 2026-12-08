import test from 'node:test';
import assert from 'node:assert/strict';
import {stableMobileFrame} from '../worldtree-framing.js';
import {game,progress,quickBow} from '../worldtree-journey.js';
import {cragPackComposition} from '../worldtree-crag-view.js';
import {fitSentry,advanceSentryView} from '../worldtree-sentry-view.js';
import {duelClear} from '../worldtree-duel-view.js';
import {unobstructedFrame} from '../worldtree-framing.js';

const target=tile=>({tile,left:4,top:2});
test('a one-use wide action returns once to the prior mobile encounter scale, without restoring ordinary zoom pumping',()=>{
 for(const dt of [1/120,1/60,1/30,.1]){
  let view=stableMobileFrame(null,target(46),360,640,dt);
  // An earlier ordinary fight already required this wider scale.
  for(let t=0;t<1;t+=dt)view=stableMobileFrame(view,target(42),360,640,dt);
  for(const wide of [24,30,20,28])for(let t=0;t<.5;t+=dt){
   const next=stableMobileFrame(view,target(wide),360,640,dt,{temporary:true});
   assert.ok(next.tile<=view.tile+1e-8);assert.equal(next.resumeMinimum,42);view=next;
  }
  assert.equal(view.tile,20);
  const paused=stableMobileFrame(view,target(46),360,640,0,{preferredTile:46});
  assert.equal(paused.tile,view.tile,'START does not advance the return');
  for(let t=0;t<2;t+=dt){
   const next=stableMobileFrame(view,target(46),360,640,dt,{preferredTile:46});
   assert.ok(next.tile>=view.tile-1e-8);assert.ok(next.tile<=view.tile*Math.exp(1.6*dt)+1e-8);
   assert.ok(next.tile<=42);view=next;
  }
  assert.equal(view.tile,42);assert.ok(!view.returning);assert.ok(!Object.hasOwn(view,'resumeMinimum'));
  for(const tile of [46,44,46,43,46]){view=stableMobileFrame(view,target(tile),360,640,dt);assert.equal(view.tile,42);}
 }
});

test('a genuinely wider ordinary fight caps the return even while the action offset is still easing away',()=>{
 for(const dt of [1/120,1/30,.1]){
  let view=stableMobileFrame(null,target(46),568,320,dt);
  for(let t=0;t<1;t+=dt)view=stableMobileFrame(view,target(18),568,320,dt,{temporary:true});
  // The actual ordinary fit requires32; the delayed action view still shows20.
  for(let t=0;t<.3;t+=dt)view=stableMobileFrame(view,target(20),568,320,dt,{preferredTile:32});
  assert.equal(view.minimum,32);assert.ok(view.tile<=20);assert.ok(view.returning);
  for(let t=0;t<2;t+=dt)view=stableMobileFrame(view,target(46),568,320,dt,{preferredTile:46});
  assert.equal(view.tile,32);assert.equal(view.minimum,32);
  // A later normal camera requirement still widens without any return cycle.
  for(let t=0;t<1;t+=dt)view=stableMobileFrame(view,target(28),568,320,dt);
  assert.equal(view.tile,28);assert.equal(stableMobileFrame(view,target(46),568,320,dt).tile,28);
 }
});

test('an action that is the first observed frame has no invented earlier minimum; ordinary view supplies its return fit',()=>{
 let view=stableMobileFrame(null,target(20),360,640,1/60,{temporary:true});
 assert.equal(view.resumeMinimum,null);
 for(let n=0;n<120;n++)view=stableMobileFrame(view,target(38),360,640,1/60,{preferredTile:38});
 assert.equal(view.tile,38);assert.ok(!view.returning);
 // The caller's existing reset on rotation starts with the real new fit.
 const rotated=stableMobileFrame(null,target(30),568,320,0);assert.equal(rotated.tile,30);assert.ok(!rotated.returning);
});

test('the ordinary highpass uses full live bodies and the common safe combat follow as enemies close in after the roll',()=>{
 const s=game({v:1,scene:'highpass',p:{x:6,y:8},owned:['staff','bow','sword'],trails:{roller:true}});
 const axe=s.foes.find(e=>e.kind==='raider');axe.p={x:5,y:8};axe.phase='resting';axe.since=0;axe.until=1;
 const before=progress(s),composition=cragPackComposition(s,s.p);
 assert.equal(composition.context,'crag-pack');assert.ok(composition.liveLandmarks.some(b=>b.id==='crag-foe:crag-axe'));
 for(const [w,h,controls]of [[360,640,{hud:{left:10,right:208,top:16,bottom:108},start:{left:279,right:350,top:16,bottom:58},pad:{left:10,right:146,top:488,bottom:628,width:136},thumb:{left:196,right:350,top:495,bottom:628,width:154}}],
  [568,320,{hud:{left:16,right:208,top:16,bottom:108},start:{left:479,right:552,top:16,bottom:58},pad:{left:16,right:152,top:168,bottom:304,width:136},thumb:{left:396,right:552,top:172,bottom:304,width:156}}]]){
  const space=unobstructedFrame(w,h,controls),base={tile:w===360?46:38,left:4,top:4},fit=fitSentry(base,space,composition);
  assert.ok(duelClear(fit,space,composition));
  const next=advanceSentryView({tile:28,left:2,top:2},fit,1/60,space,composition);
  assert.ok(duelClear(next,space,{landmarks:composition.liveLandmarks},8,4));
 }
 assert.deepEqual(progress(s),before,'camera cannot heal, spend or move the encounter');
});

test('highpass combat reserves the same complete four-step bow run as the other encounters',()=>{
 const s=game({v:1,scene:'highpass',p:{x:7,y:9},face:'right',owned:['staff','bow','sword'],trails:{roller:true}});
 assert.ok(quickBow(s));const composition=cragPackComposition(s,s.p);
 assert.ok(composition.dashSeconds>0);assert.ok(composition.dashDistance>=3);
 assert.ok(composition.landmarks.some(b=>b.id==='arrival'&&b.right>11));
});
