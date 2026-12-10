import test from 'node:test';
import assert from 'node:assert/strict';
import {upcomingEyeFace,EYE_TURN_LEAD,secretComposition} from '../worldtree-secret-art.js';
import {game} from '../worldtree-journey.js';
import {fitComposition,unobstructedFrame} from '../worldtree-framing.js';
import {SECRET_EYES} from '../worldtree-secret-fields.js';
import {eyeFacing,eyeSees} from '../worldtree-secrets.js';
import {DIRECTIONS} from '../worldtree-world.js';

// Offline timing/envelope fixtures;no continuing browser profile is modified.
test('each fixed stone eye announces every next direction before its actual sight turns on',()=>{
 const map={tiles:Array.from({length:25},()=>Array(25).fill('.'))};
 for(const eye of SECRET_EYES)for(let quarter=8;quarter<12;quarter++){
  const turn=(quarter/4-eye.phase)*eye.period;
  assert.equal(upcomingEyeFace({clock:turn-EYE_TURN_LEAD-.0001,upgrades:new Set()},eye),null);
  for(const remaining of [.399,.2,.001]){
   const s={clock:turn-remaining,upgrades:new Set()},before=structuredClone(s);
   const next=upcomingEyeFace(s,eye),future={clock:turn+.0001};
   assert.deepEqual(s,before,'the preview advances no clock or state');
   assert.equal(next,eyeFacing(future,eye));assert.notEqual(next,eyeFacing(s,eye));
   const [dx,dy]=DIRECTIONS[next],point={x:eye.x+dx,y:eye.y+dy};
   assert.equal(eyeSees(s,eye,point,map),false,'a preview must not become active sight early');
   assert.equal(eyeSees(future,eye,point,map),true,'the announced direction becomes the real sight');
  }
  assert.equal(upcomingEyeFace({clock:turn+.0001,upgrades:new Set()},eye),null);
 }
});

test('earned lining disables the preview with the existing disabled fans,without writing the earned state',()=>{
 for(const eye of SECRET_EYES){
  const clock=(2-eye.phase)*eye.period-.2;
  const s={clock,upgrades:new Set(['shroud']),p:{x:10,y:4},foes:[],events:[],secrets:{quiet:7}},before=structuredClone(s);
  assert.equal(upcomingEyeFace(s,eye),null);assert.deepEqual(s,before);
 }
});

test('the first quiet alcove keeps its watching stone eye and turn cue inside the usable portrait and short view',()=>{
 const p={x:10,y:10},s=game({v:1,scene:'secretShroud',p,owned:['staff','bow','sword','rope','shroud'],equipped:'shroud',worn:true,secrets:{found:['shroud'],quiet:1}});
 const before=structuredClone(s),shot=secretComposition(s,p),eye={left:7.7,right:9.3,top:9,bottom:11.1};
 assert.ok(shot.box.left<=eye.left&&shot.box.right>=eye.right&&shot.box.top<=eye.top&&shot.box.bottom>=eye.bottom,'the nearby first eye was previously excluded in favour of the next alcove');
 for(const [w,h,controls]of [[360,640,{hud:{bottom:100},start:{bottom:58},pad:{width:136,right:146,top:488},thumb:{left:206}}],[568,320,{hud:{left:16,right:208,bottom:108},start:{left:479},pad:{width:120,right:130,top:198},thumb:{left:392}}]]){
  const space=unobstructedFrame(w,h,controls),tile=Math.min(w/7.7,h/7.9),base={tile,left:p.x+.5-w/tile/2,top:p.y-.35-h/tile/2},view=fitComposition(base,space,shot);
  const box={left:(eye.left-view.left)*view.tile,right:(eye.right-view.left)*view.tile,top:(eye.top-view.top)*view.tile,bottom:(eye.bottom-view.top)*view.tile};
  assert.ok(box.left>=space.left-1e-5&&box.right<=space.right+1e-5&&box.top>=space.top-1e-5&&box.bottom<=space.bottom+1e-5,JSON.stringify({w,h,box,space}));
 }
 assert.deepEqual(s,before,'framing reads the map and leaves every earned field untouched');
});
