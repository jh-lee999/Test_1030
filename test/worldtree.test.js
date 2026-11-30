import test from 'node:test';
import assert from 'node:assert/strict';
import {REGIONS,DIRECTIONS,GATES,HEART,dist,same,shift,room} from '../worldtree-world.js';
import {game,move,interact,nearby,sword,tool,equip,tick,progress} from '../worldtree-engine.js';

function entering(s,p){
 if(!s.map.tiles[p.y]?.[p.x]||s.map.tiles[p.y][p.x]==='#')return false;
 if(s.place==='dungeon'&&s.l===2&&!s.broken[s.r]&&same(s.map.end,p))return false;
 return !s.map.gates.some(g=>!g.open&&(same(g.p,p)||g.kind===3&&same(g.block,p)));
}
function route(s,goal,gear=s.gear){
 const queue=[{p:s.p,face:s.face,actions:[]}],visited=new Set();
 for(let i=0;i<queue.length;i++){
  const q=queue[i],key=[q.p.x,q.p.y,q.face].join();if(visited.has(key))continue;visited.add(key);
  if(goal(q.p,q.face))return q.actions;
  for(const [face,[dx,dy]] of Object.entries(DIRECTIONS)){
   let p=shift(q.p,dx,dy);const actions=[...q.actions,['step',face]];
   if(!entering(s,p)){
    const g=s.map.gates.find(g=>same(g.p,p));
    if(g&&g.kind<=gear&&[2,5,6].includes(g.kind)&&dx*g.dx+dy*g.dy!==0){
     const far=shift(p,dx,dy);
     if(entering(s,far)){
      const jump=[...actions,['equip',g.kind],['use']];
      if(g.kind===6)jump.push(['step',face],['step',face]);
      queue.push({p:far,face,actions:jump});
     }
    }
    p=q.p;
   }
   if(q.face!==face||!same(q.p,p))queue.push({p,face,actions});
  }
 }
}
function act(s,cmd,arg){
 if(cmd==='step')move(s,arg);
 if(cmd==='equip')equip(s,arg);
 if(cmd==='use')tool(s);
 if(cmd==='sword'){for(let i=0;i<3;i++)tick(s,.1);sword(s);}
 if(cmd==='inspect')interact(s);
}
function walk(s,goal,record){
 const path=route(s,goal);assert.ok(path,'unreachable in '+s.r+' / '+s.l);for(const a of path){act(s,...a);record?.push(a);}
}
const near=p=>q=>dist(p,q)<=1;
const facing=p=>(q,face)=>same(shift(q,...DIRECTIONS[face]),p);
function solve(s,g,record){
 const doIt=(cmd,arg)=>{act(s,cmd,arg);record?.push([cmd,arg]);};
 if(g.kind>s.gear||g.open)return;
 if([2,5,6].includes(g.kind))return;
 if(g.kind===0){if(!route(s,facing(g.p)))return;walk(s,facing(g.p),record);doIt('sword');}
 if(g.kind===1){
  const aim=(p,face)=>same(shift(p,...DIRECTIONS[face],dist(p,g.target)),g.target)&&dist(p,g.target)>1&&dist(p,g.target)<=4&&same(shift(g.target,...DIRECTIONS[face],-1),g.p);
  if(!route(s,aim))return;walk(s,aim,record);doIt('equip',1);doIt('use');
 }
 if(g.kind===3){
  for(let i=0;i<3&&!g.open;i++){
   const dx=Math.sign(g.plate.x-g.block.x),dy=Math.sign(g.plate.y-g.block.y);
   const to=shift(g.block,dx||0,dx?0:dy);
   const behind=(p,face)=>facing(g.block)(p,face)&&same(shift(g.block,...DIRECTIONS[face]),to);
   if(!route(s,behind))return;
   walk(s,behind,record);doIt('equip',3);doIt('use');
  }
 }
 if(g.kind===4){
  if(!route(s,facing(g.fires[0])))return;
  for(const f of g.fires){walk(s,facing(f),record);doIt('equip',4);doIt('use');}
 }
}
export function campaign(record){
 let s=game();const call=(cmd,arg)=>{act(s,cmd,arg);record?.push([cmd,arg]);};
 for(let r=0;r<REGIONS.length;r++){
  walk(s,near(GATES[r]),record);call('inspect');assert.equal(s.r,r);assert.equal(s.place,'dungeon');
  for(let l=0;l<=2;l++){
   assert.equal(s.l,l);const map=s.map;
   // Gate geometry prevents players from simply walking around the equipment challenge.
   assert.equal(route(s,near(map.end),-1),undefined,'walk-only bypass in '+r+'/'+l);
   for(let pass=0;pass<3;pass++){
    if(l===1&&s.gear===r&&route(s,near(map.chest))){
     walk(s,near(map.chest),record);call('inspect');assert.equal(s.gear,r+1);
    }
    for(const g of map.gates)solve(s,g,record);
   }
   if(l<2){walk(s,near(map.end),record);call('inspect');}
   else{
    walk(s,facing(map.end),record);
    call('inspect');assert.equal(s.broken[r],false,'investigation cannot break a relic');
    // Recover between swings just as the browser timer does.
    for(let i=0;i<3;i++)tick(s,.12);
    call('sword');assert.equal(s.broken[r],true);call('inspect');assert.equal(s.place,'village');
   }
  }
  if(!record){s=game(progress(s));assert.equal(s.gear,r+1);assert.equal(s.broken.filter(Boolean).length,r+1);}
 }
 walk(s,near(HEART),record);call('inspect');assert.equal(s.place,'arena');return s;
}
test('six authentic relics, six equipment gates, direct destruction and the heart door',()=>{
 const s=campaign();
 for(let i=0;i<1000&&!s.won;i++){
  const b=s.boss;
  if(b.phase==='stun'&&!b.hit){
   walk(s,facing(b.p));sword(s);
  }else if(b.phase==='warn'&&same(s.p,shift(b.p,b.dx,b.dy))){
   move(s,b.dx?'down':'right');
  }
  tick(s,.1);
 }
 assert.equal(s.won,true);assert.equal(game(progress(s)).won,true);
});
test('each exterior bars entry without the previous dungeon tool and the final door requires six destroyed relics',()=>{
 const s=game();walk(s,near(HEART));interact(s);assert.equal(s.place,'village');
 for(let i=1;i<6;i++){
  const map=room(i,0),g=map.gates[0];assert.equal(g.kind,i);
  const blocked={...s,map,p:map.start,place:'dungeon',l:0,r:i,gear:i-1};
  assert.equal(route(blocked,near(map.end)),undefined);
 }
});
