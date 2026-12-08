import test from 'node:test';
import {contactSword} from './helpers/worldtree-contact.js';
import assert from 'node:assert/strict';
import {game,progress,tick,walk,shoot,use,blocked,exitLocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {rushPlan,SCREE} from '../worldtree-highpass.js';
import {prizeFor} from '../worldtree-journey-combat.js';
import {flyBeads} from '../worldtree-highpass.js';
import {SENTRY} from '../worldtree-sentry.js';

const kit=['staff','bow','sword'];
const seed=(p,face,more={})=>game({v:1,scene:'highpass',p,face,owned:kit,equipped:'sword',hp:3,...more});
function wait(s,t,step=1/60){for(let left=t;left>1e-8;left-=step)tick(s,Math.min(step,left));}
function until(s,condition,t=4,step=1/60){for(let i=0;i<Math.ceil(t/step)&&!condition();i++)tick(s,step);assert.ok(condition());}
const latest=(s,id)=>s.events.findLast(e=>e.type===id);
const north=SCENES.highpass.exits.find(e=>e.to==='basaltRun');
const entry=s=>s.foes.find(e=>e.kind==='raider'),mage=s=>s.foes.find(e=>e.kind==='wizard');

test('a stolen support bead fills the earned sixth heart without granting an unearned one',()=>{
 for(const upgraded of [false,true])for(const hp of [4,5,6]){
  const s=seed({x:10,y:12},'up',{hp,cleared:upgraded?[SENTRY]:[]});
  const before=s.hp,limit=upgraded?6:5,ally=entry(s);ally.p={x:10,y:10};ally.hp=2;
  s.clock=1;s.beads=[{owner:mage(s).id,ally:ally.id,p:{x:10,y:12.2},from:{x:10,y:12.2},start:.9}];
  flyBeads(s,.9,s.p,s.p,()=>false,e=>e.p);
  assert.equal(s.beads.length,0);assert.equal(s.hp,Math.min(before+1,limit));
  assert.equal(latest(s,'stealBead').healed,before<limit);
  assert.equal(game(progress(s)).hp,s.hp);
 }
});

test('the raider commits to a line, hits a real cracked rock, and the return tunnel still respects the treasure order',()=>{
 for(const step of [1/120,1/30,.1]){
  const s=seed({x:13,y:8},'left',{owned:['staff'],equipped:'staff'});assert.ok(blocked(s,SCREE));assert.ok(exitLocked(s,north));
  until(s,()=>entry(s).phase==='wind',2,step);const planned={...entry(s).tip};
  assert.deepEqual(planned,{x:14,y:8});assert.equal(entry(s).rock.x,15);assert.ok(walk(s,'up'));
  until(s,()=>s.trails.breach,3,step);assert.equal(s.hp,3);assert.ok(!blocked(s,SCREE));assert.equal(latest(s,'splitScree').cause,'axe');
  const early=game(progress(s));assert.ok(early.trails.breach&&exitLocked(early,north));
  const mature=game({...progress(s),p:{x:21,y:5},owned:kit});assert.equal(exitLocked(mature,north),false);
  assert.ok(walk(mature,'right'));wait(mature,.2);assert.equal(mature.scene,'basaltRun');assert.deepEqual(mature.p,{x:4,y:8});
  assert.ok(walk(mature,'left'));wait(mature,.22);assert.equal(mature.scene,'highpass');
 }
 const direct=seed({x:14,y:8},'right',{cleared:['crag-axe','crag-bead']});
  use(direct);contactSword(direct);assert.ok(direct.trails.breach);assert.equal(latest(direct,'splitScree').cause,'sword');
 const narrow=rushPlan({p:{x:4,y:8},face:'down'},{x:6,y:8},q=>q.x===5&&q.y===8);assert.equal(narrow,null);
});
test('a single support bead follows the wounded ally and Butter can take it in motion after it leaves the staff',()=>{
 const scenarios=[{steal:false,step:1/60},{steal:true,step:1/60},{steal:true,step:1/120},{steal:true,step:1/30}];
 for(const {steal,step} of scenarios){
  const s=seed(steal?{x:10,y:12}:{x:13,y:8},steal?'up':'left');shoot(s);
  until(s,()=>!!latest(s,'raiseBead'),1.4,step);assert.equal(entry(s).hp,3);assert.equal(mage(s).phase,'weave');
  if(!steal)assert.ok(walk(s,'up'));
  else {assert.ok(walk(s,'left'));wait(s,.16,step);} // intercept beside the ally, not through its body
  until(s,()=>s.beads.length>0,2,step);assert.ok(mage(s).spent);
  if(steal){wait(s,.036,step);assert.ok(walk(s,'up'));wait(s,.3,step);assert.ok(walk(s,'right'));}
  until(s,()=>!!latest(s,steal?'stealBead':'bindBead'),1.8,step);
  assert.equal(s.beads.length,0);assert.equal(entry(s).hp,steal?3:4);
  if(steal)assert.ok(latest(s,'stealBead').healed);
  for(let i=0;i<80;i++)tick(s,step);assert.ok(mage(s).spent);
 }
});
test('the caster can be interrupted, help cannot pass a real wall, and cleared field actors and drops round-trip',()=>{
 const s=seed({x:10,y:11},'up');shoot(s);until(s,()=>mage(s).phase==='weave');
 // Strike across the south side of the staff. The wizard is at (9,10).
 assert.ok(walk(s,'left'));wait(s,.18);s.face='up';shoot(s);until(s,()=>!!latest(s,'cutBead'));
 assert.equal(mage(s).hp,1);assert.equal(mage(s).phase,'stun');assert.ok(!mage(s).spent);assert.equal(s.beads.length,0);
 wait(s,.86);shoot(s);until(s,()=>s.cleared.has('crag-bead'));assert.ok(prizeFor('crag-bead'));
 const seen=game(progress(s));assert.ok(!seen.foes.some(e=>e.id==='crag-bead'));assert.deepEqual(seen.purse.drops.get('crag-bead'),s.purse.drops.get('crag-bead'));
 // A companion behind the solid outcrop at (12,10) cannot launch a through-wall heal.
 const wall=seed({x:9,y:9},'up'),ally=entry(wall),caster=mage(wall);ally.p={x:13,y:10};ally.ends=[ally.p,ally.p];ally.hp=2;ally.until=50;
 caster.p={x:11,y:10};caster.ends=[caster.p,caster.p];wait(wall,1.4);
 assert.ok(!latest(wall,'raiseBead'));assert.equal(wall.beads.length,0);
});
test('an ally rushing out of healing range cancels the cast, then the caster retries when it returns',()=>{
 const s=seed({x:13,y:8},'left');wait(s,1);shoot(s);until(s,()=>mage(s).phase==='weave');
 assert.ok(walk(s,'up'));until(s,()=>mage(s).phase==='rest',2);
 assert.equal(mage(s).healing,null);assert.ok(!mage(s).spent);assert.equal(s.beads.length,0);
 // The raider now recovers at its landing. A later real pursuit/charge brings
 // it back into range; the cancelled cast cannot depend on a visual rewind.
 until(s,()=>mage(s).phase==='weave',6);assert.ok(!mage(s).spent);assert.equal(entry(s).hp,3);
});
