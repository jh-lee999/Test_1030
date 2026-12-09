import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {commonSwingCell} from '../worldtree-swing-weapon.js';
import {SWING_MASK} from '../worldtree-swing-mask241.js';
import {NATIVE_BUTTER} from '../worldtree-actor-density.js';
import {drawStaffMelee,staffPose} from '../worldtree-staff-melee-art.js';

test('weapon metadata pins the existing source and protects every marked face and both hands',()=>{
 assert.equal(createHash('sha256').update(readFileSync(new URL('../'+SWING_MASK.source,import.meta.url))).digest('hex'),SWING_MASK.sourceSha256);
 assert.equal(Object.keys(SWING_MASK.cells).length,12);
 for(const cell of Object.values(SWING_MASK.cells)){
  let count=0;
  for(const [y,x,width]of cell.runs){
   assert.ok(y>=0&&y<256&&x>=0&&width>0&&x+width<=168);
   for(let i=x;i<x+width;i++){
    assert.ok(!cell.face||i<cell.face[0]||i>=cell.face[0]+cell.face[2]||y<cell.face[1]||y>=cell.face[1]+cell.face[3]);
    assert.ok(cell.hands.every(hand=>Math.hypot(i-hand[0],y-hand[1])>6));count++;
   }
  }
  assert.equal(count,cell.removed);
 }
});
test('both weapons use exactly the same whole-body source cells, origins and contact clock in all directions',()=>{
 const sheet={naturalWidth:1512},art={butter:sheet,butterLayout:NATIVE_BUTTER,treasures:{},swordBody:{rejected:true}};
 for(const [row,face]of ['down','left','right','up'].entries())for(const clock of [.06,.15,.27]){
  const calls=[],context={globalAlpha:1,imageSmoothingEnabled:true,save(){},restore(){},translate(){},rotate(){},scale(){},beginPath(){},rect(){},clip(){},drawImage(...args){calls.push(args);}};
  const cell=commonSwingCell(face,staffPose({start:0},clock).frame-5,NATIVE_BUTTER);
  assert.equal(cell.sy,row*256);
  drawStaffMelee(context,art,200,300,face,clock,{size:52,quiet:true},{start:0,weapon:'staff'});
  const staffBody=calls.find(call=>call[0]===sheet);calls.length=0;
  drawStaffMelee(context,art,200,300,face,clock,{size:52,quiet:true},{start:0,weapon:'sword'});
  const swordBody=calls.find(call=>call[0]===sheet);
  assert.deepEqual(swordBody.slice(0,5),staffBody.slice(0,5));
  assert.deepEqual(swordBody.slice(5),[0,0,168,256],'fallback clips the same cell in its unchanged source coordinate space');
  assert.ok(calls.every(call=>call[0]!==art.swordBody));
 }
});
