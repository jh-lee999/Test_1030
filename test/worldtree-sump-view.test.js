import test from 'node:test';
import assert from 'node:assert/strict';
import {sumpComposition,sumpNoticeZones,sumpActionLabel} from '../worldtree-sump-view.js';
import {roomComposition,fitComposition,unobstructedFrame} from '../worldtree-framing.js';
import {rootProp,rootDoor} from '../worldtree-roots-art.js';
import {rootsTime,leverRoot} from '../worldtree-roots.js';

const state=(valve='north',extra={})=>({scene:'rootCellar',clock:0,events:[],root:{shown:true,valve,cooled:false,cup:false,...extra}});
test('turning the real valve protects water already committed to the old branch without recalling it or moving the new destination',()=>{
 const s={...state('side'),p:{x:12,y:9},face:'up',revision:0,waterFront:null,nextDrip:0};
 for(let i=0;i<50;i++){s.clock+=.05;rootsTime(s,s.p,.05,()=>{},()=>{});}
 assert.equal(s.waterFront.branch,'side');assert.ok(s.waterFront.p.x<12&&s.waterFront.p.y===6);
 assert.ok(leverRoot(s,()=>{}));assert.equal(s.root.valve,'north');assert.equal(s.waterFront.branch,'side');
 const before=JSON.stringify(s),view=sumpComposition(s,s.p),zones=sumpNoticeZones(s,s.p),tip=s.waterFront.p;
 assert.ok(view.landmarks.some(b=>b.id==='arch'));assert.ok(zones.some(b=>tip.x+.5>=b.x&&tip.x+.5<=b.x+b.w&&tip.y+.5>=b.y&&tip.y+.5<=b.y+b.h),'the previous packet cannot hide under the new branch notice');
 assert.equal(JSON.stringify(s),before);
});
test('the water view is a pure projection of an already powered nearby branch, holds its destination after success, and releases during exploration',()=>{
 const s=state(),p={x:12,y:9},before=JSON.stringify(s),shot=sumpComposition(s,p);
 assert.equal(roomComposition(s,p).id,'sump-flow');assert.ok(shot.landmarks.some(b=>b.id==='arch'));
 s.root.cooled=true;assert.deepEqual(sumpComposition(s,p),shot,'the camera does not collapse just as the root withdraws');s.root.cooled=false;
 assert.equal(JSON.stringify(s),before);assert.ok(sumpNoticeZones(s,p).length>=4);
 for(const other of [{...s,scene:'hub'},state('shut'),state('north',{shown:false}),state('north',{defeated:true})])assert.equal(sumpComposition(other,p),null);
 for(const far of [{x:6,y:8},{x:12,y:5},{x:18,y:8},{x:12,y:13}])assert.equal(sumpComposition(s,far),null);
 const o={kind:'rootSpring',label:'막힌 벽샘'},action={kind:'rootValve',label:'검으로 북쪽 물길 열기',useTool:'sword'};
 assert.match(sumpActionLabel(s,o),/되살아난/);assert.match(sumpActionLabel({...s,face:'up'},action),/확인/);
 assert.equal(sumpActionLabel(s,{kind:'other',label:'original'}),'original');assert.equal(JSON.stringify(s),before);
});

test('the original rootDoor and rootProp source bounds fit the water view, including the actual large grip and both optional cup routes',()=>{
 const alpha={1:[26,52,71,85],2:[31,54,66,85],3:[14,32,83,85],10:[21,32,76,85]};
 for(const valve of ['north','side'])for(const p of [{x:12,y:9},{x:11,y:8},{x:13,y:8},{x:12,y:7}]){
  const s=state(valve),shot=sumpComposition(s,p),paint=[];
  const c={save(){},restore(){},beginPath(){},ellipse(){},closePath(){},moveTo(){},lineTo(){},fill(){},stroke(){},fillRect(){},drawImage(src,sx,sy,sw,sh,x,y,w,h){
   const i=sy/96*4+sx/96,b=alpha[i];if(b)paint.push({id:{1:'valve',2:'cup',3:'grip',10:'arch'}[i],left:(x+b[0]/96*w)/32,top:(y+b[1]/96*h)/32,right:(x+b[2]/96*w)/32,bottom:(y+b[3]/96*h)/32});
  }},art={roots:{width:384,height:288}};
  rootProp(c,s,art,{kind:'rootValve'},12.5*32,8*32+27);
  if(valve==='north'){rootProp(c,s,art,{kind:'rootGrip'},12.5*32,4*32+27);rootDoor(c,s,art,{x:12,y:3,face:'up',to:'rootLift'},true);}
  else rootProp(c,s,art,{kind:'cellarCup'},6.5*32,5*32+27);
  for(const actual of paint){const box=shot.landmarks.find(b=>b.id===actual.id);assert.ok(box,actual.id);for(const edge of ['left','top','right','bottom'])assert.ok(Math.abs(actual[edge]-box[edge])<1e-7,actual.id+' '+edge);}
  assert.equal(paint.length,valve==='north'?3:2);
 }
});

test('both water branches keep Butter, the working valve, the actual destination and connecting channel clear of real-shaped controls across five viewports',()=>{
 for(const [w,h,touch]of [[960,640,false],[412,785,true],[568,320,false],[568,320,true],[360,740,true]]){
  const controls={hud:{left:16,right:232,top:17,bottom:108,width:216},start:{left:w-89,right:w-17,top:17,bottom:49,width:72},
   inspect:{left:touch&&w>h? w-270:(w-268)/2,right:touch&&w>h?w-17:(w+268)/2,top:h-48,bottom:h-16,width:268},
   ...(touch?{pad:{left:17,right:131,top:h-122,bottom:h-8,width:114},thumb:{left:w-176,right:w-17,top:h-69,bottom:h-16,width:159}}:{})};
  const space=unobstructedFrame(w,h,controls),tile=Math.max(w/25,h/17,Math.min(w/7.7,h/7.9,Math.max(w/15,h/10.3)));
  for(const valve of ['north','side'])for(const p of [{x:12,y:9},{x:11,y:8},{x:13,y:8}]){
   const shot=sumpComposition(state(valve),p),base={tile,left:Math.max(0,p.x+.5-w/tile/2),top:Math.max(0,p.y-.35-h/tile/2)},frame=fitComposition(base,space,shot);
   assert.ok(frame.tile>=base.tile*.5&&frame.tile<=base.tile);
   for(const box of shot.landmarks){
    const a={left:(box.left-frame.left)*frame.tile,right:(box.right-frame.left)*frame.tile,top:(box.top-frame.top)*frame.tile,bottom:(box.bottom-frame.top)*frame.tile};
    assert.ok(a.left>=11.9&&a.right<=w-11.9&&a.top>=11.9&&a.bottom<=h-11.9,JSON.stringify({w,h,touch,valve,p,id:box.id,a,frame}));
    for(const b of Object.values(controls))assert.ok(!(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top),JSON.stringify({w,h,touch,valve,p,id:box.id,a,b}));
    if(touch&&w<h)assert.ok(a.bottom<=controls.pad.top-68||a.top>=controls.pad.top-12,'the original two-line notice has a clear band above the portrait controls');
   }
  }
 }
});
