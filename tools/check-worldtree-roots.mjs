import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
// Known source-map routes and saved progression flags drive this native-input controller.
// This verifies native inputs and progression, not blind visual play or fun.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-campaign78/roots',key='butter.elias-treasures.v1';
await mkdir(out,{recursive:true});
assert.ok(process.env.CHECKPOINT_DIR,'Run check-worldtree-palace.mjs first and pass its OUTPUT_DIR as CHECKPOINT_DIR');
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const phone of [false,true]){
 const tag=phone?'touch':'keys',ctx=await browser.newContext({viewport:phone?{width:412,height:785}:{width:960,height:640},isMobile:phone,hasTouch:phone,ignoreHTTPSErrors:true});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const snap=async name=>{await writeFile(out+'/'+tag+'-'+name+'-save.json',JSON.stringify(await raw(),null,2));await p.screenshot({path:out+'/'+tag+'-'+name+'.png'});};
 async function direction(face,solid=false){
  const old=await raw(),[dx,dy]=dirs[face],door=SCENES[old.scene].exits.find(e=>e.x===old.p.x+dx&&e.y===old.p.y+dy&&e.face===face);
  if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForTimeout(old.worn?250:190);await ready();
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
 try{
  const checkpoint=JSON.parse(await readFile(process.env.CHECKPOINT_DIR+'/'+tag+'-checkpoint.json','utf8'));assert.equal(checkpoint.scene,'nave');assert.equal(checkpoint.owned.length,6);assert.ok(checkpoint.court.procession);
  await p.goto(base+'worldtree.html?v=wetland79');await ready();await p.evaluate(({key,checkpoint})=>localStorage.setItem(key,JSON.stringify(checkpoint)),{key,checkpoint});await p.reload();await ready();
  async function wear(id){const activate=l=>phone?l.tap():l.click();await activate(p.locator('#swap'));await activate(p.locator('#quickChoices [data-relic='+id+']'));await p.waitForTimeout(100);assert.equal((await raw()).equipped,id);}
  async function flag(name){await p.waitForFunction(({key,name})=>JSON.parse(localStorage.getItem(key))?.root?.[name],{key,name},{timeout:12000});}
  await go(21,6);await direction('right',true);assert.ok(!(await raw()).root.retreat);await snap('chapel-locked-return');
  await go(12,4);await direction('up',true);await act('inspect');assert.ok((await raw()).root.altar);await exit('rootCellar');await snap('cellar-entry');
  await go(11,8);await direction('right',true);assert.match(await p.locator('#inspect').innerText(),/검으로 벽감 물길 열기/);await act('inspect');assert.equal((await raw()).root.valve,'side');assert.equal((await raw()).root.shown,false);
  await go(6,8);await direction('left',true);await act('inspect');assert.ok((await raw()).root.shown);await flag('cup');await snap('side-water');
  await go(6,6);await direction('up',true);await act('inspect');assert.equal((await raw()).hp,Number(await p.locator('#hp').getAttribute('aria-valuemax')));
  await go(12,9);await direction('up',true);assert.match(await p.locator('#inspect').innerText(),/검으로 북쪽 물길 열기/);await act('inspect');await flag('cooled');await snap('cooled-root');
  await p.reload();await ready();assert.ok((await raw()).root.cup&&(await raw()).root.cooled);await exit('rootLift');await go(10,8);await direction('right',true);await wear('rope');
  let caught=false;for(let n=0;n<24;n++){await act('use');if(await p.locator('#inspect').isVisible()&&/밧줄 묶기/.test(await p.locator('#inspect').innerText())){caught=true;break;}await p.waitForTimeout(180);}
  assert.ok(caught);await act('inspect');assert.ok((await raw()).witch.ties.includes('rootspan'));await snap('tied-rootspan');await exit('emberway');
  await go(7,10);await go(10,8);await wear('bow');await direction('up');await direction('right',true);await act('inspect');assert.deepEqual((await raw()).p,{x:14,y:7});assert.ok((await raw()).root.crossed);await snap('ash-crossing');
  await p.reload();await ready();assert.ok((await raw()).root.crossed);await go(14,9);await go(17,9);await direction('right',true);await act('inspect');assert.equal((await raw()).hp,6);
  // The optional stair is earned from this bank, after the real water, rope
  // bridge and bow crossing above. No granted flags, health or wallet edits.
  await go(21,5);await direction('up',true);await snap('return-stair-closed');
  await p.locator('#journal').click();assert.match(await p.locator('#objective').innerText(),/우로스/);assert.match(await p.locator('#sideMap').innerText(),/계단/);
  await p.getByRole('tab',{name:'지도',exact:true}).click();await p.locator('#regionView').click();assert.equal(await p.locator('#regionDiagram polyline[data-state=closed]').count(),1);await snap('return-map-closed');await p.locator('#closeBook').click();
  await go(20,7);await direction('up',true);assert.match(await p.locator('#inspect').innerText(),/밧줄로 귀환 계단/);
  const beforeReturn=await raw();await act('inspect');assert.ok((await raw()).root.retreat);assert.equal((await raw()).equipped,'rope');await snap('lowering-return-stair');
  await p.waitForTimeout(650);await go(21,5);await snap('return-stair-open');await p.reload();await ready();assert.ok((await raw()).root.retreat);assert.deepEqual((await raw()).purse,beforeReturn.purse);assert.equal((await raw()).hp,beforeReturn.hp);
  await exit('nave');assert.deepEqual((await raw()).p,{x:21,y:6});await snap('chapel-open-return');
  await p.locator('#journal').click();await p.getByRole('tab',{name:'지도',exact:true}).click();await p.locator('#regionView').click();assert.equal(await p.locator('#regionDiagram polyline[data-state=closed]').count(),0);await snap('return-map-open');await p.locator('#closeBook').click();
  await exit('hub');await exit('bakery');await go(14,9);await direction('up',true);const offered=await raw();await act('inspect');await p.locator('#pantry').waitFor();assert.equal((await raw()).purse.gold,offered.purse.gold);
  const buy=p.locator('#pantry [data-buy=bread]'),canBuy=await buy.isEnabled();
  if(process.env.RETURN_PURCHASE==='1')assert.ok(canBuy,'fresh earned campaign must be able to refill the second pocket');
  if(canBuy){if(phone)await buy.tap();else await buy.click();assert.equal((await raw()).purse.gold,offered.purse.gold-2);assert.ok((await raw()).purse.bun);if(offered.purse.bun)assert.ok((await raw()).purse.spare);}
  await snap(canBuy?'town-refill':'town-shop');if(phone)await p.locator('#pantry [data-close]').tap();else await p.keyboard.press('Escape');
  const prepared=await raw();await p.reload();await ready();assert.deepEqual((await raw()).purse,prepared.purse);assert.ok((await raw()).root.retreat);
  await exit('hub');await exit('nave');await exit('emberway');assert.deepEqual((await raw()).p,{x:21,y:5});assert.deepEqual((await raw()).owned,beforeReturn.owned);assert.equal((await raw()).root.defeated,false);await snap('prepared-return');
  await exit('heartwell');assert.equal(await p.locator('#bossStatus').getAttribute('aria-valuenow'),'8');await snap('boss-entry');
  await writeFile(out+'/'+tag+'-checkpoint.json',JSON.stringify(await raw(),null,2));assert.deepEqual(errors,[]);console.log(tag+' earned six treasures/royal windows → locked chapel stair → altar/water/cup/root cooling → rope rootspan → bow ash crossing → physical rope return stair/maps/reload → town/'+(canBuy?'paid bread refill':'shop visit without purchase')+'/reload → return to far bank → original Uros entrance passed');
 }catch(error){await snap('failure');console.error(await raw(),errors);throw error;}finally{await ctx.close();}
}}finally{await browser.close();}
