import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {observeArrivals} from './worldtree-arrival-observer.mjs';
// Earned checkpoints, known source-map routes and actual Canvas targets drive normal inputs.
// No player/HP/clock/item/clear-state grants; this is not unfamiliar-player play.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-arrival87/native',key='butter.elias-treasures.v1';
assert.ok(process.env.CHECKPOINT_FILE,'Pass the actually earned dyeYard patrol-anchor save');
const input=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));assert.equal(input.scene,'dyeYard');assert.deepEqual(input.p,{x:13,y:11});assert.ok(!input.cleared.includes('dye-forager'));
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch,reduced').split(',')){
 const phone=mode!=='keys',ctx=await browser.newContext({viewport:mode==='reduced'?{width:568,height:320}:phone?{width:412,height:785}:{width:960,height:640},isMobile:phone,hasTouch:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference',ignoreHTTPSErrors:true});
 await ctx.addInitScript(observeArrivals);const p=await ctx.newPage(),errors=[],ledger={input:process.env.CHECKPOINT_FILE,mode,before:!!process.env.BEFORE};p.on('pageerror',e=>errors.push(e.message));
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),activate=l=>phone?l.tap():l.click();
 const target=()=>p.evaluate(()=>window.arrivalPaint.actors.find(a=>!a.hero&&a.row>=16&&a.row<20&&a.pose!==11));
 async function snap(name){await writeFile(out+'/'+mode+'-'+name+'-save.json',JSON.stringify(await raw(),null,2));await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});}
 async function load(earned){await p.evaluate(({key,earned})=>localStorage.setItem(key,JSON.stringify(earned)),{key,earned});await p.reload();await ready();}
 async function direction(face){
  const before=await raw(),[dx,dy]=dirs[face],door=SCENES[before.scene].exits.find(d=>d.x===before.p.x+dx&&d.y===before.p.y+dy&&d.face===face);
  if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(190);await ready();
  const s=await raw(),expected=door?[door.to,door.arrive]:[before.scene,{x:before.p.x+dx,y:before.p.y+dy}];
  if(JSON.stringify([s.scene,s.p])!==JSON.stringify(expected)&&s.scene===before.scene&&/나무눈이 번쩍/.test(await p.locator('[data-notice-body]').innerText()))return false;
  assert.deepEqual([s.scene,s.p],expected,mode+' '+face+' '+JSON.stringify(before.p));return true;
 }
 function route(s,x,y){
  const map=SCENES[s.scene],q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);
  for(const [at,path] of q){if(at.x===x&&at.y===y)return path;for(const [face,[dx,dy]] of Object.entries(dirs)){
   const n={x:at.x+dx,y:at.y+dy},id=n.x+','+n.y;if(seen.has(id)||blocked(s,n)||map.exits.some(d=>d.x===n.x&&d.y===n.y))continue;seen.add(id);q.push([n,[...path,face]]);
  }}return null;
 }
 async function go(x,y){
  for(let n=0;n<120;n++){const s=game(await raw()),path=route(s,x,y);assert.ok(path,'real path '+s.scene+' '+x+','+y);if(!path.length)return;await direction(path[0]);}assert.fail('too many steps');
 }
 async function view(name){
  const frame=await p.evaluate(()=>({actors:window.arrivalPaint.actors,w:innerWidth,h:innerHeight,controls:[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect')].map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};})}));
  assert.equal(frame.actors.length,2,'actual original hero and bear cells');
  for(const a of frame.actors){const r=a.rect;assert.ok(r&&r.left>=0&&r.top>=0&&r.right<=frame.w&&r.bottom<=frame.h,'whole source silhouette in the field');assert.ok(!frame.controls.some(c=>c.width&&c.height&&r.left<c.right&&r.right>c.left&&r.top<c.bottom&&r.bottom>c.top),'body clear of actual controls');}
  await writeFile(out+'/'+mode+'-'+name+'-paint.json',JSON.stringify(frame,null,2));await snap(name);
 }
 try{
  await p.goto(base+'worldtree.html?v='+(process.env.BEFORE?'phial86':process.env.VERSION||'arrival87'));await ready();await load(input);
  await p.waitForFunction(()=>window.arrivalPaint.frames.length>=3);
  const first=await p.evaluate(()=>window.arrivalPaint.frames.find(f=>f.actors.some(a=>a.hero)&&f.actors.some(a=>!a.hero))),foe=first.actors.find(a=>!a.hero);
  ledger.first=first;assert.equal((await raw()).hp,input.hp);assert.deepEqual((await raw()).p,input.p);
  if(process.env.BEFORE){assert.ok(Math.hypot(foe.foot.x-input.p.x,foe.foot.y-input.p.y)<.1);await snap('overlap');console.log(mode+' frozen86 actual resume paints the live patrol on Butter’s saved foot');continue;}
  assert.ok(Math.hypot(foe.foot.x-input.p.x,foe.foot.y-input.p.y)>.8);await view('separated');
  await activate(p.locator('#journal'));const paused=await raw();await p.waitForTimeout(400);assert.deepEqual(await raw(),paused);await activate(p.locator('#closeBook'));
  await p.reload();await ready();assert.deepEqual((await raw()).p,input.p);assert.equal((await raw()).hp,input.hp);
  if(mode==='touch')for(const [width,height] of [[785,412],[360,740],[430,932],[568,320],[412,785]]){await p.setViewportSize({width,height});await p.reload();await ready();await view('separated-'+width+'x'+height);}
  // Fight using Z while the original rope remains equipped. Aim at the actual painted foe.
  let attacks=0;
  for(let n=0;n<60&&!(await raw()).cleared.includes('dye-forager');n++){
   const s=await raw(),foe=await target();if(!foe){await p.waitForTimeout(100);continue;}const at=foe.foot,dx=at.x-s.p.x,dy=at.y-s.p.y,d=Math.hypot(dx,dy),face=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';
   if(d<1.4){if(s.face!==face)await direction(face);if(phone)await p.locator('#thumbAttack').tap();else await p.keyboard.press('KeyZ');attacks++;await p.waitForTimeout(440);}
   else{const state=game(s),paths=Object.values(dirs).map(([x,y])=>({x:Math.round(at.x)-x,y:Math.round(at.y)-y})).filter(p=>!blocked(state,p)).map(p=>route(state,p.x,p.y)).filter(p=>p?.length).sort((a,b)=>a.length-b.length);if(paths[0])await direction(paths[0][0]);else await p.waitForTimeout(120);}
  }
  let s=await raw();assert.ok(s.cleared.includes('dye-forager'));assert.ok(attacks>0);const drop=s.purse.drops.find(([id])=>id==='dye-forager')?.[1];if(drop)await go(drop.x,drop.y);
  await p.waitForTimeout(100);s=await raw();assert.equal(s.purse.gold,input.purse.gold+2);assert.deepEqual(s.owned,input.owned);ledger.fight={attacks,result:s};await snap('fight-reward');
  await p.reload();await ready();assert.equal((await raw()).purse.gold,s.purse.gold);assert.ok((await raw()).cleared.includes('dye-forager'));assert.ok(!(await target()));
  if(process.env.BYPASS_CHECKPOINT){
   const earned=JSON.parse(await readFile(process.env.BYPASS_CHECKPOINT,'utf8'));assert.equal(earned.scene,'dyeYard');assert.ok(!earned.cleared.includes('dye-forager'));await load(earned);
   await go(8,10);await go(15,10);await go(18,9);const door=SCENES.dyeYard.exits.find(d=>d.to==='loomhouse'),[dx,dy]=dirs[door.face];await go(door.x-dx,door.y-dy);await direction(door.face);
   const skipped=await raw();assert.equal(skipped.scene,'loomhouse');assert.ok(!skipped.cleared.includes('dye-forager'));assert.equal(skipped.purse.gold,earned.purse.gold);assert.deepEqual(skipped.owned,earned.owned);ledger.bypass={input:process.env.BYPASS_CHECKPOINT,result:skipped};await snap('bypass');
  }
  assert.deepEqual(errors,[]);await writeFile(out+'/'+mode+'-ledger.json',JSON.stringify(ledger,null,2));console.log(mode+' earned anchor resume/reload → visibly separated live foe → actual Z fight/reward/reload → independent earned no-kill route passed');
 }catch(error){await snap('failure');console.error(mode,await raw(),errors);throw error;}finally{await ctx.close();}
}}finally{await browser.close();}
