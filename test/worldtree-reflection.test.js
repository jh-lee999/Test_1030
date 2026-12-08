import test from 'node:test';
import assert from 'node:assert/strict';
import {reflectionComposition,reflectionLandmarks,fitReflection,reflectionNoticeZones} from '../worldtree-reflection-view.js';
import {noticePosition} from '../worldtree-notice-space.js';
import {game,use,progress} from '../worldtree-journey.js';

const controls=(w,h,touch=true)=>({hud:{left:16,right:208,top:16,bottom:108,width:192},start:{left:w-89,right:w-16,top:16,bottom:58,width:73},
 ...(touch?{pad:{left:16,right:130,top:h-122,bottom:h-14,width:114},thumb:{left:w-176,right:w-16,top:h-70,bottom:h-14,width:160}}:{})});
const scene=id=>({scene:id,focus:true,owned:['staff','bow','sword','rope','shroud','crown'],court:{glass:id==='palaceGarden',carriage:19},clock:0});
const overlap=(a,b)=>a.left<b.right-1e-4&&a.right>b.left+1e-4&&a.top<b.bottom-1e-4&&a.bottom>b.top+1e-4;
const screen=(r,f)=>({left:(r.left-f.left)*f.tile,right:(r.right-f.left)*f.tile,top:(r.top-f.top)*f.tile,bottom:(r.bottom-f.top)*f.tile});

test('both reflection rooms fit the whole source, player, panes and real light lanes around actual controls',()=>{
 for(const id of ['sunPorch','palaceGarden'])for(const [w,h,touch]of [[412,785,true],[568,320,true],[785,412,true],[360,740,true],[430,932,true],[960,640,false]]){
  const s=scene(id),p=id==='sunPorch'?{x:13,y:8}:{x:17,y:10},c=controls(w,h,touch),space={viewport:{width:w,height:h},controls:c};
  const base={tile:Math.max(w/25,h/17,Math.min(w/7.7,h/7.9,Math.max(w/15,h/10.3))),left:0,top:0};
  const shot=reflectionComposition(s,p),frame=fitReflection(base,space,shot);assert.ok(frame.tile>0&&frame.tile<=base.tile);
  for(const b of shot.landmarks){
   const r=screen(b,frame);assert.ok(r.left>=12-1e-4&&r.top>=12-1e-4&&r.right<=w-12+1e-4&&r.bottom<=h-12+1e-4,id+' '+w+' '+b.id+' in frame');
   assert.ok(!Object.values(c).some(c=>overlap(r,c)),id+' '+w+' '+b.id+' clear controls');
  }
 }
});
test('a free view keeps its exact scale and pan; ordinary walking and aiming away from the inlay keep normal framing',()=>{
 const s=scene('palaceGarden'),p={x:17,y:10},base={tile:40,left:10,top:1},space={viewport:{width:960,height:640},controls:{}};
 assert.deepEqual(fitReflection(base,space,reflectionComposition(s,p)),base);
 assert.equal(reflectionComposition({...s,focus:false},p),null);assert.equal(reflectionComposition(s,{x:14,y:10}),null);assert.equal(reflectionComposition({...s,scene:'hub'},p),null);
 assert.equal(fitReflection(base,space,null),base);
});
test('raising the real crown again after either window is complete cannot reopen its camera, while the unfinished split still frames its route',()=>{
 const owned=['staff','bow','sword','rope','shroud','crown'];
 for(const [id,p,court,active]of [
  ['sunPorch',{x:13,y:8},{glass:false},true],
  ['sunPorch',{x:13,y:8},{glass:true},false],
  ['palaceGarden',{x:17,y:10},{glass:false},false],
  ['palaceGarden',{x:17,y:10},{glass:true,east:true,north:false,carriage:19},true],
  ['palaceGarden',{x:17,y:10},{glass:true,east:true,north:true,carriage:20},false]
 ]){
  const s=game({v:1,scene:id,p,owned,equipped:'crown',court});assert.ok(use(s));
  const saved=JSON.stringify(progress(s));assert.equal(!!reflectionComposition(s,s.p),active);
  assert.equal(JSON.stringify(progress(s)),saved);
 }
});
test('reflection notices leave the actual incoming, outgoing and misaligned split light readable',()=>{
 const s=scene('palaceGarden'),p={x:17,y:10},c=controls(568,320),space={viewport:{width:568,height:320},controls:c};
 const f=fitReflection({tile:40.5,left:11,top:2},space,reflectionComposition(s,p));
 const zones=reflectionNoticeZones(s,p);assert.ok(zones.some(z=>z.x<19.5&&z.x+z.w>19.5&&z.y<8&&z.y+z.h>8),'the actual misaligned northbound branch has space');
 const obstacles=[...Object.values(c).map(r=>({x:r.left,y:r.top,w:r.right-r.left,h:r.bottom-r.top,fixed:true})),...reflectionLandmarks(s,p).map(r=>{const v=screen(r,f);return {x:v.left,y:v.top,w:v.right-v.left,h:v.bottom-v.top};})];
 const note=noticePosition({w:186,h:35},{x:12,y:12,w:544,h:296},obstacles,{x:168,y:142});assert.ok(note);
 for(const r of obstacles)assert.ok(!overlap({left:note.x,top:note.y,right:note.x+note.w,bottom:note.y+note.h},{left:r.x,top:r.y,right:r.x+r.w,bottom:r.y+r.h}));
 assert.deepEqual(reflectionNoticeZones({...s,focus:false},p),[]);
});
test('camera and notice observations do not rotate the crown, advance light or alter saved progress',()=>{
 const s=game({v:1,scene:'palaceGarden',p:{x:17,y:10},owned:['staff','bow','sword','rope','shroud','crown'],equipped:'crown',court:{glass:true,carriage:19}});assert.ok(use(s));
 const saved=JSON.stringify(progress(s)),clock=s.clock,events=JSON.stringify(s.events),face=s.face;
 for(let i=0;i<20;i++){reflectionNoticeZones(s,s.p);fitReflection({tile:40.5,left:11,top:2},{viewport:{width:568,height:320},controls:controls(568,320)},reflectionComposition(s,s.p));}
 assert.equal(JSON.stringify(progress(s)),saved);assert.equal(JSON.stringify(s.events),events);assert.equal(s.clock,clock);assert.equal(s.face,face);assert.equal(s.ray,null);
});
