import test from 'node:test';
import assert from 'node:assert/strict';
import {roomComposition,fitComposition,framingOffset,unobstructedFrame,stableMobileFrame,fitExploration} from '../worldtree-framing.js';
import {BUTTER_SCALE,butterBounds} from '../worldtree-actor-density.js';
import {duelClear} from '../worldtree-duel-view.js';

const state=(scene,extra={})=>({scene,owned:['staff','bow','sword','rope'],veil:{stitches:0,hemmed:false,latch:false},thread:null,...extra});
test('mobile zoom holds the widest view through repeated approach, action and recovery targets',()=>{
 for(const dt of [1/120,1/60,1/30,.1]){
  let old=stableMobileFrame(null,{tile:46,left:3,top:1},360,640,dt);
  for(const wanted of [32,46,28,43,40,46])for(let t=0;t<1;t+=dt){
   const next=stableMobileFrame(old,{tile:wanted,left:5,top:2},360,640,dt);
   assert.ok(next.tile<=old.tile+1e-8,'no automatic zoom-in inside the room');
   assert.ok(next.tile>=old.tile*Math.exp(-2.5*dt)-1e-8,'no abrupt scale cut');
   assert.ok(Math.abs(next.left+360/(2*next.tile)-(5+360/(2*wanted)))<1e-8);
   old=next;
  }
  assert.equal(old.tile,28);
  const paused=stableMobileFrame(old,{tile:20,left:5,top:2},360,640,0);assert.equal(paused.tile,old.tile);
  assert.equal(stableMobileFrame(null,{tile:38,left:2,top:0},568,320,dt).tile,38,'a new viewport gets a fresh fit');
 }
});
test('ordinary touch arrivals keep the whole player above or between measured controls without changing scale or world position',()=>{
 for(const [w,h,controls]of [
  [360,640,{hud:{bottom:100},start:{bottom:58},pad:{width:136,right:146,top:488},thumb:{left:206}}],
  [568,320,{hud:{left:16,right:208,bottom:108},start:{left:479},pad:{width:120,right:130,top:198},thumb:{left:392}}]
 ])for(const p of [{x:2,y:3},{x:12,y:3},{x:22,y:3},{x:2,y:14},{x:12,y:14},{x:22,y:14}]){
  const before={...p},space=unobstructedFrame(w,h,controls),tile=Math.min(w/7.7,h/7.9),base={tile,left:Math.max(0,Math.min(25-w/tile,p.x+.5-w/tile/2)),top:Math.max(0,Math.min(17-h/tile,p.y-.35-h/tile/2))};
  const frame=fitExploration(base,space,p),b=butterBounds(p),ceiling=Math.max(space.top,(space.header?.bottom??space.top-8)+8);
  assert.equal(frame.tile,base.tile);assert.deepEqual(p,before);
  assert.ok((b.left-frame.left)*tile>=space.left-1e-7);assert.ok((b.right-frame.left)*tile<=space.right+1e-7);
  assert.ok((b.top-frame.top)*tile>=ceiling-1e-7);assert.ok((b.bottom-frame.top)*tile<=space.bottom+1e-7);
  assert.equal(fitExploration(frame,space,p),frame,'already safe follow framing stays unchanged');
 }
});
test('ordinary follow preserves desktop framing, stays finite on an impossible tiny corridor and does not add zoom oscillation',()=>{
 const base={tile:46,left:5,top:2},p={x:12,y:14};assert.equal(fitExploration(base,unobstructedFrame(960,640),p),base);
 const narrow=unobstructedFrame(320,180,{hud:{bottom:95},start:{left:240},pad:{width:136,right:146,top:44},thumb:{left:160}});assert.equal(fitExploration(base,narrow,p),base);
 const space=unobstructedFrame(360,640,{hud:{bottom:100},start:{bottom:58},pad:{width:136,right:146,top:488},thumb:{left:206}});let previous=null;
 for(let t=0;t<3;t+=1/60){
  const at={x:12,y:14-Math.min(t*3,4)},wanted={tile:46,left:8.5,top:3.3},view=stableMobileFrame(previous,wanted,360,640,1/60),safe=fitExploration(view,space,at);
  assert.equal(safe.tile,46);assert.ok(Number.isFinite(safe.left)&&Number.isFinite(safe.top));assert.ok((butterBounds(at).bottom-safe.top)*safe.tile<=space.bottom+1e-7);previous={...view,...safe};
 }
});
test('context framing fits the room bounds inside measured control space, including a view taller than the room',()=>{
 const sizes=[
  [412,785,{hud:{bottom:108},start:{bottom:58},pad:{width:126,right:135,top:645},thumb:{left:243}}],
  [785,412,{hud:{bottom:108},start:{left:695},pad:{width:114,right:130,top:290},thumb:{left:609}}],
  [960,640,{hud:{bottom:100},start:{bottom:48}}]
 ];
 for(const [w,h,controls] of sizes){
  const space=unobstructedFrame(w,h,controls),base={tile:Math.max(w/15,h/17,Math.min(w/7.7,h/7.9)),left:0,top:0};
  for(const [s,p] of [[state('watchmere',{owned:['staff','bow','sword','rope','shroud']}),{x:3,y:9}],[state('watchmere',{owned:['staff','bow','sword','rope','shroud']}),{x:7,y:9}],[state('loomhouse'),{x:5,y:12}],[state('loomhouse',{thread:[{x:10,y:9}]}),{x:10,y:9}]]){
   const shot=roomComposition(s,p),frame=fitComposition(base,space,shot),b=shot.box;
   assert.ok(frame.tile>0&&frame.tile<=base.tile);
   assert.ok((b.left-frame.left)*frame.tile>=space.left-1e-7);
   assert.ok((b.right-frame.left)*frame.tile<=space.right+1e-7);
   assert.ok((b.top-frame.top)*frame.tile>=space.top-1e-7);
   assert.ok((b.bottom-frame.top)*frame.tile<=space.bottom+1e-7);
   if(w===412&&s.scene==='watchmere'&&p.x===3){
    assert.ok(frame.tile*BUTTER_SCALE>=base.tile*.8,'the displayed hero stays close instead of pulling all three sentinels into a distant overview');
    assert.ok(h/frame.tile>17,'portrait framing can extend beyond the fixed map without forcing a zoom-in');
   }
  }
 }
});
test('the shroud crossing gradually reveals the farther eye while keeping the barrier and open southern fork visible',()=>{
 const s=state('watchmere',{owned:['staff','bow','sword','rope','shroud']}),before=JSON.stringify(s);
 const entrance=roomComposition(s,{x:3,y:9}),near=roomComposition(s,{x:7,y:9});
 assert.ok(entrance.box.right<12,'the far eye is not forced into the western arrival');
 assert.ok(entrance.box.bottom>=14&&entrance.box.left<=5.5);
 assert.ok(near.box.right>=14.1&&near.box.top<=5.1,'the whole first eye comes into view near the fork');
 let last=roomComposition(s,{x:4.5,y:9});
 for(let x=4.51;x<=6.5;x+=.01){
  const next=roomComposition(s,{x,y:9});assert.ok(Math.abs(next.box.right-last.box.right)<.02);last=next;
 }
 assert.equal(JSON.stringify(s),before);
 assert.equal(roomComposition(s,{x:11,y:9}),null);
 assert.equal(roomComposition(state('watchmere',{veil:{latch:true}}),{x:3,y:9}),null);
});
test('before the shroud the real southern sign and road fit with the whole hero close on the main approach',()=>{
 const s=state('watchmere'),before=JSON.stringify(s);
 for(const [w,h,controls]of [
  [360,640,{hud:{left:10,right:200,bottom:108,width:190},start:{left:279,right:350,bottom:58,width:71},pad:{left:10,right:146,top:488,bottom:630,width:136},thumb:{left:206,right:350,top:488,bottom:630,width:144}}],
  [568,320,{hud:{left:16,right:208,top:16,bottom:108,width:192},start:{left:479.46875,right:552,top:16,bottom:58,width:72.53125},pad:{left:16,right:154,top:168,bottom:306,width:138},thumb:{left:396,right:552,top:174,bottom:306,width:156}}],
  [960,640,{hud:{left:16,right:208,bottom:108,width:192},start:{left:873,right:944,bottom:58,width:71}}]
 ])for(const p of [{x:3,y:9},{x:5,y:9},{x:5,y:12},{x:5,y:13}]){
  const tile=Math.max(w/25,h/17,Math.min(w/7.7,h/7.9,Math.max(w/15,h/10.3)));
  const shot=roomComposition(s,p),space=unobstructedFrame(w,h,controls),base={tile,left:0,top:0},frame=fitComposition(base,space,shot);
  assert.equal(shot.id,'watch-approach');
  if(w===568)assert.ok(frame.tile>=tile*.9-1e-7,'the measured low-screen controls can require at most ten percent more room');
  else assert.equal(frame.tile,tile);
  const sign=shot.landmarks.find(b=>b.id==='workshop-sign'),road=shot.landmarks.find(b=>b.id==='workshop-road');
  assert.ok(sign.left<6&&sign.right>7&&sign.top<12&&sign.bottom>12);
  assert.ok(road.left<5&&road.right>6&&road.top<14&&road.bottom>14);
  for(const b of shot.landmarks){
   const r={left:(b.left-frame.left)*frame.tile,right:(b.right-frame.left)*frame.tile,top:(b.top-frame.top)*frame.tile,bottom:(b.bottom-frame.top)*frame.tile};
   assert.ok(r.left>=10-1e-5&&r.right<=w-10+1e-5&&r.top>=10-1e-5&&r.bottom<=h-10+1e-5);
   assert.ok(!Object.values(space.controls).filter(c=>c?.width>0).some(c=>r.left<c.right+8-1e-5&&r.right>c.left-8+1e-5&&r.top<c.bottom+8-1e-5&&r.bottom>c.top-8+1e-5));
  }
 }
 assert.equal(JSON.stringify(s),before);
});
test('an early exploration frame includes only nearby cloth or road cues, then retires with the opened marsh gate',()=>{
 const s=state('watchmere'),north=roomComposition(s,{x:4,y:5}),cloth=roomComposition(s,{x:9,y:9});
 assert.equal(north.landmarks.length,1,'a distant southern road does not make a northern detour shrink');
 assert.ok(cloth.landmarks.some(b=>b.id==='cloth'));assert.ok(!cloth.landmarks.some(b=>b.id==='workshop-road'),'the already passed fork does not pull the view back');
 assert.equal(roomComposition(state('watchmere',{veil:{latch:true}}),{x:3,y:9}),null);
 assert.equal(roomComposition(s,{x:11,y:9}),null);
});
test('loom framing follows the actual secured seam and stops overriding the camera after receiving the shroud',()=>{
 const s=state('loomhouse'),before=JSON.stringify(s);
 const entry=roomComposition(s,{x:5,y:12});assert.ok(entry.box.right>=12.5&&entry.box.left<5);
 assert.equal(JSON.stringify(s),before);
 const next=roomComposition(state('loomhouse',{veil:{stitches:1},thread:[{x:12,y:7}]}),{x:12,y:7});
 assert.ok(next.box.right>=16.5&&next.box.bottom>=11.3,'both remaining needle mouths fit after the first stitch');
 const hem=roomComposition(state('loomhouse',{veil:{stitches:3,hemmed:true}}),{x:17,y:8});
 assert.ok(hem.box.right>=20.4&&hem.box.top<=7.25,'the repaired cloth and its holder remain in view');
 assert.equal(roomComposition(state('loomhouse',{owned:['staff','bow','sword','rope','shroud']}),{x:17,y:8}),null);
 const base={tile:53,left:3,top:1};assert.equal(fitComposition(base,{},null),base);
 assert.equal(roomComposition(state('hub'),{x:12,y:8}),null);
});
test('framing offsets settle across frame rates, pause with the game clock and use the same final composition under reduced motion',()=>{
 const base={tile:50,left:0,top:0},target={tile:40,left:3,top:-1},old={ratio:1,x:0,y:0};
 assert.deepEqual(framingOffset(old,base,target,0),old);
 for(const dt of [1/120,1/30,.1]){
  let value=old;for(let t=0;t<1;t+=dt)value=framingOffset(value,base,target,dt);
  assert.ok(Math.abs(value.ratio-.8)<.0001&&Math.abs(value.x-3)<.001&&Math.abs(value.y+1)<.001);
 }
 assert.deepEqual(framingOffset(old,base,target,.016,true),{ratio:.8,x:3,y:-1});
});
test('a short landscape view uses spare vertical space to keep the player clear of the wider top HUD',()=>{
 const space=unobstructedFrame(568,320,{hud:{left:16,right:208,bottom:108},start:{left:479},pad:{width:114,right:130,top:198},thumb:{left:392}});
 const s=state('loomhouse',{veil:{stitches:1},thread:[{x:12,y:7}]}),shot=roomComposition(s,{x:12,y:7});
 const frame=fitComposition({tile:568/15,left:4,top:0},space,shot);
 assert.ok((7-.55-frame.top)*frame.tile>=116-1e-7,'the full player head clears the HUD with an eight-pixel margin');
 assert.ok(frame.tile>=568/15-.00001,'use spare room before shrinking the character');
 assert.ok((shot.box.bottom-frame.top)*frame.tile<=space.bottom+1e-7);
});
test('the crag encounter keeps the nearby slab and support pair inside real control space without framing the entire shortcut',()=>{
 const foes=[{hp:4,p:{x:10,y:8},kind:'raider',phase:'rest',since:0,until:1},{hp:2,p:{x:9,y:10},kind:'wizard',phase:'rest',since:0,until:1}];
 const s=state('highpass',{trails:{roller:false},clock:0,foes});
 const composition=roomComposition(s,{x:6,y:8});
 assert.equal(composition.context,'crag-pack');
 assert.ok(composition.landmarks.every(b=>b.right<12),'the remote eastern mouth is not forced into this first encounter');
 const space=unobstructedFrame(412,785,{hud:{left:10,right:208,top:16,bottom:108,width:198},start:{left:331,right:402,top:16,bottom:58,width:71},pad:{left:10,right:136,top:645,bottom:775,width:126},thumb:{left:243,right:402,top:643,bottom:775,width:159}});
 const frame=fitComposition({tile:63,left:0,top:0},space,composition);
 assert.ok(frame.tile>55,'keep nearby actors close enough to read');
 assert.ok(duelClear(frame,space,composition),'all complete actor/slab envelopes clear the actual header and touch buttons');
 assert.equal(roomComposition(s,{x:5,y:4}),null);
 assert.equal(roomComposition({...s,trails:{roller:true},foes:[]},{x:10,y:8}),null);
});
test('the northern cloth landing shows its optional cache at the current actor scale, then releases the framing after collection',()=>{
 const s=state('dyeYard',{purse:{caches:new Set()}}),before=JSON.stringify(s),p={x:13,y:5},shot=roomComposition(s,p);
 for(const [w,h,controls] of [
  [412,785,{hud:{left:10,right:200,bottom:108},start:{bottom:58},pad:{width:126,right:135,top:645},thumb:{left:243}}],
  [568,320,{hud:{left:16,right:208,bottom:108},start:{left:479},pad:{width:114,right:130,top:198},thumb:{left:392}}]
 ]){
  const space=unobstructedFrame(w,h,controls),base={tile:w===412?53:568/15,left:10,top:0},frame=fitComposition(base,space,shot);
  assert.equal(frame.tile,base.tile,'shift the view before making the actors smaller');
  assert.ok(frame.top>=0,'keep the ordinary northern map edge outside the play view when all landmarks already clear the header');
  for(const [x,y] of [[12.45,4.1],[14.55,6.2],[17.03,4.15],[18.03,5.0]]){
   assert.ok((x-frame.left)*frame.tile>=space.left&&(x-frame.left)*frame.tile<=space.right);
   assert.ok((y-frame.top)*frame.tile>=space.top&&(y-frame.top)*frame.tile<=space.bottom);
  }
 }
 assert.equal(JSON.stringify(s),before);assert.equal(roomComposition(s,{x:8,y:5}),null);
 s.purse.caches.add('dye-ledge');assert.equal(roomComposition(s,p),null);
});
test('a low touch lake view moves the whole ford beside the header and pad while keeping the sword user above the thumb buttons',()=>{
 const s=state('lake'),p={x:9,y:12},before=JSON.stringify(s),shot=roomComposition(s,p);
 assert.equal(shot.id,'lake-ford');assert.equal(JSON.stringify(s),before);
 for(const [w,h] of [[568,320],[785,412]]){
  const controls={hud:{left:16,right:208,bottom:96},start:{left:w-89,bottom:59},pad:{width:114,right:130,top:h-122},thumb:{left:w-176,top:h-69}};
  const space=unobstructedFrame(w,h,controls),tile=w/15,base={tile,left:p.x+.5-w/tile/2,top:p.y-.35-h/tile/2},frame=fitComposition(base,space,shot);
  assert.equal(frame.tile,tile);
  assert.ok((4-frame.left)*tile>=controls.hud.right+12-1e-7);
  assert.ok((shot.box.right-frame.left)*tile<=w-12+1e-7);
  assert.ok((shot.box.bottom-frame.top)*tile<controls.thumb.top);
 }
 const portrait={tile:53.5,left:3.2,top:4.3},space=unobstructedFrame(412,785,{pad:{width:126,right:135,top:645}});
 assert.deepEqual(fitComposition(portrait,space,shot),portrait,'portrait pan already shows the crossing');
 assert.equal(roomComposition(s,{x:7,y:11}),null);assert.equal(roomComposition(s,{x:11,y:11}),null);
 assert.equal(roomComposition(state('lake',{owned:['staff','bow']}),p),null);
});
