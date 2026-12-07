import test from 'node:test';
import assert from 'node:assert/strict';
import {padDirection} from '../worldtree-touch.js';
const r={left:16,top:486,width:138,height:138},cx=85,cy=555;
test('the complete cardinal pad includes the diagonal gaps and neutral centre',()=>{
 assert.equal(padDirection(r,cx,cy),null);
 for(const [x,y,want]of [[-46,0,'left'],[46,0,'right'],[0,-46,'up'],[0,46,'down'],[-39,-29,'left'],[29,-39,'up'],[39,29,'right'],[-29,39,'down']])assert.equal(padDirection(r,cx+x,cy+y),want);
});
test('thumb drift near a diagonal keeps its direction until deliberately crossing it',()=>{
 assert.equal(padDirection(r,cx+30,cy-32,'right'),'right');
 assert.equal(padDirection(r,cx+30,cy-41,'right'),'up');
 assert.equal(padDirection(r,cx+32,cy-30,'up'),'up');
 assert.equal(padDirection(r,cx+41,cy-30,'up'),'right');
 assert.equal(padDirection(r,cx+4,cy-5,'up'),null);
});
