import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {game,position} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {archiveTime,fanX} from '../worldtree-archive.js';
import {pageComposition,pageLane,pageNoticeZones,fitPages} from '../worldtree-page-view.js';
import {duelClear} from '../worldtree-duel-view.js';

const json=name=>JSON.parse(readFileSync(new URL('../docs/'+name,import.meta.url)));
const earned=[json('worldtree-pageview174-earned-left.json'),json('worldtree-pageview174-earned-right.json')];
const screens=json('worldtree-pageview174-controls.json');
// Explicit isolated model poses. These never edit a running browser, and are
// not counted as earned fights or human reaction/difficulty evidence.
function fixture(checkpoint,phase='fan'){
 const s=game(checkpoint),e=s.compositor;
 e.phase=phase;e.since=0;e.until=1.45;e.gap=s.archive.clasps===1?9:7;e.swept=false;s.clock=.2;
 return s;
}

test('the advertised foot-height lane stays inside the original page attack safe region',()=>{
 for(const checkpoint of earned){
  const sample=fixture(checkpoint),lane=pageLane(sample),ys=[lane.top-.85,(lane.top+lane.bottom)/2-.85,lane.bottom-.85];
  for(const y of ys){const s=fixture(checkpoint);let damage=0;archiveTime(s,SCENES.firstLeaf,{x:fanX(s),y},()=>{},()=>damage++);assert.equal(damage,0,'each marked floor edge is safe under the actual attack rule');}
  for(const offset of [-1,1]){const s=fixture(checkpoint);let damage=0;archiveTime(s,SCENES.firstLeaf,{x:fanX(s),y:s.compositor.gap+offset},()=>{},()=>damage++);assert.equal(damage,1,'the neighbouring attacked row is a positive control');}
 }
});

test('page framing only observes an already committed page sequence, without altering its state',()=>{
 const s=fixture(earned[1]);
 for(const phase of ['idle','track','poise','open','ground']){s.compositor.phase=phase;assert.equal(pageComposition(s,position(s)),null);assert.equal(pageLane(s),null);assert.deepEqual(pageNoticeZones(s),[]);}
 for(const phase of ['rise','ruffle','fan']){
  s.compositor.phase=phase;const before=structuredClone(s),composition=pageComposition(s,position(s));
  assert.equal(composition.id,'book-pages');assert.equal(pageLane(s)===null,phase==='rise');assert.equal(pageNoticeZones(s).length===0,phase==='rise');assert.deepEqual(s,before);
 }
 s.archive.clasps=3;assert.equal(pageComposition(s,position(s)),null);
 s.archive.clasps=2;s.scene='letterpress';assert.equal(pageComposition(s,position(s)),null);
});

test('both empty rows and close page fronts fit the six actual control layouts without repeated zooming',()=>{
 for(const screen of screens)for(const checkpoint of earned)for(const phase of ['ruffle','fan'])for(const x of [8,13]){
  const s=fixture(checkpoint,phase),p={x,y:s.compositor.gap};
  if(phase==='fan')s.clock=s.archive.clasps===1?1.45*5/14:1.45*9/14;
  const composition=pageComposition(s,p),{width,height}=screen;
  const tile=Math.max(width/25,height/17,Math.min(width/7.7,height/7.9,Math.max(width/15,height/10.3)));
  const base={tile,left:p.x+.5-width/(2*tile),top:p.y-.35-height/(2*tile)},space={viewport:{width,height},controls:Object.fromEntries(screen.controls.map(r=>[r.id,r]))};
  const before=structuredClone(s),frame=fitPages(base,space,composition);
  assert.ok(duelClear(frame,space,composition,12-1e-5,8-1e-5),screen.id+'/'+s.archive.clasps+'/'+phase+'/'+x);
  assert.deepEqual(fitPages(base,space,composition,frame),frame,'hold a clear existing view');assert.deepEqual(s,before);
 }
});
