import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,position,walk,tick} from '../worldtree-journey.js';
import {duelComposition,fitDuel,duelClear,advanceDuelView} from '../worldtree-duel-view.js';

// Model views cover real battle positions, plus deliberate far-corner cases.
// Earned saves and actual source alpha are checked separately in the browser.
const owned=['staff','bow','sword','rope','shroud','crown'];
function battle(){return game({v:1,scene:'heartwell',p:{x:12,y:13},owned,witch:{ties:['rootspan']},court:{glass:true,procession:true},root:{altar:true,shown:true,cooled:true,crossed:true}});}
function space(w,h,touch=true,inspect=false){
 const controls={hud:{left:16,right:208,top:16,bottom:108,width:192},start:{left:w-89,right:w-16,top:16,bottom:58,width:73},boss:{left:w-180,right:w-16,top:64,bottom:88,width:164}};
 if(touch)Object.assign(controls,{pad:{left:16,right:130,top:h-122,bottom:h-14,width:114},thumb:{left:w-176,right:w-16,top:h-70,bottom:h-14,width:160}});
 if(inspect)controls.inspect={left:w-240,right:w-16,top:h-160,bottom:h-120,width:224};
 return {viewport:{width:w,height:h},controls};
}
const view=(w,h)=>({tile:Math.max(w/25,h/17,Math.min(w/7.7,h/7.9,Math.max(w/15,h/10.3))),left:0,top:0});
test('the full combat figures and ground tells fit six viewports, all perches, entry and far corners',()=>{
 for(const[w,h,touch]of [[568,320,true],[412,785,true],[360,740,true],[430,932,true],[785,412,true],[960,640,false]]){
  const s=battle(),base=view(w,h);
  for(const bp of [{x:12,y:6},{x:9,y:7},{x:15,y:7}])for(const p of [{x:12,y:13},{x:12,y:10},{x:12,y:7},{x:9,y:10},{x:6,y:9},{x:18,y:10}]){
   s.uros.p=bp;s.uros.phase='rain';s.uros.marks=[{x:p.x,y:p.y,fire:1,fell:false}];
   const comp=duelComposition(s,p),at=fitDuel(base,space(w,h,touch),comp);
   assert.ok(duelClear(at,space(w,h,touch),comp),w+'x'+h+' '+JSON.stringify({bp,p}));assert.ok(at.tile<=base.tile);
  }
 }
});
test('the committed floating path fits without pose pumping, and closing in retains the established scale',()=>{
 const s=battle(),sp=space(568,320),base=view(568,320),p={x:12,y:10};
 s.uros.phase='float';s.uros.from={x:12,y:6};s.uros.to={x:9,y:7};s.uros.since=0;s.uros.until=.79;
 const first=fitDuel(base,sp,duelComposition(s,p));
 for(const clock of [0,.1,.3,.5,.79]){s.clock=clock;const c=duelComposition(s,p);assert.ok(duelClear(first,sp,c));assert.deepEqual(fitDuel(base,sp,c,first),first);}
 s.uros.phase='open';s.uros.p={x:9,y:7};s.uros.from=null;s.uros.to=null;
 const closing=duelComposition(s,{x:9,y:8}),closedView=fitDuel(base,sp,closing,first);assert.equal(closedView.tile,first.tile);assert.ok(duelClear(closedView,sp,closing));
});
test('the actual thrown fork and contextual action reserve space without saving or advancing combat',()=>{
 const s=battle();s.uros.phase='forkGround';s.uros.pin={origin:{x:9,y:7},at:{x:10,y:10},hooked:true,posts:[{x:8,y:9}]};
 s.uros.marks=[];const before=JSON.stringify(s),saved=JSON.stringify(progress(s));
 for(const[w,h]of [[568,320],[412,785]]){
  const sp=space(w,h,true,true),c=duelComposition(s,{x:9,y:10}),v=fitDuel(view(w,h),sp,c);
  assert.ok(c.landmarks.some(b=>b.id==='fork'));assert.ok(duelClear(v,sp,c));
 }
 assert.equal(JSON.stringify(s),before);assert.equal(JSON.stringify(progress(s)),saved);
 const base=view(568,320);assert.equal(duelComposition({...s,scene:'hub'},s.p),null);assert.equal(fitDuel(base,space(568,320),null),base);
});
test('a newly committed relocation does not teleport the camera before the boss moves',()=>{
 for(const[w,h]of [[568,320],[412,785]])for(const dt of [1/30,1/60,1/120]){
  const s=battle(),p={x:12,y:10},sp=space(w,h),base=view(w,h);
  let comp=duelComposition(s,p),target=fitDuel(base,sp,comp),at=target;
  s.uros.phase='float';s.uros.from={x:12,y:6};s.uros.to={x:9,y:7};s.uros.since=0;s.uros.until=.79;
  comp=duelComposition(s,p);target=fitDuel(base,sp,comp,target);
  const paused=advanceDuelView(at,target,0,sp,comp);
  for(const k of ['tile','left','top'])assert.ok(Math.abs(paused[k]-at[k])<1e-9,'a paused/newly committed frame stays where it was');
  const anchor=f=>({x:(12.5-f.left)*f.tile,y:(9-f.top)*f.tile});let max=0;
  for(let i=1;i<=Math.ceil(.79/dt);i++){
   s.clock=Math.min(.79,i*dt);comp=duelComposition(s,p);target=fitDuel(base,sp,comp,target);
   const next=advanceDuelView(at,target,dt,sp,comp),a=anchor(at),b=anchor(next);
   assert.ok(duelClear(next,sp,{...comp,landmarks:comp.liveLandmarks},1,0));max=Math.max(max,Math.hypot(a.x-b.x,a.y-b.y));at=next;
  }
  assert.ok(max<24*dt*60,'continuous camera movement: '+w+' dt='+dt+' max='+max);
 }
});
test('a new rain warning around the rounded player tile does not move an already safe camera',()=>{
 for(const[w,h]of [[568,320],[412,785]])for(const p of [{x:12,y:10},{x:12.48,y:9.52}]){
  const s=battle(),sp=space(w,h),base=view(w,h),before=fitDuel(base,sp,duelComposition(s,p));
  s.uros.phase='rain';s.uros.marks=[-1,0,1].map(dy=>({x:Math.round(p.x),y:Math.round(p.y)+dy,fire:1,fell:false}));
  const after=duelComposition(s,p);assert.ok(duelClear(before,sp,after));assert.deepEqual(fitDuel(base,sp,after,before),before);
 }
});
test('walking toward the stump plans each real step without jumping around the actual central boss bar',()=>{
 // Explicit model route; the matching earned native route is checked separately.
 const w=960,h=640,sp={viewport:{width:w,height:h},controls:{hud:{left:16,right:233,top:16,bottom:102,width:217},
  start:{left:871.46875,right:944,top:16,bottom:48,width:72.53125},boss:{left:402.5,right:557.5,top:9,bottom:32.59375,width:155}}};
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const base=(p,bp)=>{
  const tile=64,vw=w/tile,vh=h/tile,cx=p.x+.5+clamp((bp.x-p.x)*.25,-vw*.15,vw*.15),cy=p.y-.35+clamp((bp.y-p.y)*.32,-vh*.22,vh*.16);
  return {tile,left:clamp(cx-vw/2,0,25-vw),top:clamp(cy-vh/2,0,17-vh)};
 };
 const anchor=f=>({x:(12.5-f.left)*f.tile,y:(9-f.top)*f.tile});
 for(const dt of [1/30,1/60,1/120]){
  const s=battle();s.p={x:9,y:8};let at,fit,max=0,n=0;const steps=['down','down','down','left','left'];
  for(let i=0;i<Math.ceil(1.5/dt);i++){
   if(!s.motion&&n<steps.length)assert.ok(walk(s,steps[n++]));
   const saved=JSON.stringify(progress(s)),p=position(s),c=duelComposition(s,p);fit=fitDuel(base(p,s.uros.p),sp,c,fit);
   const next=advanceDuelView(at,fit,dt,sp,c);
   if(at){const a=anchor(at),b=anchor(next);max=Math.max(max,Math.hypot(a.x-b.x,a.y-b.y));}
   assert.ok(duelClear(next,sp,{...c,landmarks:c.liveLandmarks},1,0));assert.equal(JSON.stringify(progress(s)),saved);at=next;tick(s,dt);
  }
  assert.deepEqual(s.p,{x:7,y:11});assert.ok(max<24*dt*60,'continuous committed walking at '+dt+': '+max);
 }
});
