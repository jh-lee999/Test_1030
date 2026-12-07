import test from 'node:test';
import assert from 'node:assert/strict';
import {game,tick,walk} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {SECRET_EYES} from '../worldtree-secret-fields.js';
import {eyeSees} from '../worldtree-secrets.js';
import {DIRECTIONS,same} from '../worldtree-world.js';
import {firstCover} from '../worldtree-patrol.js';

test('visible eye range keeps the existing directional reach, widening and first-wall occlusion',()=>{
 const eye={x:3,y:5,period:4,phase:0},s={clock:1},tiles=Array.from({length:12},()=>Array(12).fill('.')),map={tiles};
 assert.ok(eyeSees(s,eye,{x:7.79,y:8.12},map));
 assert.equal(eyeSees(s,eye,{x:7.81,y:5},map),false,'beyond the existing 4.8-tile front edge');
 assert.equal(eyeSees(s,eye,{x:7.7,y:8.08},map),false,'outside the widening side');
 assert.equal(eyeSees(s,eye,{x:2.99,y:5},map),false,'behind the eye');
 tiles[5][5]='#';assert.equal(eyeSees(s,eye,{x:6,y:5},map),false,'wall conceals the far floor');
 assert.ok(eyeSees(s,eye,{x:4,y:5},map),'near floor remains visible');
});
test('sharing the displayed eye envelope preserves the old room detection across every floor and rotation',()=>{
 const map=SCENES.secretShroud;
 for(const clock of [0,.8,1.6,2.4,3.2,4,4.8,5.6,6.4])for(const eye of SECRET_EYES){
  const face=['up','right','down','left'][Math.floor((clock/eye.period+eye.phase)*4)%4],[dx,dy]=DIRECTIONS[face];
  for(let y=0;y<map.tiles.length;y++)for(let x=0;x<map.tiles[y].length;x++)if(map.tiles[y][x]==='.'){
   const hero={x,y},rx=x-eye.x,ry=y-eye.y,forward=rx*dx+ry*dy,side=Math.abs(rx*dy-ry*dx);
   const previous=forward>0&&forward<=4.8&&side<=forward*.6+.25&&!firstCover(eye,hero,p=>map.tiles[p.y]?.[p.x]!=='.'&&!same(p,eye));
   assert.equal(eyeSees({clock},eye,hero,map),previous,JSON.stringify({eye,clock,hero}));
  }
 }
});
test('a worn still player in an alcove stays safe inside the visible cone; moving or uncovered players are caught',()=>{
 const seed={v:1,scene:'secretShroud',p:{x:10,y:10},owned:['staff','bow','sword','rope','shroud'],equipped:'shroud'};
 for(const [worn,moving] of [[false,false],[true,false],[true,true]]){
  const s=game({...seed,worn});s.clock=1.3;
  assert.ok(eyeSees(s,SECRET_EYES[0],s.p,SCENES.secretShroud));if(moving)assert.ok(walk(s,'right'));tick(s,.02);
  const safe=worn&&!moving;assert.deepEqual(s.p,safe?{x:10,y:10}:{x:12,y:13});
  assert.equal(s.events.some(e=>e.type==='secretCaught'),!safe);
 }
});
