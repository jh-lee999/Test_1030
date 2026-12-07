import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,attack,shoot,use,tick,blocked} from '../worldtree-journey.js';
import {archiveBody} from '../worldtree-archive-body.js';
import {strikeArchive,interceptArchive} from '../worldtree-archive-contact.js';
import {slingOrigin} from '../worldtree-sling-origin.js';
import {STAFF} from '../worldtree-strikes.js';
import {contactSword} from './helpers/worldtree-contact.js';

// Explicit material-contact fixtures, separate from the native check's whole
// earned chapter checkpoint and actual rendered trap locks.
function fixture(book=true,p={x:8,y:9},face='up'){
 const s=game({v:1,scene:book?'firstLeaf':'letterpress',p,face,owned:['staff','bow','sword'],equipped:'sword',water:{rubble:true},archive:{water:true,print:book}});
 Object.assign(s.compositor,{phase:book?'open':'ground',at:{x:8,y:8},aim:{x:8,y:8},since:0,until:book?3.1:.62,rest:book?0:null});return s;
}
function pass(s,time,dt=1/120){for(let left=time;left>1e-8;left-=dt)tick(s,Math.min(left,dt));}
const hits=s=>s.events.filter(e=>e.type==='archiveHit');

test('staff contact responds once per sweep in four directions without cutting, damaging or retiming either trap',()=>{
 for(const book of [false,true])for(const [p,face]of [[{x:8,y:9},'up'],[{x:7,y:8},'right'],[{x:9,y:8},'left'],[{x:8,y:7},'down']])for(const dt of [1/120,1/30,.1]){
  const s=fixture(book,p,face),before=progress(s),trap=structuredClone(s.compositor);assert.ok(attack(s));pass(s,.14,dt);
  assert.equal(hits(s).length,1,JSON.stringify({book,p,face,dt}));assert.equal(hits(s)[0].book,book);assert.equal(hits(s)[0].cause,'staff');
  assert.deepEqual(progress(s),before);assert.deepEqual(s.compositor,trap);assert.equal(s.events.find(e=>e.type==='staffSwing').hit,true);
  pass(s,STAFF.recovery-s.clock+.001,dt);const next=s.clock;assert.ok(attack(s));pass(s,STAFF.wind+.001,dt);assert.equal(hits(s).length,1);assert.ok(hits(s)[0].t>next,'a second actual sweep responds after the first cosmetic event expires');
 }
});

test('material responses cannot cross intervening scenery, reach a distant body or hit behind the sweep',()=>{
 const s=fixture();
 assert.equal(strikeArchive(s,{x:8,y:10},'up',p=>p.y===9),false);
 assert.equal(strikeArchive(s,{x:8,y:12},'up',()=>false),false);
 assert.equal(strikeArchive(s,{x:8,y:10},'down',()=>false),false);
 assert.equal(strikeArchive(s,{x:8,y:9},'up',p=>blocked(s,p)),true,'a grounded body does not occlude its own material');
 assert.equal(hits(s).length,1);
});

test('a wrong blade strike gives resistance, while the original exposed binding still cuts first and survives reload',()=>{
 const closed=fixture(true);closed.compositor.phase='ground';closed.compositor.rest=null;
  const before=structuredClone(closed.compositor);assert.ok(use(closed));contactSword(closed);assert.equal(hits(closed).length,1);assert.deepEqual(closed.compositor,before);assert.equal(closed.archive.clasps,0);
  const open=fixture(true);assert.ok(use(open));contactSword(open);assert.equal(open.archive.clasps,1);assert.equal(hits(open).length,0);assert.equal(open.compositor.phase,'rise');
 assert.equal(game(progress(open)).archive.clasps,1);
});

test('a stone stops at the raised painted body, with a single material response and unchanged trap progress',()=>{
 for(const book of [false,true])for(const dt of [1/120,1/30,.1]){
  const s=fixture(book,{x:8,y:10}),before=progress(s),trap=structuredClone(s.compositor);assert.ok(shoot(s));const shot=s.inFlight,oldEnd=shot.to;
  pass(s,.2,dt);assert.notEqual(shot.to,oldEnd);assert.equal(shot.surface,book?'wood':'metal');assert.equal(hits(s).length,1);assert.equal(hits(s)[0].cause,'sling');
  assert.ok(shot.to.y>8&&shot.to.y<9);assert.equal(s.inFlight,null);assert.equal(s.events.filter(e=>e.type==='slingImpact').length,1);
  assert.deepEqual(progress(s),before);assert.deepEqual(s.compositor,trap);
 }
});

test('a moving body intercepts over the same tick, but a removed or replaced actor cannot intercept a shot',()=>{
 const s=fixture(true,{x:8,y:10}),shot={from:{x:5,y:8},to:{x:11,y:8},flight:.1,t:0,face:'right'};
 const from=archiveBody(s,.57);s.clock=.1;s.compositor.at={x:9,y:8};s.inFlight=shot;s.pending={shot};
 assert.ok(interceptArchive(s,shot,0,from));assert.equal(s.pending,null);assert.equal(shot.surface,'wood');assert.ok(shot.to.x>7&&shot.to.x<9);
 const old=archiveBody(s,.57);s.compositor={...s.compositor};assert.equal(interceptArchive(s,shot,0,old),false);
 s.compositor=null;assert.equal(interceptArchive(s,shot,0,old),false);
});

test('a point-blank upward stone responds at its visible fork inside the book, instead of jumping backwards to the foot-side ribbon',()=>{
 const s=fixture(true),before=progress(s);assert.ok(shoot(s));const shot=s.inFlight,mouth=slingOrigin(shot);
 const body=archiveBody(s,.57);assert.ok(Math.abs(mouth.x-body.center.x)<body.rx&&Math.abs(mouth.y-body.center.y)<body.ry);
 pass(s,.04);assert.deepEqual(shot.to,mouth);assert.ok(shot.to.y<8.3,'response stays up on the page beside the actual fork');assert.deepEqual(progress(s),before);
 const short={from:{x:8,y:9},to:{x:8,y:8.9},face:'up'};assert.deepEqual(slingOrigin(short),{x:8,y:8.99375},'a too-close wall retains the existing three-pixel forward launch');
});

test('body bounds follow the rendered lift rather than the floor shadow and do not create contact in other rooms',()=>{
 const s=fixture(true),ground=archiveBody(s);s.compositor.phase='idle';const air=archiveBody(s);
 assert.ok(air.center.y<ground.center.y-.5);assert.equal(air.lift,22);assert.equal(ground.lift,0);
 s.compositor=null;assert.equal(archiveBody(s),null);assert.equal(strikeArchive(s,s.p,s.face,()=>false),false);
});
