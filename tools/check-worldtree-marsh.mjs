import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
// Known source-map routes and fixed stops drive these normal native inputs.
// This verifies native inputs and progression, not blind visual play or fun.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-court73/marsh',key='butter.elias-treasures.v1';
await mkdir(out,{recursive:true});
assert.ok(process.env.CHECKPOINT_DIR,'Run check-worldtree-library.mjs first and pass its OUTPUT_DIR as CHECKPOINT_DIR');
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
  const checkpoint=JSON.parse(await readFile(process.env.CHECKPOINT_DIR+'/'+tag+'-checkpoint.json','utf8'));assert.equal(checkpoint.scene,'hub');assert.deepEqual(checkpoint.owned,['staff','bow','sword','rope']);
  await p.goto(base+'worldtree.html?v=provisions75');await ready();await p.evaluate(({key,checkpoint})=>localStorage.setItem(key,JSON.stringify(checkpoint)),{key,checkpoint});await p.reload();await ready();
  async function wear(id){const activate=l=>phone?l.tap():l.click();await activate(p.locator('#swap'));await activate(p.locator('#quickChoices [data-relic='+id+']'));await p.waitForTimeout(100);assert.equal((await raw()).equipped,id);}
  await exit('fenroad');await snap('lantern-road');await exit('reedgate');await wear('rope');await go(9,8);await direction('right',true);
  let caught=false;for(let n=0;n<24;n++){await act('use');if(await p.locator('#inspect').isVisible()&&/밧줄 묶기/.test(await p.locator('#inspect').innerText())){caught=true;break;}await p.waitForTimeout(180);}
  assert.ok(caught);await act('inspect');assert.ok((await raw()).witch.ties.includes('reeds'));
  await go(21,6);assert.ok((await raw()).witch.ring);await exit('watchmere');await snap('watch-entry');await go(7,10);await exit('dyeYard');await snap('dye-entry');
  await go(8,10);await go(15,10);await go(18,9);await exit('loomhouse');await snap('three-ghosts');
  await go(10,9);await act('inspect');assert.ok((await raw()).thread);
  await go(10,7);await direction('right');await direction('right');assert.equal((await raw()).veil.stitches,1);await snap('first-seam');await p.reload();await ready();assert.equal((await raw()).veil.stitches,1);
  await go(12,10);await direction('right');await direction('right');assert.equal((await raw()).veil.stitches,2);
  await go(14,7);await direction('right');await direction('right');assert.equal((await raw()).veil.stitches,3);await go(17,8);assert.ok((await raw()).veil.hemmed);await snap('hemmed');
  await go(18,8);await direction('right',true);await act('inspect');assert.deepEqual((await raw()).owned,['staff','bow','sword','rope','shroud']);await snap('shroud');
  await exit('dyeYard');await go(18,9);await go(15,10);await go(8,10);await exit('watchmere');await go(9,10);await act('use');assert.ok((await raw()).worn);
  await p.waitForTimeout(600);await go(12,10);await p.waitForTimeout(600);await go(15,9);await p.waitForTimeout(600);await go(18,9);await p.waitForTimeout(600);await go(21,8);await p.waitForTimeout(600);await go(21,6);await p.waitForTimeout(600);assert.ok((await raw()).veil.reached);
  await direction('up',true);await act('inspect');assert.ok((await raw()).veil.latch);await snap('water-door');await go(20,4);await exit('hedgepath');await exit('hub');
  const earned=await raw();await p.reload();await ready();assert.deepEqual((await raw()).veil,earned.veil);assert.deepEqual((await raw()).owned,earned.owned);await writeFile(out+'/'+tag+'-checkpoint.json',JSON.stringify(await raw(),null,2));
  assert.deepEqual(errors,[]);console.log(tag+' earned four-treasure checkpoint → marsh rope bridge → cloth-yard lower route → real three seams/reload → shroud → watched causeway → water door → hub/reload passed');
 }catch(error){await snap('failure');console.error(await raw(),errors);throw error;}finally{await ctx.close();}
}}finally{await browser.close();}
