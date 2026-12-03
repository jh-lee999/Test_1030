import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,tick,nearby,interact,activeProp} from '../worldtree-journey.js';
import {SCENES,TREASURES} from '../worldtree-journey-world.js';
import {flaskStatus,reliefState,aidLead} from '../worldtree-relief.js';
import {sceneSheets} from '../worldtree-art-library.js';
import {fieldNotice} from '../worldtree-field-notices.js';
import {speechLine} from '../worldtree-speech.js';

// Explicit model fixtures. Native verification starts from a separately earned delivery.
const base={v:1,owned:TREASURES.map(t=>t.id),equipped:'staff',hp:1,
 water:{spring:true,hearth:1,lake:3,rubble:true},
 witch:{medicine:true,ring:true,ties:['west','east','bell','reeds','rootspan']},
 court:{met:true,glass:true,procession:true},root:{altar:true,shown:true,cooled:true,crossed:true},
 relief:{at:22,u:0},purse:{gold:2,bun:true}};
const clinic=extra=>game({...base,scene:'dispensary',p:{x:13,y:7},face:'up',...extra});
const until=(s,predicate,seconds=18)=>{
 for(let t=0;t<seconds&&!predicate(s);t+=1/60)tick(s,1/60);
 assert.ok(predicate(s),'expected a real simulation event within '+seconds+' seconds');
};
test('an old delivered save receives no free charge; the real clinic pickup grants a separate supply once',()=>{
 const s=clinic(),before=progress(s);
 assert.equal(flaskStatus(s),null);assert.deepEqual(s.relief,{at:22,u:0});
 assert.equal(nearby(s)?.kind,'wardPosher');assert.match(aidLead(s)[0],/비상약 받기/);
 interact(s);assert.equal(flaskStatus(s),'full');assert.equal(s.hp,1);
 assert.deepEqual(s.owned,before.owned);assert.deepEqual(progress(s).purse,before.purse);
 assert.equal(s.events.filter(e=>e.type==='flaskGift').length,1);assert.equal(s.events.some(e=>e.type==='acquire'),false);
 interact(s);assert.equal(s.events.filter(e=>e.type==='flaskGift').length,1);
 assert.equal(s.owned.length,6,'a supply is not a seventh treasure');
});
test('unearned deliveries and malformed statuses cannot grant a flask or open the clinic reward',()=>{
 for(const raw of [{at:21,flask:'full'},{at:23,flask:'full'},{at:22,flask:true},{at:22,flask:'infinite'}]){
  assert.equal(reliefState(raw,{medicine:true,ties:new Set(['west','east'])}).flask,undefined);
 }
 for(const witch of [{medicine:false,ties:['west','east']},{medicine:true,ties:['west']}]){
  const s=clinic({witch,relief:{at:22,u:0,flask:'full'}});
  assert.equal(flaskStatus(s),null);assert.equal(activeProp(s,SCENES.dispensary.props.find(p=>p.kind==='wardPosher')),false);
  interact(s);assert.equal(flaskStatus(s),null);
 }
});
test('ordinary field attacks consume one dose on lethal contact without restarting the encounter, and an empty bottle uses normal recovery',()=>{
 const s=game({...base,scene:'ashmarket',p:{x:20,y:11},checkpoint:{x:19,y:8},relief:{at:22,u:0,flask:'full'}});
 const before=progress(s),foes=s.foes;
 until(s,s=>flaskStatus(s)==='empty');
 assert.equal(s.hp,2);assert.deepEqual(s.p,before.p);assert.deepEqual(s.checkpoint,before.checkpoint);
 assert.equal(s.foes,foes);assert.equal(s.events.some(e=>e.type==='recover'),false);
 assert.equal(s.events.filter(e=>e.type==='flaskSave').length,1);assert.ok(s.immuneUntil>s.clock+1.2);
 assert.deepEqual(progress(s).purse,before.purse);assert.deepEqual(s.owned,before.owned);
 until(s,s=>s.events.some(e=>e.type==='recover'),30);
 assert.equal(flaskStatus(s),'empty');assert.deepEqual(s.p,before.checkpoint);assert.equal(s.hp,5);
});
test('environmental lethal damage follows the same one-dose rule, while nonlethal damage cannot spend it',()=>{
 for(const hp of [1,3]){
  const s=game({...base,scene:'emberway',p:{x:7,y:8},checkpoint:{x:6,y:8},hp,relief:{at:22,u:0,flask:'full'}});
  const before=progress(s);until(s,s=>s.events.some(e=>e.type==='hurt'));
  assert.equal(flaskStatus(s),hp===1?'empty':'full');assert.equal(s.hp,2);
  assert.deepEqual(s.p,before.p);assert.deepEqual(s.root,before.root);assert.equal(s.events.some(e=>e.type==='recover'),false);
 }
});
test('a lethal boss hit uses the supply without resetting the earned battle health or the current arena',()=>{
 const s=game({...base,scene:'heartwell',p:{x:12,y:13},checkpoint:{x:12,y:15},root:{...base.root,marks:1},battleHp:3,relief:{at:22,u:0,flask:'full'}});
 const before=progress(s),boss=s.uros;assert.equal(boss.hp,3);
 until(s,s=>flaskStatus(s)==='empty',30);
 assert.equal(s.uros,boss);assert.equal(s.uros.hp,3);assert.equal(s.hp,2);
 assert.deepEqual(s.p,before.p);assert.deepEqual(s.checkpoint,before.checkpoint);assert.deepEqual(s.root,before.root);
 assert.equal(s.events.some(e=>e.type==='recover'),false);assert.deepEqual(progress(s).purse,before.purse);
 const loaded=game(progress(s));assert.equal(flaskStatus(loaded),'empty');assert.equal(loaded.uros.hp,3);assert.equal(loaded.hp,2);
});
test('only the actual clinic retort refills an empty bottle; conversation and a rest cannot refill it or alter supplies',()=>{
 const s=clinic({relief:{at:22,u:0,flask:'empty'}}),before=progress(s);
 interact(s);assert.equal(flaskStatus(s),'empty');assert.match(aidLead(s)[0],/증류기/);
 s.p={x:8,y:9};s.face='up';assert.equal(nearby(s)?.kind,'sickCot');interact(s);
 assert.equal(s.hp,5);assert.equal(flaskStatus(s),'empty');
 s.hp=1;s.p={x:15,y:7};s.face='up';assert.equal(nearby(s)?.kind,'still');interact(s);
 assert.equal(flaskStatus(s),'full');assert.equal(s.hp,1);assert.deepEqual(progress(s).purse,before.purse);
 interact(s);assert.equal(s.events.filter(e=>e.type==='flaskRefill').length,1);
 const unclaimed=clinic();unclaimed.p={x:15,y:7};interact(unclaimed);assert.equal(flaskStatus(unclaimed),null);
});
test('old, full and empty states round-trip through the existing save, including a reload away from the clinic',()=>{
 for(const flask of [null,'full','empty']){
  const s=clinic({relief:{at:22,u:0,...(flask?{flask}:{})}}),raw=progress(s),loaded=game(raw);
  assert.deepEqual(progress(loaded),raw);assert.equal(flaskStatus(loaded),flask);
  const outside=game({...raw,scene:'hub',p:{x:2,y:8}});
  assert.equal(flaskStatus(outside),flask);
  assert.equal(sceneSheets(outside).includes('apothecary'),!!flask,'owned bottle is decoded on a fresh load');
 }
});
test('flask results remain non-speaker feedback and an unrelated full-health rest does not manufacture a charge',()=>{
 const s=clinic();interact(s);
 assert.equal(speechLine(s.message),null);assert.equal(fieldNotice(s.message).kind,'result');assert.equal(fieldNotice(s.message).icon,'flask');
 const damaged=game({...base,scene:'ashmarket',p:{x:20,y:11},relief:{at:22,u:0,flask:'full'}});
 until(damaged,s=>flaskStatus(s)==='empty');assert.equal(speechLine(damaged.message),null);assert.equal(fieldNotice(damaged.message).kind,'result');
 const full=clinic({hp:5});full.p={x:8,y:9};interact(full);assert.equal(flaskStatus(full),null);
});
