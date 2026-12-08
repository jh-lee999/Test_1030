import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {game,progress,tick,walk,equip,use,interact,nearby,blocked,shoot} from '../worldtree-journey.js';
import {SCENES,TREASURES} from '../worldtree-journey-world.js';
import {DIRECTIONS,same,shift} from '../worldtree-world.js';
import {secretSolved,secretPrismX,secretLead} from '../worldtree-secrets.js';
import {secretActors} from '../worldtree-secret-art.js';

// Authored mechanics/legacy geometry fixtures, separate from actually earned
// whole-save native browser play. No live campaign state is modified here.
const owned=TREASURES.map(t=>t.id);
function trial({p={x:12,y:8},face='right',gems=0,prism=14,upgrades=[],equipped='crown'}={}){
 return game({v:1,scene:'secretCrown',p,face,owned,equipped,upgrades,secrets:{found:['crown'],gems,...(prism===null?{}:{prism})},hp:4,purse:{gold:17,huntGold:17}});
}
const pass=(s,time,dt=1/120)=>{for(let left=time;left>1e-8;left-=dt)tick(s,Math.min(left,dt));};
function go(s,goal){
 const map=SCENES[s.scene],queue=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);
 for(const[p,steps]of queue){
  if(same(p,goal)){for(const f of steps){assert.ok(walk(s,f));pass(s,.23);}assert.deepEqual(s.p,goal);return;}
  for(const[f,d]of Object.entries(DIRECTIONS)){const n=shift(p,...d),k=n.x+','+n.y;if(seen.has(k)||blocked(s,n)||map.exits.some(e=>same(e,n)))continue;seen.add(k);queue.push([n,[...steps,f]]);}
 }
 assert.fail('No real walking route');
}
function swing(s,face){s.face=face;assert.ok(use(s));pass(s,.61);}

test('turning the Crown in place cannot light the offset north gem or open its reward door',()=>{
 const s=trial();assert.ok(use(s));pass(s,6);assert.equal(s.secrets.gems,1);
 walk(s,'up');pass(s,6);assert.equal(s.secrets.gems,1);
 walk(s,'left');pass(s,6);assert.equal(s.secrets.gems,5);assert.deepEqual(s.p,{x:12,y:8});
 assert.equal(secretSolved(s),false);assert.ok(blocked(s,{x:14,y:5}));assert.ok(blocked(s,{x:15,y:5}));
 assert.equal(s.purse.gold,17);assert.equal(s.hp,4);
});

test('the context action uses the real Sword windup, then moves the solid cart once over the existing .46-second rail motion',()=>{
 const s=trial({p:{x:13,y:8}});assert.equal(nearby(s).useTool,'sword');interact(s);assert.equal(s.equipped,'sword');
 pass(s,.119);assert.equal(s.secrets.prism,14);assert.equal(s.secretPrismMove,null);
 pass(s,.002);assert.equal(s.secrets.prism,15);assert.ok(s.secretPrismMove);assert.equal(s.secretPrismMove.duration,.46);
 assert.ok(blocked(s,{x:14,y:8}));assert.ok(blocked(s,{x:15,y:8}));assert.equal(walk(s,'right'),false);
 pass(s,.23);assert.ok(secretPrismX(s)>14&&secretPrismX(s)<15);pass(s,.24);
 assert.equal(s.secretPrismMove,null);assert.equal(blocked(s,{x:14,y:8}),false);assert.ok(blocked(s,{x:15,y:8}));
 assert.equal(s.events.filter(e=>e.type==='glassRoll').length,1);
 assert.ok(shoot(s));assert.equal(s.inFlight.surface,'metal');assert.ok(s.inFlight.to.x<15,'a sling pellet cannot pass through the physical cart');
});

test('both rail ends and the front/back faces stay bounded, and a wrong notch can be corrected from the other side',()=>{
 const s=trial({p:{x:14,y:9},face:'up',equipped:'sword'});swing(s,'up');assert.equal(s.secrets.prism,14);
 go(s,{x:13,y:8});swing(s,'right');assert.equal(s.secrets.prism,15);
 go(s,{x:14,y:8});swing(s,'right');assert.equal(s.secrets.prism,16);
 go(s,{x:15,y:8});swing(s,'right');assert.equal(s.secrets.prism,16);
 go(s,{x:17,y:8});swing(s,'left');assert.equal(s.secrets.prism,15);
 assert.equal(s.secrets.gems,0);assert.equal(secretSolved(s),false);
});

test('an aligned reflected ray splits into two travelling lights; the west gem is still required and completion lowers aiming',()=>{
 for(const dt of [1/144,1/30,.1]){
  const s=trial({prism:15});assert.ok(use(s));let simultaneous=false,sawSplit=false;
  for(let t=0;t<6;t+=dt){tick(s,dt);if(s.secretLeafRay&&s.secretRay?.split)simultaneous=true;if(s.events.some(e=>e.type==='splitGlass'))sawSplit=true;}
  assert.ok(simultaneous);assert.equal(s.secrets.gems,3);assert.equal(s.focus,true);assert.ok(blocked(s,{x:14,y:5}));
  walk(s,'left');pass(s,6,dt);assert.equal(s.secrets.gems,7);assert.equal(s.focus,false);assert.equal(blocked(s,{x:14,y:5}),false);
  assert.equal(s.secretLeafRay,null);assert.equal(s.secretRay,null);assert.ok(sawSplit);
 }
});

