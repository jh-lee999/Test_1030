import test from 'node:test';
import assert from 'node:assert/strict';
import {fitNotice,noticePosition,noticeZones} from '../worldtree-notice-space.js';
import {game,tick,progress} from '../worldtree-journey.js';
import {RETURN_RING,VENTS,ventStage} from '../worldtree-roots.js';
import {SCENES} from '../worldtree-journey-world.js';

const overlaps=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const area={x:12,y:12,w:544,h:296},anchor={x:284,y:252};
const stair=[
 {x:16,y:16,w:216,h:92,fixed:true},{x:479,y:16,w:73,h:42,fixed:true},
 {x:215,y:276,w:137,h:32,fixed:true},{x:359,y:148,w:73,h:84,gap:10}
];
const measured=width=>({w:width,h:width>=360?52:width>=300?70:106});
test('a real ember warning reserves both the floor and flame height without changing its clock or save; defeated embers release the space',()=>{
 const s=game({v:1,scene:'emberway',p:{x:20,y:7},owned:['staff','bow','sword','rope','shroud','crown'],veil:{stitches:3,hemmed:true,reached:true,latch:true},court:{glass:true,procession:true},witch:{ring:true,ties:['reeds','rootspan']},root:{altar:true,shown:true,valve:'north',cooled:true,crossed:true}});
 const vent=VENTS[2];for(let i=0;i<150&&ventStage(vent,s.clock)!=='warn';i++)tick(s,.05);assert.equal(ventStage(vent,s.clock),'warn');
 const before=JSON.stringify(progress(s)),time=s.clock,zones=noticeZones(s);
 for(const [x,y]of vent.tiles)for(const yy of [y-.1,y+.5,y+.88])assert.ok(zones.some(r=>x+.5>=r.x&&x+.5<=r.x+r.w&&yy>=r.y&&yy<=r.y+r.h));
 const door=SCENES.emberway.exits.find(e=>e.root==='retreat'),dx=(door.x+.5)*32,dy=(door.y+.5)*32,rx=(RETURN_RING.x+.5)*32,ry=RETURN_RING.y*32+27;
 // Actual outer arch/lamp and continuous chain endpoints from rootDoor/rootUnder.
 for(const [x,y]of [[dx-17,dy-34],[dx+30,dy+8],[rx,ry-15],[rx-18,door.y*32+14]])assert.ok(zones.some(r=>x/32>=r.x&&x/32<=r.x+r.w&&y/32>=r.y&&y/32<=r.y+r.h),'the newly opened stair and its chain must stay visible too');
 assert.equal(JSON.stringify(progress(s)),before);assert.equal(s.clock,time);s.root.defeated=true;assert.equal(noticeZones(s).some(r=>r.w===1.2),false);
});
test('an earned stair-shaped free column can show the complete notice when its original wide box cannot fit',()=>{
 assert.equal(noticePosition(measured(460),area,stair,{x:54,y:200}),null);
 const before=JSON.stringify(stair),at=fitNotice({measure:measured,maxWidth:460,preferredWidth:460,bounds:area,obstacles:stair,anchor});
 assert.ok(at);assert.ok(at.limit<360&&at.limit>=300);assert.ok(stair.every(b=>!overlaps(at,b)));assert.equal(JSON.stringify(stair),before);
});
test('a short touch display can use a wider spare column when the default central wrap is too tall',()=>{
 const obstacles=[...stair,{x:16,y:198,w:114,h:108,fixed:true},{x:392,y:250,w:160,h:56,fixed:true}],sizes=width=>({w:width,h:width>=300?70:122});
 assert.equal(noticePosition(sizes(238),area,obstacles,{x:142,y:182}),null);
 const at=fitNotice({measure:sizes,maxWidth:400,preferredWidth:238,bounds:area,obstacles,anchor:{x:261,y:304}});
 assert.ok(at);assert.ok(at.limit>238);assert.ok(obstacles.every(b=>!overlaps(at,b)));
});
test('an already readable wrap stays at rest instead of growing and shrinking as harmless actors move',()=>{
 const sizes=new Map(),measure=limit=>{if(!sizes.has(limit))sizes.set(limit,measured(limit));return sizes.get(limit);};
 const options={measure,maxWidth:460,preferredWidth:460,bounds:area,obstacles:stair,anchor},first=fitNotice(options),cached=sizes.size;
 for(let i=0;i<80;i++){const next=fitNotice({...options,obstacles:[...stair,{x:510,y:140+i*.2,w:10,h:10}],previous:first});assert.deepEqual(next,first);}
 assert.equal(sizes.size,cached,'unchanged wrapping uses the measured size already in the caller cache');
 const clear=fitNotice({...options,obstacles:[],previous:first});assert.deepEqual(clear,first,'hold the readable column until the notice or viewport changes');
 const fresh=fitNotice({...options,obstacles:[]});assert.equal(fresh.limit,460,'a fresh notice can use the full width again');
});
test('fully occupied and ring-shaped hazards still defer safely with a bounded measurement budget',()=>{
 let measuredCount=0;const measure=limit=>{measuredCount++;return {w:limit,h:52};};
 assert.equal(fitNotice({measure,maxWidth:460,preferredWidth:340,bounds:area,obstacles:[{...area}],anchor}),null);assert.ok(measuredCount<=12);
 const bounds={x:0,y:0,w:500,h:500},wave={ring:true,cx:250,cy:250,radius:150,thickness:12,gap:8};
 const at=fitNotice({measure:limit=>({w:limit,h:42}),maxWidth:100,preferredWidth:100,bounds,obstacles:[wave],anchor:{x:250,y:271}});
 assert.ok(at);assert.equal(at.limit,100);assert.deepEqual({x:at.x,y:at.y,w:at.w,h:at.h},{x:200,y:229,w:100,h:42});
});
