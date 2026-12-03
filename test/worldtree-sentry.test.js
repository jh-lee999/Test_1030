import test from 'node:test';
import assert from 'node:assert/strict';
import {game,walk,use,tick,attack,shoot,progress,interact,nearby,blocked,exitLocked,snack} from '../worldtree-journey.js';
import {SCENES,TREASURES} from '../worldtree-journey-world.js';
import {SENTRY,SENTRY_HP} from '../worldtree-sentry.js';
import {maxHealth} from '../worldtree-health.js';

const raw={v:1,scene:'serviceHall',p:{x:12,y:10},face:'up',owned:['staff','bow'],equipped:'bow',latches:['practice'],rig:{open:true,docked:true}};
const wait=(s,t,dt=1/60)=>{while(t>1e-8){tick(s,Math.min(t,dt));t-=dt;}};
function until(s,fn,dt=1/60,max=12){for(let t=0;t<max;t+=dt){if(fn())return;tick(s,dt);}assert.fail('timed out: '+s.foes[0]?.phase);}
function step(s,face,dt){assert.ok(walk(s,face));wait(s,.16,dt);}
function defeat(s,dt=1/60){
 const e=s.foes[0];let cycles=0,spread=false;
 while(e.hp&&cycles++<8){
  until(s,()=>e.phase==='wind'&&e.locked,dt);spread||=e.targets.length===3;
  const locked=e.targets.map(p=>({...p}));step(s,'right',dt);assert.ok(use(s));wait(s,.25,dt);
  assert.deepEqual(s.p,{x:17,y:10});assert.deepEqual(e.targets,locked);
  until(s,()=>e.phase==='resting',dt);assert.equal(s.hp,5,'the shown target can be escaped before either burst lands');
  step(s,'left',dt);assert.ok(use(s));wait(s,.25,dt);step(s,'up',dt);step(s,'up',dt);
  const hp=e.hp;
  for(let t=0;t<1.4&&e.phase==='resting'&&e.hp;t+=dt){attack(s);tick(s,dt);}
  assert.ok(e.hp<hp,'the close staff must connect during the open armour window');
  if(e.hp){step(s,'down',dt);step(s,'down',dt);}
 }
 assert.equal(e.hp,0);assert.ok(spread);assert.equal(s.hp,6);return s;
}

test('the foundry fight exposes its armour after firing, broadens its second tell and rewards a saved permanent heart exactly once',()=>{
 for(const dt of [1/120,1/30,.1]){
  let s=game(raw),e=s.foes[0];assert.equal(e.hp,SENTRY_HP);assert.equal(maxHealth(s),5);
  const gate=SCENES.serviceHall.exits.find(e=>e.sentry);assert.ok(exitLocked(s,gate));
  shoot(s);wait(s,.3,dt);assert.equal(e.hp,SENTRY_HP);assert.ok(s.events.some(e=>e.type==='guardBlock'));
  defeat(s,dt);assert.equal(maxHealth(s),6);wait(s,.51,dt);assert.ok(!exitLocked(s,gate));
  const saved=progress(s);s=game(saved);assert.equal(s.foes.length,0);assert.equal(maxHealth(s),6);assert.equal(s.hp,6);
  assert.deepEqual(progress(s),saved);assert.ok(!exitLocked(s,gate));assert.equal(s.events.filter(e=>e.type==='vigor').length,0);
 }
});

test('a new player can retreat before the battle, the old return routes stay open, and the early entry side door cannot skip the encounter',()=>{
 const s=game({...raw,p:{x:4,y:12}});assert.ok(!blocked(s,{x:3,y:12}));
 step(s,'left');assert.equal(s.scene,'gallery');assert.equal(maxHealth(s),5);
 const early=game({v:1,scene:'entry',p:{x:5,y:9},owned:['staff'],equipped:'staff'});
 assert.ok(exitLocked(early,SCENES.entry.exits.find(e=>e.sentry)));assert.equal(walk(early,'left'),false);
 const old=game({...raw,scene:'gallery',p:{x:20,y:5},latches:['main','practice'],returned:true});
 assert.ok(!exitLocked(old,SCENES.gallery.exits.find(e=>e.to==='entry'&&e.latch)));assert.equal(maxHealth(old),5);
});

test('standing on the locked target and only holding attack cannot defeat the sentry before a fair retry',()=>{
 const s=game(raw);
 for(let i=0;i<2400&&!s.cleared.has(SENTRY)&&s.recoveryUntil<=s.clock;i++){shoot(s);tick(s,1/60);}
 assert.ok(!s.cleared.has(SENTRY));assert.ok(s.recoveryUntil>s.clock);
 assert.deepEqual(s.p,SCENES.serviceHall.spawn);assert.equal(s.hp,5);assert.equal(maxHealth(s),5);
});

test('every full recovery, bread, death recovery and reloaded health meter use the earned maximum rather than the former five-heart limit',()=>{
 const owned=TREASURES.map(t=>t.id),base={...raw,owned,cleared:[SENTRY],hp:4,returned:true,water:{rubble:true},root:{altar:true,shown:true,cup:true,cooled:true},court:{glass:true,procession:true}};
 const sites=[['bakery','bakeOven'],['refuge','cot'],['lake','naia'],['basaltRun','earthSpring'],['stackroom','medicine'],['dispensary','sickCot'],['nave','kneeler'],['rootCellar','cellarCup']];
 for(const [scene,kind] of sites){
  const obj=SCENES[scene].props.find(o=>o.kind===kind);assert.ok(obj,kind);
  let checked=false;
  for(const [face,[dx,dy]] of Object.entries({up:[0,1],right:[-1,0],down:[0,-1],left:[1,0]})){
   const p={x:obj.x+dx,y:obj.y+dy},s=game({...base,scene,p,face});
   if(s.scene!==scene||s.p.x!==p.x||s.p.y!==p.y||blocked(s,p)||nearby(s)?.kind!==kind)continue;
   interact(s);assert.equal(s.hp,6,scene+' '+kind);checked=true;break;
  }
  assert.ok(checked,scene+' has a reachable recovery');
 }
 const bread=game({...base,scene:'hub',purse:{bun:true}});assert.ok(snack(bread));assert.equal(bread.hp,6);assert.equal(game(progress(bread)).hp,6);
 const retry=game({...raw,scene:'works',p:{x:10,y:9},owned:['staff','bow'],cleared:[SENTRY],hp:1,equipped:'bow'});
 until(retry,()=>retry.recoveryUntil>retry.clock,1/60,9);assert.equal(retry.hp,6);assert.equal(maxHealth(retry),6);
 assert.equal(game({...raw,hp:99}).hp,5);assert.equal(game({...base,hp:99}).hp,6);
});
