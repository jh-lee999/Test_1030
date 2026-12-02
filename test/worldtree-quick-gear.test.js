import assert from 'node:assert/strict';
import test from 'node:test';
import {game, progress, equip, previousTreasure, interact} from '../worldtree-journey.js';
import {TREASURES, countered} from '../worldtree-journey-world.js';

const all = TREASURES.map(item => item.id);
const start = (owned, extra={}) => game({v:1, scene:'hub', owned, ...extra});

test('the second slot remembers the actual last selection across saves and repeated exchanges', () => {
 const state=start(all,{equipped:'bow'});
 equip(state,'shroud');equip(state,'rope');
 assert.equal(state.previous,'shroud');
 equip(state,'rope');
 assert.equal(state.previous,'shroud');
 assert.equal(equip(state,'another'),false);
 const restored=game(progress(state));
 for(const expected of ['shroud','rope','shroud']){
  assert.equal(previousTreasure(restored),true);
  assert.equal(restored.equipped,expected);
  assert.ok(all.every(id=>countered(restored.owned,id)));
 }
});

test('legacy and malformed second slots select an owned alternative and do not add possessions', () => {
 for(const previous of [undefined,'crown','bow',17]){
  const state=start(all.slice(0,3),{equipped:'bow',previous});
  assert.equal(state.previous,'sword');assert.deepEqual(state.owned,all.slice(0,3));
  assert.equal(previousTreasure(state),true);assert.equal(state.equipped,'sword');
 }
 for(const owned of [[],['staff']]){
  const state=start(owned,{equipped:'staff',previous:'crown'});
  assert.equal(state.previous,null);assert.equal(previousTreasure(state),false);
 }
});

test('learning a new treasure leaves the tool Butter was holding ready for immediate return', () => {
 const state=game({v:1,scene:'netiStore',p:{x:13,y:8},face:'up',owned:['staff'],equipped:'staff',rig:{docked:true,open:true,compass:true}});
 interact(state);
 assert.deepEqual(state.owned,['staff','bow']);assert.equal(state.equipped,'bow');
 assert.equal(state.previous,'staff');previousTreasure(state);
 assert.equal(state.equipped,'staff');assert.equal(countered(state.owned,'bow'),true);
});
