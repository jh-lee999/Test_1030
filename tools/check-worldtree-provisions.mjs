import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
// Known source-map routes and earned saves drive these normal native inputs.
// This verifies native inputs and progression, not blind visual play or fun.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-provisions75/native',key='butter.elias-treasures.v1';
await mkdir(out,{recursive:true});
assert.ok(process.env.CHECKPOINT_DIR,'Run check-worldtree-library.mjs first and pass its OUTPUT_DIR as CHECKPOINT_DIR');
let allowSnack=true;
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
  if(allowSnack&&after.hp<=2&&after.purse.bun)await act('snack');
 }
 async function act(which){
  if(phone)await p.locator({inspect:'#inspect',use:'#thumbUse',attack:'#thumbAttack',snack:'#snack'}[which]).tap();
  else await p.keyboard.press({inspect:'KeyE',use:'KeyX',attack:'KeyZ',snack:'KeyH'}[which]);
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
  const checkpoint=JSON.parse(await readFile(process.env.CHECKPOINT_DIR+'/'+tag+'-checkpoint.json','utf8'));
  assert.equal(checkpoint.scene,'hub');assert.deepEqual(checkpoint.owned,['staff','bow','sword','rope']);assert.ok(checkpoint.archive.stair);assert.ok(!checkpoint.rig.freight);assert.deepEqual(checkpoint.purse.caches,[]);
  await p.goto(base+'worldtree.html?v=provisions75');await ready();await p.evaluate(({key,checkpoint})=>localStorage.setItem(key,JSON.stringify(checkpoint)),{key,checkpoint});await p.reload();await ready();
  const beginGold=(await raw()).purse.gold;
  async function wear(id){const activate=l=>phone?l.tap():l.click();await activate(p.locator('#swap'));await activate(p.locator('#quickChoices [data-relic='+id+']'));await p.waitForTimeout(100);assert.equal((await raw()).equipped,id);}
  async function rest(){await go(8,6);await direction('up',true);await act('inspect');assert.equal((await raw()).hp,6);}
  async function shop(){await go(14,9);await direction('up',true);const gold=(await raw()).purse.gold;await act('inspect');await p.locator('#pantry').waitFor();assert.equal((await raw()).purse.gold,gold,'opening the offer does not spend');}
  async function closeShop(){if(phone)await p.locator('#pantry [data-close]').tap();else await p.keyboard.press('Escape');await p.waitForTimeout(100);}
  const activate=l=>phone?l.tap():l.click();
  async function fill(){while(!(await raw()).purse.spare){const gold=(await raw()).purse.gold;await activate(p.locator('#pantry [data-buy=bread]'));assert.equal((await raw()).purse.gold,gold-2);}assert.equal(await p.locator('#pantry [data-buy=bread]').isDisabled(),true);}

  for(const to of ['southwall','freightCut'])await exit(to);
  await go(10,5);await direction('right',true);assert.match(await p.locator('#inspect').innerText(),/활로 맞은편/);await act('inspect');await p.waitForTimeout(450);assert.deepEqual((await raw()).p,{x:14,y:5});
  await go(15,3);await direction('right',true);await act('inspect');assert.equal((await raw()).purse.gold,beginGold+3);await snap('canal-cache');
  await p.reload();await ready();assert.ok((await raw()).purse.caches.includes('freight-bank'));const first=(await raw()).purse.gold;await act('inspect');assert.equal((await raw()).purse.gold,first);
  await go(15,4);await direction('right',true);await act('inspect');assert.ok((await raw()).trails.wicket);
  await go(14,5);await direction('left',true);await act('inspect');await p.waitForTimeout(450);assert.deepEqual((await raw()).p,{x:10,y:5});await exit('works');await exit('entry',e=>e.latch==='main');await exit('cache');
  await exit('netiCave');await go(18,7);await direction('right',true);await act('inspect');assert.equal((await raw()).purse.gold,beginGold+7);await snap('buried-cache');await exit('cache');
  await go(16,10);await direction('right',true);await act('inspect');await go(13,10);if((await raw()).rig.track!=='siding')await act('inspect');assert.equal((await raw()).rig.track,'siding');
  await p.waitForFunction(()=>document.querySelector('[data-notice-body]').textContent.includes('광석이 광차에 쏟아진다'),null,{timeout:20000});
  await act('inspect');assert.equal((await raw()).rig.track,'receiving');await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).rig.freight,key,{timeout:20000});assert.equal((await raw()).purse.gold,beginGold+10);await snap('freight-paid');
  await go(16,10);await direction('right',true);await act('inspect');assert.equal((await raw()).purse.gold,beginGold+10);
  await exit('freightCut');await exit('works');await exit('southwall');await exit('hub');await exit('bakery');await rest();
  await shop();await snap('offers');const gold=(await raw()).purse.gold,possessions=(await raw()).owned;
  const field=await p.locator('#field').evaluate(c=>c.toDataURL()),at=(await raw()).p;
  await p.keyboard.press('KeyD');await p.keyboard.press('KeyH');await p.keyboard.press('Digit1');await p.waitForTimeout(450);
  assert.equal(await p.locator('#field').evaluate(c=>c.toDataURL()),field,'trade pauses the actual field');assert.deepEqual((await raw()).p,at);assert.equal((await raw()).purse.gold,gold);
  await activate(p.locator('#pantry [data-buy=wrap]'));assert.ok((await raw()).purse.wrap);assert.equal((await raw()).purse.gold,gold-8);assert.deepEqual((await raw()).owned,possessions);assert.equal(await p.locator('#pantry [data-buy=wrap]').isDisabled(),true);await fill();await snap('wrap-owned');
  await closeShop();const earned=await raw();await p.reload();await ready();assert.ok((await raw()).purse.wrap);assert.equal((await raw()).purse.gold,earned.purse.gold);assert.ok((await raw()).purse.spare);
  await shop();assert.equal(await p.locator('#pantry [data-buy=wrap]').isDisabled(),true);await closeShop();

  // Deliberately let a real guard hit to verify actual upgraded food use. This
  // is a resource test, not a claim about how much damage a new player takes.
  await exit('hub');await exit('southwall');await exit('works');allowSnack=false;await go(7,11);
  await p.waitForFunction(key=>{const s=JSON.parse(localStorage.getItem(key));return s.hp>0&&s.hp<=3;},key,{timeout:30000});
  const hurt=(await raw()).hp;await act('snack');assert.equal((await raw()).hp,hurt+3);assert.ok((await raw()).purse.bun&&!(await raw()).purse.spare);await snap('three-heart-bread');
  if(hurt===3){await p.keyboard.press('KeyH');assert.ok((await raw()).purse.bun,'full health cannot consume the second bread');}
  allowSnack=true;await exit('southwall');await exit('hub');await exit('bakery');await rest();await exit('hub');
  await exit('fenroad');await exit('reedgate');
  if(!(await raw()).witch.ties.includes('reeds')){
   await wear('rope');await go(9,8);await direction('right',true);let caught=false;
   for(let n=0;n<24;n++){await act('use');if(await p.locator('#inspect').isVisible()&&/밧줄 묶기/.test(await p.locator('#inspect').innerText())){caught=true;break;}await p.waitForTimeout(180);}
   assert.ok(caught);await act('inspect');assert.ok((await raw()).witch.ties.includes('reeds'));
  }
  await go(19,11);await direction('right',true);const before=(await raw()).purse.gold;await act('inspect');assert.equal((await raw()).purse.gold,before+4);await snap('reed-cache');await p.reload();await ready();await act('inspect');assert.equal((await raw()).purse.gold,before+4);
  await exit('fenroad');await exit('hub');await exit('bakery');await rest();await shop();assert.equal(await p.locator('#pantry [data-buy=wrap]').isDisabled(),true);await fill();await closeShop();
  const final=await raw();await p.reload();await ready();assert.equal((await raw()).purse.gold,final.purse.gold);assert.ok((await raw()).purse.wrap&&(await raw()).purse.spare);assert.deepEqual((await raw()).purse.caches,['freight-bank','buried-side','reed-alcove']);assert.deepEqual((await raw()).owned,possessions);await snap('return-and-refill');await writeFile(out+'/'+tag+'-checkpoint.json',JSON.stringify(await raw(),null,2));
  assert.deepEqual(errors,[]);console.log(tag+' earned four treasures → bow revisit/cache → original lamp cache → real two-throw freight/pay → physical shop/review/purchase/pause/reload → actual guard hit/3-heart bread → rope detour/cache → refill/duplicate protection/reload passed');
 }catch(error){await snap('failure');console.error(await raw(),errors);throw error;}finally{await ctx.close();}
}}finally{await browser.close();}
