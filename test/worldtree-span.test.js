import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,walk,tick,interact,nearby,blocked} from '../worldtree-journey.js';
import {foePosition} from '../worldtree-journey-combat.js';
import {clearAim} from '../worldtree-patrol.js';
import {ropeTarget} from '../worldtree-witch.js';
import {SCENES} from '../worldtree-journey-world.js';

// Explicit level fixtures. Native checks restore separately earned whole records.
const ready={v:1,scene:'rootLift',p:{x:10,y:8},face:'right',hp:5,
 owned:['staff','bow','sword','rope','shroud','crown'],equipped:'rope',
 witch:{ring:true,ties:['bell','east','west','reeds']},court:{glass:true,procession:true},
 root:{altar:true,shown:true,cooled:true},water:{rubble:true},purse:{bun:true}};
function pass(s,seconds,check=()=>{}){for(let t=0;t<seconds-1e-8;t+=1/60){tick(s,Math.min(1/60,seconds-t));check(s);}}
const tied=extra=>game({...ready,witch:{...ready.witch,ties:[...ready.witch.ties,'rootspan']},...extra});
const at=e=>({x:Math.round(e.x),y:Math.round(e.y)});

test('the familiar ring can be caught and tied from a safe west bank without a combat-clear condition',()=>{
 const s=game(ready),before=progress(s);let live=0;
 pass(s,10,()=>{assert.equal(s.hp,5);for(const e of s.foes){assert.ok(foePosition(e,s.clock).x>=15);assert.equal(blocked(s,at(foePosition(e,s.clock))),false);if(e.phase==='wind'||e.phase==='strike')live++;}});
 assert.equal(live,0);assert.equal(s.pulses.length,0);assert.equal(s.cleared.size,0);
 for(let t=0;t<6&&!ropeTarget(s)?.aligned;t+=1/60)tick(s,1/60);
 assert.ok(ropeTarget(s)?.aligned);interact(s);assert.ok(s.tether);pass(s,.32);interact(s);pass(s,.32);
 assert.ok(s.witch.ties.has('rootspan'));assert.equal(s.foes.filter(e=>e.hp>0).length,2);
 assert.deepEqual(s.owned,before.owned);assert.deepEqual(progress(s).purse,before.purse);assert.equal(s.hp,5);
 for(let i=0;i<3;i++){assert.ok(walk(s,'right'));pass(s,.16);}
 let aimed=false;for(let t=0;t<4&&!aimed;t+=1/60){tick(s,1/60);aimed=s.foes.some(e=>e.kind==='drone'&&e.phase==='wind');}
 assert.ok(aimed,'the newly crossed lane becomes an actual ranged threat');assert.equal(s.hp,5,'the first warning precedes damage');
});

test('the landing and well roots break sight while leaving both ordinary exits reachable',()=>{
 const s=tied({p:{x:18,y:10}}),map=SCENES.rootLift,solid=p=>blocked(s,p);
 assert.equal(clearAim({x:18,y:8},s.p,solid,4.65),false);
 assert.equal(clearAim({x:18,y:8},s.p,p=>p.x===18&&p.y===9?false:solid(p),4.65),true,'the well root is the actual cover');
 pass(s,6);assert.equal(s.hp,5);assert.equal(s.events.some(e=>e.type==='dronePulse'),false);
 const q=[s.p],seen=new Set([s.p.x+','+s.p.y]);for(const p of q)for(const[dx,dy]of [[0,1],[1,0],[0,-1],[-1,0]]){
  const next={x:p.x+dx,y:p.y+dy},key=next.x+','+next.y;if(seen.has(key)||solid(next))continue;seen.add(key);q.push(next);
 }
 for(const exit of map.exits)assert.ok(seen.has(exit.x+','+exit.y));
 for(const point of [{x:15,y:8},{x:15,y:7},{x:17,y:10},{x:18,y:10}])assert.ok(seen.has(point.x+','+point.y));
});

test('defeat after a partial clear keeps the bridge, the defeated scout and its once-earned money',()=>{
 const s=tied({p:{x:17,y:8},hp:1,cleared:['root-scout'],purse:{gold:2,paid:['root-scout'],bun:true}}),before=progress(s);
 assert.equal(s.foes.length,1);assert.equal(s.foes[0].id,'root-runner');
 for(let t=0;t<12&&s.hp<5;t+=1/60)tick(s,1/60);
 assert.equal(s.hp,5);assert.deepEqual(s.p,{x:4,y:10});assert.ok(s.witch.ties.has('rootspan'));
 assert.deepEqual(s.owned,before.owned);assert.deepEqual(progress(s).purse,before.purse);assert.deepEqual([...s.cleared],before.cleared);
 assert.deepEqual(s.foes.map(e=>e.id),['root-runner']);assert.ok(s.events.some(e=>e.type==='recover'));
 const saved=progress(s);assert.deepEqual(progress(game(saved)),saved);
});

test('new cover repairs an old overlapping position by one free step and keeps the rest of the save',()=>{
 const before=progress(tied({p:{x:15,y:8}}));
 for(const p of [{x:16,y:7},{x:18,y:9}]){
  const s=game({...before,p});assert.equal(Math.abs(s.p.x-p.x)+Math.abs(s.p.y-p.y),1);assert.equal(blocked(s,s.p),false);
  assert.deepEqual(progress(s),{...before,p:s.p});assert.deepEqual(progress(game(progress(s))),progress(s));
 }
 for(const p of [{x:17,y:6},{x:18,y:8}]){
  const s=game({...before,p});assert.deepEqual(s.p,p);assert.ok(s.foes.every(e=>e.p.x!==p.x||e.p.y!==p.y),'a resumed player keeps the patrol anchor');
 }
});

test('cleared patrols and their paid currency survive repeated room loads without a new reward',()=>{
 const s=tied({p:{x:18,y:10},cleared:['root-scout','root-runner'],purse:{gold:3,paid:['root-scout','root-runner'],bun:true}}),saved=progress(s);
 for(let i=0;i<5;i++){const resumed=game(saved);assert.equal(resumed.foes.length,0);assert.deepEqual(progress(resumed),saved);pass(resumed,2);assert.deepEqual(progress(resumed),saved);}
});
