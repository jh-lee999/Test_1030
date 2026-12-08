import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,walk,use,tick} from '../worldtree-journey.js';

const owned=['staff','bow','sword','rope','shroud','crown'];
const advance=(s,n)=>{for(let left=n;left>1e-8;){const dt=Math.min(.01,left);tick(s,dt);left-=dt;}};
function firstRefuge(){
 const s=game({v:1,scene:'secretShroud',p:{x:10,y:11},face:'up',owned,equipped:'shroud',worn:true,secrets:{found:['shroud']}});
 assert.ok(walk(s,'up'));advance(s,.95);assert.deepEqual(s.p,{x:10,y:10});assert.equal(s.secrets.quiet,1);return s;
}
function catchOnReload(s){
 const restored=game(progress(s));assert.deepEqual(progress(restored),progress(s));
 use(restored);assert.equal(restored.worn,false);advance(restored,1.4);
 assert.ok(restored.events.some(e=>e.type==='secretCaught'));return restored;
}

test('the real first alcove becomes the existing saved checkpoint and survives reloading from its corridor',()=>{
 let s=firstRefuge();assert.deepEqual(s.checkpoint,{x:10,y:10});s=game(progress(s));
 for(const face of ['right','right']){assert.ok(walk(s,face));advance(s,.22);}
 assert.deepEqual(s.p,{x:12,y:10});const before=progress(s),restored=catchOnReload(s);
 assert.deepEqual(restored.p,{x:10,y:10});assert.deepEqual(restored.checkpoint,{x:10,y:10});
 assert.equal(restored.secrets.quiet,before.secrets.quiet);assert.equal(restored.hp,before.hp);assert.deepEqual(progress(restored).purse,before.purse);assert.deepEqual(restored.owned,before.owned);
 assert.match(restored.message,/천 문양/);assert.deepEqual(progress(game(progress(restored))),progress(restored));
});

test('a revisit to an earlier alcove saves that real refuge instead of inferring the farthest completed mark',()=>{
 let s=game({v:1,scene:'secretShroud',p:{x:10,y:11},face:'up',owned,equipped:'shroud',worn:true,secrets:{found:['shroud'],quiet:3},checkpoint:{x:14,y:7}});
 assert.ok(walk(s,'up'));advance(s,.3);assert.equal(s.secrets.quiet,3);assert.deepEqual(s.checkpoint,{x:10,y:10});
 s=game(progress(s));for(const face of ['right','right']){assert.ok(walk(s,face));advance(s,.22);}
 const restored=catchOnReload(s);assert.deepEqual(restored.p,{x:10,y:10});assert.equal(restored.secrets.quiet,3);
});

test('entry and unrelated checkpoints do not invent a refuge or move a legacy save on load',()=>{
 for(const checkpoint of [{x:12,y:13},{x:12,y:11},{x:9,y:4},{x:14.5,y:7},{x:99,y:99}]){
  const s=game({v:1,scene:'secretShroud',p:{x:12,y:10},face:'right',owned,equipped:'shroud',checkpoint,secrets:{found:['shroud'],quiet:1}}),before=progress(s);
  assert.deepEqual(s.secretSafe,{x:12,y:13});assert.deepEqual(s.p,{x:12,y:10});advance(s,1.4);
  assert.deepEqual(s.p,{x:12,y:13});assert.equal(s.secrets.quiet,1);assert.equal(s.hp,before.hp);assert.match(s.message,/입구 계단/);
 }
 const other=game({v:1,scene:'hub',p:{x:10,y:10},owned,equipped:'shroud',checkpoint:{x:10,y:10}});assert.deepEqual(other.secretSafe,{x:12,y:13});assert.equal(other.scene,'hub');
});
