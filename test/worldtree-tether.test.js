import test from 'node:test';
import assert from 'node:assert/strict';
import {game,nearby,interact,equip,use,tick,progress} from '../worldtree-journey.js';
import {DECKS,cleat,ropePrompt,ropeTarget} from '../worldtree-witch.js';

// Explicit model fixtures; earned native saves exercise the same interactions.
const owned=['staff','bow','sword','rope','shroud','crown'];
function make(deck,end='low',offset=0){
 const p=cleat(deck,end);if(deck.axis==='x')p.y+=offset;else p.x+=offset;
 const face=deck.axis==='x'?(end==='low'?'right':'left'):(end==='low'?'down':'up');
 const treasures=deck.id==='rootspan'?owned:owned.slice(0,4);
 const s=game({v:1,scene:deck.scene,p,face,owned:treasures,equipped:'sword',water:{rubble:true},court:{glass:true,procession:true},archive:{clasps:3,water:true,print:true},root:{altar:true,shown:true,cooled:true}});s.foes=[];return s;
}
const phase=(s,d,fraction)=>{s.clock=((fraction-d.phase+1)%1)*d.period;};
const wait=(s,seconds)=>{for(let left=seconds;left>1e-7;){const dt=Math.min(left,1/60);tick(s,dt);left-=dt;}};
const cast=s=>s.events.findLast(e=>e.type==='throwRope');

test('E uses the owned rope at both banks of all five decks, matching an ordinary equip/X cast',()=>{
 for(const deck of Object.values(DECKS))for(const end of ['low','high'])for(const aligned of [false,true]){
  const a=make(deck,end),b=make(deck,end);phase(a,deck,aligned?0:.25);b.clock=a.clock;
  const hint=nearby(a);assert.equal(hint.kind,'deckRing',deck.id+'/'+end);assert.equal(hint.useTool,'rope');assert.equal(hint.id,deck.id);
  interact(a);equip(b,'rope');use(b);
  assert.deepEqual(progress(a),progress(b));assert.deepEqual(cast(a),cast(b));assert.equal(cast(a).hit,aligned);assert.equal(a.witch.ties.has(deck.id),false,'catching is not an automatic knot');
  assert.equal(!!a.tether,aligned);
 }
});
test('owning, facing, distance, movement and existing hand/object interactions still gate the new action',()=>{
 const d=DECKS.rootspan,s=make(d);phase(s,d,0);assert.ok(ropePrompt(s));
 s.owned=s.owned.filter(id=>id!=='rope');assert.equal(ropePrompt(s),null);s.owned=[...owned];
 s.face='left';assert.equal(ropePrompt(s),null);s.face='right';s.p.x=7;assert.equal(ropePrompt(s),null);s.p.x=10;s.p.y=11;assert.equal(ropePrompt(s),null);
 s.p={x:10,y:8};s.motion={};assert.equal(ropePrompt(s),null);s.motion=null;
 s.witch.ties.add(d.id);assert.equal(ropePrompt(s),null);s.witch.ties.clear();
 s.p={x:8,y:7};assert.ok(ropePrompt(s));assert.equal(nearby(s).kind,'rootWinch','the existing physical winch stays ahead of a nearby ring');interact(s);assert.equal(s.equipped,'sword');assert.equal(cast(s),undefined);
});
test('an off-post catch preserves the held line, then E ties only at the actual cleat and the permanent knot survives reload',()=>{
 const d=DECKS.rootspan,s=make(d,'low',1);phase(s,d,Math.asin(1/d.travel)/(2*Math.PI));
 assert.equal(ropeTarget(s).aligned,true);interact(s);assert.ok(s.tether);assert.equal(ropePrompt(s),null);assert.equal(nearby(s),null,'E must not silently release a held line before the post');
 const caught=game(progress(s));assert.equal(caught.tether,null);assert.equal(caught.witch.ties.has(d.id),false,'a temporary catch is not a saved solved bridge');
 s.p=cleat(d,'low');assert.equal(nearby(s).kind,'tiePost');interact(s);assert.ok(s.witch.ties.has(d.id));assert.equal(s.tether,null);assert.equal(ropePrompt(s),null);
 const done=game(progress(s));assert.ok(done.witch.ties.has(d.id));assert.equal(ropePrompt(done),null);
});
test('a queued contextual cast rechecks the moving ring when it actually fires',()=>{
 const d=DECKS.rootspan,s=make(d);phase(s,d,Math.asin(.6/d.travel)/(2*Math.PI));assert.equal(ropeTarget(s).aligned,true);
 s.castAt=s.clock;interact(s);assert.equal(cast(s),undefined);assert.ok(s.buffer);wait(s,.32);
 assert.ok(cast(s));assert.equal(cast(s).hit,false,'the old alignment is not cached while the cast waits');assert.equal(s.tether,null);assert.equal(s.witch.ties.has(d.id),false);
});
