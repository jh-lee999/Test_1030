import test from 'node:test';
import assert from 'node:assert/strict';
import {noticePosition,noticeZones,endingLandmarks,loomNoticeZones} from '../worldtree-notice-space.js';
import {game,progress,walk,tick,position,interact,exitLocked} from '../worldtree-journey.js';
import {PRESS_IMPACT_RADIUS} from '../worldtree-archive.js';
import {SCENES,TREASURES} from '../worldtree-journey-world.js';
import {rootProp,rootDoor,rootOver} from '../worldtree-roots-art.js';
import {eclipse} from '../worldtree-frontier-art.js';
import {shroudUnder} from '../worldtree-shroud-art.js';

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
test('the next golden needle and final shuttle dock reserve their actual painted outline until the cloth is finished',()=>{
 for(let count=0;count<=3;count++){
  const s=game({v:1,scene:'loomhouse',p:count===3?{x:16,y:7}:{x:10,y:9},thread:count===3?[{x:16,y:7}]:null,owned:['staff','bow','sword','rope'],equipped:'rope',witch:{ring:true,ties:['reeds']},veil:{stitches:count}}),before=progress(s),time=s.clock,events=JSON.stringify(s.events);
  const zones=loomNoticeZones(s),paint=[];let ellipse=null,path=[];
  const c=new Proxy({lineWidth:1,ellipse(...q){ellipse=q;},beginPath(){ellipse=null;path=[];},moveTo(x,y){path.push([x,y]);},lineTo(x,y){path.push([x,y]);},stroke(){
   if(ellipse&&ellipse[2]===5&&ellipse[3]===9&&this.strokeStyle==='#f1cc8b'){
    const [x,y,rx,ry,a,start,end]=ellipse,points=[];
    for(let i=0;i<=64;i++){const theta=start+(end-start)*i/64;points.push([x+rx*Math.cos(theta)*Math.cos(a)-ry*Math.sin(theta)*Math.sin(a),y+rx*Math.cos(theta)*Math.sin(a)+ry*Math.sin(theta)*Math.cos(a)]);}
    paint.push({points,pad:2});
   }else if(count===3&&this.strokeStyle==='#f3d996')paint.push({points:[...path],pad:this.lineWidth/2});
  },fill(){if(count===3&&this.fillStyle==='#b49a7a')paint.push({points:[...path],pad:.5});}}, {get:(o,k)=>k in o?o[k]:()=>{}});
  shroudUnder(c,s,{loomwork:{}});assert.equal(paint.length,count===3?3:1,'actual next needle, or socket and both ready brackets');
  const inside=(px,py)=>zones.some(z=>px/32>=z.x&&px/32<=z.x+z.w&&py/32>=z.y&&py/32<=z.y+z.h);
  for(const {points,pad} of paint)for(const [px,py] of points)for(const dx of [-pad,pad])for(const dy of [-pad,pad])assert.ok(inside(px+dx,py+dy),'the visible outline, not just its floor tile, stays clear');
  assert.deepEqual(progress(s),before);assert.equal(s.clock,time);assert.equal(JSON.stringify(s.events),events);
  s.veil.hemmed=true;assert.deepEqual(loomNoticeZones(s),[]);s.scene='hub';assert.deepEqual(loomNoticeZones(s),[]);
 }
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
const restored=()=>game({v:1,scene:'heartwell',p:{x:12,y:5},face:'up',owned:TREASURES.map(t=>t.id),
 witch:{ring:true,ties:['rootspan']},court:{glass:true,procession:true},root:{altar:true,shown:true,cooled:true,crossed:true,defeated:true}});
test('ending protection follows the real sprout interaction, protects only its open exit and never changes the adventure or dialogue',()=>{
 const s=restored(),door=SCENES.heartwell.exits.find(e=>e.root==='ending');assert.ok(exitLocked(s,door));
 const before=JSON.stringify(s);assert.equal(endingLandmarks(s).length,1);noticeZones(s);assert.equal(JSON.stringify(s),before);
 interact(s);assert.equal(s.root.ending,true);assert.equal(exitLocked(s,door),false);assert.equal(s.messageUntil-s.clock,7);
 const spoken=s.message,after=JSON.stringify(s),zones=endingLandmarks(s);assert.equal(zones.length,2);
 for(const zone of zones)assert.ok(noticeZones(s).some(r=>r.x===zone.x&&r.y===zone.y&&r.w===zone.w&&r.h===zone.h));
 assert.equal(JSON.stringify(s),after);assert.equal(s.message,spoken);
 assert.deepEqual(endingLandmarks(game({...progress(s),scene:'hub',p:{x:12,y:8}})),[]);
 const alive=game({...progress(s),root:{altar:true,shown:true,cooled:true,crossed:true}});assert.deepEqual(endingLandmarks(alive),[]);
});
test('shared ending space contains the original bud pixels, solid circular light, live effects and actual chapel doorway drawing',()=>{
 const s=restored();interact(s);const zones=endingLandmarks(s),bud=SCENES.heartwell.props.find(o=>o.kind==='heartBud'),door=SCENES.heartwell.exits.find(e=>e.root==='ending');
 const inside=(zone,x,y)=>x>=zone.x*32&&x<=(zone.x+zone.w)*32&&y>=zone.y*32&&y<=(zone.y+zone.h)*32;
 let m=[1,0,0,1,0,0],path=[],active=zones[0],samples=0;const stack=[];
 const point=(x,y,pad=0)=>{for(const dx of [-pad,pad])for(const dy of [-pad,pad]){
  const a=m[0]*(x+dx)+m[2]*(y+dy)+m[4],b=m[1]*(x+dx)+m[3]*(y+dy)+m[5];assert.ok(inside(active,a,b),'actual ending paint '+a+','+b);samples++;
 }};
 const c={lineWidth:1,globalAlpha:1,save(){stack.push([m.slice(),this.lineWidth,this.globalAlpha]);},restore(){[m,this.lineWidth,this.globalAlpha]=stack.pop();},
  translate(x,y){m[4]+=m[0]*x+m[2]*y;m[5]+=m[1]*x+m[3]*y;},rotate(a){const[a0,b,c,d]=m,co=Math.cos(a),si=Math.sin(a);Object.assign(m,{0:a0*co+c*si,1:b*co+d*si,2:c*co-a0*si,3:d*co-b*si});},
  beginPath(){path=[];},moveTo(x,y){path.push([x,y]);},lineTo(x,y){path.push([x,y]);},closePath(){},fill(){for(const p of path)point(...p);},stroke(){for(const p of path)point(...p,this.lineWidth/2);},
  arc(x,y,r,a,b){for(let i=0;i<=64;i++){const t=a+(b-a)*i/64;path.push([x+Math.cos(t)*r,y+Math.sin(t)*r]);}},
  fillRect(x,y,w,h){if(this.fillStyle?.gradient)return;for(const [a,b]of [[x,y],[x+w,y],[x,y+h],[x+w,y+h]])point(a,b);},
  createRadialGradient(){return {gradient:true,addColorStop(){}};},
  drawImage(_img,sx,sy,sw,sh,x,y,w,h){assert.deepEqual([sx,sy,sw,sh],[96,192,96,96]);for(const [a,b]of [[15,33],[85,33],[15,85],[85,85]])point(x+a/sw*w,y+b/sh*h);}
 };
 const saved=JSON.stringify(progress(s));
 for(const time of [0,.12,.3,.64]){s.clock=time;rootProp(c,s,{roots:{}},bud,bud.x*32+16,bud.y*32+27);rootOver(c,s,false);}
 eclipse(c,true);active=zones[1];rootDoor(c,s,{},door,false);
 assert.ok(samples>100);assert.equal(JSON.stringify(progress(s)),saved,'rendering and space calculation leave the persistent ending untouched');
});
