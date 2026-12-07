import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,tick,interact} from '../worldtree-journey.js';
import {ropeNoticeZones,actionNoticeZones,noticeZones} from '../worldtree-notice-space.js';
import {movingSpan} from '../worldtree-witch-art.js';
import {DECKS,ropeTarget} from '../worldtree-witch.js';

// Authored geometric fixtures isolate the existing artist, two bank heights
// and both span axes; whole earned-save/native checks are recorded separately.
const owns=['staff','bow','sword','rope'];
const bank=(scene,p,face)=>game({v:1,scene,p,face,owned:owns,equipped:'rope',water:{rubble:true},archive:{water:true,print:true,clasps:3}});
const inside=(z,x,y)=>x/32>=z.x&&x/32<=z.x+z.w&&y/32>=z.y&&y/32<=z.y+z.h;

test('shared action clearance contains the real moving-ring rim from both banks and the vertical span without mutating play',()=>{
 for(const [scene,p,face,id,end] of [
  ['reedgate',{x:9,y:7},'right','reeds','low'],
  ['ashmarket',{x:19,y:10},'left','east','high'],
  ['ashmarket',{x:7,y:8},'right','west','low'],
  ['belfry',{x:12,y:4},'down','bell','low']
 ])for(const clock of [0,.43,1.2,2.7]){
  const s=bank(scene,p,face);s.clock=clock;
  const target=ropeTarget(s);assert.equal(target.deck.id,id);assert.equal(target.end,end);
  const before=JSON.stringify(s),zones=ropeNoticeZones(s),paint=[];
  const c=new Proxy({ellipse(x,y,rx,ry){if(rx===4&&ry===3||rx===7.5&&ry===5.5)paint.push({x,y,rx,ry});}},{get:(o,k)=>k in o?o[k]:()=>{}});
  movingSpan(c,s,DECKS[id]);
  const axis=DECKS[id].axis;
  const ring=paint.filter(a=>a.rx===4).sort((a,b)=>(axis==='x'?a.x-b.x:a.y-b.y)*(end==='low'?1:-1))[0];
  assert.ok(ring,'the existing artist painted the physical ring');
  for(const a of paint.filter(a=>Math.hypot(a.x-ring.x,a.y-ring.y)<2))for(const dx of [-a.rx-1.5,a.rx+1.5])for(const dy of [-a.ry-1.5,a.ry+1.5]){
   assert.ok(zones.some(z=>inside(z,a.x+dx,a.y+dy)),'the actual painted ring and ready rim, not only a map tile, stay clear');
  }
  for(const z of zones)assert.ok(actionNoticeZones(s).some(a=>JSON.stringify(a)===JSON.stringify(z)));
  assert.equal(JSON.stringify(s),before,'rendering/layout cannot change targets, time, events, HP or the save');
 }
});

test('speech and result cards use the same real approaching-body and committed-attack footprints',()=>{
 const s=bank('reedgate',{x:9,y:7},'right');
 for(let i=0;i<600&&!s.foes.some(e=>e.phase==='wind');i++)tick(s,1/120);
 const attacker=s.foes.find(e=>e.phase==='wind');assert.ok(attacker?.targets.length,'a normal running patrol actually commits an attack');
 const before=JSON.stringify(s),action=actionNoticeZones(s),card=noticeZones(s);
 for(const at of attacker.targets)assert.ok(action.some(z=>!z.ring&&inside(z,(at.x+.5)*32,(at.y+.88)*32)));
 for(const z of action)assert.ok(card.some(a=>JSON.stringify(a)===JSON.stringify(z)));
 assert.equal(JSON.stringify(s),before);
});

test('catching then tying the real bank knot releases its temporary clearance; unowned Rope reveals none',()=>{
 const s=bank('reedgate',{x:9,y:8},'right');
 for(let i=0;i<800&&!ropeTarget(s)?.aligned;i++)tick(s,1/120);
 assert.ok(ropeTarget(s)?.aligned);interact(s);assert.equal(s.tether?.id,'reeds');assert.equal(ropeNoticeZones(s).length,2);
 interact(s);assert.ok(s.witch.ties.has('reeds'));assert.equal(s.tether,null);assert.deepEqual(ropeNoticeZones(s),[]);
 const before=progress(s),events=JSON.stringify(s.events);actionNoticeZones(s);noticeZones(s);assert.deepEqual(progress(s),before);assert.equal(JSON.stringify(s.events),events);
 const early=game({v:1,scene:'reedgate',p:{x:9,y:8},face:'right',owned:['staff','bow','sword']});
 assert.deepEqual(ropeNoticeZones(early),[]);
});
