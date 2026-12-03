import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
// Known source-map routes and saved progression flags drive this native-input controller.
// This verifies native inputs and progression, not blind visual play or fun.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-court73/palace',key='butter.elias-treasures.v1';
await mkdir(out,{recursive:true});
assert.ok(process.env.CHECKPOINT_DIR,'Run check-worldtree-marsh.mjs first and pass its OUTPUT_DIR as CHECKPOINT_DIR');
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
  const checkpoint=JSON.parse(await readFile(process.env.CHECKPOINT_DIR+'/'+tag+'-checkpoint.json','utf8'));assert.equal(checkpoint.scene,'hub');assert.deepEqual(checkpoint.owned,['staff','bow','sword','rope','shroud']);assert.ok(checkpoint.veil.latch);
  await p.goto(base+'worldtree.html?v=provisions75');await ready();await p.evaluate(({key,checkpoint})=>localStorage.setItem(key,JSON.stringify(checkpoint)),{key,checkpoint});await p.reload();await ready();
  async function wear(id){const activate=l=>phone?l.tap():l.click();await activate(p.locator('#swap'));await activate(p.locator('#quickChoices [data-relic='+id+']'));await p.waitForTimeout(100);assert.equal((await raw()).equipped,id);}
  async function flag(name){await p.waitForFunction(({key,name})=>JSON.parse(localStorage.getItem(key))?.court?.[name],{key,name},{timeout:10000});}
  async function aim(face){const old=await raw();if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(120);assert.deepEqual((await raw()).p,old.p);assert.equal((await raw()).face,face);}
  await exit('palaceGarden');await snap('garden-entry');await exit('throneHall');await go(12,6);await direction('up',true);await wear('shroud');if(!(await raw()).worn)await act('use');await p.waitForTimeout(1250);await act('inspect');
  assert.deepEqual((await raw()).owned,['staff','bow','sword','rope','shroud','crown']);await snap('crown');await p.reload();await ready();assert.equal((await raw()).owned.length,6);
  await exit('sunPorch');await go(13,8);await act('use');await aim('up');await flag('glass');await snap('first-window');await act('use');await p.reload();await ready();assert.ok((await raw()).court.glass);
  await exit('palaceGarden');await go(17,10);await act('use');await aim('right');await flag('east');assert.equal((await raw()).court.north,false);assert.equal((await raw()).court.procession,false);await act('use');await snap('one-of-two-windows');
  await go(18,10);await direction('right',true);assert.match(await p.locator('#inspect').innerText(),/검으로 겹유리 수레 밀기/);await act('inspect');await p.waitForTimeout(600);assert.equal((await raw()).court.carriage,20);await snap('cart-aligned');
  await go(17,10);await wear('crown');await act('use');await aim('right');await flag('procession');await act('use');await snap('both-windows');
  await p.reload();await ready();assert.ok((await raw()).court.north&&(await raw()).court.east);await exit('nave');await snap('chapel-side-door');
  const earned=await raw();await p.reload();await ready();assert.deepEqual((await raw()).owned,earned.owned);assert.deepEqual((await raw()).court,earned.court);
  await writeFile(out+'/'+tag+'-checkpoint.json',JSON.stringify(await raw(),null,2));assert.deepEqual(errors,[]);console.log(tag+' earned shroud/water-door checkpoint → queen/crown → first reflection/reload → east pane only → contextual E prism alignment → split reflection/both panes → real chapel side door/reload passed');
 }catch(error){await snap('failure');console.error(await raw(),errors);throw error;}finally{await ctx.close();}
}}finally{await browser.close();}
