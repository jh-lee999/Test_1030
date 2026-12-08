import test from 'node:test';import assert from 'node:assert/strict';
import {game,progress,pressDirection,tick,interact,use,attack,shoot,quickBow,equip,nearby} from '../worldtree-journey.js';
import {SECRET_PORTS} from '../worldtree-secret-fields.js';
import {queueContext,contextMatches} from '../worldtree-context-action.js';
const owned=['staff','bow','sword','rope','shroud','crown'];
const advance=(s,time,dt=.01)=>{for(let left=time;left>1e-8;){const n=Math.min(dt,left);tick(s,n);left-=n;}};
const seal=()=>{const s=game({v:1,scene:'southwall',p:{x:18,y:4},face:'right',owned,equipped:'crown',intro:3});s.foes=[];return s;};

test('one E during any phase of the actual bow-seal shoulder/recoil opens it once after returning to the legal tile',()=>{
 for(const dt of [1/120,1/60,1/30,.1])for(const elapsed of [0,.04,.12,.18,.2,.26,.31]){
  const s=seal(),before=progress(s);pressDirection(s,'up',1);advance(s,elapsed,dt);interact(s);
  assert.ok(s.buffer?.inspect);assert.equal(s.secrets.found.has('bow'),false);
  const waiting=structuredClone(s);tick(s,0);assert.deepEqual(s,waiting,'a paused simulation cannot finish the request');
  assert.equal(game(progress(s)).buffer,null,'pending input is not saved or silently replayed after reload');
  advance(s,.8,dt);assert.equal(s.equipped,'bow');assert.ok(s.secrets.found.has('bow'));assert.deepEqual(s.p,before.p);
  assert.equal(s.events.filter(e=>e.type==='secretOpen').length,1);assert.deepEqual(s.owned,before.owned);assert.equal(s.hp,before.hp);assert.deepEqual(progress(s).purse,before.purse);
 }
});

test('approach-and-turn E uses each already-owned treasure after the committed walking step; locked and sideways seals stay descriptive',()=>{
 for(const id of owned){
  const p=SECRET_PORTS[id],s=game({v:1,scene:p.parent,p:{x:p.x,y:p.y+2},face:'up',owned,equipped:id==='staff'?'crown':'staff',lanternOn:false,rig:{docked:true},water:{spring:true,rubble:true},court:{glass:true},archive:{water:true,print:true,clasps:3}});s.foes=[];
  const before=progress(s);assert.deepEqual(s.p,{x:p.x,y:p.y+2});pressDirection(s,'up',1);advance(s,.04);interact(s);assert.ok(s.buffer?.inspect,id);
  advance(s,.7);assert.ok(s.secrets.found.has(id),id);assert.deepEqual(s.p,{x:p.x,y:p.y+1});assert.equal(s.equipped,id);assert.deepEqual(s.owned,before.owned);assert.deepEqual(progress(s).purse,before.purse);
 }
 const unowned=game({v:1,scene:'southwall',p:{x:18,y:5},face:'up',owned:['staff'],equipped:'staff'});unowned.foes=[];pressDirection(unowned,'up',1);advance(unowned,.04);interact(unowned);advance(unowned,.8);assert.equal(unowned.secrets.found.has('bow'),false);assert.deepEqual(unowned.owned,['staff']);
 const side=seal();interact(side);advance(side,.5);assert.equal(side.secrets.found.has('bow'),false);assert.equal(side.equipped,'crown');
});

test('moving Staff light and E both honor an explicit queued turn, preserve the lantern, and light the actual adjacent lamp',()=>{
 for(const action of [use,interact])for(const dt of [1/120,1/30,.1]){
  const s=game({v:1,scene:'secretStaff',p:{x:6,y:11},face:'right',owned:['staff'],equipped:'staff',lanternOn:true,secrets:{found:['staff']}});
  pressDirection(s,'right',1);advance(s,.04,dt);pressDirection(s,'up',2);s.castAt=s.clock-.08;action(s);
  assert.ok(s.buffer?.inspect);assert.equal(s.lanternOn,true);assert.equal(s.secrets.lamps,0);
  advance(s,.15,dt);assert.equal(s.secrets.lamps,0,'the shared cast recovery still blocks an early lamp contact');
  advance(s,.45,dt);assert.deepEqual(s.p,{x:7,y:11});assert.equal(s.face,'up');assert.equal(s.secrets.lamps,1);assert.equal(s.lanternOn,true);
 }
});

test('new directions, equipment and combat cancel a pending context rather than interacting with an old target',()=>{
 for(const cancel of [s=>pressDirection(s,'right',2),s=>equip(s,'sword'),attack,shoot,quickBow]){
  const s=seal();pressDirection(s,'up',1);advance(s,.04);interact(s);assert.ok(s.buffer?.inspect);cancel(s);assert.ok(!s.buffer?.inspect);advance(s,.8);if(cancel===quickBow){assert.equal(s.equipped,'crown');assert.ok(s.events.some(e=>e.type==='dash'),'the newer deliberate dash may itself open the bow seal');}else assert.equal(s.secrets.found.has('bow'),false);
 }
 const s=seal();pressDirection(s,'up',1);advance(s,.04);interact(s);const q=s.buffer;s.motion=null;s.face=q.face;
 assert.ok(contextMatches(s,q,nearby));assert.equal(contextMatches({...s,scene:'hub'},q,nearby),false);assert.equal(contextMatches({...s,clock:q.expiresAt+.01},q,nearby),false);
 assert.equal(contextMatches({...s,p:{x:17,y:4}},q,nearby),false);
});

test('lookahead cannot buy, heal, claim rewards, start NPC speech, cross an exit or act through a dash',()=>{
 for(const kind of ['royalErpin','breadCart','secretReward','rootSpring']){
  const s=seal();s.motion={from:{x:18,y:5},to:{x:18,y:4},face:'up',duration:.15,start:0};
  assert.equal(queueContext(s,()=>({kind,x:18,y:3})),false);assert.equal(s.buffer,null);
 }
 for(const extra of [{dash:true},{exit:{to:'hub'}}]){
  const s=seal();s.motion={from:{x:18,y:5},to:{x:18,y:4},face:'up',duration:.15,start:0,...extra};assert.equal(queueContext(s,nearby),false);
 }
});
