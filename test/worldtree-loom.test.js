import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,walk,tick,interact,nearby,use,equip} from '../worldtree-journey.js';
import {lastEye} from '../worldtree-shroud.js';
import {sceneSheets} from '../worldtree-art-library.js';

// Explicit simulation fixtures; native checks use separately earned workshop saves.
const ready={v:1,scene:'loomhouse',p:{x:10,y:9},face:'right',owned:['staff','bow','sword','rope'],equipped:'rope',hp:4,purse:{gold:2},
 water:{rubble:true,spring:true,lake:3,hearth:1},witch:{ring:true,ties:['bell','west','east','reeds']},archive:{water:true,print:true,clasps:3}};
const turns={U:'up',R:'right',D:'down',L:'left'},pieces=['UURR','DDDRR','UUURR'];
function travel(s,path){for(const letter of path){assert.ok(walk(s,turns[letter]));tick(s,.12);tick(s,.05);}}
function stage(count){const s=game(ready);interact(s);assert.ok(s.thread);for(let i=0;i<count;i++)travel(s,pieces[i]);assert.equal(s.veil.stitches,count);return s;}

test('the acquisition workshop prepares the wearable source before receiving the shroud, without loading it in unrelated unowned rooms',()=>{
 const s=game(ready);assert.ok(!s.owned.includes('shroud'));assert.ok(sceneSheets(s).includes('ghosts'));
 for(const room of ['hub','dyeYard','watchmere','hearth'])assert.equal(sceneSheets(s,room).includes('ghosts'),false,room);
 const dressed=game({...ready,owned:[...ready.owned,'shroud']});for(const room of ['loomhouse','dyeYard','watchmere','hub'])assert.ok(sceneSheets(dressed,room).includes('ghosts'));
});
test('E offers a real release at every partial seam, preserving the actual stitched path and the same resumable shuttle',()=>{
 for(let count=0;count<=3;count++){
  let s=stage(count);const before=progress(s);assert.equal(nearby(s)?.kind,'yarnRelease');interact(s);
  assert.deepEqual(progress(s),{...before,thread:null});assert.equal(s.owned.length,4);
  s=game(progress(s));assert.equal(s.veil.stitches,count);assert.deepEqual(s.seams,before.seams);assert.deepEqual(s.p,lastEye(count));
  assert.equal(nearby(s)?.kind,'shuttle');interact(s);assert.deepEqual(s.thread,[lastEye(count)]);
 }
});
test('physical-tool X and contextual E use the same existing release without spending a cast or dash cooldown',()=>{
 const saved=progress(stage(1));
 for(const item of ['bow','sword','rope']){
  const a=game({...saved,equipped:item}),b=game({...saved,equipped:item});a.dashReady=b.dashReady=a.clock+.4;a.castAt=b.castAt=a.clock-.1;
  assert.ok(use(a));interact(b);assert.deepEqual(progress(a),progress(b));assert.equal(a.thread,null);
  assert.equal(a.equipped,item);assert.equal(a.dashReady,.4);assert.equal(a.castAt,-.1);assert.equal(b.dashReady,.4);assert.equal(b.castAt,-.1);
  assert.equal(a.events.some(e=>['dash','swing','throwRope'].includes(e.type)),false);
 }
});
test('the staff still toggles its lantern while carrying yarn and E releases it without changing the light',()=>{
 const s=stage(1);equip(s,'staff');const thread=structuredClone(s.thread),light=s.lanternOn;
 assert.ok(use(s));assert.equal(s.lanternOn,!light);assert.deepEqual(s.thread,thread);
 const before=progress(s);assert.equal(nearby(s)?.kind,'yarnRelease');interact(s);assert.deepEqual(progress(s),{...before,thread:null});
});
test('carrying yarn does not replace a nearby resident conversation with release',()=>{
 const s=stage(2);travel(s,'UUUU');assert.equal(nearby(s)?.kind,'sari');const thread=structuredClone(s.thread);interact(s);
 assert.match(s.message,/^사리/);assert.deepEqual(s.thread,thread);travel(s,'D');assert.equal(nearby(s)?.kind,'yarnRelease');interact(s);assert.equal(s.thread,null);assert.equal(s.veil.stitches,2);
});
test('pausing the work still leads through all three seams to the original shroud reward and first use',()=>{
 const s=stage(1),purse=progress(s).purse,hp=s.hp;interact(s);interact(s);travel(s,pieces[1]);interact(s);interact(s);travel(s,pieces[2]);travel(s,'RD');
 assert.ok(s.veil.hemmed);assert.equal(s.thread,null);assert.equal(s.owned.length,4);travel(s,'R');assert.equal(nearby(s)?.kind,'veroo');interact(s);
 assert.deepEqual(s.owned,[...ready.owned,'shroud']);assert.equal(s.equipped,'shroud');assert.ok(use(s));assert.ok(s.worn);assert.equal(s.hp,hp);assert.deepEqual(progress(s).purse,purse);
});
