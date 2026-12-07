import test from 'node:test';
import assert from 'node:assert/strict';
import {sceneSheets,createArtLibrary} from '../worldtree-art-library.js';
import {game,progress} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';

test('a fresh prologue, an empty patrol, a worn shroud and the living archer request the sheets the player can see',()=>{
 const s=game(),opening=sceneSheets(s,'witch',true);
 assert.ok(opening.includes('uros')&&opening.includes('opening')&&opening.includes('npcs'));
 assert.ok(!opening.includes('small')&&!opening.includes('court')&&!opening.includes('cavern'));
 for(const scene of Object.keys(SCENES)){
  const list=sceneSheets(s,scene);assert.equal(list.length,new Set(list).size);assert.ok(!list.includes('opening')&&!list.includes('studies'));
  if(scene!=='palaceGarden'&&SCENES[scene].props.some(p=>['gabia','naia','ifrit','belita','posher','eshur','mistletoe','maison','sari','veroo'].includes(p.kind)))assert.ok(list.includes('npcs'),scene);
 }
 assert.equal(sceneSheets(s,'palaceGarden').includes('npcs'),false,'the unvisited court does not load absent seamstresses');
 assert.ok(sceneSheets(s,'bakery').includes('village'));
 assert.ok(sceneSheets(s,'basaltRun').includes('small'));
 s.cleared=new Set(['cave-pebble','cave-skewer']);s.patrolDown=new Set(s.cleared);s.patrolDown=new Set(s.cleared);assert.ok(!sceneSheets(s,'basaltRun').includes('small'));
 s.owned=['staff','bow','sword','rope','shroud'];
 assert.ok(sceneSheets(s,'bakery').includes('ghosts'));
 assert.ok(sceneSheets(s,'heartwell').includes('uros'));s.root.defeated=true;
 assert.ok(!sceneSheets(s,'heartwell').includes('uros'));
});
test('two readers share a decoded study, and failed images can be retried without replacing a good sheet',async t=>{
 const attempts=[];let broken=true;
 class Sheet{
  set src(url){this.url=url;attempts.push(new URL(url));}
  async decode(){if(broken)throw Error('unavailable');this.naturalWidth=128;this.naturalHeight=128;}
 }
 const previous=globalThis.Image;globalThis.Image=Sheet;t.after(()=>{if(previous)globalThis.Image=previous;else delete globalThis.Image;});
 const art=createArtLibrary();
 assert.deepEqual(await Promise.all([art.ensureStudies(),art.ensureStudies()]),[false,false]);assert.equal(art.studies,null);
 assert.deepEqual(attempts.map(u=>u.searchParams.get('retry')),[null,'1','2']);broken=false;
 assert.deepEqual(await Promise.all([art.ensureStudies(),art.ensureStudies()]),[true,true]);
 const decoded=art.studies;assert.ok(decoded?.naturalWidth);assert.equal(attempts.length,4);assert.equal(await art.ensureStudies(),true);
 assert.equal(art.studies,decoded);assert.equal(attempts.length,4);
});
test('the clinic prepares Posher before an earned pending cart can arrive during the visit',()=>{
 const quiet=game({v:1,scene:'dispensary',p:{x:12,y:12},owned:['staff','bow','sword','rope'],water:{rubble:true}});
 assert.equal(sceneSheets(quiet).includes('npcs'),false,'an unstarted delivery has no arriving resident');
 const pending=game({...progress(quiet),witch:{medicine:true,ties:['west','east']},relief:{at:20,u:0}});
 assert.ok(sceneSheets(pending).includes('npcs'),'a fresh clinic load must decode the resident before the delivery completes');
});
