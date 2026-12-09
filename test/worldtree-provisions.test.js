import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,walk,tick,use,interact,nearby,blocked,buySupply,snack} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {supplyCaches,breadHealing,purchaseSupply} from '../worldtree-journey-forage.js';
import {fieldNotice} from '../worldtree-field-notices.js';

const owned=['staff','bow','sword','rope'];
const ready={high:true,water:true,print:true,clasps:3,stair:true};
const purse={gold:13,bun:true,caches:['buried-side','freight-bank','reed-alcove'],paid:['foundry-sentry']};
const shop=extra=>game({v:1,scene:'bakery',p:{x:14,y:9},face:'up',owned,equipped:'rope',archive:ready,cleared:['foundry-sentry'],purse,hp:3,...extra});
function pass(s,t){for(let left=t;left>1e-8;left-=1/60)tick(s,Math.min(left,1/60));}
function step(s,face){assert.ok(walk(s,face));pass(s,.16);}

test('the upper canal cache requires the real bow crossing, stays solid and pays once through reload',()=>{
 const raw={v:1,scene:'freightCut',p:{x:10,y:5},face:'right',owned:['staff'],equipped:'staff'};
 const before=game(raw);assert.equal(walk(before,'right'),false);assert.equal(nearby(before)?.useTool,undefined);
 const s=game({...raw,owned:['staff','bow'],equipped:'bow'});
 for(let n=0;n<3;n++){assert.ok(use(s));pass(s,.6);}
 assert.ok(s.cleared.has('canal-drone'));assert.equal(s.purse.gold,2);assert.equal(s.p.x,14);
 step(s,'right');step(s,'up');step(s,'up');s.face='right';
 assert.equal(nearby(s)?.id,'freight-bank');assert.ok(blocked(s,{x:16,y:3}));interact(s);assert.equal(s.purse.gold,5);
 const r=game(progress(s));interact(r);assert.equal(r.purse.gold,5);assert.deepEqual([...r.purse.caches],['freight-bank']);
 assert.equal(fieldNotice(s.message).kind,'result');assert.equal(fieldNotice(s.message).body,'골드 +3');
 assert.equal(supplyCaches('reedgate')[0].gold,4);assert.equal(SCENES.reedgate.props.find(p=>p.id==='reed-alcove').x,20);
});
test('gold buys one lasting food improvement and the same real bread slots recover the actual amount',()=>{
 const s=shop();assert.equal(s.purse.gold,13);assert.equal(breadHealing(s),2);
 interact(s);assert.equal(s.purse.gold,13);assert.equal(s.purse.wrap,false);
 assert.ok(buySupply(s,'wrap'));assert.equal(s.purse.gold,5);assert.equal(s.purse.wrap,true);assert.equal(breadHealing(s),3);
 assert.equal(fieldNotice(s.message).icon,'warmWrap');
 assert.equal(buySupply(s,'wrap'),false);assert.equal(s.purse.gold,5);assert.equal(s.equipped,'rope');assert.deepEqual(s.owned,owned);
 assert.ok(buySupply(s,'bread'));assert.equal(s.purse.gold,3);assert.ok(s.purse.bun&&s.purse.spare);
 assert.equal(buySupply(s,'bread'),false);assert.equal(s.purse.gold,3);
 const r=game(progress(s));assert.equal(r.purse.gold,3);assert.ok(r.purse.wrap&&r.purse.spare);assert.ok(snack(r));assert.equal(r.hp,6);
 assert.ok(r.purse.bun&&!r.purse.spare);assert.equal(snack(r),false,'a full-health press does not waste the remaining bread');
 r.hp=1;assert.ok(snack(r));assert.equal(r.hp,4);assert.equal(r.purse.bun,false);
 assert.ok(buySupply(r,'bread'));assert.equal(r.purse.gold,1);assert.equal(game(progress(r)).purse.gold,1);
});
test('trade validates its actual physical counter, funds, ownership and recovery without granting a seventh treasure',()=>{
 for(const extra of [{scene:'hub'},{p:{x:12,y:12}}]){
  const s=shop(extra),before=progress(s);assert.equal(buySupply(s,'wrap'),false);assert.deepEqual(progress(s),before);
 }
 const recovering=shop();recovering.recoveryUntil=1;assert.equal(buySupply(recovering,'wrap'),false);assert.equal(recovering.purse.gold,13);
 const poor=shop({purse:{gold:7,caches:['buried-side','freight-bank'],bun:true}});assert.equal(buySupply(poor,'wrap'),false);assert.equal(poor.purse.gold,7);
 const unknown=shop();assert.equal(purchaseSupply(unknown,'crown',()=>{}),false);assert.equal(unknown.purse.gold,13);
});
test('old purses keep ordinary bread, and saved permanent purchases cannot restore their spent price',()=>{
 const old=shop({purse:{gold:4,bun:true,caches:['buried-side']}});assert.equal(old.purse.wrap,false);assert.equal(breadHealing(old),2);
 assert.ok(snack(old));assert.equal(old.hp,5);assert.equal(game(progress(old)).purse.gold,4);
 const invalid=shop({purse:{gold:7,wrap:true,caches:['buried-side','freight-bank']}});assert.equal(invalid.purse.wrap,false);
 const purchased=shop({purse:{...purse,wrap:true}});assert.equal(purchased.purse.gold,5);assert.ok(purchased.purse.wrap);
});
test('saves on new physical stock and cache footprints resume on nearby legal ground with their earned possessions',()=>{
 for(const [scene,p] of [['bakery',{x:14,y:8}],['freightCut',{x:16,y:3}],['reedgate',{x:20,y:11}]]){
  const s=shop({scene,p,witch:{ties:['reeds'],ring:true}});
  assert.equal(s.scene,scene);assert.equal(blocked(s,s.p),false);assert.equal(Math.abs(s.p.x-p.x)+Math.abs(s.p.y-p.y),1);
  assert.deepEqual(s.owned,owned);assert.equal(s.purse.gold,13);
 }
});
