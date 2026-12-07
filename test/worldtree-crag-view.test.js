import test from 'node:test';
import {contactSword} from './helpers/worldtree-contact.js';
import assert from 'node:assert/strict';
import {game,interact,progress,tick} from '../worldtree-journey.js';
import {roomComposition} from '../worldtree-framing.js';

const start=(cleared=[])=>game({v:1,scene:'highpass',p:{x:6,y:8},face:'right',cleared,owned:['staff','bow','sword','rope','shroud','crown'],equipped:'bow',intro:3});
const pass=(s,t)=>{for(let left=t;left>1e-8;left-=1/120)tick(s,Math.min(left,1/120));};

test('a real sword-launched slab frames its east impact and preserves the complete game state',()=>{
 for(const cleared of [[],['crag-axe','crag-bead']]){
 const s=start(cleared);assert.notEqual(roomComposition(s,s.p)?.context,'crag-roll');interact(s);contactSword(s);
 assert.ok(s.events.some(e=>e.type==='cragRoll'));const saved=progress(s),view=roomComposition(s,s.p);
 assert.equal(view?.context,'crag-roll');assert.equal(view.id,'sentry-fight','use the established live combat follow');
 assert.ok(view.landmarks.some(b=>b.id==='crag-impact'&&b.left<15&&b.right>16));
 assert.ok(view.landmarks.some(b=>b.id==='crag-path'&&b.left<7&&b.right>14));
 assert.ok(view.liveLandmarks.some(b=>b.id==='hero'));assert.deepEqual(progress(s),saved,'camera cannot change physics, treasure, enemies or rewards');
 }
});
test('the impact view follows the real landing briefly and never replays from a completed save or another room',()=>{
 const s=start();interact(s);contactSword(s);pass(s,1.2);assert.ok(s.trails.breach);const v=roomComposition(s,s.p);
 assert.equal(v?.context,'crag-roll');assert.ok(v.liveLandmarks.some(b=>b.id==='crag-impact'),'the actual breaking rock stays clear at contact');
 assert.notEqual(roomComposition(game(progress(s)),s.p)?.context,'crag-roll','reloading a completed action creates no camera replay');
 assert.notEqual(roomComposition({...s,scene:'foot'},s.p)?.context,'crag-roll');
 pass(s,1.1);assert.notEqual(roomComposition(s,s.p)?.context,'crag-roll','ordinary exploration framing returns');
});
