import test from 'node:test';
import assert from 'node:assert/strict';
import {noticePosition,noticeZones} from '../worldtree-notice-space.js';
import {game,progress,walk,tick,position} from '../worldtree-journey.js';
import {PRESS_IMPACT_RADIUS} from '../worldtree-archive.js';

const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const bounds={x:12,y:12,w:388,h:761};
const hero={x:178,y:554,w:56,h:65};
const controls=[{x:10,y:16,w:192,h:88},{x:330,y:16,w:72,h:42},{x:16,y:645,w:122,h:124},{x:243,y:716,w:159,h:56}].map(o=>({...o,fixed:true}));
test('the real Uros entrance receipt clears Butter and the touch controls, then stays at the same free place',()=>{
 const size={w:175,h:37},preferred={x:119,y:597},at=noticePosition(size,bounds,[...controls,hero],preferred);
 assert.ok(at);assert.ok(!overlap(at,hero));assert.ok(controls.every(o=>!overlap(at,o)));
 assert.ok(at.x>=12&&at.x+at.w<=400&&at.y>=12&&at.y+at.h<=773);
 const smallChange={...hero,y:552};assert.deepEqual(noticePosition(size,bounds,[...controls,smallChange],preferred,at),at,'no drifting while its place remains clear');
 const approaching={x:at.x,y:at.y,w:60,h:50};
 const moved=noticePosition(size,bounds,[...controls,hero,approaching],preferred,at);assert.ok(moved);assert.ok(!overlap(moved,approaching));
});
test('narrow free lanes and larger text remain within the screen; fully occupied space defers the card',()=>{
 const area={x:12,y:12,w:544,h:296},pad={x:16,y:198,w:114,h:108,fixed:true},thumb={x:392,y:250,w:160,h:56,fixed:true};
 const at=noticePosition({w:230,h:60},area,[pad,thumb,{x:160,y:60,w:170,h:140}],{x:165,y:244});
 assert.ok(at);for(const o of [pad,thumb,{x:160,y:60,w:170,h:140}])assert.ok(!overlap(at,o));
 assert.equal(noticePosition({w:230,h:60},area,[{...area}],{x:165,y:244}),null);
 assert.equal(noticePosition({w:600,h:60},area,[],{x:0,y:0}),null);
});
test('an expanding wave reserves its complete band, leaving the clear center available',()=>{
 const area={x:0,y:0,w:500,h:500},size={w:80,h:40},wave={ring:true,cx:250,cy:250,radius:130,thickness:10,gap:5};
 const center={x:210,y:230};assert.deepEqual(noticePosition(size,area,[wave],center),{...center,...size});
 const band={x:345,y:230},moved=noticePosition(size,area,[wave],band);assert.ok(moved);assert.notDeepEqual(moved,{...band,...size});
 const whole={...wave,radius:10,thickness:2000};assert.equal(noticePosition(size,area,[whole],center),null);
});
test('world safety follows a half-finished walking step and does not change the saved adventure',()=>{
 const s=game({v:1,scene:'hub',p:{x:12,y:8},owned:['staff']});assert.ok(walk(s,'right'));tick(s,.075);
 assert.ok(position(s).x>s.p.x);const saved=JSON.stringify(progress(s)),events=JSON.stringify(s.events);
 const zones=noticeZones(s);assert.ok(zones[0].x>s.p.x-.45);
 assert.equal(JSON.stringify(progress(s)),saved);assert.equal(JSON.stringify(s.events),events);
 assert.ok(zones.some(r=>r.x<13.5&&r.x+r.w>13.5&&r.y<4.8&&r.y+r.h>4.8),'the actual Erpin prop has space too');
});
test('real committed drone footprints and live Uros rain are reserved without changing their clocks or targets',()=>{
 const s=game({v:1,scene:'works',p:{x:14,y:7},owned:['staff','bow'],cleared:['yard','yard-guard']});
 for(let i=0;i<90;i++)tick(s,1/60);
 const foe=s.foes[0];assert.equal(foe.phase,'wind');const time=s.clock,targets=structuredClone(foe.targets);
 const zones=noticeZones(s);for(const p of targets)assert.ok(zones.some(r=>r.w===1.4&&r.x<p.x+.5&&r.x+r.w>p.x+.5&&r.y<p.y+.88&&r.y+r.h>p.y+.88));
 assert.equal(s.clock,time);assert.deepEqual(foe.targets,targets);
 const boss=game({v:1,scene:'heartwell',p:{x:12,y:13},owned:['staff','bow','sword','rope','shroud','crown'],veil:{stitches:3,hemmed:true,reached:true,latch:true},court:{met:true,glass:true,procession:true},witch:{ring:true,ties:['reeds','rootspan']},root:{altar:true,shown:true,valve:'side',cooled:true,crossed:true}});
 for(let i=0;i<900&&boss.uros.phase!=='rain';i++)tick(boss,1/60);
 assert.equal(boss.uros.phase,'rain');assert.ok(boss.uros.marks.length);const before=JSON.stringify(boss.uros);
 const rain=noticeZones(boss);for(const m of boss.uros.marks)assert.ok(rain.some(r=>r.w===1.4&&r.x<m.x+.5&&r.x+r.w>m.x+.5&&r.y<m.y+.88&&r.y+r.h>m.y+.88));
 assert.equal(JSON.stringify(boss.uros),before);
});
test('a naturally locked printing plate reserves its full landing danger circle without changing the target, health, clock or save',()=>{
 const s=game({v:1,scene:'letterpress',p:{x:17,y:10},owned:['staff','bow','sword'],water:{rubble:true},archive:{water:true}});
 for(let i=0;i<300&&s.compositor.phase!=='poise';i++)tick(s,1/60);
 assert.equal(s.compositor.phase,'poise');assert.deepEqual(s.compositor.aim,{x:17,y:10});
 const before=JSON.stringify(progress(s)),actor=JSON.stringify(s.compositor),clock=s.clock,events=JSON.stringify(s.events),zones=noticeZones(s),inside=(x,y)=>zones.some(r=>!r.ring&&x>=r.x-1e-9&&x<=r.x+r.w+1e-9&&y>=r.y-1e-9&&y<=r.y+r.h+1e-9);
 for(let i=0;i<32;i++){const a=i*Math.PI/16;assert.ok(inside(17.5+Math.cos(a)*PRESS_IMPACT_RADIUS,10.85+Math.sin(a)*PRESS_IMPACT_RADIUS),'the adjacent-step part of the warning remains protected too');}
 assert.equal(JSON.stringify(progress(s)),before);assert.equal(JSON.stringify(s.compositor),actor);assert.equal(s.clock,clock);assert.equal(JSON.stringify(s.events),events);
});
test('a hovering plate has its own visible body space, which disappears after the actual imprint, while the existing book reservation remains',()=>{
 const s=game({v:1,scene:'letterpress',p:{x:15,y:7},owned:['staff','bow','sword'],water:{rubble:true},archive:{water:true}}),zones=noticeZones(s);
 assert.ok(zones.some(r=>r.x<12.5&&r.x+r.w>12.5&&r.y<5.6&&r.y+r.h>5.6),'reserve the elevated machine away from Butter and its ground shadow');
 for(let i=0;i<300&&!s.archive.print;i++)tick(s,1/60);
 assert.equal(s.archive.print,true);assert.equal(s.compositor,null);assert.deepEqual(noticeZones(s),noticeZones(game(progress(s))),'a solved press cannot leave an invisible actor obstruction');
 const book=game({v:1,scene:'firstLeaf',p:{x:12,y:13},owned:['staff','bow','sword'],water:{rubble:true},archive:{water:true,print:true}});
 assert.ok(noticeZones(book).some(r=>r.w===2.8&&r.h===3.1),'keep the already existing book body reservation');
});
