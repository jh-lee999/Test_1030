import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,interact,tick,walk,use} from '../worldtree-journey.js';
import {flyBeads} from '../worldtree-highpass.js';

// Isolated lifecycle fixtures. Native/UI evidence uses complete earned saves
// once and ordinary controls; it never assigns actor, HP, clock or room state.
const caster=s=>s.foes.find(e=>e.id==='sluice-bead');
const guardian=s=>s.foes.find(e=>e.id==='sluice-stone');
const initial=()=>game({v:1,scene:'lake',p:{x:12,y:11},face:'left',owned:['staff','bow','sword'],equipped:'sword',previous:'staff',water:{spring:true},hp:5});
function pass(s,t,dt){for(let left=t;left>1e-8;left-=dt)tick(s,Math.min(left,dt));}
function until(s,condition,dt,max=6){for(let left=max;left>1e-8&&!condition();left-=dt)tick(s,Math.min(left,dt));assert.ok(condition());}
function resolved(dt=1/120){
 const s=initial();interact(s);
 until(s,()=>caster(s).spent&&!s.beads.length&&guardian(s).hp===7,dt);
 return s;
}

test('a resolved one-use support bead does not heal the wounded guardian again after a normal whole-save reload',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=resolved(dt),saved=progress(s),loaded=game(saved);
  pass(loaded,3.4,dt);assert.equal(guardian(loaded).hp,7,'reloading cannot refill a used charge');
  assert.equal(caster(loaded).spent,true);assert.deepEqual(saved.supportSpent,['sluice-bead']);
  assert.deepEqual(progress(game(saved)),saved);assert.equal(loaded.hp,saved.hp);
 }
});

test('taking a support bead at full health still saves its consumption even though no health value changes',()=>{
 const s=initial(),mage=caster(s);mage.spent=true;s.clock=1;
 s.beads=[{owner:mage.id,ally:guardian(s).id,p:{x:12,y:11.2},from:{x:12,y:11.2},start:.9}];
 const revision=s.revision,hp=s.hp;assert.ok(!('supportSpent' in progress(s)),'a pending flight keeps its existing retry checkpoint');
 flyBeads(s,.9,s.p,s.p,()=>false,e=>e.p);
 assert.equal(s.hp,hp);assert.equal(s.beads.length,0);assert.ok(s.revision>revision,'normal revision-based autosave must see the resolved consumption');
 assert.deepEqual(progress(s).supportSpent,[mage.id]);assert.equal(caster(game(progress(s))).spent,true);
 assert.ok(s.events.some(e=>e.type==='stealBead'&&!e.healed));
});

test('an unfinished or still flying support cast retains one retry on reload rather than losing its effect',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=initial();interact(s);until(s,()=>caster(s).phase==='weave',dt);
  const weaving=game(progress(s));assert.ok(!caster(weaving).spent);assert.ok(!('supportSpent' in progress(s)));
  until(s,()=>caster(s).spent&&s.beads.length===1,dt);const saved=progress(s);assert.equal(guardian(s).hp,6);assert.ok(!('supportSpent' in saved));
  const loaded=game(saved);until(loaded,()=>caster(loaded).spent&&!loaded.beads.length&&guardian(loaded).hp===7,dt);
  assert.deepEqual(progress(loaded).supportSpent,['sluice-bead']);
 }
});

test('legacy saves stay exact, only the current live support caster can consume a charge, and an actual room revisit starts a fresh visit',()=>{
 const legacy=progress(initial());assert.ok(!('supportSpent' in legacy));assert.deepEqual(progress(game(legacy)),legacy);
 for(const flags of [null,'sluice-bead',['sluice-stone','not-in-this-room',null,42]]){
  const s=game({...legacy,supportSpent:flags});assert.ok(!caster(s).spent);assert.ok(!('supportSpent' in progress(s)));assert.equal(guardian(s).hp,8);
 }
 const saved=progress(resolved()),s=game({...saved,p:{x:22,y:10},face:'right'});assert.equal(caster(s).spent,true);
 assert.ok(walk(s,'right'));pass(s,.22,1/120);assert.equal(s.scene,'falls');assert.ok(!('supportSpent' in progress(s)));
 assert.ok(walk(s,'left'));pass(s,.22,1/120);assert.equal(s.scene,'lake');assert.ok(!caster(s).spent);assert.ok(!('supportSpent' in progress(s)));
 const combat=game({...saved,p:{x:8,y:13},face:'up'});assert.ok(use(combat));pass(combat,.14,1/120);assert.equal(caster(combat).hp,0);
 const dead=game({...progress(combat),supportSpent:['sluice-bead']});assert.ok(!dead.foes.some(e=>e.id==='sluice-bead'&&e.hp));assert.ok(!('supportSpent' in progress(dead)));
});
