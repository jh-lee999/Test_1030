import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {game,progress,tick,use,equip} from '../worldtree-journey.js';
import {carriesStaff} from '../worldtree-held-staff.js';

const earned=JSON.parse(readFileSync(new URL('./fixtures/worldtree-rope634635.json',import.meta.url)));
const advance=(s,seconds)=>{for(let left=seconds;left>1e-8;){const dt=Math.min(.005,left);tick(s,dt);left-=dt;}};
// Actual save replay in an isolated engine,not a reset of the native adventure.
const casting=s=>s.clock-s.castAt<.23;

test('the earned three-tile loot pull keeps the actual rope in hand through its late travel and then restores the idle staff',()=>{
 const s=game(earned.before);assert.deepEqual(progress(s),earned.before);assert.ok(carriesStaff(s));
 assert.ok(use(s));let lateFrames=0;
 for(let i=0;i<100;i++){
  if(s.lootRope){
   const before=structuredClone(s);
   assert.equal(carriesStaff(s,{casting:casting(s)}),false,'an attached rope still occupies the hands after the brief casting pose');
   assert.deepEqual(s,before,'drawing selection must not collect or move a saved drop');
   if(!casting(s))lateFrames++;
  }
  tick(s,.005);
 }
 assert.ok(lateFrames>=20,'exercise the observed post-cast interval,not only the initial throw');
 assert.equal(s.lootRope,null);assert.ok(carriesStaff(s,{casting:casting(s)}));
 assert.deepEqual(progress(s),earned.after,'same whole earned pickup,HP,gold,paid ledger,treasures and world flags');
});

test('a real mid-pull gear cancellation releases the held rope without leaving the primary staff hidden or awarding the coin',()=>{
 const s=game(earned.before);assert.ok(use(s));advance(s,.25);assert.ok(s.lootRope);
 assert.ok(equip(s,'crown'));advance(s,.01);
 assert.equal(s.lootRope,null);assert.ok(carriesStaff(s,{casting:casting(s)}));
 assert.equal(s.purse.gold,earned.before.purse.gold);assert.equal(s.purse.paid.has('ash-eaves'),false);
 assert.ok(s.purse.drops.has('ash-eaves'));assert.deepEqual(progress(game(progress(s))),progress(s));
});
