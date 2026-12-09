import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {SWING_MASK} from '../worldtree-swing-mask241.js';

test('the visible mallet fragments beside the sword are removed from the actual existing source pixels',()=>{
 const source=fileURLToPath(new URL('../'+SWING_MASK.source,import.meta.url));
 const rgba=execFileSync('convert',[source,'-depth','8','rgba:-'],{maxBuffer:8*1024*1024});
 // Independently inspected mallet pixels, not empty space or inferred poses.
 for(const[face,pose,x,y]of [['left',7,30,195],['right',7,125,195],['right',8,98,205],['up',7,88,200],['up',8,99,206]]){
  const row=['down','left','right','up'].indexOf(face),offset=((row*256+y)*1512+pose*168+x)*4;
  assert.ok(rgba[offset+3]>160,`${face}:${pose} sample is visible in the unchanged original`);
  assert.ok(SWING_MASK.cells[face+':'+pose].runs.some(([yy,start,width])=>yy===y&&x>=start&&x<start+width),`${face}:${pose} must not leave its baked Staff beside the Sword`);
 }
});
