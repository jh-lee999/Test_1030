import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {monsterPose,drawMonsterFrame} from '../worldtree-monster-frame.js';
import {fieldFoe} from '../worldtree-river-art.js';
import {progress} from '../worldtree-journey.js';
import {vigorFixtures,recordingCanvas} from '../tools/worldtree-vigor-fixtures.mjs';

test('versioned monster originals and all three padded atlases match the delivered packing manifest',async()=>{
 const root=new URL('../assets/worldtree-plush/cast203/',import.meta.url),meta=JSON.parse(await readFile(new URL('atlas.json',root)));
 assert.deepEqual(Object.keys(meta.species),['fork','raccoon','stone','pumpkin','bear','drop','drone','guard','wizard','raider']);
 for(const [name,entry]of Object.entries(meta.files)){
  const data=await readFile(new URL(name,root));assert.equal(createHash('sha256').update(data).digest('hex'),entry.sha256,name);assert.equal(data.length,entry.bytes);
 }
 assert.equal(meta.cell,128);assert.equal(meta.unit,96);assert.equal(meta.padding,16);
 for(const [name,rows]of [['small-foes.webp',6],['journey-patrols.webp',2],['journey-mountain-foes.webp',2]]){
  assert.equal(meta.files[name].width,7*128);assert.equal(meta.files[name].height,rows*128);
 }
 for(const spec of Object.values(meta.species))assert.equal(spec.sourceKeys.length,7,'painted keys are distinguished from repeated timing slots');
});

function measuredCanvas(){
 let m=[1,0,0,1,0,0];const stack=[],images=[];
 const multiply=n=>{const [a,b,c,d,e,f]=m,[A,B,C,D,E,F]=n;m=[a*A+c*B,b*A+d*B,a*C+c*D,b*C+d*D,a*E+c*F+e,b*E+d*F+f];};
 const c={globalAlpha:1,imageSmoothingEnabled:false,
  save(){stack.push([...m]);},restore(){m=stack.pop();},
  translate(x,y){multiply([1,0,0,1,x,y]);},scale(x,y){multiply([x,0,0,y,0,0]);},
  rotate(a){multiply([Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),0,0]);},
  drawImage(...args){images.push({args,m:[...m],smooth:this.imageSmoothingEnabled});},
  beginPath(){},moveTo(){},lineTo(){},stroke(){}
 };
 return {c,images,balanced:()=>stack.length===0,matrix:()=>m};
}

test('all directional action poses retain their ground or drone-camera anchor at the old world size',()=>{
 for(const quiet of [false,true])for(const kind of ['raccoon','guard','drone'])for(const face of ['up','down','left','right'])for(const phase of ['rest','step','wind','weave','strike','resting','stun','gone'])for(const u of [0,.2,.5,.9,1]){
  const {c,images,balanced,matrix}=measuredCanvas(),attachments=[],foot=kind==='drone'?.5:kind==='guard'?57/64:67/80,pose=phase==='stun'?10:phase==='step'?3:phase==='strike'?8:0;
  drawMonsterFrame(c,{naturalWidth:896},12,pose,0,90,120,60,60,{clock:5.1,quiet,phase,u,face,kind,foot,under:()=>attachments.push([...matrix()]),over:()=>attachments.push([...matrix()])});
  const {args:a,m,smooth}=images[0],px=a[5]+a[7]*.5,py=a[6]+a[8]*(16+96*foot)/128;
  assert.ok(Math.abs(m[0]*px+m[2]*py+m[4]-120)<1e-9);
  assert.ok(Math.abs(m[1]*px+m[3]*py+m[5]-(120+60*foot))<1e-9);
  assert.equal(smooth,true);assert.ok(balanced());assert.deepEqual(matrix(),[1,0,0,1,0,0]);assert.equal(c.imageSmoothingEnabled,false);
  assert.deepEqual(attachments[0],attachments[1],'held props receive the same whole-body action transform before and after the source cell');
  if(face!=='right')assert.deepEqual(attachments[0],m);
 }
});

test('essential action motion uses the paused simulation clock and is finite through an exhausted phase',()=>{
 for(const face of ['up','down','left','right'])for(const u of [0,.2,.5,.9,1,NaN,Infinity]){
  const a=monsterPose('wind',u,2,face,6),b=monsterPose('wind',u,2,face,6);assert.deepEqual(a,b);assert.ok(Object.values(a).every(Number.isFinite));
 }
 assert.notDeepEqual(monsterPose('step',.1,2,'left',2),monsterPose('step',.6,2,'left',4));
 const {c,images}=measuredCanvas();drawMonsterFrame(c,{naturalWidth:960},12,0,0,90,120,60,60,{clock:2,quiet:true,phase:'step',u:.3,face:'down',kind:'raccoon'});
 assert.deepEqual(images[0].args.slice(1),[0,0,80,80,90,120,60,60],'historical callers retain the exact unpadded source path');
});

test('every native monster family and directional reaction paints without mutating simulation or the earned save',()=>{
 const art={small:{naturalWidth:896},patrols:{naturalWidth:896},companions:{naturalWidth:896}};let n=0;
 for(const {s,e,quiet}of vigorFixtures()){
  const original=structuredClone(s),saved=progress(s),{context,calls,images}=recordingCanvas();
  assert.ok(Number.isFinite(fieldFoe(context,s,art,e,quiet)));assert.equal(images.length,1);
  assert.equal(calls.filter(c=>c[0]==='save').length,calls.filter(c=>c[0]==='restore').length);
  assert.deepEqual(s,original);assert.deepEqual(progress(s),saved);n++;
 }
 assert.equal(n,1280);
});
