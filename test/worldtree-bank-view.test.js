import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,position,nearby,use,walk,tick} from '../worldtree-journey.js';
import {bankComposition,fitBank,bankNoticeZones} from '../worldtree-bank-view.js';
import {duelClear,advanceDuelView} from '../worldtree-duel-view.js';
import {unobstructedFrame,framingOffset,roomComposition} from '../worldtree-framing.js';

const crossings=[['gallery',9,13,8],['freightCut',10,14,5],['falls',11,15,6],['falls',11,15,10],['emberway',10,14,7]];
const state=(scene,x,y,face)=>game({v:1,scene,p:{x,y},face,owned:['staff','bow'],equipped:'bow',...(scene==='emberway'?{
 owned:['staff','bow','sword','rope','shroud','crown'],veil:{stitches:3,hemmed:true,reached:true,latch:true},court:{glass:true,procession:true},witch:{ties:['rootspan']},root:{altar:true,shown:true,cooled:true,crossed:x>=14}
}:{})});
function space(w,h,touch){
 const controls={hud:{left:10,right:201,top:16,bottom:94,width:191},start:{left:w-82,right:w-10,top:16,bottom:58,width:72}};
 if(touch)Object.assign(controls,{pad:{left:10,right:135,top:h-140,bottom:h-14,width:125},thumb:{left:w-176,right:w-10,top:h-70,bottom:h-14,width:166},inspect:{left:w-158,right:w-10,top:h-123,bottom:h-84,width:148}});
 return unobstructedFrame(w,h,controls);
}
function base(w,h,p){
 const tile=Math.max(w/25,h/17,Math.min(w/7.7,h/7.9,Math.max(w/15,h/10.3)));
 return {tile,left:Math.max(0,Math.min(25-w/tile,p.x+.5-w/tile/2)),top:Math.max(0,Math.min(17-h/tile,p.y-.35-h/tile/2))};
}

test('both real banks are visible at the original scale, clear of equipment and touch controls',()=>{
 for(const[scene,west,east,y]of crossings)for(const[x,face]of [[west,'right'],[east,'left']]){
  const s=state(scene,x,y,face),c=bankComposition(s,s.p);
  assert.equal(nearby(s)?.kind,'jumpBank');assert.equal(roomComposition(s,s.p).id,'bow-bank');
  for(const[w,h,touch]of [[960,640,false],[412,785,true],[568,320,false],[568,320,true],[360,740,true],[785,412,true]]){
   const sp=space(w,h,touch),normal=base(w,h,s.p),frame=fitBank(normal,sp,c);
   assert.equal(frame.tile,normal.tile,'pan before changing the close scale');
   assert.ok(duelClear(frame,sp,c,12-1e-5,8-1e-5),'departure and landing clear every measured control');
   assert.equal(fitBank(normal,sp,c,frame),frame,'a valid established view stays still');
  }
 }
});

test('the preview uses the real E interaction even with the staff selected and never changes simulation or progress',()=>{
 for(const[scene,west,,y]of crossings){
  const s=state(scene,west,y,'right');s.equipped='staff';
  const before=structuredClone(s),saved=progress(s);
  for(let n=0;n<20;n++)assert.ok(bankComposition(s,position(s)));
  assert.deepEqual(s,before);assert.deepEqual(progress(s),saved);
  assert.equal(bankComposition({...s,owned:['staff']},s.p),null);
  if(scene!=='emberway')assert.equal(bankComposition({...s,face:'up'},s.p),null);
  assert.equal(bankComposition({...s,scene:'hub'},s.p),null);
 }
 const s=state('gallery',9,8,'right');s.latches.add('practice');
 assert.equal(bankComposition(s,s.p),null,'an extended walkable bridge needs no jump view');
});

