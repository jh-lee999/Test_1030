import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,walk,tick,interact,shoot,blocked,nearby} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {EYES,litCells,observe} from '../worldtree-shroud.js';
import {dryingLine,screenAlong,curtainDistance} from '../worldtree-drying.js';

const map=SCENES.dyeYard;
function yard(p,drying,worn=true){
 const s=game({v:1,scene:'dyeYard',p,face:'up',owned:['staff','bow','sword','rope',...(worn?['shroud']:[])],equipped:worn?'shroud':'rope',worn,
  witch:{ties:['reeds'],ring:true},water:{spring:true,rubble:true},drying});
 assert.equal(s.scene,'dyeYard');return s;
}
function wait(s,seconds,dt=1/60){while(seconds>1e-8){const t=Math.min(seconds,dt);tick(s,t);seconds-=t;}}

test('the handwheel moves a single physical screen; blocking, turning the crank back and saving on a half step keep the lane consistent',()=>{
 let s=yard({x:8,y:7});assert.deepEqual(s.drying,{x:9,to:9});assert.equal(nearby(s).kind,'clothDrum');interact(s);
 wait(s,.41);assert.ok(screenAlong(s)>10&&screenAlong(s)<11);assert.equal(s.drying.to,15);
 const raw=progress(s);s=game(raw);assert.equal(s.drying.x,10);assert.equal(s.drying.to,15);
 wait(s,1.6);assert.equal(screenAlong(s),15);assert.ok(!blocked(s,{x:9,y:7}));assert.ok(blocked(s,{x:15,y:7}));
 interact(s);wait(s,.38);assert.ok(screenAlong(s)<14);interact(s);wait(s,.75);assert.equal(screenAlong(s),15);
 s=yard({x:10,y:7},{x:9,to:15});wait(s,.4);
 assert.equal(s.drying.x,9);assert.equal(s.railMove,null);assert.ok(walk(s,'up'));wait(s,.172);
 assert.ok(!walk(s,'down'));wait(s,.66);assert.ok(screenAlong(s)>11);
 assert.deepEqual(dryingLine({x:17,to:-1}),{x:9,to:9});
});
test('a stopped frame casts opposite shadows from the two end positions, and a shut eyelid suppresses the actual view',()=>{
 for(const [x,clock,shaded,clear] of [[8,16/12,9,15],[16,55/12,15,9]]){
  const p={x,y:7},lit=col=>litCells(map,clock,col)[0];
  assert.ok(!lit(shaded).lit.some(v=>v.x===x&&v.y===7));assert.ok(lit(clear).lit.some(v=>v.x===x&&v.y===7));
  const inShade=yard(p,{x:shaded,to:shaded},false),inLight=yard(p,{x:clear,to:clear},false);
  for(const s of [inShade,inLight]){s.clock=clock;s.watchGrace=0;observe(s,map,s.p,.12,()=>{});}
  assert.equal(inShade.exposure,0);assert.ok(inLight.exposure>.15);
 }
 let shut=0,open=0;
 for(let k=0;k<78;k++){const lens=litCells(map,k/12,15)[0];if(lens.open<=.2){shut++;assert.deepEqual(lens.lit,[]);assert.deepEqual(lens.edge,[]);}
  else{open++;assert.equal(lens.edge.length,21);}}
 assert.ok(shut>=5&&open>50);
 assert.equal(EYES.dyeYard.length,1);
});
test('a sling stone strikes the cloth itself, including a moving screen, and clears the open rail at the same height',()=>{
 for(const dt of [1/120,1/30,.1]){
  const s=yard({x:8,y:7},undefined,false);s.face='right';assert.ok(shoot(s));wait(s,.24,dt);
  const hit=s.events.find(e=>e.type==='slingImpact');assert.equal(hit.surface,'cloth');assert.ok(Math.abs(hit.at.x-8.53)<.015);assert.equal(hit.at.y,7);
  const open=yard({x:8,y:7},{x:15,to:15},false);open.face='right';shoot(open);wait(open,.28,dt);
  assert.notEqual(open.events.find(e=>e.type==='slingImpact').surface,'cloth');
  const moving=yard({x:8,y:7},{x:9,to:15},false);wait(moving,.14,dt);moving.face='right';shoot(moving);wait(moving,.25,dt);
  const caught=moving.events.find(e=>e.type==='slingImpact');assert.equal(caught.surface,'cloth');assert.ok(caught.at.x>9&&caught.at.x<10.3);
 }
 assert.equal(curtainDistance({x:9,y:6},{x:9,y:8},15),Infinity);
});
