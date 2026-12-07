import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,blocked,exitLocked,nearby,interact,tick,use,walk,shoot} from '../worldtree-journey.js';
import {SCENES,TREASURES} from '../worldtree-journey-world.js';
import {RETURN_RING,RETURN_SECONDS,retreatOpening} from '../worldtree-roots.js';
import {journalEntry} from '../worldtree-itinerary.js';
import {regionSnapshot} from '../worldtree-region-map.js';

// Explicit late-game model fixtures; native earned-save coverage is separate.
const ready={v:1,scene:'emberway',p:{x:19,y:6},face:'right',owned:TREASURES.map(t=>t.id),equipped:'crown',
 court:{glass:true,procession:true},witch:{ring:true,ties:['reeds','rootspan']},
 root:{altar:true,shown:true,cooled:true,crossed:true},seen:['nave','emberway'],hp:4};
const make=extra=>game({...ready,...extra});
const pass=(s,time)=>{for(let left=time;left>1e-8;left-=1/60)tick(s,Math.min(left,1/60));};
const stair=id=>SCENES[id].exits.find(e=>e.root==='retreat');
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
function go(s,x,y){
 const q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]),map=SCENES[s.scene];let route;
 for(const [p,path] of q){
  if(p.x===x&&p.y===y){route=path;break;}
  for(const [face,[dx,dy]] of Object.entries(dirs)){
   const n={x:p.x+dx,y:p.y+dy},id=n.x+','+n.y;
   if(seen.has(id)||blocked(s,n)||map.exits.some(e=>e.x===n.x&&e.y===n.y))continue;
   seen.add(id);q.push([n,[...path,face]]);
  }
 }
 assert.ok(route,'reachable '+s.scene+' '+x+','+y);
 for(const face of route){assert.ok(walk(s,face));pass(s,.16);}
}
function leave(s,to){
 const d=SCENES[s.scene].exits.find(e=>e.to===to),[dx,dy]=dirs[d.face];go(s,d.x-dx,d.y-dy);
 assert.ok(walk(s,d.face));pass(s,.16);assert.equal(s.scene,to);
}
test('a physical rope ring opens a moving return gate without granting any treasure, health or money',()=>{
 const s=make(),before=progress(s);assert.ok(blocked(s,RETURN_RING));assert.ok(exitLocked(s,stair('emberway')));
 assert.equal(nearby(s)?.useTool,'rope');interact(s);
 assert.ok(s.root.retreat);assert.equal(s.equipped,'rope');assert.equal(s.previous,'crown');assert.equal(retreatOpening(s),0);
 assert.ok(exitLocked(s,stair('emberway')));assert.ok(exitLocked(s,stair('nave')));
 pass(s,RETURN_SECONDS/2);assert.ok(retreatOpening(s)>.45&&retreatOpening(s)<.55);assert.ok(exitLocked(s,stair('emberway')));
 pass(s,RETURN_SECONDS/2+.01);assert.equal(retreatOpening(s),1);assert.equal(exitLocked(s,stair('emberway')),false);
 assert.equal(exitLocked(s,stair('nave')),false);assert.deepEqual(s.owned,before.owned);assert.equal(s.hp,before.hp);
 assert.deepEqual(progress(s).purse,before.purse);assert.equal(s.root.defeated,false);
 assert.equal(s.events.filter(e=>e.type==='rootRetreat').length,1);pass(s,.31);use(s);
 assert.equal(s.events.filter(e=>e.type==='rootRetreat').length,1);
});
test('closed from the chapel, the stair cannot replace the sword, bridge or first bow crossing',()=>{
 const chapel=make({scene:'nave',p:{x:21,y:6},face:'right',equipped:'rope'});assert.equal(walk(chapel,'right'),false);
 assert.match(chapel.message,/안쪽/);use(chapel);assert.equal(chapel.root.retreat,false);assert.ok(exitLocked(chapel,stair('nave')));
 for(const extra of [
  {root:{...ready.root,crossed:false,retreat:true}},
  {root:{...ready.root,cooled:false,retreat:true}},
  {witch:{ring:true,ties:['reeds']},root:{...ready.root,retreat:true}},
  {court:{glass:true},root:{...ready.root,retreat:true}},
  {owned:ready.owned.slice(0,-1),root:{...ready.root,retreat:true}}
 ]){
  const s=make(extra);assert.equal(s.root.retreat,false);assert.ok(exitLocked(s,stair('nave')));assert.ok(exitLocked(s,stair('emberway')));
 }
 const away=make({face:'down',equipped:'rope'});assert.equal(nearby(away)?.useTool,undefined);use(away);assert.equal(away.root.retreat,false);
 const shot=make();shoot(shot);pass(shot,.2);assert.equal(shot.events.find(e=>e.type==='slingImpact')?.surface,'metal');assert.equal(shot.root.retreat,false);
});
test('a contextual pull respects real cast recovery and leaving cancels the queued rope action',()=>{
 for(const leave of [false,true]){
  const s=make();use(s);interact(s);assert.ok(s.buffer);assert.equal(s.root.retreat,false);
  if(leave)assert.ok(walk(s,'down'));
  pass(s,.4);assert.equal(s.root.retreat,!leave);assert.equal(s.buffer,null);
 }
});
test('both sides form an actual traversable town loop, with the same return flag on reload',()=>{
 let s=make();interact(s);const moving=game(progress(s));assert.ok(moving.root.retreat);assert.equal(retreatOpening(moving),1);
 pass(s,.7);leave(s,'nave');assert.deepEqual(s.p,{x:21,y:6});assert.equal(s.face,'left');
 leave(s,'hub');leave(s,'bakery');assert.ok(s.root.retreat);assert.equal(s.root.defeated,false);
 s=game(progress(s));leave(s,'hub');leave(s,'nave');leave(s,'emberway');
 assert.deepEqual(s.p,{x:15,y:5});assert.equal(s.face,'right');assert.ok(!blocked(s,s.p));assert.ok(s.root.crossed);
 leave(s,'heartwell');assert.equal(s.uros.hp,8);assert.equal(s.root.defeated,false);
 const old=make();assert.equal(old.root.retreat,false);assert.deepEqual(old.p,ready.p);assert.equal(old.hp,ready.hp);
 assert.deepEqual(game(progress(old)).p,old.p);assert.equal(game(progress(old)).root.retreat,false);
});
test('the journal keeps the boss objective and the visited map changes only the optional real return edge',()=>{
 const s=make(),before=progress(s),entry=journalEntry(s),edge=snapshot=>snapshot.links.find(l=>l.id==='emberway~nave');
 assert.equal(entry.leg.goal,'heartwell');assert.match(entry.task.title,/우로스/);assert.match(entry.side.title,/계단/);
 assert.deepEqual([entry.side.x,entry.side.y],[RETURN_RING.x,RETURN_RING.y]);assert.equal(edge(regionSnapshot(s,'roots')).state,'closed');
 assert.deepEqual(progress(s),before);interact(s);pass(s,.7);
 assert.equal(edge(regionSnapshot(s,'roots')).state,'open');assert.equal(journalEntry(s).side,null);
 assert.equal(journalEntry(s).leg.goal,'heartwell');assert.match(journalEntry(s).task.title,/우로스/);
 const unseen=make({seen:[]});assert.ok(!regionSnapshot(unseen,'roots').links.some(l=>l.id==='emberway~nave'));
});
