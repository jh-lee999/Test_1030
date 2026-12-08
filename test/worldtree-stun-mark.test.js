import test from 'node:test';import assert from 'node:assert/strict';
import {game,attack,tick,progress} from '../worldtree-journey.js';
import {stunActive,stunMark,awarenessMark} from '../worldtree-foe-awareness-art.js';
const recorder=()=>{const points=[],c={save(){},restore(){},beginPath(){},closePath(){},fill(){},stroke(){},moveTo(x,y){points.push([x,y]);},lineTo(x,y){points.push([x,y]);},fillRect(...p){points.push(p);}};return {c,points};};
const advance=(s,n)=>{for(let left=n;left>1e-8;left-=.01)tick(s,Math.min(.01,left));};
test('a real zero-damage shield break keeps a visible status for its actual window without extending rules or saves',()=>{
 const s=game({v:1,scene:'works',p:{x:6,y:9},face:'down',owned:['staff'],upgrades:['staff']}),e=s.foes.find(e=>e.kind==='guard');s.foes=[e];Object.assign(e,{p:{x:6,y:10},phase:'wind',face:'up',since:0,until:1});
 assert.ok(attack(s));advance(s,.15);assert.equal(e.hp,3);assert.equal(e.phase,'stun');assert.ok(stunActive(e,s.clock));
 const original=structuredClone(s),saved=progress(s),r=recorder();for(let i=0;i<10;i++)assert.ok(stunMark(r.c,s,e,e.p,200));assert.deepEqual(s,original);assert.deepEqual(progress(s),saved);
 const end=e.until;advance(s,end-s.clock-.001);assert.ok(stunActive(e,s.clock));advance(s,.002);assert.equal(stunActive(e,s.clock),false);assert.equal(e.hp,3);
});
test('stagger stars follow a moving actor at the returned body top, freeze with the game clock, and stay still in reduced motion',()=>{
 const e={hp:2,phase:'stun',since:4,until:5},a=recorder(),b=recorder(),moved=recorder(),later=recorder(),quiet=recorder(),quietLater=recorder();
 stunMark(a.c,{clock:4.2},e,{x:3,y:7},160);stunMark(b.c,{clock:4.2},e,{x:3,y:7},160);assert.deepEqual(a.points,b.points);
 stunMark(moved.c,{clock:4.2},e,{x:4,y:8},192);assert.equal(moved.points.length,a.points.length);for(let i=0;i<moved.points.length;i++)for(let axis=0;axis<2;axis++)assert.ok(Math.abs(moved.points[i][axis]-a.points[i][axis]-32)<1e-10);
 stunMark(later.c,{clock:4.4},e,{x:3,y:7},160);assert.notDeepEqual(later.points,a.points);
 stunMark(quiet.c,{clock:4.2},e,{x:3,y:7},160,true);stunMark(quietLater.c,{clock:4.4},e,{x:3,y:7},160,true);assert.deepEqual(quiet.points,quietLater.points);assert.equal(quiet.points.length,20);
});
test('expired, dead and non-stunned creatures never advertise an opening, and an active stun replaces a conflicting notice glyph',()=>{
 const e={hp:3,phase:'stun',since:4,until:5,awareness:{noticedAt:4,searchAt:null}},s={clock:4.2},p={x:3,y:7};
 for(const patch of [{hp:0},{phase:'wind'},{phase:'resting'},{until:4.2},{since:4.3},{until:NaN}]){const r=recorder();assert.equal(stunMark(r.c,s,{...e,...patch},p,160),false);assert.equal(r.points.length,0);}
 const r=recorder();awarenessMark(r.c,s,e,p);assert.equal(r.points.length,0);awarenessMark(r.c,s,{...e,phase:'wind'},p);assert.ok(r.points.length>0);
 assert.equal(stunMark(recorder().c,s,e,p,undefined),false);
});
test('close vertical and horizontal melee keep status stars outside Butter instead of drawing over her face',()=>{
 const e={hp:3,phase:'stun',since:0,until:.7};
 for(const hero of [{x:6,y:9},{x:7,y:10},{x:5,y:10},{x:7,y:9}])for(const clock of [.01,.2,.4,.69]){
  const r=recorder(),hx=(hero.x+.5)*32,hy=(hero.y+.88)*32;stunMark(r.c,{clock},e,{x:6,y:10},297,false,hero);assert.equal(r.points.length,20);
  for(const [x,y]of r.points)assert.ok(x<hx-26||x>hx+26||y<hy-52||y>hy+3,'a status vertex must not cover the whole hero body');
 }
});
