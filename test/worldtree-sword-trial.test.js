import test from 'node:test';import assert from 'node:assert/strict';
import {game,progress,walk,tick,use,interact,nearby,blocked} from '../worldtree-journey.js';
import {secretLead,secretSolved} from '../worldtree-secrets.js';
import {weightSocket,looseWeightReturns,swordTrialStep,trialWeightPosition,swordNoticeZones} from '../worldtree-sword-trial.js';
import {pencilTo} from '../worldtree-atlas.js';
import {secretComposition} from '../worldtree-secret-art.js';
import {fitComposition,unobstructedFrame} from '../worldtree-framing.js';
const owned=['staff','bow','sword','rope','shroud','crown'],run=(extra={})=>game({v:1,scene:'secretSword',p:{x:12,y:11},face:'down',owned,equipped:'sword',secrets:{found:['sword'],blocks:[{x:9,y:6},{x:15,y:8}]},...extra});
const wait=(s,n)=>{for(let t=0;t<n-1e-8;t+=.01)tick(s,Math.min(.01,n-t));};
test('the real reset lever preserves a seated weight, restores only unfinished work, and awards no tool or progress',()=>{
 const s=run(),before=progress(s);assert.equal(nearby(s).label,'미완성 돌추 되돌리기');assert.deepEqual(looseWeightReturns(s),[{index:1,from:{x:15,y:8},to:{x:15,y:10}}]);interact(s);
 assert.deepEqual(s.secrets.blocks,[{x:9,y:6},{x:15,y:10}]);assert.equal(secretSolved(s),false);assert.equal(s.upgrades.has('sword'),false);assert.deepEqual(s.owned,before.owned);assert.equal(s.hp,before.hp);assert.deepEqual(progress(s).purse,before.purse);assert.deepEqual(progress(game(progress(s))),progress(s));
 const settled=structuredClone(s);interact(s);assert.deepEqual(s.secrets.blocks,settled.secrets.blocks);assert.equal(s.revision,settled.revision,'an empty reset does not fake a push');
});
test('pinned blocks remain solid, cannot be pushed out, and inspection no longer offers a tool action',()=>{
 const s=run({p:{x:10,y:6},face:'left'});assert.equal(blocked(s,{x:9,y:6}),true);assert.equal(nearby(s).useTool,undefined);assert.equal(nearby(s).label,'홈의 고정쇠 살피기');
 const before=progress(s);interact(s);assert.equal(s.castAt,-5);assert.ok(use(s));wait(s,.5);assert.deepEqual(s.secrets.blocks,before.secrets.blocks);assert.deepEqual(progress(game(progress(s))),progress(s));
 assert.equal(weightSocket({x:9,y:6}),0);assert.equal(weightSocket({x:15,y:6}),1);assert.equal(weightSocket({x:8,y:6}),-1);
});
test('whole saves retain legitimate swapped solutions and valid older post-refinement positions without normal-load snapping',()=>{
 for(const blocks of [[{x:15,y:6},{x:9,y:6}],[{x:8,y:6},{x:15,y:6}]]){
  const s=run({upgrades:['sword'],secrets:{found:['sword'],blocks}});assert.deepEqual(s.secrets.blocks,blocks);assert.deepEqual(progress(game(progress(s))),progress(s));assert.ok(secretSolved(s));
 }
 const missing=run({upgrades:['sword'],secrets:{found:['sword']}});assert.deepEqual(missing.secrets.blocks,[{x:9,y:6},{x:15,y:6}]);
 for(const blocks of [[{x:9,y:8},{x:15,y:6}],[{x:9,y:6},{x:9,y:6}]])assert.deepEqual(run({upgrades:['sword'],secrets:{blocks}}).secrets.blocks,[{x:9,y:6},{x:15,y:6}]);
});
test('the remaining target follows the actual loose block, respects the pillar, then changes to the real reward and return',()=>{
 const s=run();assert.deepEqual(secretLead(s).slice(3),[15,8]);let before=structuredClone(s);assert.equal(swordTrialStep(s).id,'weight-1');assert.deepEqual(s,before);
 const path=pencilTo(s,s.scene,swordTrialStep(s).target);assert.ok(path?.length);assert.ok(path.every(p=>!blocked(s,p)));assert.equal(Math.abs(path.at(-1).x-15)+Math.abs(path.at(-1).y-8),1,'map guidance reaches a real adjacent floor, never the occupied weight');
 const pillar=run({secrets:{found:['sword'],blocks:[{x:9,y:9},{x:15,y:10}]},p:{x:9,y:10},face:'up'});use(pillar);wait(pillar,.5);assert.deepEqual(pillar.secrets.blocks[0],{x:9,y:9});assert.ok(swordTrialStep(pillar).text[1].includes('기둥'));
 const reward=run({p:{x:12,y:4},face:'up',secrets:{found:['sword'],blocks:[{x:9,y:6},{x:15,y:6}]}});assert.equal(swordTrialStep(reward).id,'reward');interact(reward);assert.ok(reward.upgrades.has('sword'));assert.equal(swordTrialStep(reward).id,'exit');assert.deepEqual(progress(game(progress(reward))),progress(reward));
});

