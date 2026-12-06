import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {fieldFoe} from '../worldtree-river-art.js';
import {vigorFixtures,fixtureArt,recordingCanvas} from './worldtree-vigor-fixtures.mjs';

assert.ok(process.env.BASELINE_DIR,'Pass the frozen original runtime directory');
const original=await import(pathToFileURL(resolve(process.env.BASELINE_DIR,'worldtree-river-art.js')).href);
let count=0;
for(const {name,s,e,quiet} of vigorFixtures()){
 const a=recordingCanvas(),b=recordingCanvas(),before=structuredClone(s);
 original.fieldFoe(a.context,s,fixtureArt,e,quiet);const top=fieldFoe(b.context,s,fixtureArt,e,quiet);
 assert.deepEqual(b.calls,a.calls,name+': original image cells, coordinates, scale, alpha and drawing commands stay exact');
 assert.deepEqual(s,before,name+': drawing does not mutate the fixture');
 assert.equal(b.images.length,1,name);assert.ok(Number.isFinite(top),name);assert.ok(Math.abs(top-b.images[0].top)<1e-9,name+': label metadata matches the actual painted cell');count++;
}
console.log(count+' explicit renderer fixtures: original/candidate commands exact, real cell top returned, model unchanged');
