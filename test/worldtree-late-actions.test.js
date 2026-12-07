import test from 'node:test';
import {contactSword} from './helpers/worldtree-contact.js';
import assert from 'node:assert/strict';
import {game,progress,nearby,interact,tick,walk,use} from '../worldtree-journey.js';
import {TREASURES} from '../worldtree-journey-world.js';

const owned=TREASURES.map(t=>t.id),court={glass:true,procession:true};
const pass=(s,time)=>{for(let left=time;left>1e-8;left-=1/60)tick(s,Math.min(left,1/60));};
const seed=(scene,p,face,extra={})=>game({v:1,scene,p,face,owned,equipped:'crown',court,witch:{ties:['reeds','rootspan'],ring:true},root:{altar:true,shown:true,cooled:true,crossed:true},...extra});
test('an owned sword moves the prism through the same visible E action and keeps its real motion, stop and save',()=>{
 const s=seed('palaceGarden',{x:18,y:10},'right',{court:{glass:true,east:true,north:false,carriage:19}});
 assert.equal(nearby(s)?.useTool,'sword');interact(s);contactSword(s);assert.ok(s.prismMove);assert.equal(s.court.carriage,19);
 assert.equal(s.equipped,'sword');assert.equal(s.previous,'crown');pass(s,.5);assert.equal(s.court.carriage,20);
 assert.equal(game(progress(s)).court.carriage,20);assert.deepEqual(s.p,{x:18,y:10});
 const above=seed('palaceGarden',{x:19,y:9},'down',{court:{glass:true,carriage:19}});
 assert.equal(nearby(above)?.useTool,undefined);interact(above);assert.equal(above.prismMove,null);
 const missing=seed('palaceGarden',{x:18,y:10},'right',{owned:['staff']});
 assert.equal(nearby(missing)?.useTool,undefined);interact(missing);assert.equal(missing.prismMove,null);
 const braked=seed('palaceGarden',{x:19,y:10},'right',{court});assert.equal(nearby(braked)?.useTool,undefined);
});
test('the root valve uses the actual owned sword from its lower and side notches without inventing water or skipping its travel',()=>{
 for(const [p,face,direction] of [[{x:12,y:9},'up','north'],[{x:11,y:8},'right','side']]){
  const s=seed('rootCellar',p,face,{root:{altar:true}});assert.equal(nearby(s)?.useTool,'sword');interact(s);contactSword(s);
  assert.equal(s.root.valve,direction);assert.equal(s.equipped,'sword');pass(s,5);assert.equal(s.root.cooled,false);assert.equal(s.root.cup,false);
  assert.equal(game(progress(s)).root.valve,direction);
 }
 const north=seed('rootCellar',{x:12,y:9},'up',{root:{altar:true,shown:true}});
 interact(north);pass(north,1);assert.equal(north.root.cooled,false);pass(north,3);assert.ok(north.root.cooled);
 const back=seed('rootCellar',{x:12,y:7},'down');assert.equal(nearby(back)?.useTool,undefined);interact(back);assert.equal(back.root.valve,'shut');
});
function fork(){
 const s=seed('heartwell',{x:12,y:11},'up');
 Object.assign(s.uros,{phase:'forkGround',until:3,pin:{origin:{x:12,y:6},at:{x:12,y:10},hooked:false,posts:[{x:8,y:9},{x:16,y:9}]}});
 return s;
}
test('the fork action appears only for a real grounded hook in range and facing, uses rope, and keeps the binding separate',()=>{
 const s=fork();assert.equal(nearby(s)?.useTool,'rope');interact(s);assert.ok(s.uros.pin.hooked);
 assert.equal(s.equipped,'rope');assert.equal(s.previous,'crown');assert.equal(s.root.bound,false);assert.ok(s.events.some(e=>e.type==='forkCatch'));
 assert.equal(game(progress(s)).uros.pin,null);
 const away=fork();away.face='down';assert.equal(nearby(away)?.useTool,undefined);interact(away);assert.equal(away.uros.pin.hooked,false);
 const flying=fork();flying.uros.phase='forkAir';assert.equal(nearby(flying)?.useTool,undefined);interact(flying);assert.equal(flying.uros.pin.hooked,false);
});
test('queued late-game actions respect cast recovery and cancel when leaving or when the fork retracts',()=>{
 for(const leave of [false,true]){
  const s=seed('rootCellar',{x:12,y:9},'up');use(s);interact(s);assert.ok(s.buffer);assert.equal(s.root.valve,'shut');
  if(leave)walk(s,'right');pass(s,.5);assert.equal(s.root.valve,leave?'shut':'north');assert.equal(s.buffer,null);
 }
 for(const expired of [false,true]){
  const s=fork();use(s);interact(s);assert.ok(s.buffer);assert.equal(s.uros.pin.hooked,false);
  if(expired)s.uros.until=.1;pass(s,.4);assert.equal(s.uros.pin.hooked,!expired);assert.equal(s.buffer,null);
 }
});
