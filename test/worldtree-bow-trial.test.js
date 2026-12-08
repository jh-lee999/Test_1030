import test from 'node:test';import assert from 'node:assert/strict';
import {game,progress,walk,quickBow,tick,interact} from '../worldtree-journey.js';
import {bowTrialStep} from '../worldtree-bow-trial.js';
import {secretComposition} from '../worldtree-secret-art.js';
import {fitComposition,unobstructedFrame} from '../worldtree-framing.js';
const owned=['staff','bow','sword','rope','shroud','crown'];
const advance=(s,n)=>{for(let t=0;t<n-1e-8;t+=.01)tick(s,Math.min(.01,n-t));};
const seed={v:1,scene:'secretBow',p:{x:12,y:13},face:'up',owned,equipped:'bow',secrets:{found:['bow']}};
test('the next physical bow landing follows real progress, the unchanged timer, a failed attempt and the earned return',()=>{
 const s=game(seed);assert.equal(bowTrialStep(s).id,'plate');
 walk(s,'up');advance(s,.18);assert.equal(bowTrialStep(s).id,'north');advance(s,3);assert.equal(bowTrialStep(s).id,'north','occupied plate stays open');
 walk(s,'up');advance(s,.18);const timer=s.doorUntil;assert.ok(quickBow(s));advance(s,.22);assert.equal(bowTrialStep(s).id,'east');assert.equal(s.doorUntil,timer,'no extended timer');
 advance(s,3);assert.equal(bowTrialStep(s).id,'return-south');s.face='down';quickBow(s);advance(s,.22);walk(s,'down');advance(s,.18);assert.equal(bowTrialStep(s).id,'north');
 s.face='up';walk(s,'up');advance(s,.18);quickBow(s);advance(s,.5);s.face='right';quickBow(s);advance(s,.22);assert.equal(bowTrialStep(s).id,'gate');
 for(let i=0;i<3;i++){walk(s,'up');advance(s,.18);}assert.ok(s.latches.has('secretBow'));assert.equal(bowTrialStep(s).id,'reward');walk(s,'right');advance(s,.18);interact(s);assert.equal(bowTrialStep(s).id,'exit');
 assert.deepEqual(progress(game(progress(s))),progress(s));assert.equal(bowTrialStep(game({v:1,scene:'hub',owned})),null);
});
test('bow trial queries are read-only and frame the actual player and next landing in available control space',()=>{
 const s=game(seed),stages=[{p:{x:12,y:13},live:false},{p:{x:12,y:11},live:true},{p:{x:12,y:7},live:true},{p:{x:16,y:7},live:true},{p:{x:16,y:6},live:false}];
 for(const {p,live}of stages)for(const [w,h,controls]of [
  [360,640,{hud:{bottom:100},start:{bottom:58},pad:{width:136,right:146,top:488},thumb:{left:206}}],
  [568,320,{hud:{left:16,right:208,bottom:108},start:{left:479},pad:{width:120,right:130,top:198},thumb:{left:392}}]
 ]){
  s.p={...p};s.clock=10;s.doorUntil=live?11:-1;const before=structuredClone(s),shot=secretComposition(s,p);assert.equal(shot.id,'bow-trial');
  const space=unobstructedFrame(w,h,controls),tile=Math.min(w/7.7,h/7.9),base={tile,left:p.x+.5-w/tile/2,top:p.y-.35-h/tile/2},f=fitComposition(base,space,shot);
  for(const b of shot.landmarks){const box={left:(b.left-f.left)*f.tile,right:(b.right-f.left)*f.tile,top:(b.top-f.top)*f.tile,bottom:(b.bottom-f.top)*f.tile};
   assert.ok(box.left>=12-1e-5&&box.right<=w-12+1e-5&&box.top>=12-1e-5&&box.bottom<=h-12+1e-5,JSON.stringify({w,h,p,box}));
   for(const c of Object.values(space.controls).filter(c=>c?.width>0&&c.bottom>c.top))assert.ok(box.right<=c.left-8+1e-5||box.left>=c.right+8-1e-5||box.bottom<=c.top-8+1e-5||box.top>=c.bottom+8-1e-5);
  }
  assert.deepEqual(s,before);
 }
});