test('ordinary whole-save reload retains a moved notch and earned gem but no free light, health, money or story progression',()=>{
 const s=trial({p:{x:13,y:8},gems:4,equipped:'sword'});swing(s,'right');const saved=progress(s),loaded=game(saved);
 assert.equal(loaded.secrets.prism,15);assert.equal(loaded.secrets.gems,4);assert.equal(loaded.secretLeafRay,null);assert.equal(loaded.secretRay,null);
 assert.deepEqual(progress(loaded),saved);assert.equal(loaded.hp,4);assert.equal(loaded.purse.gold,17);
 const unrelated=game({v:1,scene:'hub',p:{x:12,y:8},owned,equipped:'crown'});assert.equal(Object.hasOwn(progress(unrelated).secrets,'prism'),false);
 const unowned=game({v:1,owned:['staff'],secrets:{found:['crown'],prism:15}});assert.equal(Object.hasOwn(unowned.secrets,'prism'),false);
 for(const prism of [0,13,17,15.2,'15']){const invalid=trial({prism});assert.equal(invalid.secrets.prism,14);}
});

test('every preserved old legal Crown-room tile has a safe resume, while all old partial gems and completed refinements remain earned',()=>{
 const fixture=JSON.parse(readFileSync(new URL('./fixtures/worldtree-crown199-tiles.json',import.meta.url)));
 assert.equal(fixture.sourceHead,'3a6108564f045200c44b30dc95bdbe0e1849d48c');
 for(const gems of [0,1,2,3,4,5,6,7])for(const p of fixture[gems===7?'solved':'unsolved']){
  const s=trial({p,gems,prism:null});assert.equal(s.secrets.gems,gems);assert.equal(blocked(s,s.p),false,JSON.stringify({p,gems,resumed:s.p}));
  assert.equal(s.hp,4);assert.equal(s.purse.gold,17);assert.equal(s.upgrades.has('crown'),false);
 }
 for(const p of fixture.solved){const s=trial({p,gems:7,prism:null,upgrades:['crown']});assert.ok(s.upgrades.has('crown'));assert.equal(s.secrets.gems,7);assert.equal(blocked(s,s.p),false);assert.equal(Object.hasOwn(s.secrets,'prism'),false);}
});

test('the existing whole cart cell keeps moving under reduced motion; only the decorative wheel spokes change',()=>{
 const art={court:{width:512,height:512}},record=()=>{const calls=[];return {calls,c:new Proxy({},{get:(_,key)=>(...args)=>calls.push([key,...args]),set:()=>true})};};
 const s=trial({p:{x:13,y:8},equipped:'sword'});assert.ok(use(s));pass(s,.121);
 let previous=-Infinity,first;
 for(const dt of [0,.1,.13,.16]){
  if(dt)pass(s,dt);const a=record(),b=record();secretActors(a.c,s,art,false)[0].paint();secretActors(b.c,s,art,true)[0].paint();
  const body=a.calls.filter(x=>x[0]==='drawImage'),quiet=b.calls.filter(x=>x[0]==='drawImage');assert.deepEqual(body,quiet);assert.equal(body.length,1);
  first??=body[0][6];assert.ok(body[0][6]>=previous);previous=body[0][6];
 }
 assert.ok(previous>first+20);
});

test('the physically solved room grants the existing Crown refinement once and never charges or refills supplies',()=>{
 const s=trial({gems:4,prism:15});assert.ok(use(s));pass(s,6);assert.ok(secretSolved(s));go(s,{x:14,y:4});
 const before=progress(s);interact(s);assert.ok(s.upgrades.has('crown'));const after=progress(s);interact(s);
 assert.deepEqual(progress(s),after);assert.equal(s.purse.gold,before.purse.gold);assert.equal(s.hp,before.hp);
 assert.equal(s.events.filter(e=>e.type==='treasureUpgrade').length,1);assert.deepEqual(progress(game(after)),after);
});

test('the local task points to a reachable side of the wrong cart, then back to the actual Crown inlay',()=>{
 for(const prism of [14,16]){
  const s=trial({prism,gems:5}),lead=secretLead(s),to={x:lead[3],y:lead[4]};
  assert.equal(to.y,8);assert.equal(Math.abs(to.x-prism),1);assert.equal(blocked(s,to),false);go(s,to);
  walk(s,to.x<prism?'right':'left');assert.deepEqual(s.p,to);
  assert.equal(nearby(s)?.useTool,'sword');
 }
 for(const gems of [0,1,3,4,5]){const s=trial({prism:15,gems}),lead=secretLead(s);assert.deepEqual(lead.slice(3),[12,8]);assert.equal(blocked(s,{x:12,y:8}),false);}
});
