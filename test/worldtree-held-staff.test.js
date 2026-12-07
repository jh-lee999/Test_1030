import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {drawHeldStaff,carriesStaff,heldStaffFrame,HELD_STAFF,TWO_HAND_BODY} from '../worldtree-held-staff.js';
import {staffPose} from '../worldtree-staff-melee-art.js';
import {STAFF} from '../worldtree-strikes.js';

test('the primary staff stays carried regardless of the selected X treasure, but yields to actual tool actions',()=>{
 const s={owned:['staff','bow','sword','rope','shroud','crown']};
 for(const equipped of s.owned){
  const state={...s,equipped},before=structuredClone(state);assert.ok(carriesStaff(state));assert.deepEqual(state,before);
  assert.equal(carriesStaff(state,{casting:true}),equipped==='staff');
 }
 for(const patch of [{owned:[]},{thread:{}},{glide:{}},{tether:{}},{focus:true},{motion:{dash:{}}},{leap:{}}])assert.equal(carriesStaff({...s,...patch}),false);
 assert.ok(carriesStaff({...s,motion:{face:'left'}}));
 for(const opts of [{offered:{}},{shooting:true}])assert.equal(carriesStaff(s,opts),false);
});
test('ready and walk use distinct whole cells, and the body contact frame starts with real staff contact',()=>{
 assert.equal(heldStaffFrame(false,3),0);assert.deepEqual([0,1,2,3,4].map(p=>heldStaffFrame(true,p)),[1,2,3,4,1]);
 assert.equal(heldStaffFrame(true,-1),4);
 const swing={start:5};
 assert.equal(staffPose(swing,5).frame,5);assert.equal(staffPose(swing,5+STAFF.wind-.0001).frame,5);
 assert.equal(staffPose(swing,5+STAFF.wind+.0001).frame,6);assert.equal(staffPose(swing,5+STAFF.wind+.071).frame,7);
});
test('legacy callers keep the exact original whole character and never switch to the rejected177 body',()=>{
 const c={save(){},restore(){},translate(){},rotate(){},scale(){},beginPath(){},arc(){},stroke(){},drawImage(...args){this.calls.push(args);},calls:[],globalAlpha:1,imageSmoothingEnabled:true};
 const atlas={naturalWidth:576},rejected={},art={butter:atlas,heldStaff:rejected,staff:{}},a=HELD_STAFF;
 for(const [row,face] of ['down','left','right','up'].entries())for(let frame=0;frame<8;frame++){
  c.calls=[];drawHeldStaff(c,art,200,300,face,1,{size:46},frame);
  const bodies=c.calls.filter(call=>call[0]===atlas);assert.equal(bodies.length,1);assert.equal(bodies[0][2],row*64);assert.equal(bodies[0][3],64);assert.equal(bodies[0][4],64);assert.equal(bodies[0][7],46);assert.equal(bodies[0][8],46);
  assert.ok(c.calls.every(call=>call[0]!==rejected));assert.equal(a.unit,64);assert.equal(a.foot,59);
 }
 assert.equal(createHash('sha256').update(readFileSync(new URL('../assets/worldtree-plush/butter-plush-64.png',import.meta.url))).digest('hex'),'5f7364795de3a848e2aa128dfbb311217907a169052d0e1feb18519789798c19');
});
test('the committed packing manifest pins the generated source and complete atlas encoding',()=>{
 const root=new URL('../assets/worldtree-plush/held-staff177/',import.meta.url),meta=JSON.parse(readFileSync(new URL('atlas.json',root)));
 const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
 assert.equal(hash(readFileSync(new URL(meta.source,root))),meta.sourceSha256);
 for(const [name,info] of Object.entries(meta.files)){
  const bytes=readFileSync(new URL(name,root));assert.equal(bytes.length,info.bytes);assert.equal(hash(bytes),info.sha256);
 }
 assert.equal(meta.columns*meta.rows.length,32);assert.deepEqual(meta.cell,[128,160]);
 assert.deepEqual(meta.foot,[64,121]);assert.equal(meta.unit,74,'the rejected candidate remains archived, not silently re-encoded');
});
test('the shared two-hand body draws complete wind, contact and recovery cells with one common foot and scale in four directions',()=>{
 const calls=[],c={save(){},restore(){},drawImage(...args){calls.push(args);},globalAlpha:1,imageSmoothingEnabled:true},sheet={naturalWidth:1152};
 for(const [row,face] of ['down','left','right','up'].entries())for(let stage=0;stage<3;stage++){
  calls.length=0;drawHeldStaff(c,{butter:sheet,butterLayout:TWO_HAND_BODY},200,300,face,1,{size:46},stage+5);
  assert.equal(calls.length,1,'the two hands and weapon belong to one whole body, not a separately spinning prop');
  assert.deepEqual(calls[0],[sheet,(6+stage)*128,row*128,128,128,154,228,92,92]);
 }
 const root=new URL('../assets/worldtree-plush/twohand182/',import.meta.url),meta=JSON.parse(readFileSync(new URL('atlas.json',root)));
 assert.equal(meta.columns*meta.rows.length,36);assert.deepEqual(meta.foot,[64,100]);
 for(const [file,pin] of Object.entries(meta.files))assert.equal(createHash('sha256').update(readFileSync(new URL(file,root))).digest('hex'),pin.sha256);
});
