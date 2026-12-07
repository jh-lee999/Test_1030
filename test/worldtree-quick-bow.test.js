import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {game,progress,pressDirection,tick,use,previousTreasure,canQuickBow,quickBow} from '../worldtree-journey.js';
import {countered} from '../worldtree-journey-world.js';
import {CAVES} from '../worldtree-cave.js';
import {finisherMark} from '../worldtree-finisher-art.js';

const earned=JSON.parse(readFileSync(new URL('../docs/worldtree-quickbow173-earned.json',import.meta.url)));
const first=JSON.parse(readFileSync(new URL('../docs/worldtree-shutter172-earned.json',import.meta.url)));
function pass(s,seconds,dt){while(seconds>1e-8){const n=Math.min(seconds,dt);tick(s,n);seconds-=n;}}

test('a locked or recovering quick bow cannot change equipment or discard a pending action',()=>{
 const noBow=game(first),snapshot=structuredClone(noBow);
 assert.equal(canQuickBow(noBow),false);assert.equal(quickBow(noBow),false);assert.deepEqual(noBow,snapshot);
 for(const condition of ['cooldown','recovery','intro','finisher','thread']){
  const s=game(earned);s.turn={face:'left',source:'ArrowLeft'};s.buffer={item:'sword',face:'down'};
  if(condition==='cooldown')s.dashReady=s.clock+.2;
  if(condition==='recovery')s.recoveryUntil=s.clock+.2;
  if(condition==='intro')s.intro=0;
  // Explicit guard fixtures, not earned gameplay or a running browser edit.
  if(condition==='finisher')s.finisher={fixture:true};
  if(condition==='thread')s.thread={fixture:true};
  const before=structuredClone(s);assert.equal(canQuickBow(s),false,condition);assert.equal(quickBow(s),false,condition);assert.deepEqual(s,before,condition);
 }
});

test('a mid-stride dedicated dash follows the latest turn once and preserves the X treasure and C history',()=>{
 for(const dt of [1/120,1/60,1/30,.1]){
  const s=game(earned),before=progress(s);s.face='up';
  pressDirection(s,'up','ArrowUp');pass(s,.02,dt);pressDirection(s,'left','ArrowLeft');
  assert.equal(s.turn.face,'left');assert.equal(quickBow(s),false,'normal walking queues the use');
  assert.equal(s.equipped,before.equipped);assert.equal(s.previous,before.previous);assert.equal(s.buffer.face,'left');assert.ok(s.buffer.dash);
  pass(s,.8,dt);assert.deepEqual(s.p,{x:11,y:4});assert.equal(s.face,'left');
  assert.equal(s.events.filter(e=>e.type==='dash').length,1);assert.ok(countered(s.owned,'sword'));
  assert.deepEqual(s.owned,before.owned);assert.deepEqual(progress(s).purse,before.purse);assert.equal(s.hp,before.hp);assert.equal(s.lanternOn,before.lanternOn);
  assert.ok(previousTreasure(s));assert.equal(s.equipped,before.previous);assert.ok(countered(s.owned,'sword'));
  assert.deepEqual(progress(game(progress(s))),progress(s));
 }
});

test('the same dedicated dash key pushes a stone without selecting the Bow; an active trip cannot restart',()=>{
 for(const dedicated of [false,true]){
  const s=game({v:1,intro:3,owned:['staff','bow','sword'],equipped:dedicated?'sword':'bow',water:{spring:true},earth:{met:true},scene:'basaltRun',p:CAVES.basaltRun.start,face:'right'}),selected=s.equipped,previous=s.previous;
  assert.ok(canQuickBow(s));assert.ok(dedicated?quickBow(s):use(s));assert.ok(s.glide);assert.equal(s.equipped,selected);assert.equal(s.previous,previous);const moving=structuredClone(s);
  assert.equal(quickBow(s),false);assert.deepEqual(s,moving);pass(s,2,1/60);assert.deepEqual(s.p,{x:15,y:11});
 }
});

test('the finishing mark is available from another tool, and disappears during real protection or cooldown',()=>{
 const s=game(earned),e={id:'fixture-fork',kind:'fork',hp:1,hurtAt:-1,hurtUntil:-1,p:{x:15,y:6},phase:'patrol',face:'up'};
 let fills=0;const c={save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){fills++;}};
 finisherMark(c,s,e,e.p,100);assert.equal(fills,2,'the real shortcut can select the owned Bow from Sword');
 for(const condition of ['protected','cooldown','boss']){
  fills=0;e.hurtUntil=condition==='protected'?s.clock+.42:-1;s.dashReady=condition==='cooldown'?s.clock+.48:0;e.guardian=condition==='boss';
  finisherMark(c,s,e,e.p,100);assert.equal(fills,0,condition);
 }
});
