import test from 'node:test';
import assert from 'node:assert/strict';
import {game,gait,walk,tick,attack,quickBow,progress} from '../worldtree-journey.js';
import {butterWalk} from '../worldtree-walk-motion.js';
import {drawArmedButter} from '../worldtree-held-staff.js';
const pass=(s,t)=>{for(let left=t;left>1e-8;left-=1/120)tick(s,Math.min(left,1/120));};
const fixture=face=>game({v:1,scene:'works',p:{x:12,y:8},face,owned:['staff','bow','sword'],equipped:'staff'});
test('real cardinal walking animates the intact body without changing input, collision, save or paused phase',()=>{
 for(const face of ['up','right','down','left']){
  const s=fixture(face);assert.equal(butterWalk(s,gait(s)),null);assert.ok(walk(s,face));pass(s,.07);const old=structuredClone(s),saved=progress(s),pose=butterWalk(s,gait(s));
  assert.ok(pose&&pose.y<0&&pose.y>=-.45,'walking stays planted while retaining a small weight shift');assert.ok(Math.abs(pose.angle)<.06);assert.ok(Math.abs(pose.x)<1);
  for(let n=0;n<20;n++)assert.deepEqual(butterWalk(s,gait(s)),pose);assert.deepEqual(s,old);assert.deepEqual(progress(s),saved);
  pass(s,.07);assert.notDeepEqual(butterWalk(s,gait(s)),pose);pass(s,.15);assert.equal(butterWalk(s,gait(s)),null);assert.equal(s.motion,null);
 }
});
test('normal stop settles the visual offset, and blocking/action motion never invents a walking bounce',()=>{
 const s=fixture('right');walk(s,'right');pass(s,.151);const a=butterWalk(s,gait(s));assert.ok(a);assert.ok(Math.abs(a.y)<1e-8,'a completed footfall is planted, rather than holding one leg halfway up');pass(s,.04);const b=butterWalk(s,gait(s));assert.ok(Math.abs(b.y)<=Math.abs(a.y));pass(s,.03);assert.equal(butterWalk(s,gait(s)),null);
 const fight=fixture('right');attack(fight);assert.equal(butterWalk(fight,{moving:true,phase:1}),null);
 const dash=fixture('right');quickBow(dash);assert.equal(butterWalk(dash,gait(dash)),null);
 for(const condition of ['glide','leap','finisher'])assert.equal(butterWalk({...fixture('up'),[condition]:{}},{moving:true,phase:1}),null);
});
test('two real lateral steps render the entire four-cell gait, including the other leg',()=>{
 for(const face of ['left','right']){
  const s=fixture(face),atlas={naturalWidth:1512},cells=[];
  const c={globalAlpha:1,imageSmoothingEnabled:false,save(){},restore(){},translate(){},rotate(){},scale(){},drawImage(sheet,...a){if(sheet===atlas)cells.push(a[0]/168);}};
  const art={butter:atlas,staff:{},butterLayout:{cell:168,height:256,unit:128,center:84,foot:200,columns:9,smooth:false}};
  for(let n=0;n<2;n++){
   assert.ok(walk(s,face));let frames=0;
   while(s.motion&&frames++<30){
    const stride=gait(s),step=butterWalk(s,stride);
    drawArmedButter(c,art,0,200,face,s.clock,{size:52,sourceLayout:art.butterLayout,quiet:true,moving:true,walkPhase:step.phase});
    tick(s,1/120);
   }
   assert.equal(s.motion,null);
  }
  assert.deepEqual(cells.filter((p,i)=>i===0||p!==cells[i-1]),[2,3,4,5],face+' must reach both source footfalls before wrapping');
 }
});
test('successive real footfalls shift support to opposite sides and return to the floor',()=>{
 for(const face of ['left','right']){
  const s=fixture(face),weight=[];
  for(let n=0;n<2;n++){
   assert.ok(walk(s,face));pass(s,.075);weight.push(butterWalk(s,gait(s)));
   pass(s,.076);assert.ok(Math.abs(butterWalk(s,gait(s)).y)<1e-8);
  }
  assert.ok(weight[0].angle*weight[1].angle<0,'support must alternate, rather than rocking to the same side twice');
  assert.ok(weight.every(p=>p.y>=-.45&&p.y<=0),'keep the existing grounded lift limit');
 }
});
