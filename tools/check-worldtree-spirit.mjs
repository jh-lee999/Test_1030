import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {SENTRY} from '../worldtree-sentry.js';
// Known source-map routes and HUD accessibility states drive this controller.
// This verifies native inputs and progression, not blind visual play or fun.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-spirit80/native',key='butter.elias-treasures.v1';
await mkdir(out,{recursive:true});
assert.ok(process.env.CHECKPOINT_DIR,'Run check-worldtree-foundry.mjs first and pass its OUTPUT_DIR as CHECKPOINT_DIR');
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const phone of [false,true]){
 const tag=phone?'touch':'keys',ctx=await browser.newContext({viewport:phone?{width:412,height:785}:{width:960,height:640},isMobile:phone,hasTouch:phone,ignoreHTTPSErrors:true});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 async function snap(name){await writeFile(out+'/'+tag+'-'+name+'-save.json',JSON.stringify(await raw(),null,2));await p.screenshot({path:out+'/'+tag+'-'+name+'.png'});}
 async function direction(face,solid=false){
  const old=await raw(),[dx,dy]=dirs[face],door=SCENES[old.scene].exits.find(e=>e.x===old.p.x+dx&&e.y===old.p.y+dy&&e.face===face);
  if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForTimeout(190);await ready();
  const after=await raw(),expected=solid?[old.scene,old.p]:door?[door.to,door.arrive]:[old.scene,{x:old.p.x+dx,y:old.p.y+dy}];
  assert.deepEqual([after.scene,after.p],expected,tag+' '+face+' from '+old.scene+' '+JSON.stringify(old.p));
 }
 async function act(which){
  if(phone)await p.locator({inspect:'#inspect',use:'#thumbUse',attack:'#thumbAttack'}[which]).tap();
  else await p.keyboard.press({inspect:'KeyE',use:'KeyX',attack:'KeyZ'}[which]);
  await p.waitForTimeout(which==='use'?250:which==='inspect'?220:110);
 }
 async function go(x,y){
  const s=game(await raw()),map=SCENES[s.scene],q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let route;
  for(const [at,path] of q){
   if(at.x===x&&at.y===y){route=path;break;}
   for(const [face,[dx,dy]] of Object.entries(dirs)){
    const next={x:at.x+dx,y:at.y+dy},id=next.x+','+next.y;
    if(seen.has(id)||blocked(s,next)||map.exits.some(e=>e.x===next.x&&e.y===next.y))continue;
    seen.add(id);q.push([next,[...path,face]]);
   }
  }
  assert.ok(route,'route '+s.scene+' '+x+','+y);for(const face of route)await direction(face);
 }
 async function exit(to,filter=()=>true){
  const s=await raw(),d=SCENES[s.scene].exits.find(e=>e.to===to&&filter(e)),[dx,dy]=dirs[d.face];
  await go(d.x-dx,d.y-dy);await direction(d.face);assert.equal((await raw()).scene,to);
 }
 async function phase(pattern){
  await p.waitForFunction(pattern=>new RegExp(pattern).test(document.getElementById('bossStatus').getAttribute('aria-valuetext')),pattern,{timeout:12000});
 }
 try{
  const checkpoint=JSON.parse(await readFile(process.env.CHECKPOINT_DIR+'/'+tag+'-checkpoint.json','utf8'));
  assert.deepEqual(checkpoint.owned,['staff','bow']);assert.ok(checkpoint.returned);assert.equal(checkpoint.scene,'works');
  await p.goto(base+'worldtree.html?v=sluice82');await ready();
  await p.evaluate(({key,checkpoint})=>{localStorage.setItem(key,JSON.stringify(checkpoint));localStorage.setItem('worldtree-sfx','off');localStorage.setItem('worldtree-music','off');},{key,checkpoint});
  await p.reload();await ready();
  for(const to of ['millRace','falls'])await exit(to);await snap('ford');
  await go(15,10);await direction('left',true);await act('inspect');await p.waitForTimeout(400);assert.equal((await raw()).p.x,11);
  await exit('lake');await snap('lake');await go(18,9);await direction('right',true);await act('inspect');assert.ok((await raw()).water.spring);await snap('naia');
  await exit('gabiaHall');await snap('gabia');await go(5,11);await direction('up',true);await act('inspect');
  await go(8,9);await direction('right',true);await act('use');await p.waitForTimeout(1200);assert.equal((await raw()).p.x,13);await exit('basaltRun');await snap('basalt');
  await go(8,11);
  for(const f of ['right','up','right','down']){await direction(f,true);await act('use');await p.waitForTimeout(1200);await snap('slide-'+f);}
  await p.waitForTimeout(300);await direction('up',true);await act('inspect');await go(21,3);await direction('up');await snap('ifrit');
  await go(16,6);await direction('up',true);await act('inspect');assert.ok((await raw()).owned.includes('sword'));await snap('sword');
  await go(16,10);await direction('right',true);await act('inspect');await p.waitForTimeout(600);assert.equal((await raw()).water.hearth,1);await exit('lake');await snap('return-lake');
  for(let i=0;i<2;i++){await go(i===0?12:11,11);await direction('left',true);await act('inspect');await p.waitForTimeout(600);}
  await go(9,12);await direction('up',true);await act('inspect');await p.waitForTimeout(600);await snap('sluice');assert.equal((await raw()).water.lake,3);
  await exit('foot');await snap('foot');
  await p.locator('#journal').click();await p.getByRole('tab',{name:'지도',exact:true}).click();await p.locator('#regionView').click();
  assert.equal(await p.locator('#regionDiagram [data-room]').count(),6);assert.equal(await p.locator('[data-room=highpass]').count(),0);await snap('connections-before');await p.locator('#closeBook').click();
  await exit('highpass');await snap('highpass');await writeFile(out+'/'+tag+'-pass-checkpoint.json',JSON.stringify(await raw(),null,2));await go(14,8);await direction('right',true);await act('use');await p.waitForTimeout(600);assert.ok((await raw()).trails.breach);
  await exit('basaltRun');await snap('cave-shortcut');await exit('highpass');await exit('foot');
  await p.reload();await ready();assert.ok((await raw()).trails.breach);
  await p.locator('#journal').click();await p.getByRole('tab',{name:'지도',exact:true}).click();await p.locator('#regionView').click();assert.equal(await p.locator('#regionDiagram [data-room]').count(),7);
  assert.equal(await p.locator('#regionDiagram polyline[data-state=closed]').count(),0);await snap('connections-after');await p.locator('#closeBook').click();
  await exit('hub');await snap('hub');await p.reload();await ready();assert.ok((await raw()).trails.breach);assert.equal((await raw()).owned.length,3);
  await writeFile(out+'/'+tag+'-checkpoint.json',JSON.stringify(await raw(),null,2));assert.equal(await p.locator('#hp').getAttribute('aria-valuemax'),String(checkpoint.cleared.includes(SENTRY)?6:5));
  assert.deepEqual(errors,[]);console.log(tag,'earned chapter-one checkpoint → falls → Naia → caves → sword → sluices → sword-opened cave loop → visited map → hub and reload passed', 'HP:',(await raw()).hp);
 }catch(error){await snap('failure');console.error(await raw(),errors);throw error;}finally{await ctx.close();}
}}finally{await browser.close();}
