import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress} from '../worldtree-journey.js';
import {spanComposition,fitSpan} from '../worldtree-span-view.js';
import {framingOffset} from '../worldtree-framing.js';

const ready={v:1,scene:'rootLift',p:{x:13,y:8},owned:['staff','bow','sword','rope','shroud','crown'],
 witch:{ties:['rootspan']},court:{glass:true,procession:true},root:{altar:true,shown:true,cooled:true}};
function space(w,h,touch){
 const controls={hud:{left:10,right:220,top:16,bottom:110,width:210},start:{left:w-82,right:w-10,top:16,bottom:58,width:72}};
 if(touch)Object.assign(controls,{pad:{left:10,right:135,top:h-140,bottom:h-14,width:125},thumb:{left:w-176,right:w-10,top:h-70,bottom:h-14,width:166}});
 return {viewport:{width:w,height:h},controls};
}
function view(w,h,p){const tile=Math.max(w/25,h/17,Math.min(w/7.7,h/7.9,Math.max(w/15,h/10.3)));return {tile,left:Math.max(0,Math.min(25-w/tile,p.x+.5-w/tile/2)),top:Math.max(0,Math.min(17-h/tile,p.y-.35-h/tile/2))};}
function clear(frame,sp,c){
 for(const b of c.landmarks){
  const r={left:(b.left-frame.left)*frame.tile,right:(b.right-frame.left)*frame.tile,top:(b.top-frame.top)*frame.tile,bottom:(b.bottom-frame.top)*frame.tile};
  assert.ok(r.left>=12-1e-6&&r.right<=sp.viewport.width-12+1e-6&&r.top>=12-1e-6&&r.bottom<=sp.viewport.height-12+1e-6,b.id+' in viewport');
  for(const q of Object.values(sp.controls))assert.ok(!(r.left<q.right+8-1e-6&&r.right>q.left-8+1e-6&&r.top<q.bottom+8-1e-6&&r.bottom>q.top-8+1e-6),b.id+' clear controls');
 }
}
test('the crossing keeps Butter and the close patrol clear of five control layouts without changing the normal maximum scale',()=>{
 const s=game(ready);
 for(const[w,h,touch]of [[960,640,false],[412,785,true],[568,320,false],[568,320,true],[360,740,true]])for(const p of [{x:12,y:8},{x:13,y:8},{x:14,y:8},{x:15,y:8},{x:16,y:8},{x:17,y:7}]){
  const c=spanComposition(s,p),sp=space(w,h,touch),base=view(w,h,p),frame=fitSpan(base,sp,c);
  assert.ok(c?.landmarks.some(b=>b.id==='root-scout'));clear(frame,sp,c);
  assert.ok(frame.tile<=base.tile&&frame.tile>=base.tile*.74-1e-6);
 }
});
test('a committed patrol step uses one stable envelope and a paused camera cannot pan ahead of it',()=>{
 const s=game(ready),e=s.foes.find(e=>e.kind==='drone'),base=view(412,785,s.p),sp=space(412,785,true);
 e.phase='step';e.to={x:17,y:8};e.since=0;e.until=.34;
 const first=spanComposition(s,s.p),frame=fitSpan(base,sp,first);
 for(const clock of [0,.1,.2,.34]){s.clock=clock;const c=spanComposition(s,s.p);assert.deepEqual(c,first);assert.deepEqual(fitSpan(base,sp,c),frame);clear(frame,sp,c);}
 assert.deepEqual(framingOffset({ratio:1,x:0,y:0},base,frame,0),{ratio:1,x:0,y:0});
});
test('the special view is limited to the opened, occupied crossing and observation preserves all simulation and saved state',()=>{
 const s=game(ready),saved=progress(s),before=structuredClone(s);
 for(let i=0;i<20;i++)fitSpan(view(412,785,s.p),space(412,785,true),spanComposition(s,s.p));
 assert.deepEqual(s,before);assert.deepEqual(progress(s),saved);
 assert.equal(spanComposition({...s,scene:'hub'},s.p),null);assert.equal(spanComposition(s,{x:4,y:10}),null);
 assert.equal(spanComposition({...s,witch:{...s.witch,ties:new Set()}},s.p),null);
 assert.equal(spanComposition({...s,foes:[]},s.p),null);
 const base=view(960,640,s.p);assert.equal(fitSpan(base,space(960,640,false),null),base);
});
