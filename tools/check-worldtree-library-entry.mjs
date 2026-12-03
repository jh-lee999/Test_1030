import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {SENTRY} from '../worldtree-sentry.js';
// Known source-map routes drive this controller.
// This verifies native inputs and progression, not blind visual play or fun.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-review70/entrance',key='butter.elias-treasures.v1';
await mkdir(out,{recursive:true});
assert.ok(process.env.CHECKPOINT_DIR,'Run check-worldtree-spirit.mjs first and pass its OUTPUT_DIR as CHECKPOINT_DIR');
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
  const checkpoint=JSON.parse(await readFile(process.env.CHECKPOINT_DIR+'/'+tag+'-checkpoint.json','utf8'));
  assert.equal(checkpoint.scene,'hub');assert.deepEqual(checkpoint.owned,['staff','bow','sword']);
  await p.goto(base+'worldtree.html?v=provisions75');await ready();await p.evaluate(({key,checkpoint})=>localStorage.setItem(key,JSON.stringify(checkpoint)),{key,checkpoint});await p.reload();await ready();
  async function wear(id){
   const activate=locator=>phone?locator.tap():locator.click();await activate(p.locator('#swap'));await activate(p.locator('#quickChoices [data-relic='+id+']'));await p.waitForTimeout(100);assert.equal((await raw()).equipped,id);
  }
  await exit('witch');await go(11,4);await wear('staff');await direction('up',true);await act('inspect');await p.waitForTimeout(400);assert.ok((await raw()).water.rubble);await snap('old-entrance');
  await exit('refuge');await snap('refuge');
  // Deliberately leave the small lamp note unread; it must not gate the chapter.
  await exit('ashmarket');await snap('ashmarket');await exit('stackroom');await snap('shelves');
  await go(10,9);await direction('up',true);await wear('staff');await act('inspect');await p.waitForTimeout(500);assert.equal((await raw()).witch.shelf,'up');
  await go(10,5);await direction('up',true);await act('inspect');assert.ok((await raw()).witch.medicine);assert.equal(await p.locator('#hp').getAttribute('aria-valuemax'),String(checkpoint.cleared.includes(SENTRY)?6:5));await snap('medicine');
  await go(8,8);await direction('right');await wear('staff');await act('inspect');await p.waitForTimeout(500);assert.equal((await raw()).witch.shelf,'right');
  await exit('archiveHall');await snap('two-wings');
  await exit('rainStacks');await go(12,10);await direction('up',true);await act('inspect');await p.waitForTimeout(1700);assert.ok((await raw()).archive.high);assert.deepEqual((await raw()).p,{x:12,y:6});await snap('floating-shelf');
  await go(18,6);await direction('up',true);await wear('staff');await act('inspect');assert.ok((await raw()).archive.water);await snap('rain-cork');
  await p.reload();await ready();assert.ok((await raw()).archive.water);assert.ok((await raw()).witch.medicine);await exit('letterpress');await snap('press-entry');assert.equal((await raw()).water.letter,false);
  await writeFile(out+'/'+tag+'-checkpoint.json',JSON.stringify(await raw(),null,2));
  assert.deepEqual(errors,[]);console.log(tag+' earned chapter-two checkpoint → unread note → contextual sword actions → medicine detour → west archive wing → saved water → east press entry passed. The remainder of chapter three is not covered.');
 }catch(error){await snap('failure');console.error(await raw(),errors);throw error;}finally{await ctx.close();}
}}finally{await browser.close();}
