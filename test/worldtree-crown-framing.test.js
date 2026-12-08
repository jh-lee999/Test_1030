import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress} from '../worldtree-journey.js';
import {CROWN_TRIAL} from '../worldtree-secret-fields.js';
import {roomComposition,fitComposition,unobstructedFrame} from '../worldtree-framing.js';
import {reflectionNoticeZones} from '../worldtree-reflection-view.js';

const owned=['staff','bow','sword','rope','shroud','crown'];
const state=(face='left',extra={})=>game({v:1,scene:'secretCrown',p:{x:12,y:8},face,owned,equipped:'crown',secrets:{found:['crown'],prism:15},...extra});
const screens=[
 [960,640,{hud:{left:16,right:208,top:16,bottom:108,width:192},start:{left:870,right:948,top:16,bottom:58,width:78}}],
 [360,640,{hud:{bottom:100},start:{bottom:58},pad:{width:136,right:146,top:488},thumb:{left:206}}],
 [568,320,{hud:{left:16,right:208,bottom:108},start:{left:479},pad:{width:120,right:130,top:198},thumb:{left:392}}]
];

test('the aimed Crown gem and eastern splitter receiver stay in the play area clear of real HUD and touch zones',()=>{
 for(const face of ['left','right'])for(const [w,h,controls]of screens){
  const s=state(face),before=structuredClone(s),p=s.p,shot=roomComposition(s,p),space=unobstructedFrame(w,h,controls),tile=Math.min(w/7.7,h/7.9),base={tile,left:p.x+.5-w/tile/2,top:p.y-.35-h/tile/2},f=fitComposition(base,space,shot);
  const sockets=face==='left'?[CROWN_TRIAL.sockets[2]]:[CROWN_TRIAL.sockets[0],CROWN_TRIAL.sockets[1]];
  for(const q of sockets){
   const b={left:(q.x-.15-f.left)*f.tile,right:(q.x+1.15-f.left)*f.tile,top:(q.y-.85-f.top)*f.tile,bottom:(q.y+1.1-f.top)*f.tile};
   assert.ok(b.left>=12-1e-5&&b.right<=w-12+1e-5&&b.top>=12-1e-5&&b.bottom<=h-12+1e-5,JSON.stringify({face,w,h,q,b}));
   for(const c of Object.values(space.controls).filter(c=>c?.width>0&&c.bottom>c.top))assert.ok(b.right<=c.left-8+1e-5||b.left>=c.right+8-1e-5||b.bottom<=c.top-8+1e-5||b.top>=c.bottom+8-1e-5,JSON.stringify({face,w,h,q,b,c}));
  }
  assert.deepEqual(s,before);assert.deepEqual(progress(s),progress(game(progress(s))));
 }
});

test('a gem lighting or lowering the same Crown cannot retarget the stationary light view',()=>{
 for(const face of ['left','right','up','down']){
  const s=state(face),before=roomComposition(s,s.p);s.focus=true;assert.deepEqual(roomComposition(s,s.p),before);
  s.secrets.gems=face==='left'?4:7;s.focus=false;assert.deepEqual(roomComposition(s,s.p),before);
 }
 const approach=state('up',{p:{x:12,y:13}});assert.equal(roomComposition(approach,approach.p).id,'secret-room');
 const elsewhere=state('left',{scene:'hub'});assert.notEqual(roomComposition(elsewhere,elsewhere.p)?.key,'crown-left');
});

test('written results avoid the same Crown receiver and split light path without modifying the campaign',()=>{
 const s=state('right'),before=structuredClone(s),zones=reflectionNoticeZones(s,s.p);
 for(const q of [CROWN_TRIAL.sockets[0],CROWN_TRIAL.sockets[1],{x:15,y:6},{x:16,y:8}])assert.ok(zones.some(z=>q.x+.5>=z.x&&q.x+.5<=z.x+z.w&&q.y>=z.y&&q.y<=z.y+z.h),JSON.stringify(q));
 assert.deepEqual(s,before);
});
