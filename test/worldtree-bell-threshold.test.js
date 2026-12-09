import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,walk,tick,exitLocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {DIRECTIONS,shift} from '../worldtree-world.js';

// Isolated locomotion fixtures, not a naturally earned campaign. Use the real
// aligned map mouth: the old bell tread lies below the straight approach.
const gate=SCENES.reedgate.exits.find(e=>e.witch==='ring');
const approach=shift(gate,...DIRECTIONS[gate.face],-1);
const before=shift(gate,...DIRECTIONS[gate.face],-2);
function fixture(p,tied=true){
 return game({v:1,scene:'reedgate',p,face:gate.face,owned:['staff','bow','sword','rope'],equipped:'rope',previous:'sword',hp:5,
  witch:{ties:tied?['reeds']:[],ring:false},water:{rubble:true},purse:{gold:22,bun:true}});
}
function advance(s){for(let i=0;i<15;i++)tick(s,1/60);}

test('the straight approach to the aligned marsh exit rings its bell after tying the bridge',()=>{
 const s=fixture(before),purse=structuredClone(s.purse),hp=s.hp;
 assert.ok(walk(s,gate.face));advance(s);
 assert.deepEqual(s.p,approach);
 assert.equal(s.witch.ring,true,'walking onto the actual threshold must ring the connected bell');
 assert.equal(s.events.filter(e=>e.type==='chime').length,1);
 assert.ok(walk(s,gate.face));advance(s);
 assert.equal(s.scene,'watchmere');
 assert.equal(s.hp,hp);assert.deepEqual(s.purse,purse);
 assert.equal(s.equipped,'rope');assert.equal(s.previous,'sword');
});

test('an earned old save waiting at the real threshold can walk out without an extra detour or E',()=>{
 const pending=progress(fixture(approach)),s=game(pending);
 assert.deepEqual(progress(s),pending,'loading does not silently ring or migrate the save');
 assert.equal(s.witch.ring,false);
 assert.ok(walk(s,gate.face));
 assert.equal(s.events.filter(e=>e.type==='chime').length,1,'one chime before the ordinary room transition clears field effects');
 advance(s);
 assert.equal(s.scene,'watchmere');assert.equal(s.witch.ring,true);
 const saved=progress(s);assert.deepEqual(progress(game(saved)),saved);
});

test('the aligned threshold keeps the untied bridge gate closed',()=>{
 const s=fixture(before,false);
 assert.ok(walk(s,gate.face));advance(s);
 assert.deepEqual(s.p,approach);assert.equal(s.witch.ring,false);
 assert.equal(exitLocked(s,gate),true);assert.equal(walk(s,gate.face),false);
 advance(s);assert.equal(s.scene,'reedgate');
 assert.equal(s.events.some(e=>e.type==='chime'),false);
});
