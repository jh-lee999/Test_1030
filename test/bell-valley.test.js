import test from 'node:test';
import assert from 'node:assert/strict';
import {start,dirs,find,canStep,open} from '../bell-valley-world.js';

function reachable(s,origin){
  const queue=[origin],cells=new Set([origin.x+','+origin.y]);
  for(const {x,y} of queue){
    for(const [dx,dy] of Object.values(dirs)){
      const nx=x+dx,ny=y+dy,key=nx+','+ny;
      if(!cells.has(key)&&canStep(s,x,y,nx,ny)){
        cells.add(key);queue.push({x:nx,y:ny});
      }
    }
  }
  return (x,y)=>cells.has(x+','+y);
}
test('the collapsed crossing previews the far bank; the restored crossing closes the loop',()=>{
  const walk=reachable(start,start);
  assert(walk(11,5));assert(!walk(17,10));
  assert(reachable({...start,shortcut:true},start)(17,10));
  assert(!canStep(start,8,7,8,6));
  assert(canStep(start,8,5,8,6));assert(canStep(start,8,6,8,7));
});
test('lowering the millrace drains the basin and exposes the optional shell, without rebuilding the bridge',()=>{
  const p=find('valley','C');
  assert(!open(start,p.x,p.y));
  const drained={...start,drained:true};
  assert(open(drained,p.x,p.y));assert(reachable(drained,start)(15,15));assert(!open(drained,15,10));
});
test('puzzle crossings connect islands only after activation',()=>{
  for(const [area,entry,end,flag] of [['pump','D','E','leaves'],['vault','C','K','fallen']]){
    const s={...start,area},from=find(area,entry),to=find(area,end);
    assert(!reachable(s,from)(to.x,to.y));assert(reachable({...s,[flag]:true},from)(to.x,to.y));
  }
});
