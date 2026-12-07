import test from 'node:test';
import assert from 'node:assert/strict';
import {archiveHallLinks} from '../worldtree-archive-art.js';
import {SCENES} from '../worldtree-journey-world.js';
import {game,localTask,progress} from '../worldtree-journey.js';
import {pencilTo} from '../worldtree-atlas.js';

test('the cloth conduit and runner reach the actual north-east stair and remain on the walkable hall',()=>{
 const map=SCENES.archiveHall,before=structuredClone(map),links=archiveHallLinks(map);
 const east=map.exits.find(e=>e.to==='letterpress');assert.equal(east.face,'up');
 assert.deepEqual(links.runner.at(-1),links.linen[0]);
 const [x,y]=links.runner.at(-1);assert.equal(x,east.x);assert.ok(y>east.y&&y<east.y+1);
 assert.ok(links.runner.some(([x,y])=>x===east.x&&y===8),'the old eastern branch turns into the real stair corridor');
 for(const path of Object.values(links))for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*10);
  for(let n=0;n<=steps;n++){
   const u=n/steps,x=Math.round(a[0]+(b[0]-a[0])*u),y=Math.round(a[1]+(b[1]-a[1])*u);
   assert.equal(map.tiles[y]?.[x],'.','a visual guide must not run across a wall at '+x+','+y);
  }
 }
 assert.deepEqual(map,before,'drawing connections cannot carve new paving or change exits');
});

test('the pre-Rope ash alley task points at its real lit right-hand doorway without changing progress',()=>{
 const s=game({v:1,scene:'ashmarket',p:{x:3,y:10},face:'right',owned:['staff','bow','sword'],equipped:'sword',hp:3,
  water:{spring:true,hearth:1,lake:3,rubble:true},seen:['witch','refuge','ashmarket'],purse:{gold:0}});
 const before=progress(s),task=localTask(s),door=SCENES.ashmarket.exits.find(e=>e.to==='stackroom');
 assert.deepEqual({x:task.x,y:task.y},{x:door.x,y:door.y});assert.equal(door.face,'right');assert.match(task.detail,/등불.*오른쪽 문/);
 assert.ok(pencilTo(s,s.scene,task));assert.deepEqual(progress(s),before);
});
