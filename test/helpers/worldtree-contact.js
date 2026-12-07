import assert from 'node:assert/strict';
import {tick} from '../../worldtree-journey.js';
import {STAFF} from '../../worldtree-strikes.js';
// Older mechanism regressions now inspect the downward CONTACT, rather than
// treating an X press as an already completed strike. Only normal model ticks.
export function contactSword(s){
 const swing=s.melee;assert.equal(swing?.weapon,'sword');
 let left=Math.max(0,swing.start+STAFF.wind+1e-6-s.clock);
 while(left>1e-8){const dt=Math.min(left,1/120);tick(s,dt);left-=dt;}
 assert.ok(s.events.some(e=>e.type==='swing'&&Math.abs(e.t-swing.start-STAFF.wind)<1e-6));
}