test('the final white lips are visible one deliberate approach step before turning toward the gap, without inventing an action',()=>{
 for(const[x,y,face]of [[10,8,'up'],[9,7,'right'],[14,8,'up'],[15,7,'left']]){
  const s=state('emberway',x,y,face),before=structuredClone(s),saved=progress(s),shot=bankComposition(s,position(s));
  assert.equal(shot.id,'bow-bank');assert.notEqual(nearby(s)?.kind,'jumpBank','the preview is not an auto-turn or an E action');
  const zones=bankNoticeZones(s,position(s));
  for(const lipX of [10.5,14.5])assert.ok(zones.some(b=>lipX>=b.x&&lipX<=b.x+b.w&&7.5>=b.y&&7.5<=b.y+b.h),'both painted white lips stay clear of dialogue and result cards');
  assert.deepEqual(s,before);assert.deepEqual(progress(s),saved);
 }
 for(const[x,y,face]of [[10,9,'up'],[9,8,'right'],[10,8,'down'],[14,6,'up'],[14,7,'right'],[10,7,'left']]){
  const s=state('emberway',x,y,face);assert.equal(bankComposition(s,position(s)),null);assert.deepEqual(bankNoticeZones(s,position(s)),[]);
 }
});

test('a normal step onto the bank begins the preview before arrival without changing the actual step',()=>{
 const s=state('gallery',14,8,'left');assert.ok(walk(s,'left'));
 assert.ok(s.motion);const before=structuredClone(s),c=bankComposition(s,position(s));
 const landing=c.landmarks.find(b=>b.id==='landing');assert.equal((landing.left+landing.right)/2,9.5,'the larger sprite still reserves the real west-bank tile');assert.deepEqual(s,before);
 while(s.motion)tick(s,.02);assert.deepEqual(s.p,{x:13,y:8});
 assert.equal(bankComposition(s,position(s)).key,c.key);
});

test('all four real dash steps keep the same departure and landing, and safely return to ordinary following',()=>{
 for(const[scene,west,east,y]of crossings)for(const[x,face,to]of [[west,'right',east],[east,'left',west]])for(const dt of [1/120,1/60,1/30]){
  const s=state(scene,x,y,face),sp=space(412,785,true),normal=base(412,785,s.p),c=bankComposition(s,s.p),target=fitBank(normal,sp,c);
  // This camera/empty-crossing invariant excludes occupied-bank combat,
  // which has its own touchdown, recoil and finisher integration coverage.
  s.foes=[];
  let view=target,fit=target,steps=0;assert.ok(use(s));assert.ok(s.leap);assert.equal(Math.abs(s.motion.to.x-x),1);
  while(s.motion){
   const before=structuredClone(s),shot=bankComposition(s,position(s));
   assert.ok(shot);assert.equal(shot.key,c.key);
   assert.deepEqual(shot.landmarks.slice(1),c.landmarks.slice(1));
   fit=fitBank(base(412,785,position(s)),sp,shot,fit);assert.equal(fit,target);
   view=advanceDuelView(view,fit,dt,sp,shot);assert.ok(duelClear(view,sp,{landmarks:shot.liveLandmarks},8-1e-5,4-1e-5));
   assert.deepEqual(s,before);tick(s,dt);steps++;assert.ok(steps<100);
  }
  assert.deepEqual(s.p,{x:to,y});assert.equal(s.leap,null);assert.equal(s.dashLeft,0);
  assert.equal(bankComposition(s,s.p),null);
  const landing=base(412,785,s.p),old={ratio:view.tile/landing.tile,x:view.left-landing.left,y:view.top-landing.top};
  assert.deepEqual(framingOffset(old,landing,landing,0),old,'pausing cannot advance the return pan');
  let offset=old;for(let t=0;t<1;t+=dt)offset=framingOffset(offset,landing,landing,dt);
  assert.ok(Math.abs(offset.x)<.001&&Math.abs(offset.y)<.001);
 }
});

test('an immediate dash can ease from the former portrait view while its live figure stays clear',()=>{
 for(const[scene,west,east,y]of crossings)for(const[x,face]of [[west,'right'],[east,'left']]){
  const s=state(scene,x,y,face),sp=space(412,785,true),normal=base(412,785,s.p);let view=normal,fit=null;
  assert.ok(use(s));
  while(s.motion){
   const shot=bankComposition(s,position(s));fit=fitBank(base(412,785,position(s)),sp,shot,fit);
   view=advanceDuelView(view,fit,1/60,sp,shot);
   assert.ok(duelClear(view,sp,{landmarks:shot.liveLandmarks},8-1e-5,4-1e-5));tick(s,1/60);
  }
 }
});