test('text avoidance follows the same moving whole weight as the renderer and reserves both receivers and the reward',()=>{
 const s=run({secrets:{found:['sword'],blocks:[{x:9,y:6},{x:15,y:9}]}});s.secretMove={index:1,from:{x:15,y:10},to:{x:15,y:9},t:0};s.clock=.1;const before=structuredClone(s),at=trialWeightPosition(s,1),zones=swordNoticeZones(s);
 assert.deepEqual(at,{x:15,y:9.5});assert.deepEqual(trialWeightPosition(s,0),{x:9,y:6});assert.ok(zones.some(z=>z.x<at.x+.5&&z.x+z.w>at.x+.5&&z.y<at.y+.8&&z.y+z.h>at.y+.8));
 for(const [x,y]of [[9.5,6.84],[15.5,6.84],[9.5,8.5],[12.5,5.3],[12.5,2.5]])assert.ok(zones.some(z=>z.x<x&&z.x+z.w>x&&z.y<y&&z.y+z.h>y));
 assert.deepEqual(s,before);assert.deepEqual(swordNoticeZones({...s,scene:'hub'}),[]);
});
test('sword framing keeps the actual nearby weight and empty socket clear of portrait and short-screen controls, without writing game state',()=>{
 for(const p of [{x:12,y:13},{x:9,y:11},{x:10,y:9},{x:8,y:7},{x:15,y:10},{x:12,y:4}])for(const [w,h,controls]of [[360,640,{hud:{bottom:100},start:{bottom:58},pad:{width:136,right:146,top:488},thumb:{left:206}}],[568,320,{hud:{left:16,right:208,bottom:108},start:{left:479},pad:{width:120,right:130,top:198},thumb:{left:392}}]]){
  const s=run({p}),before=structuredClone(s),shot=secretComposition(s,p),space=unobstructedFrame(w,h,controls),tile=Math.min(w/7.7,h/7.9),base={tile,left:p.x+.5-w/tile/2,top:p.y-.35-h/tile/2},f=fitComposition(base,space,shot);
  for(const b of shot.landmarks){const box={left:(b.left-f.left)*f.tile,right:(b.right-f.left)*f.tile,top:(b.top-f.top)*f.tile,bottom:(b.bottom-f.top)*f.tile};assert.ok(box.left>=12-1e-5&&box.right<=w-12+1e-5&&box.top>=12-1e-5&&box.bottom<=h-12+1e-5,JSON.stringify({w,h,p,box}));
   for(const c of Object.values(space.controls).filter(c=>c?.width>0&&c.bottom>c.top))assert.ok(box.right<=c.left-8+1e-5||box.left>=c.right+8-1e-5||box.bottom<=c.top-8+1e-5||box.top>=c.bottom+8-1e-5);
  }assert.deepEqual(s,before);
 }
});
