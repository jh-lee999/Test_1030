import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,tick,walk,pressDirection,quickBow,interact} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {noticeZones} from '../worldtree-notice-space.js';
import {secretOver} from '../worldtree-secret-art.js';
import {treasureBounds} from '../worldtree-art-library.js';

// Isolated engine fixtures;the actual campaign earns the same latch/upgrade
// with ordinary touch. No fixture is imported into that live profile.
const owned=['staff','bow'];
const seed={v:1,scene:'secretBow',intro:3,p:{x:12,y:13},face:'up',owned,equipped:'bow',secrets:{found:['bow']}};
function advance(s,seconds){for(let left=seconds;left>1e-8;){const dt=Math.min(.01,left);tick(s,dt);left-=dt;}}
const covered=(zones,p)=>zones.some(r=>!r.ring&&p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h);

test('earning the bow upgrade leaves the latched gate and first return step clear of system cards without changing play',()=>{
 const s=game(seed);
 for(let i=0;i<2;i++){assert.ok(walk(s,'up'));advance(s,.18);}
 assert.ok(quickBow(s));advance(s,.5);
 pressDirection(s,'right','fixture');assert.ok(quickBow(s));advance(s,.22);
 for(let i=0;i<3;i++){assert.ok(walk(s,'up'));advance(s,.18);}
 assert.ok(s.latches.has('secretBow'));
 assert.ok(walk(s,'right'));advance(s,.18);interact(s);assert.ok(s.upgrades.has('bow'));
 const before=structuredClone(s),saved=progress(s),gate=SCENES.secretBow.gate.p,zones=noticeZones(s);
 // The physical opening and the first floor tile behind it come from the
 // existing scene,not a copy of a new placement helper's rectangle.
 for(const p of [{x:gate.x+.05,y:gate.y+.1},{x:gate.x+.95,y:gate.y+.9},{x:gate.x+.5,y:gate.y+1.6}])
  assert.ok(covered(zones,p),'leave the opened time gate and its first return floor visible');
 assert.deepEqual(s,before);assert.deepEqual(progress(s),saved);
});

test('the passage reservation follows an earned nearby latch rather than inventing a new open gate or reserving a distant room',()=>{
 const gate=SCENES.secretBow.gate.p,point={x:gate.x+.5,y:gate.y+1.6};
 for(const [p,latched,expected]of [[{x:17,y:4},false,false],[{x:17,y:4},true,true],[{x:12,y:13},true,false]]){
  const s=game({...seed,p,latches:latched?['secretBow']:[]}),before=structuredClone(s);
  assert.equal(covered(noticeZones(s),point),expected,JSON.stringify({p,latched}));
  assert.deepEqual(s,before);
 }
});

test('the same exchange reservation clears every original floating refinement image in normal and reduced motion',()=>{
 const ids=['staff','bow','sword','rope','shroud','crown'];
 for(const [index,id]of ids.entries())for(const age of [0,.05,.2,.6,1,1.8,2.199])for(const quiet of [false,true]){
  const s=game({...seed,p:{x:17,y:4},latches:['secretBow'],upgrades:['bow']});
  // An isolated rendering fixture,not extra rewards in the native profile.
  s.events=[{type:'treasureUpgrade',t:s.clock-age,life:2.2,at:{x:17,y:3},id}];
  const before=structuredClone(s),painted=[];
  const c=new Proxy({globalAlpha:1},{get:(o,k)=>k in o?o[k]:()=>{}});
  secretOver(c,s,quiet,{},(_c,_art,_id,x,feet,extent)=>painted.push({x,feet,extent}));
  assert.equal(painted.length,1,'exercise the existing reward painter');
  const [, ,w,h]=treasureBounds[index],{x,feet,extent}=painted[0];
  const width=Math.round(w*extent/Math.max(w,h)),height=Math.round(h*extent/Math.max(w,h));
  const zones=noticeZones(s);
  const left=Math.round(x-width/2),top=Math.round(feet-height);
  for(const p of [{x:left/32,y:top/32},{x:(left+width)/32,y:(top+height)/32}])
   assert.ok(covered(zones,p),'the actual existing floating treasure stays visible: '+JSON.stringify({id,age,quiet}));
  assert.deepEqual(s,before);
 }
});
