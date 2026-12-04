import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {SENTRY} from '../worldtree-sentry.js';
// Known source-map routes, actual rendered lock brackets and boss accessibility states drive this controller.
// This verifies native inputs and progression, not blind visual play or fun.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-hunt71/library',key='butter.elias-treasures.v1';
await mkdir(out,{recursive:true});
assert.ok(process.env.CHECKPOINT_DIR,'Run check-worldtree-library-entry.mjs first and pass its OUTPUT_DIR as CHECKPOINT_DIR');
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const phone of [false,true]){
 const tag=phone?'touch':'keys',ctx=await browser.newContext({viewport:phone?{width:412,height:785}:{width:960,height:640},isMobile:phone,hasTouch:phone,ignoreHTTPSErrors:true});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 // Read only the lock cross actually sent to Canvas. No enemy state or clock hook.
 await p.addInitScript(foot=>{
  window.__inkLocks=[];window.__lastInkLock=null;
  const proto=CanvasRenderingContext2D.prototype,paths=new WeakMap();
  for(const method of ['beginPath','moveTo','lineTo']){
   const original=proto[method];proto[method]=function(...args){
    if(this.canvas.id==='field'){
     if(method==='beginPath')paths.set(this,[]);else paths.get(this)?.push(args);
    }
    return original.apply(this,args);
   };
  }
  const stroke=proto.stroke;proto.stroke=function(...args){
   const points=paths.get(this);
   if(this.canvas.id==='field'&&this.strokeStyle==='#f5d5a2'&&this.lineWidth===2&&points?.length===2&&points[0][1]===points[1][1]&&points[1][0]-points[0][0]===8){
    const mark={x:Math.round((points[0][0]+4)/32-.5),y:Math.round(points[0][1]/32-foot),t:performance.now()};
    window.__lastInkLock=mark;if(window.__inkLocks.length<1800)window.__inkLocks.push(mark);
   }
   return stroke.apply(this,args);
  };
 },Number(process.env.ARCHIVE_FOOT||.85));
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
 try{
  const checkpoint=JSON.parse(await readFile(process.env.CHECKPOINT_DIR+'/'+tag+'-checkpoint.json','utf8'));
  assert.equal(checkpoint.scene,'letterpress');assert.deepEqual(checkpoint.owned,['staff','bow','sword']);
  await p.goto(base+'worldtree.html?v=rest81');await ready();await p.evaluate(({key,checkpoint})=>localStorage.setItem(key,JSON.stringify(checkpoint)),{key,checkpoint});await p.reload();await ready();
  const renderLocks=[];
  async function lockAt(x,y){
   await p.waitForFunction(({x,y})=>{const q=window.__lastInkLock;return q?.x===x&&q.y===y&&performance.now()-q.t<100;},{x,y},{timeout:18000});
   renderLocks.push(await p.evaluate(()=>window.__lastInkLock));
  }
  async function phase(pattern){
   await p.waitForFunction(pattern=>new RegExp(pattern).test(document.getElementById('bossStatus').getAttribute('aria-valuetext')),pattern,{timeout:18000});
  }
  async function tie(id,x,y,face){
   await go(x,y);await direction(face,true);let caught=false;
   for(let tries=0;tries<24;tries++){
    await act('use');
    if(await p.locator('#inspect').isVisible()&&/밧줄 묶기/.test(await p.locator('#inspect').innerText())){caught=true;break;}
    await p.waitForTimeout(180);
   }
   assert.ok(caught,'catch '+id);await act('inspect');assert.ok((await raw()).witch.ties.includes(id));
  }
  await go(15,7);await lockAt(15,7);await direction('down');await direction('down');await p.waitForTimeout(1000);
  assert.ok((await raw()).archive.print);await snap('printed-cloth');await p.reload();await ready();assert.ok((await raw()).archive.print);
  await exit('archiveHall');await exit('firstLeaf');await snap('book-entry');
  for(const [index,x] of [8,16].entries()){
   await go(x,8);await lockAt(x,8);await direction('down');await direction('down');await phase('붉은 책끈이 드러남');
   await direction('up');assert.match(await p.locator('#inspect').innerText(),/붉은 책끈 끊기/);await act('inspect');
   assert.equal((await raw()).archive.clasps,index?3:1);
   if(!index){
    await phase('낱장이 쓸고 지나감');await p.waitForTimeout(1550);await snap('first-binding');
    await p.reload();await ready();assert.equal((await raw()).archive.clasps,1);
   }
  }
  await snap('closed-book');assert.equal(await p.locator('#bossStatus').isHidden(),true);
  await exit('witchCourt');await go(15,6);await direction('up',true);await act('inspect');assert.deepEqual((await raw()).owned,['staff','bow','sword','rope']);
  await snap('rope');await exit('belfry');await tie('bell',12,11,'up');await exit('ashmarket');await snap('bell-return');
  await tie('east',19,10,'left');await go(12,8);await direction('left',true);await tie('west',12,8,'left');await exit('stackroom');
  await go(7,8);await direction('up',true);await act('inspect');assert.ok((await raw()).relief.at>=0);
  await exit('ashmarket');await go(13,11);await p.waitForTimeout(10000);assert.equal((await raw()).relief.at,22);await snap('medicine-arrival');
  await exit('dispensary');await go(8,9);await direction('up',true);await act('inspect');assert.equal((await raw()).hp,checkpoint.cleared.includes(SENTRY)?6:5);await exit('refuge');
  await exit('ashmarket');await exit('stackroom');await exit('archiveHall');await exit('firstLeaf');
  await go(6,8);await direction('up',true);assert.match(await p.locator('#inspect').innerText(),/접이계단/);await act('inspect');
  assert.ok((await raw()).archive.stair);assert.ok((await raw()).purse.bun);await snap('retreat-stair');
  await p.reload();await ready();assert.ok((await raw()).archive.stair);await exit('refuge');await exit('witch');await exit('hub');
  const earned=await raw();assert.deepEqual(earned.owned,['staff','bow','sword','rope']);assert.equal(earned.relief.at,22);
  await p.reload();await ready();assert.deepEqual((await raw()).archive,earned.archive);assert.deepEqual((await raw()).witch,earned.witch);
  await writeFile(out+'/'+tag+'-checkpoint.json',JSON.stringify(await raw(),null,2));
  await writeFile(out+'/'+tag+'-lock-draws.json',JSON.stringify(renderLocks));
  assert.deepEqual(errors,[]);console.log(tag+' earned west-wing checkpoint → actual press lock → both book bindings/fan/reload → rope → three moving decks → medicine delivery → retreat stair → hub/reload passed');
 }catch(error){await snap('failure');console.error(await raw(),errors);throw error;}finally{await ctx.close();}
}}finally{await browser.close();}
