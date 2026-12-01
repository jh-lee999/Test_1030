import test from 'node:test';
import assert from 'node:assert/strict';
import {REGIONS,DIRECTIONS,dist,same,shift,room} from '../worldtree-world.js';
import {ROADS,TOWN,ROOT,SHRINES,HEART,REVERSE,roadMap,border} from '../worldtree-roads.js';
import {game,move,interact,nearby,sword,tool,equip,tick,progress,solid,eatPudding,drinkTonic,purchase} from '../worldtree-engine.js';

function route(s,goal,gear=s.gear){
 const queue=[{p:s.p,face:s.face,actions:[]}],visited=new Set();
 for(let i=0;i<queue.length;i++){
  const q=queue[i],key=[q.p.x,q.p.y,q.face].join();if(visited.has(key))continue;visited.add(key);
  if(goal(q.p,q.face))return q.actions;
  for(const [face,[dx,dy]] of Object.entries(DIRECTIONS)){
   let p=shift(q.p,dx,dy);const actions=[...q.actions,['step',face]];
   if(solid(s,p)){
    const g=s.map.gates.find(g=>same(g.p,p));
    if(g&&g.kind<=gear&&[2,5,6].includes(g.kind)&&dx*g.dx+dy*g.dy!==0){
     const far=shift(p,dx,dy);
     if(!solid(s,far)){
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
function travelByFoot(s,id,record){
 const routes=new Map([[s.site,[]]]);
 for(const [at,chain] of routes){
  for(const [face,e] of Object.entries(ROADS.get(at).edges)){
   if(routes.has(e.to)||(e.need===7?!s.broken.every(Boolean):e.need>s.gear))continue;
   routes.set(e.to,[...chain,face]);
  }
 }
 assert.ok(routes.has(id),'no route to '+id);
 for(const face of routes.get(id)){
  const e=s.map.exits.find(e=>e.face===face),inside=shift(e,...DIRECTIONS[REVERSE[face]]);
  for(const g of s.map.gates)solve(s,g,record);
  walk(s,p=>same(p,inside),record);move(s,face);record?.push(['step',face]);
  assert.equal(s.site,e.to,'crossing toward '+e.to);
 }
}
function reveal(s,record){
 const r=s.map.region,{marks,mouth}=s.map.secret;
 walk(s,near(mouth),record);interact(s);record?.push(['inspect']);
 assert.equal(s.place,'village');assert.equal(s.open[r],false);
 for(const p of marks){
  walk(s,facing(p),record);
  if(r){equip(s,r);record?.push(['equip',r]);}
  act(s,r?'use':'sword');record?.push([r?'use':'sword']);
 }
 assert.equal(s.open[r],true);walk(s,near(mouth),record);
}
export function campaign(record){
 let s=game();const call=(cmd,arg)=>{act(s,cmd,arg);record?.push([cmd,arg]);};
 for(let r=0;r<REGIONS.length;r++){
  travelByFoot(s,SHRINES[r],record);reveal(s,record);call('inspect');assert.equal(s.r,r);assert.equal(s.place,'dungeon');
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
 travelByFoot(s,ROOT,record);walk(s,near(HEART),record);call('inspect');assert.equal(s.place,'arena');return s;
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
 const s=game();travelByFoot(s,'rootstairs');const closed=s.map.exits.find(e=>e.to==='rootlip');
 walk(s,p=>same(p,shift(closed,...DIRECTIONS[REVERSE[closed.face]])));move(s,closed.face);assert.equal(s.site,'rootstairs');
 for(let i=1;i<6;i++){
  const map=room(i,0),g=map.gates[0];assert.equal(g.kind,i);
  const blocked={...s,map,p:map.start,place:'dungeon',l:0,r:i,gear:i-1};
  assert.equal(route(blocked,near(map.end)),undefined);
 }
});

test('every field exit meets a reachable return trail; shrine sites lie deep and apart',()=>{
 const fields=[...ROADS.keys()];assert.ok(fields.length>=50);
 for(const id of fields){
  const map=roadMap(id),s={...game(),map,p:map.start,gear:6,site:id};for(const g of map.gates)solve(s,g);
  for(const e of map.exits){
   const other=ROADS.get(e.to);
   assert.equal(other.edges[REVERSE[e.face]].to,id);
   assert.ok(route(s,p=>same(p,e)),id+' to '+e.to);
   const back=border(other,REVERSE[e.face]);assert.equal(e.face==='left'||e.face==='right'?back.y:back.x,e.face==='left'||e.face==='right'?e.y:e.x);
  }
 }
 for(const origin of [TOWN,...SHRINES]){
  const d=new Map([[origin,0]]);for(const [at,n] of d)for(const e of Object.values(ROADS.get(at).edges))if(!d.has(e.to))d.set(e.to,n+1);
  assert.equal(d.size,fields.length);
  for(const id of SHRINES.filter(v=>v!==origin))assert.ok(d.get(id)>=6,origin+' too close to '+id);
 }
});
test('old saves retain equipment and broken relics, field saves keep the incoming edge and explored sites',()=>{
 const old={version:1,place:'dungeon',r:2,l:1,entry:'start',gear:3,broken:[true,true,false,false,false,false],won:false,selected:2};
 const s=game(old);assert.equal(s.gear,3);assert.equal(s.open[2],true);assert.equal(s.l,1);assert.equal(s.place,'dungeon');
 const f=game();travelByFoot(f,'stonebridge');const restored=game(progress(f));assert.equal(restored.site,'stonebridge');assert.deepEqual(restored.p,f.p);assert.ok(restored.seen.has(TOWN));
});
test('transit puzzles split the road and concealed mouths reject investigation alone',()=>{
 for(const [id,previous,next,required] of [['brook','hedgewalk','mill',0],['viaduct','sleepers','weighhouse',1],['winch','quarry','scree',2],['terrace','ashturn','flue',3],['mudflat','saltsteps','slipway',4],['windgap','bellpath','talus',5]]){
  const s=game({version:1,site:id,gear:required,broken:Array(6).fill(false),arrival:Object.keys(ROADS.get(id).edges).find(f=>ROADS.get(id).edges[f].to===previous)});
  const e=s.map.exits.find(e=>e.to===next);assert.equal(route(s,p=>same(p,e),-1),undefined,id+' has a walk-only detour');
  const hidden=game({version:1,site:SHRINES[required],gear:required,broken:Array(6).fill(false)});
  walk(hidden,near(hidden.map.secret.mouth));interact(hidden);assert.equal(hidden.place,'village');assert.equal(hidden.open[required],false);
 }
});

test('successive timed strides meet at the tile boundary and sword contact identifies its target',async()=>{
 const {actorPosition,WALK_SECONDS}=await import('../worldtree-engine.js');
 const s=game(),origin={...s.p};
 move(s,'down',0);
 const half=actorPosition(s,WALK_SECONDS/2,WALK_SECONDS);
 assert.equal(half.y,origin.y+.5);
 const end=actorPosition(s,WALK_SECONDS,WALK_SECONDS);
 move(s,'down',WALK_SECONDS);
 assert.deepEqual(actorPosition(s,WALK_SECONDS,WALK_SECONDS),end);
 assert.equal(actorPosition(s,WALK_SECONDS*1.5,WALK_SECONDS).y,origin.y+1.5);
 const empty=sword(s);assert.equal(empty.kind,'air');assert.equal(sword(s),undefined);
 tick(s,.12);tick(s,.12);const target=shift(s.p,0,1);
 s.enemies.push({p:target,hp:2});
 const hit=sword(s);
 assert.equal(hit.kind,'body');assert.deepEqual(hit.at,target);assert.equal(s.enemies[0].hp,1);
});

test('seven field doors enter playable rooms, provide their service and return to the same doorstep',async()=>{
 const {BUILDINGS}=await import('../worldtree-interiors.js');
 for(const [id,building] of Object.entries(BUILDINGS)){
  let s=game();travelByFoot(s,building.site);
  const door=s.map.doors.find(o=>o.building===id);
  walk(s,p=>same(p,door.apron));assert.equal(nearby(s).id,id);
  move(s,'up');assert.equal(s.place,'interior');assert.equal(s.building,id);
  s=game(progress(s));assert.equal(s.map.building.name,building.name);
  const item=s.map.furnishings.find(f=>f.action);
  const cells=Array.from({length:item.width},(_,i)=>({x:item.left+i,y:item.y}));
  walk(s,p=>cells.some(q=>dist(p,q)===1));
  const oldNotice=s.notice;s.hp=2;const result=interact(s);
  if(item.action==='mail')assert.equal(result,'mail');
  else assert.ok(s.notice>oldNotice);
  if(item.action==='rest')assert.equal(s.hp,5);
  if(item.action==='note')assert.equal(s.message,building.note);
  walk(s,p=>same(p,s.map.start));move(s,'down');
  assert.equal(s.place,'village');assert.equal(s.site,building.site);assert.deepEqual(s.p,door.apron);
  assert.deepEqual(game(progress(s)).p,door.apron);interact(s);assert.equal(s.building,id);
 }
});
test('forest belts block movement, and only a revealed shrine mouth admits an upward step',()=>{
 for(const id of ROADS.keys()){
  const map=roadMap(id);
  for(const [y,row] of map.terrain.entries())for(const [x,terrain] of row.entries()){
   if(terrain==='wood')assert.equal(map.tiles[y][x],'#',id);
  }
  assert.ok(map.props.every(p=>p.type!=='district'));
 }
 const s=game();travelByFoot(s,SHRINES[0]);const mouth=s.map.secret.mouth;
 walk(s,p=>same(p,shift(mouth,0,1)));move(s,'up');assert.equal(s.place,'village');
 reveal(s);walk(s,p=>same(p,shift(mouth,0,1)));move(s,'up');
 assert.equal(s.place,'dungeon');assert.equal(s.r,0);
});

test('restoring a checkpoint preserves facing and legacy checkpoints face forward',()=>{
 const s=game();move(s,'right');const save=progress(s);
 assert.equal(game(save).face,'right');
 delete save.face;assert.equal(game(save).face,'down');
});

test('waypoints occupy their illustrated tile and can be used from every accessible side',async()=>{
 const {MAIL,ERPIN}=await import('../worldtree-roads.js');
 for(const id of ROADS.keys()){
  const s=game({version:1,site:id,gear:0,broken:Array(6).fill(false)});
  const objects=[[s.map.sign,'sign']];
  if(s.map.camp)objects.push([s.map.camp,'rest']);
  if(id===TOWN)objects.push([MAIL,'mail'],[ERPIN,'erpin']);
  for(const [target,kind] of objects){
   assert.ok(!same(target,s.map.start),id+' checkpoint');
   let sides=0;
   for(const [face,[dx,dy]] of Object.entries(DIRECTIONS)){
    const from=shift(target,-dx,-dy);if(solid(s,from))continue;
    s.p=from;move(s,face);
    assert.deepEqual(s.p,from,id+' '+kind+' '+face);
    assert.equal(nearby(s)?.kind,kind,id+' '+face);
    sides++;
   }
   assert.ok(sides>0,id+' '+kind);
  }
 }
});

test('braziers, pedestals and equipment chests keep their footing after use',()=>{
 const s=game({version:1,site:'mudflat',gear:4,selected:4,broken:Array(6).fill(false)});
 const g=s.map.gates[0];
 for(const fire of g.fires){
  walk(s,facing(fire));const from={...s.p};move(s,s.face);assert.deepEqual(s.p,from);
  tool(s);assert.equal(g.lit[g.fires.indexOf(fire)],true);move(s,s.face);assert.deepEqual(s.p,from);
 }
 assert.equal(g.open,true);
 const restored=game(progress(s));assert.deepEqual(restored.map.gates[0].lit,[true,true]);
 assert.equal(solid(restored,restored.map.gates[0].fires[0]),true);
 for(let r=0;r<6;r++)for(const l of [1,2]){
  const s=game({version:1,place:'dungeon',r,l,gear:r,broken:Array(6).fill(false)});
  const target=l===1?s.map.chest:s.map.end;
  assert.ok(solid(s,target));s.broken[r]=true;s.gear=r+1;assert.ok(solid(s,target));
 }
});


test('both orchard lanes join beyond the fruit trees and meadow grass stays off the roads',()=>{
 const orchard=roadMap('orchard');
 for(const y of [5,10])for(let x=10;x<=18;x++)assert.equal(orchard.terrain[y][x],'path');
 assert.equal(orchard.terrain[7][14],'wood');
 for(const id of ROADS.keys()){
  const map=roadMap(id);
  assert.ok(!map.props.some(p=>p.type==='hay'));
  for(const tuft of map.grass.values()){
   assert.equal(map.terrain[tuft.y][tuft.x],'grass',id);
   assert.ok(!map.fixtures.some(p=>same(p,tuft)),tuft.id);
  }
 }
});

test('sword cuts leave walk-over gold that survives a reload and pays out exactly once',()=>{
 const old={version:1,site:TOWN,gear:0,broken:Array(6).fill(false)};
 let s=game(old);
 const tuft=[...s.map.grass.values()].find(t=>route(s,facing(t)));
 walk(s,facing(tuft));const face=s.face,from={...s.p};
 move(s,face);assert.deepEqual(s.p,from);assert.equal(s.gold,0);
 assert.equal(sword(s).kind,'grass');assert.equal(s.harvest.get(tuft.id),'drop');assert.equal(s.gold,0);
 s=game(progress(s));assert.equal(s.harvest.get(tuft.id),'drop');assert.equal(s.gold,0);
 walk(s,p=>same(p,tuft));assert.equal(s.gold,1);
 s=game(progress(s));walk(s,facing(tuft));assert.equal(sword(s).kind,'air');
 move(s,s.face);assert.equal(s.gold,1);assert.equal(s.harvest.get(tuft.id),'picked');
});

test('a takeaway pudding charges once, survives saving and heals only when eaten',()=>{
 let s=game({version:1,place:'interior',site:TOWN,building:'sugar',gear:0,broken:Array(6).fill(false),gold:2});
 walk(s,(p,face)=>nearby({...s,p,face})?.item?.action==='buy');
 assert.equal(interact(s),'shop');assert.equal(purchase(s,'pudding'),false);assert.equal(s.gold,2);assert.equal(s.pudding,false);
 s.gold=4;assert.equal(purchase(s,'pudding'),true);assert.equal(s.gold,1);assert.equal(s.pudding,true);
 assert.equal(purchase(s,'pudding'),false);assert.equal(s.gold,1);
 s=game(progress(s));assert.equal(s.pudding,true);assert.equal(eatPudding(s),false);
 s.hp=2;assert.equal(eatPudding(s),true);assert.equal(s.hp,4);assert.equal(s.pudding,false);
 assert.equal(eatPudding(s),false);assert.equal(game(progress(s)).gold,1);
});


test('each interior has connected aisles, solid furniture and usable workstations',async()=>{
 const {BUILDINGS}=await import('../worldtree-interiors.js');
 for(const [id,b] of Object.entries(BUILDINGS)){
  const s=game({version:1,place:'interior',building:id,site:b.site,gear:0,broken:Array(6).fill(false)});
  const {map}=s;
  assert.ok(b.plan.every(row=>row.length===map.bounds.cols),id);
  assert.deepEqual(map.door,shift(map.start,0,1));
  const reached=new Set(),queue=[map.start];
  for(const p of queue){
   const key=p.x+','+p.y;if(reached.has(key))continue;reached.add(key);
   for(const delta of Object.values(DIRECTIONS)){
    const next=shift(p,...delta);if(!solid(s,next))queue.push(next);
   }
  }
  assert.equal(reached.size,map.tiles.flat().filter(v=>v==='.').length,id+' floor');
  const occupied=new Set([map.keeper.x+','+map.keeper.y]);
  for(const prop of map.props)for(let dy=0;dy<prop.depth;dy++)for(let dx=0;dx<prop.width;dx++){
   const x=prop.left+dx,y=prop.y-dy,key=x+','+y;
   assert.ok(b.plan[y-map.bounds.y][x-map.bounds.x].trim(),id+' furniture outside the room');
   assert.ok(!occupied.has(key)&&solid(s,{x,y}),id+' overlapping or passable furniture');
   occupied.add(key);
  }
  const actions=new Set();
  for(const item of map.furnishings){
   for(let i=0;i<item.width;i++)assert.ok(solid(s,{x:item.left+i,y:item.y}),id+' counter');
   if(actions.has(item.action))continue;
   walk(s,(p,face)=>nearby({...s,p,face})?.item?.action===item.action);
   actions.add(item.action);
   if(item.action==='talk'){interact(s);assert.ok(s.message.includes(b.keeper));}
   if(item.action==='sleep'){s.hp=1;interact(s);assert.equal(game(progress(s)).hp,5);}
   if(item.action==='detail'){interact(s);assert.equal(s.message,b.detail);}
  }
  assert.ok(actions.has('talk'),id);
 }
});


test('a field encounter saves its wounds and floor loot; only a new journey renews the clearing',()=>{
 const old={version:1,site:'stonebridge',gear:1,broken:Array(6).fill(false)};
 let s=game(old);const e=s.enemies[0];assert.equal(e.field,true);assert.equal(e.kind,0);
 assert.equal(s.map.terrain[e.p.y][e.p.x],'grass');assert.ok(!s.map.grass.has(e.p.y*25+e.p.x));
 walk(s,facing(e.p));sword(s);assert.equal(e.hp,1);
 const wounded=progress(s);s=game(wounded);assert.equal(s.enemies[0].hp,1);
 walk(s,facing(s.enemies[0].p));s.selected=1;tool(s);assert.ok(s.enemies.every(foe=>foe.slot!==0));
 assert.equal(s.gold,0);const reward=s.encounters[0].reward,drop=s.encounters[0].drop;
 assert.ok(drop);s=game(progress(s));assert.deepEqual(s.encounters[0].drop,drop);assert.ok(s.enemies.every(foe=>foe.slot!==0));
 walk(s,p=>same(p,drop));assert.equal(s.gold,reward);s=game(progress(s));assert.equal(s.encounters[0].drop,null);assert.ok(s.enemies.every(foe=>foe.slot!==0));
 assert.equal(wounded.bestiary[0][1].hp,1);
 for(const id of ['village','heath','village','stonebridge'])travelByFoot(s,id);
 assert.ok(s.enemies.some(foe=>foe.slot===0));assert.equal(s.gold,reward);
});
test('field attacks commit to a marked cell; a shield absorbs one hit and stepping aside avoids the next',()=>{
 const s=game({version:1,site:'heath',gear:0,broken:Array(6).fill(false),guard:true});
 walk(s,facing(s.enemies[0].p));const e=s.enemies[0];e.next=0;tick(s,.01);
 assert.equal(e.phase,'warn');assert.ok(e.targets.some(p=>same(p,s.p)));
 for(let i=0;i<6;i++)tick(s,.1);
 assert.equal(s.hp,5);assert.equal(s.guard,false);assert.equal(game(progress(s)).guard,false);
 e.phase='roam';e.next=0;tick(s,.01);assert.equal(e.phase,'warn');
 for(const [face,d] of Object.entries(DIRECTIONS)){
  if(!solid(s,shift(s.p,...d))){move(s,face);break;}
 }
 s.hurt=0;for(let i=0;i<6;i++)tick(s,.1);
 assert.equal(s.hp,5);
});
test('local merchants sell usable stock and an enduring sword upgrade at the displayed price',()=>{
 const legacy={version:1,place:'interior',gear:2,broken:Array(6).fill(false),gold:20};
 let s=game({...legacy,site:'ashturn',building:'apothecary',hp:2});
 assert.equal(purchase(s,'tonic'),false);
 walk(s,(p,face)=>nearby({...s,p,face})?.item?.action==='talk');
 assert.equal(interact(s),'shop');assert.equal(purchase(s,'edge'),false);assert.ok(purchase(s,'tonic'));
 assert.equal(s.gold,14);s=game(progress(s));assert.equal(s.hp,2);assert.ok(drinkTonic(s));assert.equal(s.hp,5);assert.equal(s.tonic,false);
 s=game({...legacy,site:'quarry',building:'assay'});
 walk(s,(p,face)=>nearby({...s,p,face})?.item?.action==='talk');assert.ok(purchase(s,'edge'));assert.equal(purchase(s,'edge'),false);
 s=game({...progress(s),place:'village',building:null,site:'stonebridge'});assert.equal(s.gold,8);assert.ok(s.edge);
 walk(s,facing(s.enemies[0].p));sword(s);assert.ok(s.enemies.every(foe=>foe.slot!==0));assert.ok(s.encounters[0].drop);
});

test('regional scenery occupies its planned verge and leaves old bounties collectible',async()=>{
 const {PLACEMENTS,REGIONAL,HANDLING}=await import('../worldtree-scenery.js');
 for(const [id] of ROADS){
  const s=game({version:1,site:id,gear:6,broken:Array(6).fill(false)});
  assert.equal(s.map.landmarks.length,PLACEMENTS[id].length,id);
  for(const obj of s.map.landmarks){
   assert.equal(obj.w,REGIONAL[obj.type].width);
   for(let i=0;i<obj.w;i++){
    const p={x:obj.x+i,y:obj.y};
    assert.ok(solid(s,p));assert.ok(!s.map.grass.has(p.y*25+p.x));
    assert.equal(s.map.terrain[p.y][p.x],'grass');
   }
   if(HANDLING[obj.type]){
    walk(s,(p,face)=>nearby({...s,p,face})?.object===obj);
    interact(s);assert.ok(s.reactions.has(obj));
   }
  }
 }
 const spot=roadMap('stonebridge').landmarks[0],p={x:spot.x,y:spot.y};
 const legacy={version:1,place:'village',site:'stonebridge',gear:0,broken:Array(6).fill(false),
  bestiary:[['stonebridge',{origin:p,hp:0,reward:2,drop:p,clearedAt:0}]]};
 const s=game(legacy);
 walk(s,q=>same(p,q));assert.equal(s.gold,2);
 assert.equal(game(progress(s)).map.landmarks.length,PLACEMENTS.stonebridge.length);
});
test('sound, weights, lamps and shrine reveals animate only at activation',async()=>{
 const {phase}=await import('../worldtree-reactions.js');
 const field=site=>game({version:1,place:'village',site,gear:6,broken:Array(6).fill(false)});
 const s=field('mudflat'),g=s.map.gates[0];equip(s,4);
 walk(s,facing(g.fires[0]));tool(s);assert.equal(phase(s,g.fires[0],.5),0);assert.equal(phase(s,g,.5),1);
 tick(s,.1);assert.ok(phase(s,g.fires[0],.5)>0);
 walk(s,facing(g.fires[1]));tool(s);assert.ok(g.open);assert.equal(phase(s,g,.5),0);
 const restored=game(progress(s));assert.ok(restored.map.gates[0].open);assert.equal(phase(restored,restored.map.gates[0],.5),1);
 const t=field('terrace'),weight=t.map.gates[0];const old={...weight.block};solve(t,weight);
 assert.deepEqual(t.reactions.get(weight.plate).from,old);assert.deepEqual(weight.block,weight.plate);
 const w=field('soundwell');equip(w,5);walk(w,facing(w.map.secret.marks[0]));tool(w);
 assert.equal(phase(w,w.map.secret,1),0);assert.ok(w.open[5]);tool(w);assert.ok(w.open[5]);
 const d=game({version:1,place:'dungeon',r:5,l:2,gear:6,broken:Array(6).fill(false)});
 const bridge=d.map.gates.find(g=>g.kind===6);equip(d,6);
 // Start on the inner bank, where the six-step return can also be tested.
 d.p=shift(bridge.p,-bridge.dx,-bridge.dy);d.from={...d.p};tool(d);
 assert.equal(bridge.turns,6);assert.equal(phase(d,bridge,.5),0);
 tick(d,.1);const branch=Object.keys(DIRECTIONS).find(dir=>!solid(d,shift(d.p,...DIRECTIONS[dir]))&&!same(bridge.p,shift(d.p,...DIRECTIONS[dir])));
 const rev={up:'down',down:'up',left:'right',right:'left'};
 for(let i=0;i<6;i++)move(d,i%2?rev[branch]:branch);
 assert.equal(bridge.turns,0);assert.equal(phase(d,bridge,.5),0);
});

test('after a dodged volley only mobile enemies take their own legal recovery step',async()=>{
 const {fieldBeat,RECOVERY}=await import('../worldtree-encounters.js');
 for(const kind of [0,1,5])for(const result of ['dodge','hit','blocked']){
  const origin={x:4,y:4},target={x:5,y:4};
  const e={p:origin,home:origin,kind,phase:'warn',targets:[target],next:0,turn:0};
  const s={clock:3,p:result==='hit'?target:{x:5,y:5},enemy:e,
   map:{terrain:Array.from({length:9},()=>Array(9).fill('grass')),grass:new Map(),fixtures:[],exits:[],doors:[]}};
  let hits=0;
  const beat=()=>fieldBeat(s,e,.01,()=>result==='blocked',(enemy,p)=>{enemy.p=p;},()=>{hits++;});
  beat();assert.equal(e.phase,'recover');assert.equal(e.next,RECOVERY);
  assert.deepEqual(s.cues,[{type:'foeStrike',t:3,kind,from:origin,to:target,face:'right'}]);
  assert.equal(hits,Number(result==='hit'));assert.deepEqual(e.p,origin);
  e.next=0;beat();assert.equal(e.phase,'roam');assert.deepEqual(e.targets,[]);
  if(kind===1&&result==='dodge'){assert.equal(e.p.x,origin.x);assert.equal(Math.abs(e.p.y-origin.y),1);}
  else if(kind===5&&result==='dodge')assert.deepEqual(e.p,{x:3,y:4});
  else assert.deepEqual(e.p,origin);
 }
});

test('a drone releases along its locked lane unless Butter interrupts the wind-up',async()=>{
 const {fieldBeat,damageEnemy,WINDUP}=await import('../worldtree-encounters.js');
 const from={x:5,y:5},near={x:4,y:5},far={x:3,y:5};
 for(const outcome of ['two cells','wall','interrupted']){
  const e={kind:1,p:from,hp:2,field:true,next:0,phase:'roam'};
  const s={clock:2,enemy:e,p:near,cues:[]};
  const beat=dt=>fieldBeat(s,e,dt,(_s,p)=>outcome==='wall'&&same(p,far),assert.fail,assert.fail);
  beat(.01);
  assert.equal(e.phase,'warn');assert.deepEqual(s.cues,[]);
  if(outcome==='interrupted')damageEnemy(s,e,1,true);
  s.p={x:4,y:6};beat(WINDUP);
  if(outcome==='interrupted')assert.deepEqual(s.cues,[]);
  else assert.deepEqual(s.cues,[{type:'foeStrike',t:2,kind:1,from,to:outcome==='wall'?near:far,face:'left'}]);
 }
});

test('a sanctuary guard signals one impact when Butter dodges or shares its tile',()=>{
 for(const outcome of ['hit','dodge','contact']){
  const s=game({version:1,place:'dungeon',r:0,l:2,gear:6,broken:Array(6).fill(false)}),e=s.enemies[0];
  const from=e.p;
  if(solid(s,shift(from,e.dir,0)))e.dir*=-1;
  const to=outcome==='contact'?from:shift(from,e.dir,0);
  s.p=s.from=to;
  if(outcome!=='contact'){
   e.next=.19;tick(s,.1);assert.equal(e.aim,e.dir);
   if(outcome==='dodge')move(s,e.dir>0?'left':'right');
  }
  tick(s,.1);tick(s,.03);
  const strikes=s.cues.filter(q=>q.type==='foeStrike');
  assert.equal(strikes.length,1);
  assert.deepEqual(strikes[0].from,from);assert.deepEqual(strikes[0].to,to);
  assert.equal(s.hp,outcome==='dodge'?5:4);
 }
});

test('enemy wind-up, contact, flinch and fall use the attack clock and leave immediate loot',async()=>{
 const {enemyMotion,FALL_TIME}=await import('../worldtree-foe-art.js');
 const s=game({version:1,site:'stonebridge',gear:0,broken:Array(6).fill(false)});
 const e=s.enemies[0];walk(s,facing(e.p));e.next=0;tick(s,.01);
 tick(s,.12);tick(s,.12);
 const draw=enemyMotion(s,e);assert.equal(draw.frame,6);
 assert.equal(enemyMotion(s,e,true).frame,draw.frame);
 for(let i=0;i<4;i++)tick(s,.10);
 assert.equal(e.phase,'recover');assert.equal(enemyMotion(s,e,true).frame,8);
 sword(s);assert.equal(enemyMotion(s,e).frame,10);assert.deepEqual(s.fallen,[]);
 for(let i=0;i<3;i++)tick(s,.10);
 sword(s);assert.deepEqual(s.fallen,[e]);assert.ok(s.enemies.every(foe=>foe.slot!==0));assert.deepEqual(s.encounters[0].drop,e.p);
 tick(s,FALL_TIME/3);tick(s,FALL_TIME/3);
 assert.ok(enemyMotion(s,e).alpha<1);
 const restored=game(progress(s));assert.deepEqual(restored.fallen,[]);assert.deepEqual(restored.encounters[0].drop,e.p);
});

test('monsters in narrow legacy clearings can step onto a trail and keep the doorways clear',()=>{
 for(const [site,x,y] of [['apple',16,11],['scree',11,8]]){
  const p={x,y},s=game({version:1,gear:1,site,broken:Array(6).fill(false),
   bestiary:[[site,{origin:p,hp:2,reward:2,drop:null,clearedAt:0}]]});
  const e=s.enemies[0];e.next=0;tick(s,.05);
  assert.ok(!same(e.p,p),site);
  assert.equal(s.map.terrain[e.p.y][e.p.x],'path');
  for(let i=0;i<100;i++){
   tick(s,.06);assert.ok(dist(e.p,e.home)<=3);
   assert.ok(s.map.doors.every(d=>dist(d.apron,e.p)>1));
   assert.ok(s.map.fixtures.every(q=>dist(q,e.p)>1));
  }
 }
});

test('residents look at visitors on all four sides and greet from the same foot position',async()=>{
 const {residentMotion,towards}=await import('../worldtree-facing.js');
 const p={x:7,y:6},s={clock:1.4,greeting:-4,p:null};
 for(let id=0;id<8;id++)for(const [face,d] of Object.entries(DIRECTIONS)){
  s.p=shift(p,...d);s.greeting=s.clock;
  assert.deepEqual(residentMotion(s,p,id),{face,pose:2});
  s.greeting=-4;const frames=new Set();
  for(const t of [0,.6,1.2,1.8,2.4,3,3.6]){s.clock=t;frames.add(residentMotion(s,p,id).pose);}
  assert.deepEqual([...frames].sort(),[0,1]);
 }
 assert.equal(towards(0,0,'up'),'up');assert.equal(towards(-1,1,'left'),'left');
});
test('a foe looks along its committed attack and Uros holds the same facing into a wall stun',async()=>{
 const {enemyMotion,bossMotion}=await import('../worldtree-foe-art.js');
 const s=game({version:1,site:'stonebridge',gear:6,broken:Array(6).fill(false)});
 const e=s.enemies[0];
 for(const [face,d] of Object.entries(DIRECTIONS)){
  s.p=shift(e.p,...d);e.phase='warn';e.next=.4;e.targets=[{...s.p}];
  assert.equal(enemyMotion(s,e).face,face);
  s.p=shift(e.p,-d[0],-d[1]);assert.equal(enemyMotion(s,e).face,face);
  const b={p:{x:12,y:6},dx:d[0],dy:d[1],time:.5};s.boss=b;
  for(const phase of ['warn','charge','stun']){b.phase=phase;assert.equal(bossMotion(s).face,face);}
 }
});

test('effects remember the struck cell, distinguish empty casts and stay out of checkpoints',()=>{
 const s=game({version:1,gear:6,broken:Array(6).fill(true),place:'arena',selected:6});
 const b=s.boss;
 tool(s);
 assert.equal(s.fx.connected,false);
 assert.equal(b.phase,'aim');
 s.p=shift(b.p,-2,0);s.from=s.p;s.face='right';b.time=.01;
 tick(s,.02);tool(s);
 assert.equal(s.fx.connected,true);
 assert.deepEqual(s.fx.to,b.p);
 assert.equal(b.phase,'stun');
 const at={...s.fx.to},cueTime=s.fx.t;
 move(s,'up');
 assert.deepEqual(s.fx.to,at);
 assert.equal(s.fx.t,cueTime);
 const saved=progress(s);
 assert.equal('cues' in saved,false);
 assert.deepEqual(game(saved).cues,[]);
 for(let i=0;i<96;i++)tool(s);
 assert.ok(s.cues.length<=24);
 for(let i=0;i<12;i++)tick(s,.12);
 assert.deepEqual(s.cues,[]);
});

test('26 field maps have regional packs with separate homes, safe entrances and independent movement',()=>{
 const species=new Set();let fields=0,count=0;
 for(const [site] of ROADS){
  const s=game({version:1,gear:6,site,broken:Array(6).fill(false)});
  if(!s.enemies.length)continue;
  fields++;count+=s.enemies.length;
  assert.ok([3,4].includes(s.enemies.length),site);
  assert.ok(s.enemies[0].kind<6);
  for(const e of s.enemies){
   species.add(e.kind);
   assert.ok(solid(s,e.p));assert.ok(dist(s.p,e.p)>=3);
   assert.ok(s.map.exits.every(p=>dist(p,e.p)>1));
   assert.ok(s.map.fixtures.every(p=>dist(p,e.p)>1));
   assert.ok(s.enemies.every(other=>other===e||dist(e.p,other.p)>=2));
  }
  for(let i=0;i<55;i++){
   tick(s,.1);
   assert.equal(new Set(s.enemies.map(e=>e.p.x+','+e.p.y)).size,s.enemies.length,site);
  }
 }
 assert.equal(fields,26);assert.equal(count,83);assert.equal(species.size,12);
});

test('separate wounds, simultaneous falls and unclaimed drops round-trip independently',()=>{
 const s=game({version:1,site:'flue',gear:6,broken:Array(6).fill(false)}),[lead,a,b]=s.enemies;
 const attack=e=>{walk(s,facing(e.p));s.cool=0;assert.equal(sword(s).kind,'body');};
 attack(lead);attack(a);
 assert.equal(a.hp,1);assert.equal(lead.hp,lead.maxHp-1);
 attack(a);attack(b);
 assert.ok(s.fallen.includes(a)&&s.fallen.includes(b));assert.equal(s.enemies.length,2);
 const saved=progress(s),restored=game(saved);
 assert.equal(restored.enemies[0].hp,lead.hp);assert.equal(restored.enemies.length,2);
 assert.deepEqual(restored.encounters[1].drop,a.p);assert.deepEqual(restored.encounters[2].drop,b.p);
 // A legacy checkpoint can also contain a drop at the home of a surviving patrol.
 saved.bestiary.find(([key])=>key==='flue:2')[1].drop={...lead.home};
 const overlap=game(saved);assert.ok(!solid(overlap,lead.home));
 walk(overlap,q=>same(q,lead.home));
 assert.equal(overlap.encounters[2].drop,null);assert.ok(overlap.encounters[1].drop);
 const again=game(progress(overlap));assert.equal(again.gold,b.record.reward);
 assert.equal(again.enemies.length,2);assert.deepEqual(again.encounters[1].drop,a.p);
});

test('a drone sight and the first beam frame register to the same point in all four directions',async()=>{
 const {monsterWindup,actionEffects,droneSight}=await import('../worldtree-effects.js');
 const from={x:8,y:6};const calls=[];
 const ctx={save(){},restore(){},translate(x,y){calls.push([x,y]);},rotate(){},drawImage(){}};
 for(const [face,d] of Object.entries(DIRECTIONS))for(const range of [1,2]){
  const to=shift(from,...d,range),sight=droneSight(from,to,face);
  const e={field:true,kind:1,phase:'warn',face,p:from,targets:[to],next:.25};
  calls.length=0;monsterWindup(ctx,{},e,{x:7.8,y:5.9,lift:5});
  actionEffects(ctx,{clock:0,cues:[{type:'foeStrike',kind:1,from,to,face,t:0}],fallen:[],enemies:[]},{},false);
  assert.deepEqual(calls,[[sight.x,sight.y],[sight.x,sight.y]]);
  assert.equal(Math.abs((sight.endX-sight.x)*d[1]-(sight.endY-sight.y)*d[0]),0);
  assert.deepEqual([sight.endX,sight.endY],[to.x*16+8,to.y*16+7]);
 }
});

test('workshop creatures stay clear of puzzle cells and resume next to the same chest',()=>{
 for(let r=0;r<6;r++){
  const s=game({version:1,gear:6,broken:Array(6).fill(false),place:'dungeon',l:1,r});
  const targets=[s.map.start,s.map.end,s.map.chest,...s.map.gates.flatMap(g=>[g.p,g.plate,g.block,g.target,...g.fires])].filter(Boolean);
  assert.equal(s.enemies.length,2);
  for(let i=0;i<80;i++){
   tick(s,.1);
   for(const e of s.enemies){
    assert.equal(e.kind,r+6);assert.ok(s.patrolFloor.has(e.p.y*25+e.p.x));
    assert.ok(targets.every(p=>dist(p,e.p)>2));assert.ok(solid(s,e.p));
   }
  }
  const saved=progress(s),restored=game(saved);assert.equal(restored.enemies.length,2);
  assert.deepEqual(restored.enemies.map(e=>e.home),s.enemies.map(e=>e.home));
 }
});

test('pack checkpoints retain their wounds and pay their original bounty under the Trickcal monster name',()=>{
 const sites=['stonebridge','wagons','slate','fern','willows','bellpath'];
 const names=['불효자손','라쿤아치','동석','호바깅','머곰','루파루'];
 for(const [region,site] of sites.entries()){
  const start=game({version:1,gear:6,site,broken:Array(6).fill(false)});
  const save=progress(start),key=site+':1',record=save.bestiary.find(([id])=>id===key)[1];
  record.hp=1;
  const s=game(save),mob=s.enemies.find(e=>e.slot===1);
  assert.equal(mob.kind,6+region);assert.equal(mob.hp,1);
  walk(s,facing(mob.p));assert.equal(sword(s).kind,'body');
  assert.ok(s.message.startsWith(names[region]+' 격퇴'));
  assert.deepEqual(s.bestiary.get(key).drop,mob.p);
  walk(s,p=>same(p,mob.p));
  const resumed=game(progress(s));assert.equal(resumed.gold,record.reward);
  assert.ok(resumed.enemies.every(e=>e.slot!==1));
 }
});

test('a back-facing monster samples the same pose and foot position on both display sheets', async () => {
 const {drawFoe} = await import('../worldtree-foe-art.js');
 const pose = {face:'up',frame:8,sx:1,sy:1,alpha:1};
 let sample;
 const ctx = {imageSmoothingEnabled:false,globalAlpha:1,save(){},restore(){},scale(){},translate(){},
  drawImage(sheet,...args){sample = [this.imageSmoothingEnabled,...args];}};
 for (const density of [1,1.5]) {
  const cell = 80*density, rest = 64*density;
  drawFoe(ctx,{small:{naturalWidth:12*cell}},pose,5,40,64,64,true);
  assert.deepEqual(sample,[density>1,8*cell,23*cell,cell,cell,-40,-67,80,80]);
  assert.equal(ctx.imageSmoothingEnabled,false);
  drawFoe(ctx,{smallRest:{naturalWidth:4*rest}},pose,5,40,64,64,true);
  assert.deepEqual(sample,[density>1,3*rest,5*rest,rest,rest,-32,-59,64,64]);
  assert.equal(ctx.imageSmoothingEnabled,false);
 }
});
