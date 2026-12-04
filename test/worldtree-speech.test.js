import assert from 'node:assert/strict';
import test from 'node:test';
import {bubblePosition} from '../worldtree-speech.js';

const overlap=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));

test('a short field can fit dialogue below the HUD and beside the hinted resident without covering controls or either character',()=>{
 const actor={x:424,top:142,bottom:194,half:22},bounds={w:544,h:296},size={w:312,h:87};
 const obstacles=[
  {x:4,y:5,w:193,h:79},{x:468,y:5,w:71,h:40},
  {x:0,y:189,w:124,h:107},{x:382,y:248,w:160,h:48},
  {x:325,y:107,w:44,h:53,weight:12}
 ];
 const at=bubblePosition(actor,size,bounds,obstacles);
 assert.ok(at.x>=0&&at.y>=0&&at.x+at.w<=bounds.w&&at.y+at.h<=bounds.h);
 for(const obstacle of [...obstacles,{x:actor.x-actor.half,y:actor.top,w:actor.half*2,h:actor.bottom-actor.top}])assert.equal(overlap(at,obstacle),0);
 assert.equal(at.side,'left');assert.ok(at.x+at.w<actor.x-actor.half,'the tail still points towards its speaker');
});

test('ordinary clear dialogue keeps its familiar position and previous side, even when another character is far away',()=>{
 const actor={x:480,top:260,bottom:350,half:36},size={w:312,h:87},bounds={w:936,h:616};
 const at=bubblePosition(actor,size,bounds,[]);
 assert.deepEqual({x:at.x,y:at.y,side:at.side},{x:324,y:160,side:'above'});
 const occupied=bubblePosition(actor,size,bounds,[{x:20,y:490,w:80,h:90}],at.side);
 assert.deepEqual({x:occupied.x,y:occupied.y,side:occupied.side},{x:at.x,y:at.y,side:at.side});
});
