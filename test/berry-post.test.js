import test from 'node:test';
import assert from 'node:assert/strict';
import {create,advance,whistle,sling,restore,snapshot} from '../berry-post-engine.js';
import {homes,dock,route,land} from '../berry-post-world.js';

function run(g,sec){for(let t=0;t<sec;t+=1/60)advance(g,1/60);}
function put(w,p){Object.assign(w,p,{fromX:p.x,fromY:p.y,travel:0});}
test('the east delivery has a shorter market crossing and a connected, longer coast route',()=>{
 const coast={x:30,y:14},short=route(homes[1],dock),long=route(homes[1],coast).concat(route(coast,dock));
 assert(short.some(p=>p.x===16&&p.y<=8));assert(!long.some(p=>p.x===16&&p.y<=8));assert(long.length>short.length);
});
test('mailbirds only respond locally; startled birds return along walkable ground and can rejoin',()=>{
 const g=create();whistle(g);assert(g.birds.every(b=>b.mood==='nest'));run(g,1);
 put(g.player,homes[1]);whistle(g);const bird=g.birds[1];assert.equal(bird.mood,'follow');
 put(bird,g.hog);put(g.player,g.hog);run(g,.2);assert(g.hog.alert>0);assert.equal(bird.mood,'follow');run(g,.65);assert.equal(bird.mood,'return');
 for(let i=0;i<600;i++){advance(g,1/60);assert(land(bird.x,bird.y));}
 assert.equal(bird.mood,'nest');put(g.player,homes[1]);whistle(g);assert.equal(bird.mood,'follow');
});
test('a berry on an open lane draws the boar away and protects following birds during feeding',()=>{
 const g=create();put(g.player,{x:12,y:7});g.player.aim='right';assert(sling(g));assert(!sling(g));run(g,.35);
 assert(g.fruit.noticed);put(g.birds[0],g.hog);g.birds[0].mood='follow';run(g,.2);assert.equal(g.birds[0].mood,'follow');
 run(g,2);assert(g.fruit.eating>0);const resumed=restore(snapshot(g));assert(resumed.fruit.noticed);assert.equal(resumed.hog.x,g.hog.x);
});
test('one delivery survives reload; two deliveries send the boat off and finish the chapter',()=>{
 let g=create();put(g.player,dock);put(g.birds[0],dock);g.birds[0].mood='follow';run(g,.2);
 g=restore(snapshot(g));assert.equal(g.birds[0].mood,'aboard');assert(!g.done);
 put(g.birds[1],dock);g.birds[1].mood='follow';run(g,4);assert(g.done);assert.equal(g.depart,3);
 assert(restore(snapshot(g)).done);
});
