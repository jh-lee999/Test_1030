import test from 'node:test';
import {contactSword} from './helpers/worldtree-contact.js';
import assert from 'node:assert/strict';
import {game,progress,blocked,interact,tick,walk,use} from '../worldtree-journey.js';
import {CRAG_ROLLER,cragPosition,cragPrompt} from '../worldtree-crag.js';
import {SCREE} from '../worldtree-highpass.js';

const kit=['staff','bow','sword'],pack=['crag-axe','crag-bead'];
const seed=(extra={})=>game({v:1,scene:'highpass',p:{x:6,y:8},face:'right',owned:kit,equipped:'staff',...extra});
function wait(s,seconds,dt=1/60,events=[]){
 for(let left=seconds;left>1e-8;left-=dt){tick(s,Math.min(dt,left));for(const e of s.events)if(!events.includes(e))events.push(e);}
 return events;
}
test('the optional slope has a sword notch, auto uses the owned sword and keeps a walkable southern detour',()=>{
 const early=seed({owned:['staff','bow']});assert.ok(blocked(early,CRAG_ROLLER));
 assert.equal(cragPrompt(early).useTool,null);interact(early);assert.ok(!early.trails.roller);
 assert.equal(walk(early,'right'),false);assert.ok(!early.motion);
 assert.ok(walk(early,'down'));wait(early,.2);for(const dir of ['right','right','right']){assert.ok(walk(early,dir));wait(early,.2);}
 assert.deepEqual(early.p,{x:9,y:9});assert.equal(early.owned.length,2);
 const s=seed();assert.equal(cragPrompt(s).useTool,'sword');interact(s);contactSword(s);
 assert.equal(s.equipped,'sword');assert.ok(s.trails.roller);assert.ok(cragPosition(s));
 assert.ok(blocked(s,CRAG_ROLLER),'the slab still occupies its real cell while levering it up');
 assert.ok(!s.trails.breach,'the distant rock opens on impact, not on button press');
 const wrong=seed({p:{x:7,y:9},face:'up',equipped:'sword'});use(wrong);assert.ok(!wrong.trails.roller);
});
test('the moving slab really meets a patrol, launches it into the live wall and only then opens the distant rock',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=seed(),events=[];interact(s);wait(s,.22,dt,events);
  assert.ok(!events.some(e=>e.type==='rebound'));
  wait(s,1.3,dt,events);
  assert.ok(events.some(e=>e.type==='rebound'&&e.cause==='scree'&&e.at.x>=9),'actual swept patrol contact');
  assert.ok(events.some(e=>e.type==='foeHit'&&e.cause==='collision'),'the launched body lands against real scenery');
  assert.ok(events.some(e=>e.type==='cragCrash'));assert.ok(s.trails.breach);assert.ok(!blocked(s,SCREE));
  assert.ok(!cragPosition(s));assert.equal(s.owned.length,3);assert.equal(s.hp,5);
 }
});
test('the slab and side cache still work with a cleared patrol and the new source cannot pay out twice',()=>{
 const s=seed({cleared:pack});assert.equal(s.foes.length,0);interact(s);contactSword(s);wait(s,1.2);
 assert.ok(s.trails.breach);assert.ok(!blocked(s,SCREE));
 const saved=progress(s),resumed=game(saved);assert.ok(resumed.trails.roller&&resumed.trails.breach);
 assert.equal(cragPrompt(resumed),null);assert.ok(!cragPosition(resumed));
 const chest=game({...saved,p:{x:20,y:9},face:'down'});interact(chest);assert.equal(chest.purse.gold,4);
 assert.ok(chest.purse.caches.has('crag-ledge'));interact(chest);assert.equal(chest.purse.gold,4);
 const reloaded=game(progress(chest));interact(reloaded);assert.equal(reloaded.purse.gold,4);
});
test('old saves on either new solid object relocate legally, and a mid-roll resume retains a direct way to open the shortcut',()=>{
 for(const p of [CRAG_ROLLER,{x:20,y:10}]){
  const s=seed({p});assert.ok(!blocked(s,s.p));assert.notDeepEqual(s.p,p);assert.deepEqual(s.owned,kit);
 }
 const s=seed({cleared:pack});interact(s);wait(s,.4);const restored=game(progress(s));
 assert.ok(restored.trails.roller);assert.ok(!restored.trails.breach);assert.ok(!cragPosition(restored));
 // The original rock's independent shoulder interaction stays available.
 const atRock=game({...progress(restored),p:{x:14,y:8},face:'right'});interact(atRock);wait(atRock,.55);
 assert.ok(atRock.trails.breach);assert.ok(!blocked(atRock,SCREE));
});
