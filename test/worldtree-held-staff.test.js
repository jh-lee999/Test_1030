import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {drawHeldStaff,carriesStaff,heldStaffFrame,HELD_STAFF} from '../worldtree-held-staff.js';
import {staffPose} from '../worldtree-staff-melee-art.js';
import {STAFF} from '../worldtree-strikes.js';

test('the primary staff stays carried regardless of the selected X treasure, but yields to actual tool actions',()=>{
 const s={owned:['staff','bow','sword','rope','shroud','crown']};
 for(const equipped of s.owned){
  const state={...s,equipped},before=structuredClone(state);assert.ok(carriesStaff(state));assert.deepEqual(state,before);
  assert.equal(carriesStaff(state,{casting:true}),equipped==='staff');
 }
 for(const patch of [{owned:[]},{thread:{}},{tether:{}},{focus:true},{motion:{dash:{}}},{leap:{}}])assert.equal(carriesStaff({...s,...patch}),false);
 assert.ok(carriesStaff({...s,motion:{face:'left'}}));
 for(const opts of [{offered:{}},{shooting:true}])assert.equal(carriesStaff(s,opts),false);
});
test('ready and walk use distinct whole cells, and the body contact frame starts with real staff contact',()=>{
 assert.equal(heldStaffFrame(false,3),0);assert.deepEqual([0,1,2,3,4].map(p=>heldStaffFrame(true,p)),[1,2,3,4,1]);
 assert.equal(heldStaffFrame(true,-1),4);
 const swing={start:5};
 assert.equal(staffPose(swing,5).frame,5);assert.equal(staffPose(swing,5+STAFF.wind-.0001).frame,5);
 assert.equal(staffPose(swing,5+STAFF.wind+.0001).frame,6);assert.equal(staffPose(swing,5+.131).frame,7);
});
test('all32 baked grip poses draw once with one scale and planted-foot origin; rendering never rotates a detached weapon',()=>{
 const c={save(){},restore(){},drawImage(...args){this.calls.push(args);},calls:[],globalAlpha:1,imageSmoothingEnabled:true};
 const atlas={},art={heldStaff:atlas},a=HELD_STAFF,scale=46/a.unit;
 for(const [row,face] of ['down','left','right','up'].entries())for(let frame=0;frame<8;frame++){
  c.calls=[];drawHeldStaff(c,art,200,300,face,1,{size:46},frame);
  assert.deepEqual(c.calls,[[atlas,frame*a.width,row*a.height,a.width,a.height,Math.round(200-a.center*scale),Math.round(300-a.foot*scale),a.width*scale,a.height*scale]]);
 }
});
test('the committed packing manifest pins the generated source and complete atlas encoding',()=>{
 const root=new URL('../assets/worldtree-plush/held-staff177/',import.meta.url),meta=JSON.parse(readFileSync(new URL('atlas.json',root)));
 const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
 assert.equal(hash(readFileSync(new URL(meta.source,root))),meta.sourceSha256);
 for(const [name,info] of Object.entries(meta.files)){
  const bytes=readFileSync(new URL(name,root));assert.equal(bytes.length,info.bytes);assert.equal(hash(bytes),info.sha256);
 }
 assert.equal(meta.columns*meta.rows.length,32);assert.deepEqual(meta.cell,[HELD_STAFF.width,HELD_STAFF.height]);
 assert.deepEqual(meta.foot,[HELD_STAFF.center,HELD_STAFF.foot]);assert.equal(meta.unit,HELD_STAFF.unit);
});
