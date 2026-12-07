import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {pencilTo} from '../worldtree-atlas.js';

// Authored post-lake geometry fixtures. Native earned-campaign evidence is
// recorded separately; these saves are not substitutes for that playthrough.
const seed=progress(game({v:1,scene:'foot',p:{x:21,y:5},checkpoint:{x:21,y:5},face:'left',
 owned:['staff','bow','sword'],equipped:'sword',hp:3,latches:['practice','main'],returned:true,
 water:{spring:true,hearth:1,lake:3},purse:{gold:11,bun:true},seen:['lake','foot','hub']}));
const cut=[{x:21,y:6},{x:21,y:7},{x:21,y:8}];

test('the lake return follows connected paving around the authored bend while every doorway keeps its aligned arrival',()=>{
 const s=game(seed),before=progress(s),map=SCENES.foot;
 const doors=map.exits.map(e=>({to:e.to,x:e.x,y:e.y,face:e.face,arrive:e.arrive,arriveFace:e.arriveFace}));
 assert.deepEqual(doors,[
  {to:'lake',x:22,y:5,face:'right',arrive:{x:2,y:11},arriveFace:'right'},
  {to:'hub',x:22,y:9,face:'right',arrive:{x:2,y:5},arriveFace:'right'},
  {to:'highpass',x:18,y:12,face:'down',arrive:{x:5,y:4},arriveFace:'down'}
 ]);
 const route=pencilTo(s,'foot',map.exits.find(e=>e.to==='hub'));
 assert.equal(route.length-1,15,'the former five-step unpainted cut cannot bypass the bend');
 assert.ok(route.some(p=>p.x<=17&&p.y>=8),'the trail reaches the willow section');
 for(let i=0;i<route.length;i++){
  assert.equal(blocked(s,route[i]),false);
  assert.ok(!cut.some(p=>p.x===route[i].x&&p.y===route[i].y));
  if(i)assert.equal(Math.abs(route[i].x-route[i-1].x)+Math.abs(route[i].y-route[i-1].y),1);
 }
 for(const door of map.exits)assert.ok(pencilTo(s,'foot',door),'all existing destinations remain connected');
 for(const p of cut)assert.equal(blocked(s,p),true);
 assert.deepEqual(progress(s),before,'reading the route cannot change the campaign');
});

test('legacy saves on the removed cut resume on the nearest legal bank without losing health, money or progress',()=>{
 for(const [p,expected] of [[cut[0],{x:21,y:5}],[cut[1],{x:21,y:9}],[cut[2],{x:21,y:9}]]){
  const input={...seed,p},s=game(input);
  assert.deepEqual(s.p,expected);assert.equal(blocked(s,s.p),false);
  assert.ok(!SCENES.foot.exits.some(e=>e.x===s.p.x&&e.y===s.p.y));
  assert.deepEqual(progress(s),{...input,p:expected});
  assert.deepEqual(progress(game(progress(s))),progress(s),'repeated loading cannot move or refill again');
 }
});

test('all legal foot saves stay at their original position and retain the existing patrol roster and anchors',()=>{
 const map=SCENES.foot;let count=0;
 for(let y=0;y<map.tiles.length;y++)for(let x=0;x<map.tiles[y].length;x++){
  const p={x,y};if(blocked(game(seed),p)||map.exits.some(e=>e.x===x&&e.y===y))continue;
  const input={...seed,p},s=game(input);assert.deepEqual(progress(s),input);count++;
 }
 assert.ok(count>90);
 const s=game(seed);assert.deepEqual(s.foes.map(e=>[e.id,e.ends]),[
  ['willow',[{x:15,y:7},{x:15,y:9}]],
  ['pass-guard',[{x:8,y:6},{x:10,y:6}]],
  ['willow-axe',[{x:17,y:11},{x:19,y:11}]]
 ]);
 for(const foe of s.foes)for(const p of foe.ends)assert.equal(blocked(s,p),false);
});
