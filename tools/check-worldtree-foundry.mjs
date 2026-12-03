import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {SENTRY} from '../worldtree-sentry.js';
// Known source-map routes and HUD accessibility states drive this controller.
// This verifies native inputs and progression, not blind visual play or fun.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-review68',key='butter.elias-treasures.v1';
const fight=process.env.ROUTE!=='direct',health=fight?6:5;
await mkdir(out,{recursive:true});
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const phone of [false,true]){
 const tag=phone?'touch':'keys',ctx=await browser.newContext({viewport:phone?{width:412,height:785}:{width:960,height:640},isMobile:phone,hasTouch:phone,ignoreHTTPSErrors:true});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const snap=name=>p.screenshot({path:out+'/'+tag+'-'+name+'.png'});
 async function direction(face,solid=false){
  const old=await raw(),[dx,dy]=dirs[face],door=SCENES[old.scene].exits.find(e=>e.x===old.p.x+dx&&e.y===old.p.y+dy&&e.face===face);
  if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForTimeout(190);await ready();
  const after=await raw(),expected=solid?[old.scene,old.p]:door?[door.to,door.arrive]:[old.scene,{x:old.p.x+dx,y:old.p.y+dy}];
  assert.deepEqual([after.scene,after.p],expected,tag+' '+face+' from '+old.scene+' '+JSON.stringify(old.p));
 }
 async function act(which){
  if(phone)await p.locator({inspect:'#inspect',use:'#thumbUse',attack:'#thumbAttack',shoot:'#thumbRanged'}[which]).tap();
  else await p.keyboard.press({inspect:'KeyE',use:'KeyX',attack:'KeyZ',shoot:'Space'}[which]);
  await p.waitForTimeout(which==='use'?250:110);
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
  await p.goto(base+'worldtree.html?v=provisions75');await ready();
  await p.locator('#skip').click();await ready();
  await p.evaluate(()=>{localStorage.setItem('worldtree-sfx','off');localStorage.setItem('worldtree-music','off');});
  await go(10,7);await act('inspect');assert.deepEqual((await raw()).owned,['staff']);
  for(const to of ['hub','southwall','freightCut','works','entry'])await exit(to);
  await go(18,11);await act('inspect');assert.ok((await raw()).rig.exposed);
  await act('shoot');await p.waitForTimeout(800);assert.ok((await raw()).rig.open);await exit('cache');
  await go(12,11);await act('inspect');assert.equal((await raw()).rig.track,'receiving');
  await go(8,10);await direction('up',true);await act('shoot');await p.waitForTimeout(4200);assert.ok((await raw()).rig.docked);
  await exit('netiCave');await act('inspect');assert.ok((await raw()).lanternOn);await exit('netiHut');
  await go(16,6);await direction('up',true);await p.waitForTimeout(550);await direction('up');assert.equal((await raw()).scene,'netiStore');
  await go(13,8);await act('inspect');assert.deepEqual((await raw()).owned,['staff','bow']);assert.equal((await raw()).equipped,'bow');
  await exit('gallery');await go(9,8);await direction('right',true);await act('inspect');await p.waitForTimeout(250);assert.deepEqual((await raw()).p,{x:13,y:8});
  await go(15,10);await act('inspect');await p.waitForTimeout(750);assert.ok((await raw()).latches.includes('practice'));
  if(fight){
  await go(20,6);await direction('down',true);await act('inspect');await snap('notice');await exit('serviceHall');await snap('entry');
  await go(12,10);let cycles=0,spread=false;
  while(!(await raw()).cleared.includes(SENTRY)&&cycles++<9){
   await phase('조준 고정');const before=Number(await p.locator('#bossStatus').getAttribute('aria-valuenow'));
   if(before<=4){spread=true;await snap('spread');}
   await direction('right');await act('use');assert.deepEqual((await raw()).p,{x:17,y:10});
   // Capturing a screenshot here made the controller wait inside the short
   // response window. Observe the phase, then immediately perform the inputs.
   await phase('방열');await direction('left');await act('use');await direction('up');await direction('up');await act('attack');
   await p.waitForTimeout(180);const after=await raw();
   if(after.cleared.includes(SENTRY))break;
   const hp=Number(await p.locator('#bossStatus').getAttribute('aria-valuenow'));assert.ok(hp<before,'a visible open window accepts the close staff swing');
   await direction('down');await direction('down');
  }
  assert.ok(spread);assert.ok((await raw()).cleared.includes(SENTRY));assert.equal((await raw()).hp,6);
  assert.equal(await p.locator('#hp').getAttribute('aria-valuemax'),'6');await snap('reward');
  }
  const earned=await raw();await p.locator('#journal').click();const frame=await p.locator('#field').evaluate(c=>c.toDataURL());await p.waitForTimeout(600);
  assert.equal(await p.locator('#field').evaluate(c=>c.toDataURL()),frame);await p.locator('#closeBook').click();
  await p.reload();await ready();assert.equal((await raw()).hp,health);assert.equal((await raw()).cleared.includes(SENTRY),fight);
  assert.equal(await p.locator('#bossStatus').isHidden(),true);await exit('entry');await snap('return');
  await go(12,11);await go(12,10);await act('use');await go(12,3);await direction('up');assert.equal((await raw()).scene,'works');
  assert.ok((await raw()).returned);assert.equal((await raw()).hp,health);assert.deepEqual((await raw()).owned,earned.owned);
  await p.reload();await ready();assert.equal((await raw()).hp,health);assert.equal((await raw()).scene,'works');
  await writeFile(out+'/'+tag+'-checkpoint.json',JSON.stringify(await raw(),null,2));
  assert.deepEqual(errors,[]);console.log(tag,'fresh game → staff → excavation → old home → bow → bridge → '+(fight?'sentry → six hearts':'original five-heart return')+' → timed return and reload passed');
 }catch(error){await snap('failure');console.error(await raw(),errors);throw error;}finally{await ctx.close();}
}}finally{await browser.close();}
